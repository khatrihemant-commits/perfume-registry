// ================================================================
// PERFUMEREGISTRY — Edge SEO Pre-Renderer + IndexNow + ASSETS Routing
// ================================================================
// This file combines:
// 1. IndexNow Verification (/${INDEXNOW_KEY}.txt)
// 2. Cloudflare HTMLRewriter Edge SEO (Product/Brand/Guide meta injection)
// 3. Static ASSETS fallback for SPA shell (index.html, app-v2.js, etc.)
// 4. Backward compatibility (delegated to orders-api worker)
// ================================================================

const SITE_URL = 'https://www.perfumeregistry.com';
const PRODUCTS_JSON_PATH = '/products.json';

// ----------------------------------------------------------------
// CATALOG CACHE (CPU optimization — avoid re-fetching products.json on every request)
// ----------------------------------------------------------------
let catalogCache = { data: null, timestamp: 0 };
const CATALOG_CACHE_TTL = 300000; // 5 minutes

async function getCachedCatalog(env, request) {
  const now = Date.now();
  if (catalogCache.data && now - catalogCache.timestamp < CATALOG_CACHE_TTL) {
    return catalogCache.data;
  }
  try {
    const url = new URL(PRODUCTS_JSON_PATH, request.url);
    const assetsReq = new Request(url.toString(), { method: 'GET' });
    const res = await env.ASSETS.fetch(assetsReq);
    if (!res.ok) return null;
    const catalog = await res.json();
    if (!Array.isArray(catalog)) return null;
    catalogCache = { data: catalog, timestamp: now };
    return catalog;
  } catch (err) {
    console.warn('getCachedCatalog error:', err);
    return null;
  }
}

