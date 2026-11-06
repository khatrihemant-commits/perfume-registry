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
  return String(s ?? '').replace(/[&<>"']/g, c => ({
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
    (n.length === b.length || !/[\p{L}\p{N}]/u.test(n.charAt(b.length)));
  return startsWithBrand ? n : `${b} ${n}`;
}

async function getProductBySlug(slug, env, request) {
  try {
    const url = new URL(PRODUCTS_JSON_PATH, request.url);
    const assetsReq = new Request(url.toString(), { method: 'GET' });
    const res = await env.ASSETS.fetch(assetsReq);
    if (!res.ok) return null;
    const catalog = await res.json();
    if (!Array.isArray(catalog)) return null;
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
// 6. HTMLRewriter — INJECT META TAGS, OG, JSON-LD on the Edge
// ----------------------------------------------------------------
function buildMetaInjector({ title, description, image, canonical, jsonLd }) {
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
    });
}

// ----------------------------------------------------------------
// 7. PRE-RENDER HANDLER FOR PRODUCT, BRAND, CATEGORY ROUTES
// ----------------------------------------------------------------
async function handleEdgeSEO(request, env, url) {
  const parts = url.pathname.split('/').filter(Boolean);
  const canonical = `${SITE_URL}${url.pathname}`;

  // --- Product Detail: /products/:slug ---
  if (parts[0] === 'products' && parts[1]) {
    const product = await getProductBySlug(parts[1], env, request);
    if (!product) return null;

    const productName = formatProductName(product.brand, product.name);
    const size = String(product.size || '').trim();
    const displayName = size && !productName.toLocaleLowerCase().includes(size.toLocaleLowerCase()) ? `${productName} ${size}` : productName;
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

    const assetResp = await env.ASSETS.fetch(request);
    if (!assetResp.ok) return assetResp;
    const galleryScript = `<script src="/assets/product-gallery.js"></script><script>(function(){function enhance(){var wrap=document.getElementById('pdImageWrap'),main=document.getElementById('pdImage');if(!wrap||!main||wrap.dataset.galleryDone)return;var all=(window.state&&window.state.all)||[];var slug=(location.pathname.match(/\\/products\\/([^/?#]+)/)||[])[1];var state=all.find(function(p){return p.slug===slug||String(p.id)===slug;});if(!state||!state.id)return;wrap.dataset.galleryDone='1';fetch('/api/video?id='+encodeURIComponent(state.id)).then(function(r){return r.ok?r.blob():null;}).then(function(blob){if(blob){state.video=URL.createObjectURL(blob);}if(!window.productGallery)return;var items=window.productGallery(state);var bar=document.createElement('div');bar.style.cssText='display:flex;gap:6px;margin-top:8px;justify-content:center';items.forEach(function(it){var b=document.createElement('button');b.type='button';b.style.cssText='width:56px;height:56px;border:1px solid #e5ddcf;border-radius:6px;overflow:hidden;background:#fff;cursor:pointer;padding:0';if(it.type==='video'){var s=document.createElement('span');s.textContent='▶';s.style.fontSize='20px';b.appendChild(s);}else{var im=document.createElement('img');im.src=it.src;im.style.cssText='width:100%;height:100%;object-fit:cover';b.appendChild(im);}b.onclick=function(){if(it.type==='video'){var v=document.createElement('video');v.src=it.src;v.controls=true;v.autoplay=true;v.muted=true;v.loop=true;v.style.cssText='max-width:100%;max-height:100%';wrap.innerHTML='';wrap.appendChild(v);wrap.appendChild(bar);}else{main.src=it.src;main.style.objectPosition=it.crop||'center';}});bar.appendChild(b);});wrap.appendChild(bar);});}if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',enhance);}else{enhance();}setTimeout(enhance,1500);})();</script>`;
    return new HTMLRewriter()
      .on('body', { element(el) { el.append(galleryScript, { html: true }); } })
      .transform(buildMetaInjector({ title, description, image, canonical, jsonLd }).transform(assetResp));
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
    return buildMetaInjector({ title, description, image: '', canonical, jsonLd }).transform(assetResp);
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
    return buildMetaInjector({
      title: seo.title,
      description: seo.desc,
      image: '',
      canonical,
      jsonLd
    }).transform(assetResp);
  }

  return null; // Not a route needing Edge SEO; delegate to standard ASSETS
}

// ----------------------------------------------------------------
// 8. MAIN WORKER EXPORT
// ----------------------------------------------------------------
export default {
  async fetch(request, env, ctx) {
    // 0. Video/Shorts APIs — all blobs live in VIDEOS KV (separate from ORDERS_KV)
    const u0 = new URL(request.url);
    if (u0.pathname === '/api/enqueue-short' && request.method === 'POST') {
      const pass = request.headers.get('X-Admin-Password') || '';
      if (!env.ADMIN_PASSWORD || pass !== env.ADMIN_PASSWORD) return new Response('Unauthorized', { status: 401 });
      if (!env.VIDEOS) return new Response('Video store unavailable', { status: 503 });
      const id = (u0.searchParams.get('id') || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!id) return new Response('Missing id', { status: 400 });
      const blob = await request.arrayBuffer();
      await env.VIDEOS.put('short_blob:' + id, blob, { contentType: 'video/webm' });
      const meta = { id, title: u0.searchParams.get('title') || '', brand: u0.searchParams.get('brand') || '', slug: u0.searchParams.get('slug') || id, queuedAt: Date.now() };
      await env.VIDEOS.put('short_meta:' + id, JSON.stringify(meta));
      const queue = JSON.parse((await env.VIDEOS.get('short_queue')) || '[]');
      if (!queue.includes(id)) { queue.push(id); await env.VIDEOS.put('short_queue', JSON.stringify(queue)); }
      return Response.json({ ok: true, videoId: id });
    }
    if (u0.pathname === '/api/publish-next-short' && request.method === 'POST') {
      const pass = request.headers.get('X-Admin-Password') || '';
      if (!env.ADMIN_PASSWORD || pass !== env.ADMIN_PASSWORD) return new Response('Unauthorized', { status: 401 });
      if (!env.VIDEOS) return new Response('Video store unavailable', { status: 503 });
      const queue = JSON.parse((await env.VIDEOS.get('short_queue')) || '[]');
      const id = queue.shift();
      if (!id) return Response.json({ ok: false, error: 'Queue is empty' });
      await env.VIDEOS.put('short_queue', JSON.stringify(queue));
      const meta = JSON.parse((await env.VIDEOS.get('short_meta:' + id)) || '{}');
      return Response.json({ ok: true, videoId: id, title: meta.title || '' });
    }
    if (u0.pathname === '/api/video') {
      const id = (u0.searchParams.get('id') || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!id) return new Response('Missing id', { status: 400 });
      if (request.method === 'POST') {
        const pass = request.headers.get('X-Admin-Password') || '';
        if (!env.ADMIN_PASSWORD || pass !== env.ADMIN_PASSWORD)
          return new Response('Unauthorized', { status: 401 });
        if (!env.VIDEOS || typeof env.VIDEOS.put !== 'function')
          return new Response('Video store unavailable', { status: 503 });
        const body = await request.arrayBuffer();
        await env.VIDEOS.put('video:' + id, body, { contentType: 'video/webm' });
        return new Response('ok', { status: 200 });
      }
      if (request.method === 'GET') {
        if (!env.VIDEOS) return new Response('Not found', { status: 404 });
        // product video first, then auto-short blob
        let data = await env.VIDEOS.get('video:' + id, { type: 'arrayBuffer' });
        if (!data) data = await env.VIDEOS.get('short_blob:' + id, { type: 'arrayBuffer' });
        if (!data) return new Response('Not found', { status: 404 });
        return new Response(data, { headers: { 'Content-Type': 'video/webm', 'Cache-Control': 'public, max-age=86400' } });
      }
      return new Response('Method not allowed', { status: 405 });
    }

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