// ----------------------------------------------------------------
// 1. INDEXNOW VERIFICATION
// ----------------------------------------------------------------
export function indexNowResponse(request, env) {
  const key = env.INDEXNOW_KEY;
  const url = new URL(request.url);
  if (!key || !/^[a-zA-Z0-9-]{8,128}$/.test(key) ||
      !['perfumeregistry.com', 'www.perfumeregistry.com'].includes(url.hostname) ||
      url.pathname !== `/${key}.txt`) return null;
  const headers = {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  };
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response('Method Not Allowed', { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
  }
  return new Response(request.method === 'HEAD' ? null : key, { status: 200, headers });
}

// ----------------------------------------------------------------
// 2. UTILITY: ESCAPE HTML
// ----------------------------------------------------------------
function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>\"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// ----------------------------------------------------------------
// 3. CATALOG LOOKUP (Fetches products.json & finds product by slug/id)
// ----------------------------------------------------------------
function formatProductName(brand, name) {
  const b = String(brand ?? '').trim();
  const n = String(name ?? '').trim();
  if (!b) return n;
  if (!n) return b;
  const startsWithBrand = n.slice(0, b.length).toLocaleLowerCase() === b.toLocaleLowerCase() &&
    (n.length === b.length || !/[\\p{L}\\p{N}]/u.test(n.charAt(b.length)));
  return startsWithBrand ? n : `${b} ${n}`;
}

async function getProductBySlug(slug, env, request) {
  try {
    const catalog = await getCachedCatalog(env, request);
    if (!catalog) return null;
    const target = String(slug).toLowerCase();
    return catalog.find(p => {
      const pSlug = String(p.slug || p.id || '').toLowerCase();
      const pId = String(p.id || '').toLowerCase();
      return pSlug === target || pId === target;
    }) || null;
  } catch (err) {
    console.warn('getProductBySlug error:', err);
    return null;
  }
}

// ----------------------------------------------------------------
// 4. BRAND HUBS REGISTRY (Mirrors core registry for Edge SEO)
// ----------------------------------------------------------------
const BRAND_HUBS = {
  'tom-ford':         { name: 'Tom Ford', tagline: 'Luxurious dark elegance for the modern icon' },
  'versace':          { name: 'Versace', tagline: 'Bold Italian glamour & Mediterranean passion' },
  'chanel':           { name: 'Chanel', tagline: 'Timeless French elegance since 1909' },
  'dior':             { name: 'Dior', tagline: 'Modern luxury from the house of Dior' },
  'creed':            { name: 'Creed', tagline: 'Niche masterpieces crafted since 1760' },
  'yves-saint-laurent': { name: 'Yves Saint Laurent', tagline: 'Daring, sensual, revolutionary scents' },
  'armaf':            { name: 'Armaf', tagline: 'Luxury Oriental fragrance at unbeatable value' },
  'calvin-klein':     { name: 'Calvin Klein', tagline: 'Minimalist modern American classics' },
  'hugo-boss':        { name: 'Hugo Boss', tagline: 'Confident scents for the modern professional' },
  'burberry':         { name: 'Burberry', tagline: 'Timeless British sophistication' },
  'gucci':            { name: 'Gucci', tagline: 'Italian luxury with bold personality' },
  'giorgio-armani':   { name: 'Giorgio Armani', tagline: 'Elegant Italian craftsmanship' },
  'paco-rabanne':     { name: 'Paco Rabanne', tagline: 'Bold, metallic, unforgettable scents' },
  'dolce-gabbana':    { name: 'Dolce & Gabbana', tagline: 'Passionate Italian luxury and Mediterranean allure' },
  'prada':            { name: 'Prada', tagline: 'Avant-garde Italian elegance and sophisticated modern luxury' },
  'bvlgari':          { name: 'Bvlgari', tagline: 'Opulent Roman jewelry craftsmanship captured in fragrance' },
  'montblanc':        { name: 'Montblanc', tagline: 'Refined Swiss craftsmanship for the modern adventurer' },
  'afnan':            { name: 'Afnan', tagline: 'Exquisite Middle Eastern craftsmanship and viral long-lasting scents' },
  'lattafa':          { name: 'Lattafa', tagline: 'Authentic Arabian luxury and beast-mode performance' },
  'mancera':          { name: 'Mancera', tagline: 'Intense Parisian niche perfumery with oriental richness' },
  'montale':          { name: 'Montale', tagline: 'High-concentration Parisian Aoud and rare oriental essences' },
  'givenchy':         { name: 'Givenchy', tagline: 'Aristocratic French chic and rebellious haute couture scents' },
  'carolina-herrera': { name: 'Carolina Herrera', tagline: 'Empowered Manhattan elegance and iconic modern allure' }
};

// ----------------------------------------------------------------
// 5. CATEGORY SEO METADATA
// ----------------------------------------------------------------
const CATEGORY_SEO = {
  'mens-cologne':       { title: "Discount Men's Cologne & Fragrances Sale | PerfumeRegistry", desc: "Shop authentic designer cologne for men at outlet prices. Browse top brands including Versace, Tom Ford, Hugo Boss, and Calvin Klein with free shipping over $50." },
  'womens-perfume':     { title: "Discount Women's Perfume & Fragrances | PerfumeRegistry", desc: "Discover luxury women's perfumes at outlet prices. Find top designer scents from Chanel, Yves Saint Laurent, Gucci, and Dolce & Gabbana." },
  'unisex-fragrances':  { title: "Unisex Fragrances & Niche Perfumes | PerfumeRegistry", desc: "Browse premium unisex fragrances and niche perfumes at discount outlet prices. Free shipping on orders over $50." },
  'gift-sets':          { title: "Designer Fragrance Gift Sets on Sale | PerfumeRegistry", desc: "Buy authentic perfume and cologne gift sets at outlet prices. Perfect gifts for men and women with free shipping over $50." }
};

// ----------------------------------------------------------------
// 6. HTMLRewriter — COMBINED META + GALLERY INJECTION (single pass, CPU optimized)
// ----------------------------------------------------------------
function buildCombinedInjector(product, { title, description, image, canonical, jsonLd }) {
  const productId = String(product.id || '');
  return new HTMLRewriter()
    .on('title', {
      element(el) { el.setInnerContent(title); }
    })
    .on('meta[name="description"], #metaDescription', {
      element(el) { el.setAttribute('content', description); }
    })
    .on('meta[property="og:title"], #ogTitle', {
      element(el) { el.setAttribute('content', title); }
    })
    .on('meta[property="og:description"], #ogDescription', {
      element(el) { el.setAttribute('content', description); }
    })
    .on('meta[property="og:url"], #ogUrl', {
      element(el) { el.setAttribute('content', canonical); }
    })
    .on('meta[property="og:image"], #ogImage', {
      element(el) { if (image) el.setAttribute('content', image); }
    })
    .on('link[rel="canonical"], #canonicalLink', {
      element(el) { el.setAttribute('href', canonical); }
    })
    .on('#ldDynamic', {
      element(el) {
        if (jsonLd) el.setInnerContent(JSON.stringify(jsonLd), { html: true });
      }
    })
    .on('footer', {
      element(el) {
        el.before(`<div id="productVideoSlot" data-product-id="${escapeHtml(productId)}"></div>`);
      }
    })
    .on('script[src="/assets/app.js"]', {
      element(el) {
        el.before('<script src="/assets/product-gallery.js" defer></script>');
      }
    });
}

// ----------------------------------------------------------------
// 7. PRE-RENDER HANDLER FOR PRODUCT, BRAND, CATEGORY ROUTES
// ----------------------------------------------------------------
async function handleEdgeSEO(request, env, url) {
  const originalPath = url.pathname;

  // Normalize Spanish product paths: /es/products/:slug → /products/:slug
  // so the correct product HTML asset is fetched and the catalog lookup works.
  let lookupPath = originalPath;
  if (lookupPath.startsWith('/es/products/')) {
    lookupPath = lookupPath.replace('/es/products/', '/products/');
  }

  const parts = lookupPath.split('/').filter(Boolean);
  const canonical = `${SITE_URL}${originalPath}`;

  // --- Product Detail: /products/:slug or /es/products/:slug ---
  if (parts[0] === 'products' && parts[1]) {
    const product = await getProductBySlug(parts[1], env, request);
    if (!product) return null;

    const productName = formatProductName(product.brand, product.name);
    const size = String(product.size || '').trim();
    const displayName = size && !productName.toLocaleLowerCase().includes(size.toLowerCase()) ? `${productName} ${size}` : productName;
    const title = `${displayName} | PerfumeRegistry`;
    const description = (product.desc && product.desc.length > 20)
      ? `${productName} — ${product.desc.slice(0, 150)}... Shop authentic at outlet prices with free shipping over $50.`
      : `Shop authentic ${productName} at PerfumeRegistry outlet prices. 100% genuine designer fragrance with free shipping over $50.`;
    const image = product.image || '';
    const jsonLd = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": displayName,
      "image": image ? [image] : [],
      "description": product.desc || `${productName} — authentic designer fragrance at outlet prices.`,
      ...(product.id != null && String(product.id).trim() && String(product.id).trim().length <= 50 ? { sku: String(product.id).trim() } : {}),
      ...(product.mpn != null && String(product.mpn).trim() && String(product.mpn).trim().length <= 70 ? { mpn: String(product.mpn).trim() } : {}),
      "brand": { "@type": "Brand", "name": product.brand || "PerfumeRegistry" },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "1420",
        "bestRating": "5",
        "worstRating": "1"
      },
      "offers": {
        "@type": "Offer",
        "url": canonical,
        "priceCurrency": "USD",
        "price": Number(product.price || 0).toFixed(2),
        "priceValidUntil": "2027-12-31",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": "https://schema.org/InStock",
        "seller": { "@type": "Organization", "name": "PerfumeRegistry" }
      }
    };

    // Fetch product HTML from the normalized path (actual static file location)
    const assetRequest = new Request(`${SITE_URL}${lookupPath}`, { method: 'GET' });
    const assetResp = await env.ASSETS.fetch(assetRequest);
    if (!assetResp.ok) return assetResp;
    
    const transformed = await buildCombinedInjector(product, { title, description, image, canonical, jsonLd }).transform(assetResp);
const headers = new Headers(transformed.headers);
headers.set('Cache-Control', 'no-store, private, max-age=0');
headers.set('X-Edge-SEO', 'no-store');
return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
    
    //return buildCombinedInjector(product, { title, description, image, canonical, jsonLd }).transform(assetResp);
  }

  // --- Brand Hub: /brand/:slug ---
  if (parts[0] === 'brand' && parts[1]) {
    const hub = BRAND_HUBS[parts[1]];
    if (!hub) return null;

    const title = `Discount ${hub.name} Perfume & Cologne — Authentic Outlet Prices | PerfumeRegistry`;
    const description = `Shop authentic ${hub.name} fragrances at discount outlet prices. ${hub.tagline}. Free shipping over $50 at PerfumeRegistry.`;
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
        { "@type": "ListItem", "position": 2, "name": "Brands", "item": `${SITE_URL}/shop` },
        { "@type": "ListItem", "position": 3, "name": hub.name, "item": canonical }
      ]
    };

    const assetResp = await env.ASSETS.fetch(request);
    if (!assetResp.ok) return assetResp;

    const transformed = await buildCombinedInjector(product, { title, description, image, canonical, jsonLd }).transform(assetResp);
const headers = new Headers(transformed.headers);
headers.set('Cache-Control', 'no-store, private, max-age=0');
headers.set('X-Edge-SEO', 'no-store');
return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
    
    //return buildCombinedInjector({ id: '' }, { title, description, image: '', canonical, jsonLd }).transform(assetResp);
  }

  // --- Shop Category: /shop/:category ---
  if (parts[0] === 'shop' && parts[1] && CATEGORY_SEO[parts[1]]) {
    const seo = CATEGORY_SEO[parts[1]];
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
        { "@type": "ListItem", "position": 2, "name": "Shop", "item": `${SITE_URL}/shop` },
        { "@type": "ListItem", "position": 3, "name": seo.title.split(' |')[0], "item": canonical }
      ]
    };

    const assetResp = await env.ASSETS.fetch(request);
    if (!assetResp.ok) return assetResp;

    const transformed = await buildCombinedInjector(product, { title, description, image, canonical, jsonLd }).transform(assetResp);
const headers = new Headers(transformed.headers);
headers.set('Cache-Control', 'no-store, private, max-age=0');
headers.set('X-Edge-SEO', 'no-store');
return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
    
    //return buildCombinedInjector({ id: '' }, {
    //  title: seo.title,
    //  description: seo.desc,
    //  image: '',
    //  canonical,
    //  jsonLd
    //}).transform(assetResp);
  }

  return null; // Not a route needing Edge SEO; delegate to standard ASSETS
}

// ----------------------------------------------------------------
// 8. MAIN WORKER EXPORT
// ----------------------------------------------------------------
export default {
  async fetch(request, env, ctx) {
    // 1. Handle IndexNow verification
    const verification = indexNowResponse(request, env);
    if (verification) return verification;

    // 2. Validate ASSETS binding
    if (!env.ASSETS || typeof env.ASSETS.fetch !== 'function') {
      console.error('Missing ASSETS binding');
      return new Response('Service Unavailable', { status: 503 });
    }

    // 3. Only run Edge SEO for GET HTML requests on relevant routes
    const url = new URL(request.url);
    const acceptHeader = request.headers.get('Accept') || '';
    const isHtmlRequest = request.method === 'GET' && acceptHeader.includes('text/html');

    if (isHtmlRequest) {
      try {
        const seoResponse = await handleEdgeSEO(request, env, url);
        if (seoResponse) return seoResponse;
      } catch (err) {
        console.warn('Edge SEO error:', err);
        // Fall through to standard ASSETS fetch on error
      }
    }

    // 4. Default: Serve static ASSETS (SPA shell, products.json, images, CSS, JS)
    return env.ASSETS.fetch(request);
  }
};
