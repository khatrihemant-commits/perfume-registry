import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';
import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';
// ================================================================
// PERFUMEREGISTRY — Edge SEO Pre-Renderer + IndexNow + ASSETS Routing
// ================================================================

const SITE_URL = 'https://www.perfumeregistry.com';
const legacyGuideTargets={
      '/guides/top-office-fragrances':'/guides/best-beginner-fragrances-for-men',
      '/guides/luxury-perfumes-under-50':'/guides/perfume-vs-cologne',
      '/guides/best-summer-colognes':'/guides/top-10-long-lasting-summer-colognes-men',
      '/es/guides/best-summer-colognes':'/es/guias/10-colonias-duraderas-de-verano-para-hombre',
      '/es/guias/best-summer-colognes':'/es/guias/10-colonias-duraderas-de-verano-para-hombre'
    };

const PRODUCTS_JSON_PATH = '/products.json';

// --- CATALOG CACHE ---
let catalogCache = { data: null, timestamp: 0 };
const CATALOG_CACHE_TTL = 300000;
let catalogLoadPromise = null;

// Index only the immutable asset snapshot already held by the catalog cache.
// Weak keys permit old snapshots to be collected after a TTL refresh. Preserve
// Array.find's first-match behavior if upstream ever supplies duplicate keys.
const catalogIndexes = new WeakMap();
function getCatalogIndexes(catalog) {
  let index = catalogIndexes.get(catalog);
  if (!index) {
    index = { byId: new Map(), bySlug: new Map() };
    for (const product of catalog) {
      const id = String(product.id);
      if (!index.byId.has(id)) index.byId.set(id, product);
      if (!index.bySlug.has(product.slug)) index.bySlug.set(product.slug, product);
    }
    catalogIndexes.set(catalog, index);
  }
  return index;
}

async function getCachedCatalog(env, request) {
  const now = Date.now();
  if (catalogCache.data && now - catalogCache.timestamp < CATALOG_CACHE_TTL) {
    return catalogCache.data;
  }
  // Coalesce cold/expired-cache requests within this isolate during a crawl.
  // Never serve stale catalog data or turn a real dependency failure into a 200.
  if (catalogLoadPromise) return catalogLoadPromise;
  catalogLoadPromise = (async () => {
    try {
      const url = new URL(PRODUCTS_JSON_PATH, request.url);
      const res = await env.ASSETS.fetch(new Request(url.toString(), { method: 'GET' }));
      if (!res.ok) { console.warn('catalog_unavailable', {reason:'asset_status',status:res.status}); return null; }
      const catalog = await res.json();
      if (!Array.isArray(catalog)) { console.warn('catalog_unavailable', {reason:'invalid_shape'}); return null; }
      catalogCache = { data: catalog, timestamp: Date.now() };
      return catalog;
    } catch (_) {
      console.warn('catalog_unavailable', {reason:'fetch_or_parse_failed'});
      return null;
    }
  })();
  try { return await catalogLoadPromise; }
  finally { catalogLoadPromise = null; }
}

// Reviewed historical identity only. Never add this record to purchasable inventory.
const BAD_HOMME_ARCHIVE = {
  id: '562425',
  slug: 'maison-alhambra-b-a-d-homme-eau-de-parfum-spray-3-4-oz',
  alias: 'maison-alhambra-b-a-d-homme-by-maison-alhambra-3-4-oz'
};
function unavailableBadHommePage(request, spanish) {
  const prefix=spanish?'/es/productos/':'/products/';
  const canonical=SITE_URL+prefix+BAD_HOMME_ARCHIVE.slug;
  const name='Maison Alhambra B.A.D Homme Eau de Parfum 3.4 oz';
  const title=spanish?'Producto no disponible':'Product unavailable';
  const description=spanish
    ? 'Este producto no está disponible en nuestro catálogo actual. Esta página conserva la referencia histórica del producto; no confirma que el fabricante lo haya descontinuado. No se puede comprar aquí y no tenemos una fecha confirmada de reposición.'
    : 'This product is not available in our current catalog. This page preserves its historical identity; it does not establish that the manufacturer has discontinued it. It cannot be purchased here, and we have no confirmed restock date.';
  const schema={'@context':'https://schema.org','@type':'Product','@id':canonical+'#product',url:canonical,name,sku:BAD_HOMME_ARCHIVE.id,brand:{'@type':'Brand',name:'Maison Alhambra'},description};
  const html=`<!doctype html><html lang="${spanish?'es':'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name} | ${title} | PerfumeRegistry</title><meta name="description" content="${escapeHtml(description)}"><link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="en" href="${SITE_URL}/products/${BAD_HOMME_ARCHIVE.slug}"><link rel="alternate" hreflang="es" href="${SITE_URL}/es/productos/${BAD_HOMME_ARCHIVE.slug}"><link rel="alternate" hreflang="x-default" href="${SITE_URL}/products/${BAD_HOMME_ARCHIVE.slug}"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\u003c')}</script><style>body{margin:0;background:#faf9f6;color:#222;font:18px/1.65 system-ui,sans-serif}header,main,footer{max-width:760px;margin:auto;padding:24px}main{min-height:50vh}h1{line-height:1.2}a{color:#283c2a}nav{display:flex;gap:24px;flex-wrap:wrap}.status{font-weight:700}</style></head><body><header><nav><a href="${spanish?'/es/':'/'}">PerfumeRegistry</a><a href="${SITE_URL}${spanish?'/products/':'/es/productos/'}${BAD_HOMME_ARCHIVE.slug}" lang="${spanish?'en':'es'}">${spanish?'English':'Español'}</a></nav></header><main><p>${spanish?'Referencia histórica del producto':'Historical product reference'}</p><h1>${name}</h1><p class="status">${title}</p><p>${description}</p><dl><dt>${spanish?'Marca':'Brand'}</dt><dd>Maison Alhambra</dd><dt>SKU</dt><dd>562425</dd><dt>${spanish?'Presentación histórica':'Historical format'}</dt><dd>Eau de Parfum, 3.4 oz</dd></dl><p><a href="${spanish?'/es/':'/'}">${spanish?'Explorar PerfumeRegistry':'Browse PerfumeRegistry'}</a></p></main><footer>PerfumeRegistry</footer></body></html>`;
  return new Response(request.method==='HEAD'?null:html,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':spanish?'es':'en','Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
}

// Exact retired URLs mapped to verified supplier IDs, never fuzzy name matches.
// Resolve against the current catalog so later title changes cannot create chains.
async function handleRetiredProductURL(request,env,path) {
  const match=path.match(/^\/(products|es\/productos|es\/products)\/([^/]+)\/?$/);
  if(!match)return null;
  if(!['GET','HEAD'].includes(request.method))return null;
  const catalog=await getCachedCatalog(env,request);
  if(!catalog)return publicPageError(request,503);
  // Numeric URLs are exact supplier IDs, not slugs or fuzzy name searches.
  // Resolve before locale/SSR dispatch so all supported route forms redirect once.
  if(/^\d+$/.test(match[2])) {
    const product=getCatalogIndexes(catalog).byId.get(match[2]);
    if(!product)return publicPageError(request,404);
    if(!/^[a-z0-9-]+$/.test(product.slug||'')||/^\d+$/.test(product.slug))return publicPageError(request,503);
    const prefix=match[1]==='products'?'/products/':'/es/productos/';
    return new Response(null,{status:301,headers:{Location:SITE_URL+prefix+product.slug+new URL(request.url).search,'Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
  }
  // Explicitly approved archive: only these two historical slugs, only when
  // the exact SKU is missing. Catalog failures still return 503 above.
  if(!getCatalogIndexes(catalog).byId.has(BAD_HOMME_ARCHIVE.id) &&
      [BAD_HOMME_ARCHIVE.slug,BAD_HOMME_ARCHIVE.alias].includes(match[2])) {
    const spanish=match[1]!=='products';
    const canonical=SITE_URL+(spanish?'/es/productos/':'/products/')+BAD_HOMME_ARCHIVE.slug;
    if(new URL(request.url).origin+path!==canonical) return new Response(null,{status:301,headers:{Location:canonical,'Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
    return unavailableBadHommePage(request,spanish);
  }
  if(catalog.some(p=>p.slug===match[2]))return null;
  let aliases;
  try {
    const asset=await env.ASSETS.fetch(new Request(new URL('/assets/product-url-aliases.json',request.url)));
    if(!asset.ok)return publicPageError(request,503);
    const data=await asset.json();
    if(data.version!==1||!data.aliases||typeof data.aliases!=='object')return publicPageError(request,503);
    aliases=data.aliases;
  }catch(_){return publicPageError(request,503);}
  const id=Object.hasOwn(aliases,match[2])?aliases[match[2]]:null;
  if(!id)return null;
  const product=getCatalogIndexes(catalog).byId.get(id);
  if(!product)return publicPageError(request,404);
  if(!/^[a-z0-9-]+$/.test(product.slug||''))return publicPageError(request,503);
  const prefix=match[1]==='products'?'/products/':'/es/productos/';
  return new Response(null,{status:301,headers:{Location:SITE_URL+prefix+product.slug,'Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
}

// --- 1. INDEXNOW ---
export function indexNowResponse(request, env) {
  const key = env.INDEXNOW_KEY;
  const url = new URL(request.url);
  if (!key || !/^[a-zA-Z0-9-]{8,128}$/.test(key) ||
      !['perfumeregistry.com', 'www.perfumeregistry.com'].includes(url.hostname) ||
      url.pathname !== `/${key}.txt`) return null;
  const headers = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response('Method Not Allowed', { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
  }
  return new Response(request.method === 'HEAD' ? null : key, { status: 200, headers });
}

// --- 2. ESCAPE HTML ---
function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// --- 3. CATALOG LOOKUP ---
function cleanProductName(brand,name,type='',size=''){
 const b=String(brand||'').trim();let n=String(name||b||'Fragrance').replace(/\s+/g,' ').trim();
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 if(b){const repeated=new RegExp('^(?:'+escape(b)+'\\s+){2,}','i');n=n.replace(repeated,b+' ');}
 n=n.replace(/\s*\(([^()]*)\)\s*$/,(all,variant)=>{const base=n.slice(0,n.lastIndexOf('(')).toLowerCase();const missing=variant.split(/[·|]/).map(x=>x.trim()).filter(x=>x&&!base.includes(x.toLowerCase()));return missing.length?' ('+missing.join(' · ')+')':'';});
 for(const part of [type,size].filter(Boolean)){const rx=new RegExp(escape(String(part)),'ig');let seen=false;n=n.replace(rx,m=>{if(seen)return '';seen=true;return m;});}
 if(b&&!(n.slice(0,b.length).toLowerCase()===b.toLowerCase()&&(n.length===b.length||!/[\p{L}\p{N}]/u.test(n.charAt(b.length))))&&!n.toLowerCase().endsWith(' by '+b.toLowerCase()))n=b+' '+n;
 return n.replace(/\s+/g,' ').replace(/\(\s*[·|]?\s*\)/g,'').trim().slice(0,120).trim();
}
function formatProductName(brand,name){return cleanProductName(brand,name);}

async function getProductBySlug(slug, env, request) {
  try {
    const catalog = await getCachedCatalog(env, request);
    if (!catalog) return null;
    const target = String(slug).toLowerCase();
    const found = catalog.find(p => {
      const pSlug = String(p.slug || p.id || '').toLowerCase();
      const pId = String(p.id || '').toLowerCase();
      return pSlug === target || pId === target;
    });
    return found || null;
  } catch (err) {
    console.warn('getProductBySlug error:', err);
    return null;
  }
}

// --- 4. BRAND HUBS ---
// generated-brand-hubs:start
const BRAND_HUBS = {
  "viktor-and-rolf": {
    "name": "Viktor & Rolf",
    "matchers": [
      "viktor & rolf"
    ],
    "tagline": "Compare Viktor & Rolf editions, sizes and packaging",
    "color": "#243344",
    "heading": "Viktor & Rolf Perfume & Cologne",
    "metaTitle": "Viktor & Rolf Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Viktor & Rolf fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Viktor &amp; Rolf fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Viktor &amp; Rolf fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Viktor &amp; Rolf website.</p><p><a href=\"/guides/viktor-rolf-perfume-questions-and-buying-guide\">Read the Viktor &amp; Rolf buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "boucheron": {
    "name": "Boucheron",
    "matchers": [
      "boucheron"
    ],
    "tagline": "Compare Boucheron editions, sizes and packaging",
    "color": "#243344",
    "heading": "Boucheron Perfume & Cologne",
    "metaTitle": "Boucheron Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Boucheron fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Boucheron fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Boucheron fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Boucheron website.</p><p><a href=\"/guides/boucheron-perfume-questions-and-buying-guide\">Read the Boucheron buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "jo-malone": {
    "name": "Jo Malone",
    "matchers": [
      "jo malone"
    ],
    "tagline": "Compare Jo Malone editions, sizes and packaging",
    "color": "#243344",
    "heading": "Jo Malone Perfume & Cologne",
    "metaTitle": "Jo Malone Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Jo Malone fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Jo Malone fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Jo Malone fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Jo Malone website.</p><p><a href=\"/guides/jo-malone-perfume-questions-and-buying-guide\">Read the Jo Malone buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "juicy-couture": {
    "name": "Juicy Couture",
    "matchers": [
      "juicy couture"
    ],
    "tagline": "Compare Juicy Couture editions, sizes and packaging",
    "color": "#243344",
    "heading": "Juicy Couture Perfume & Cologne",
    "metaTitle": "Juicy Couture Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Juicy Couture fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Juicy Couture fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Juicy Couture fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Juicy Couture website.</p><p><a href=\"/guides/juicy-couture-perfume-questions-and-buying-guide\">Read the Juicy Couture buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "lancome": {
    "name": "Lancome",
    "matchers": [
      "lancome"
    ],
    "tagline": "Compare Lancome editions, sizes and packaging",
    "color": "#243344",
    "heading": "Lancome Perfume & Cologne",
    "metaTitle": "Lancome Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Lancome fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Lancome fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Lancome fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Lancome website.</p><p><a href=\"/guides/lancome-perfume-questions-and-buying-guide\">Read the Lancome buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "parfums-de-marly": {
    "name": "Parfums de Marly",
    "matchers": [
      "parfums de marly"
    ],
    "tagline": "Compare Parfums de Marly editions, sizes and packaging",
    "color": "#243344",
    "heading": "Parfums de Marly Perfume & Cologne",
    "metaTitle": "Parfums de Marly Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Parfums de Marly fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Parfums de Marly fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Parfums de Marly fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Parfums de Marly website.</p><p><a href=\"/guides/parfums-de-marly-perfume-questions-and-buying-guide\">Read the Parfums de Marly buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "ralph-lauren": {
    "name": "Ralph Lauren",
    "matchers": [
      "ralph lauren"
    ],
    "tagline": "Compare Ralph Lauren editions, sizes and packaging",
    "color": "#243344",
    "heading": "Ralph Lauren Perfume & Cologne",
    "metaTitle": "Ralph Lauren Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Ralph Lauren fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Ralph Lauren fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Ralph Lauren fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Ralph Lauren website.</p><p><a href=\"/guides/ralph-lauren-perfume-questions-and-buying-guide\">Read the Ralph Lauren buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "nautica": {
    "name": "Nautica",
    "matchers": [
      "nautica"
    ],
    "tagline": "Compare Nautica editions, bottle sizes and packaging conditions",
    "color": "#17334c",
    "heading": "Nautica Perfume & Cologne",
    "metaTitle": "Nautica Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Nautica fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Nautica fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Nautica bottle</h2><p>A tester, unboxed bottle or gift set may be a separate listing. Similar names do not mean the products are interchangeable. PerfumeRegistry is an independent retailer, not the official Nautica website.</p><p><a href=\"/guides/nautica-perfume-questions-and-buying-guide\">Read the Nautica buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "cartier": {
    "name": "Cartier",
    "matchers": [
      "cartier"
    ],
    "tagline": "Compare Cartier collections, concentrations and bottle sizes",
    "color": "#701e27",
    "metaTitle": "Cartier Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Cartier perfume and cologne. Compare La Panthere, Baiser Vole, Declaration and Pasha by concentration, bottle size and condition before choosing.",
    "heading": "Cartier Perfume & Cologne",
    "introHtml": "<p>Looking for a Cartier perfume? Start with the collection name, then check the concentration and bottle size. La Panthere, Baiser Vole, Declaration and Pasha appear in our catalog in different versions. Compare the exact listing rather than choosing from the collection name alone.</p><h2>How to choose a Cartier fragrance</h2><p>Already know which fragrance you enjoy? Match the full label, including EDT, EDP or Parfum. Trying something new? Use our Cartier buying guide to explore the brand’s scent descriptions, then try the specific version where possible. A higher concentration label is not a promise of a fixed wear time, and a Sport or Noire edition is not interchangeable with the original.</p><h2>Compare the bottle, not just the price</h2><p>For a fair comparison, check the same fragrance, concentration, volume and packaging condition. A tester, unboxed bottle or gift set may be a separate listing. A larger bottle can cost less per ounce but still be the wrong first purchase if you are unsure of the scent. Check the product page and checkout for current price, availability and your order total.</p><h2>Shopping for Cartier fragrances outlet offers?</h2><p>Compare the actual item and total cost rather than assuming every listing has the same discount. PerfumeRegistry is a separate retailer, not Cartier’s official website or a Cartier operated outlet. Manufacturer boutique prices and policies are not our store terms. Read our shipping and returns policy before ordering, especially when choosing a tester or a gift.</p><p><a href=\"/guides/cartier-perfume-la-panthere-declaration-buying-guide\">Read the Cartier fragrance buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "tom-ford": {
    "name": "Tom Ford",
    "matchers": [
      "tom ford"
    ],
    "tagline": "Luxurious dark elegance for the modern icon",
    "color": "#1a1a1a",
    "heading": "Tom Ford Perfume & Cologne",
    "metaTitle": "Tom Ford Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Tom Ford perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Explore Tom Ford scent directions, collection labels, value, gender marketing, summer choices and compliment claims without guaranteed performance.</p><h2>Choosing your Tom Ford fragrance</h2><p>Check the full Tom Ford product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Tom Ford website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/tom-ford-perfume-scents-value-and-buying-guide\">Read the Tom Ford buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "versace": {
    "name": "Versace",
    "matchers": [
      "versace"
    ],
    "tagline": "Bold Italian glamour & Mediterranean passion",
    "color": "#C8A96A",
    "heading": "Versace Perfume & Cologne",
    "metaTitle": "Versace Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Versace perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Versace crystal editions, seasons and bottle checks. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Versace fragrance</h2><p>Check the full Versace product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Versace website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/versace-perfume-questions-and-buying-guide\">Read the Versace buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "chanel": {
    "name": "Chanel",
    "matchers": [
      "chanel"
    ],
    "tagline": "Timeless French elegance since 1909",
    "color": "#000000",
    "heading": "Chanel Perfume & Cologne",
    "metaTitle": "Chanel Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Chanel perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Chanel n°5, coco mademoiselle and format questions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Chanel fragrance</h2><p>Check the full Chanel product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Chanel website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/chanel-perfume-questions-and-buying-guide\">Read the Chanel buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "dior": {
    "name": "Dior",
    "matchers": [
      "dior",
      "christian dior"
    ],
    "tagline": "Modern luxury from the house of Dior",
    "color": "#1d1d1f",
    "heading": "Dior Perfume & Cologne",
    "metaTitle": "Dior Perfume & Cologne: Sauvage, Miss Dior & More | PerfumeRegistry",
    "metaDescription": "Shop listed Dior Sauvage, Miss Dior and other editions. Compare exact concentration, size, price and tester or retail packaging before choosing.",
    "introHtml": "<p>Compare Miss Dior editions, understand floral-source and ingredient claims, and choose an exact Dior bottle without wear-time or bestseller guarantees.</p><h2>Choosing your Dior fragrance</h2><p>Check the full Dior product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Dior website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/dior-perfume-miss-dior-versions-and-buying-guide\">Read the Dior buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "creed": {
    "name": "Creed",
    "matchers": [
      "creed"
    ],
    "tagline": "Niche masterpieces crafted since 1760",
    "color": "#2a3d2a",
    "heading": "Creed Perfume & Cologne",
    "metaTitle": "Creed Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Creed perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Eight practical Creed buying questions, answered from manufacturer descriptions and our catalog without wear-test or bestseller promises.</p><h2>Choosing your Creed fragrance</h2><p>Check the full Creed product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Creed website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/creed-aventus-scent-price-and-buying-guide\">Read the Creed buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "yves-saint-laurent": {
    "name": "Yves Saint Laurent",
    "matchers": [
      "yves saint laurent",
      "ysl"
    ],
    "tagline": "Daring, sensual, revolutionary scents",
    "color": "#4a0e0e",
    "heading": "Yves Saint Laurent Perfume & Cologne",
    "metaTitle": "Yves Saint Laurent Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Yves Saint Laurent perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Yves Saint Laurent libre, black opium and choosing a first bottle. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Yves Saint Laurent fragrance</h2><p>Check the full Yves Saint Laurent product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Yves Saint Laurent website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/yves-saint-laurent-perfume-questions-and-buying-guide\">Read the Yves Saint Laurent buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "armaf": {
    "name": "Armaf",
    "matchers": [
      "armaf"
    ],
    "tagline": "Luxury Oriental fragrance at unbeatable value",
    "color": "#6d4a1f",
    "heading": "Armaf Perfume & Cologne",
    "metaTitle": "Armaf Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Armaf perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Armaf club de nuit versions, comparisons and value. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Armaf fragrance</h2><p>Check the full Armaf product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Armaf website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/armaf-perfume-questions-and-buying-guide\">Read the Armaf buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "calvin-klein": {
    "name": "Calvin Klein",
    "matchers": [
      "calvin klein"
    ],
    "tagline": "Minimalist modern American classics",
    "color": "#1d1d1f",
    "heading": "Calvin Klein Perfume & Cologne",
    "metaTitle": "Calvin Klein Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Calvin Klein perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>A practical question-led guide to choosing, wearing and comparing Calvin Klein fragrances without bestseller or longevity promises.</p><h2>Choosing your Calvin Klein fragrance</h2><p>Check the full Calvin Klein product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Calvin Klein website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/calvin-klein-perfume-best-popular-beauty-guide\">Read the Calvin Klein buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "hugo-boss": {
    "name": "Hugo Boss",
    "matchers": [
      "hugo boss"
    ],
    "tagline": "Confident scents for the modern professional",
    "color": "#2b2b2b",
    "heading": "Hugo Boss Perfume & Cologne",
    "metaTitle": "Hugo Boss Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Hugo Boss perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Hugo Boss boss bottled, hugo and first-bottle questions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Hugo Boss fragrance</h2><p>Check the full Hugo Boss product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Hugo Boss website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/hugo-boss-perfume-questions-and-buying-guide\">Read the Hugo Boss buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "burberry": {
    "name": "Burberry",
    "matchers": [
      "burberry"
    ],
    "tagline": "Timeless British sophistication",
    "color": "#3b2f22",
    "heading": "Burberry Perfume & Cologne",
    "metaTitle": "Burberry Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Burberry perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Burberry goddess formats, her and everyday expectations. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Burberry fragrance</h2><p>Check the full Burberry product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Burberry website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/burberry-perfume-questions-and-buying-guide\">Read the Burberry buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "gucci": {
    "name": "Gucci",
    "matchers": [
      "gucci"
    ],
    "tagline": "Italian luxury with bold personality",
    "color": "#004225",
    "heading": "Gucci Perfume & Cologne",
    "metaTitle": "Gucci Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Gucci perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Gucci bloom, flora, guilty and collection choices. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Gucci fragrance</h2><p>Check the full Gucci product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Gucci website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/gucci-perfume-questions-and-buying-guide\">Read the Gucci buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "giorgio-armani": {
    "name": "Giorgio Armani",
    "matchers": [
      "giorgio armani",
      "armani"
    ],
    "tagline": "Elegant Italian craftsmanship",
    "color": "#1d1d1f",
    "heading": "Giorgio Armani Perfume & Cologne",
    "metaTitle": "Giorgio Armani Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Giorgio Armani perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Giorgio Armani acqua di giò versions and collection decisions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Giorgio Armani fragrance</h2><p>Check the full Giorgio Armani product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Giorgio Armani website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/giorgio-armani-perfume-questions-and-buying-guide\">Read the Giorgio Armani buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "paco-rabanne": {
    "name": "Paco Rabanne",
    "matchers": [
      "paco rabanne"
    ],
    "tagline": "Bold, metallic, unforgettable scents",
    "color": "#8c7853",
    "heading": "Paco Rabanne Perfume & Cologne",
    "metaTitle": "Paco Rabanne Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Paco Rabanne perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Paco Rabanne 1 million, rabanne names and sweetness questions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Paco Rabanne fragrance</h2><p>Check the full Paco Rabanne product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Paco Rabanne website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/paco-rabanne-perfume-questions-and-buying-guide\">Read the Paco Rabanne buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "dolce-gabbana": {
    "name": "Dolce & Gabbana",
    "matchers": [
      "dolce & gabbana",
      "dolce and gabbana",
      "dolce&gabbana",
      "d&g"
    ],
    "tagline": "Passionate Italian luxury and Mediterranean allure",
    "color": "#1a1a1a",
    "heading": "Dolce & Gabbana Perfume & Cologne",
    "metaTitle": "Dolce & Gabbana Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Dolce & Gabbana perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Dolce &amp; Gabbana light blue editions, the one and seasonal choices. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Dolce &amp; Gabbana fragrance</h2><p>Check the full Dolce &amp; Gabbana product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Dolce &amp; Gabbana website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/dolce-gabbana-perfume-questions-and-buying-guide\">Read the Dolce &amp; Gabbana buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "prada": {
    "name": "Prada",
    "matchers": [
      "prada"
    ],
    "tagline": "Avant-garde Italian elegance and sophisticated modern luxury",
    "color": "#000000",
    "heading": "Prada Perfume & Cologne",
    "metaTitle": "Prada Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Prada perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Prada paradoxe refills, versions and daily use. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Prada fragrance</h2><p>Check the full Prada product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Prada website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/prada-perfume-questions-and-buying-guide\">Read the Prada buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "bvlgari": {
    "name": "Bvlgari",
    "matchers": [
      "bvlgari",
      "bulgari"
    ],
    "tagline": "Opulent Roman jewelry craftsmanship captured in fragrance",
    "color": "#8c7853",
    "heading": "Bvlgari Perfume & Cologne",
    "metaTitle": "Bvlgari Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Bvlgari perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Bvlgari omnia, man and luxury comparisons. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Bvlgari fragrance</h2><p>Check the full Bvlgari product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Bvlgari website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/bvlgari-perfume-questions-and-buying-guide\">Read the Bvlgari buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "montblanc": {
    "name": "Montblanc",
    "matchers": [
      "montblanc",
      "mont blanc"
    ],
    "tagline": "Refined Swiss craftsmanship for the modern adventurer",
    "color": "#1d1d1f",
    "heading": "Montblanc Perfume & Cologne",
    "metaTitle": "Montblanc Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Montblanc perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Montblanc explorer, legend and accessible buying choices. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Montblanc fragrance</h2><p>Check the full Montblanc product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Montblanc website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/montblanc-perfume-questions-and-buying-guide\">Read the Montblanc buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "afnan": {
    "name": "Afnan",
    "matchers": [
      "afnan"
    ],
    "tagline": "Exquisite Middle Eastern craftsmanship and viral long-lasting scents",
    "color": "#6d4a1f",
    "heading": "Afnan Perfume & Cologne",
    "metaTitle": "Afnan Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Afnan perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Afnan 9pm, supremacy and resemblance questions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Afnan fragrance</h2><p>Check the full Afnan product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Afnan website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/afnan-perfume-questions-and-buying-guide\">Read the Afnan buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "lattafa": {
    "name": "Lattafa",
    "matchers": [
      "lattafa"
    ],
    "tagline": "Authentic Arabian luxury and beast-mode performance",
    "color": "#8b6b3f",
    "heading": "Lattafa Perfume & Cologne",
    "metaTitle": "Lattafa Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Lattafa perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Coffee and butterscotch or mango and citrus? Distinguish Ajayeb Dubai from Portrait before choosing.</p><h2>Choosing your Lattafa fragrance</h2><p>Check the full Lattafa product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Lattafa website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/lattafa-ajayeb-dubai-scent-price-guide\">Read the Lattafa buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "mancera": {
    "name": "Mancera",
    "matchers": [
      "mancera"
    ],
    "tagline": "Intense Parisian niche perfumery with oriental richness",
    "color": "#2b2b2b",
    "heading": "Mancera Perfume & Cologne",
    "metaTitle": "Mancera Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Mancera perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Mancera cedrat boisé, gourmands and performance claims. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Mancera fragrance</h2><p>Check the full Mancera product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Mancera website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/mancera-perfume-questions-and-buying-guide\">Read the Mancera buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "montale": {
    "name": "Montale",
    "matchers": [
      "montale"
    ],
    "tagline": "High-concentration Parisian Aoud and rare oriental essences",
    "color": "#1a1a1a",
    "heading": "Montale Perfume & Cologne",
    "metaTitle": "Montale Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Montale perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Montale intense café, aluminum bottles and wear questions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Montale fragrance</h2><p>Check the full Montale product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Montale website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/montale-perfume-questions-and-buying-guide\">Read the Montale buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "givenchy": {
    "name": "Givenchy",
    "matchers": [
      "givenchy"
    ],
    "tagline": "Aristocratic French chic and rebellious haute couture scents",
    "color": "#000000",
    "heading": "Givenchy Perfume & Cologne",
    "metaTitle": "Givenchy Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Givenchy perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Givenchy l’interdit, gentleman and modern versions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Givenchy fragrance</h2><p>Check the full Givenchy product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Givenchy website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/givenchy-perfume-questions-and-buying-guide\">Read the Givenchy buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "mfk": {
    "name": "Maison Francis Kurkdjian",
    "matchers": [
      "maison francis kurkdjian",
      "mfk",
      "kurkdjian",
      "baccarat rouge"
    ],
    "tagline": "Ultra-luxurious Parisian niche perfumery",
    "color": "#8c7853",
    "heading": "Maison Francis Kurkdjian Perfume & Cologne",
    "metaTitle": "Maison Francis Kurkdjian Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Maison Francis Kurkdjian perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Maison Francis Kurkdjian baccarat rouge versions, price and sampling. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Maison Francis Kurkdjian fragrance</h2><p>Check the full Maison Francis Kurkdjian product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Maison Francis Kurkdjian website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide\">Read the Maison Francis Kurkdjian buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "maison-francis-kurkdjian": {
    "name": "Maison Francis Kurkdjian",
    "matchers": [
      "maison francis kurkdjian",
      "mfk",
      "kurkdjian",
      "baccarat rouge"
    ],
    "tagline": "Ultra-luxurious Parisian niche perfumery",
    "color": "#8c7853",
    "heading": "Maison Francis Kurkdjian Perfume & Cologne",
    "metaTitle": "Maison Francis Kurkdjian Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Maison Francis Kurkdjian perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Maison Francis Kurkdjian baccarat rouge versions, price and sampling. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Maison Francis Kurkdjian fragrance</h2><p>Check the full Maison Francis Kurkdjian product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Maison Francis Kurkdjian website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide\">Read the Maison Francis Kurkdjian buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "carolina-herrera": {
    "name": "Carolina Herrera",
    "matchers": [
      "carolina herrera"
    ],
    "tagline": "Empowered Manhattan elegance and iconic modern allure",
    "color": "#2f1a24",
    "heading": "Carolina Herrera Perfume & Cologne",
    "metaTitle": "Carolina Herrera Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Carolina Herrera perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Carolina Herrera good girl editions, bottles and gifting. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Carolina Herrera fragrance</h2><p>Check the full Carolina Herrera product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Carolina Herrera website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/carolina-herrera-perfume-questions-and-buying-guide\">Read the Carolina Herrera buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "demeter": {
    "name": "Demeter",
    "matchers": [
      "demeter"
    ],
    "tagline": "The Demeter catalog includes named scents such as Pomegranate, Vanilla Cake Batter and Cotton Candy. Start with the exact product title: a Cologne Spray listing and its tester condition tell you more about the purchase than a scent name alone.",
    "color": "#1d1d1f",
    "heading": "Demeter Perfume & Cologne",
    "metaTitle": "Demeter Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Demeter fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>The Demeter catalog includes named scents such as Pomegranate, Vanilla Cake Batter and Cotton Candy. Start with the exact product title: a Cologne Spray listing and its tester condition tell you more about the purchase than a scent name alone.</p><h2>Compare Demeter bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Demeter website.</p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "al-haramain": {
    "name": "Al Haramain",
    "matchers": [
      "al haramain"
    ],
    "tagline": "Al Haramain listings include L'aventure and several Amber Oud editions. Gold Edition and Tobacco Edition are separate named products; compare the complete label, concentration and size rather than buying from the words Amber Oud alone.",
    "color": "#1d1d1f",
    "heading": "Al Haramain Perfume & Cologne",
    "metaTitle": "Al Haramain Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Al Haramain fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>Al Haramain listings include L&#39;aventure and several Amber Oud editions. Gold Edition and Tobacco Edition are separate named products; compare the complete label, concentration and size rather than buying from the words Amber Oud alone.</p><h2>Compare Al Haramain bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Al Haramain website.</p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "fragluxe": {
    "name": "Fragluxe",
    "matchers": [
      "fragluxe"
    ],
    "tagline": "Fragluxe products here include CUBA Black, CUBA Brown and Lovely One listings. CUBA Black appears as an EDT, a miniature and a body spray, so check the format before comparing prices or replacing a bottle.",
    "color": "#1d1d1f",
    "heading": "Fragluxe Perfume & Cologne",
    "metaTitle": "Fragluxe Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Fragluxe fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>Fragluxe products here include CUBA Black, CUBA Brown and Lovely One listings. CUBA Black appears as an EDT, a miniature and a body spray, so check the format before comparing prices or replacing a bottle.</p><h2>Compare Fragluxe bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Fragluxe website.</p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "maison-alhambra": {
    "name": "Maison Alhambra",
    "matchers": [
      "maison alhambra"
    ],
    "tagline": "Compare Maison Alhambra by its full product name and edition. Our catalog includes Monocline 05 Eau De Essence and Coastal Pour Femme, with separate packaging conditions for some listings. Similar naming or bottle styling is not proof that two fragrances share a formula.",
    "color": "#1d1d1f",
    "heading": "Maison Alhambra Perfume & Cologne",
    "metaTitle": "Maison Alhambra Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Maison Alhambra fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>Compare Maison Alhambra by its full product name and edition. Our catalog includes Monocline 05 Eau De Essence and Coastal Pour Femme, with separate packaging conditions for some listings. Similar naming or bottle styling is not proof that two fragrances share a formula.</p><h2>Compare Maison Alhambra bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Maison Alhambra website.</p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "rasasi": {
    "name": "Rasasi",
    "matchers": [
      "rasasi"
    ],
    "tagline": "Rasasi shoppers can compare Entebaa, Hawas and Tobacco Blaze listings in this collection. Hawas Ice, Black, Fire and Elixir are distinct edition names, not interchangeable descriptions of one bottle. Check the exact edition and volume before ordering.",
    "color": "#1d1d1f",
    "heading": "Rasasi Perfume & Cologne",
    "metaTitle": "Rasasi Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Rasasi fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>Rasasi shoppers can compare Entebaa, Hawas and Tobacco Blaze listings in this collection. Hawas Ice, Black, Fire and Elixir are distinct edition names, not interchangeable descriptions of one bottle. Check the exact edition and volume before ordering.</p><h2>Compare Rasasi bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Rasasi website.</p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "hermes": {
    "name": "Hermes",
    "matchers": [
      "hermes",
      "hermès"
    ],
    "tagline": "Explore Hermès listings by the full collection name and format. Terre D’Hermes, H24 and Caleche entries should be compared as specific products, not one brand-wide scent. Use our detailed Hermès guide for sourced collection comparisons, then check the exact bottle page before ordering.",
    "color": "#1d1d1f",
    "heading": "Hermès Perfume & Cologne",
    "metaTitle": "Hermès Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Hermès fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>Explore Hermès listings by the full collection name and format. Terre D’Hermes, H24 and Caleche entries should be compared as specific products, not one brand-wide scent. Use our detailed Hermès guide for sourced collection comparisons, then check the exact bottle page before ordering.</p><h2>Compare Hermès bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Hermès website.</p><p><a href=\"/guides/hermes-perfume-terre-h24-barenia-buying-guide\">Read the Hermes fragrance buying guide</a></p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "guess": {
    "name": "Guess",
    "matchers": [
      "guess"
    ],
    "tagline": "Guess listings include Seductive EDT, fragrance mist, deodorant and body spray formats, alongside named editions such as Homme Blue and Homme Noir. Choose the full name and format first so a familiar collection name does not lead you to a different product.",
    "color": "#1d1d1f",
    "heading": "Guess Perfume & Cologne",
    "metaTitle": "Guess Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Guess fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>Guess listings include Seductive EDT, fragrance mist, deodorant and body spray formats, alongside named editions such as Homme Blue and Homme Noir. Choose the full name and format first so a familiar collection name does not lead you to a different product.</p><h2>Compare Guess bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Guess website.</p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  }
};
// generated-brand-hubs:end

// --- 5. CATEGORY SEO ---
// generated-category-seo:start
const CATEGORY_SEO = {
  "mens-cologne": {
    "title": "Discount Men's Cologne & Fragrances Sale | PerfumeRegistry",
    "desc": "Shop authentic designer cologne for men at outlet prices. Browse top brands including Versace, Tom Ford, Hugo Boss, and Calvin Klein with free shipping on orders of $50 or more.",
    "heading": "Men's Designer Colognes & Fragrances"
  },
  "womens-perfume": {
    "title": "Discount Women's Perfume & Fragrances | PerfumeRegistry",
    "desc": "Discover luxury women's perfumes at outlet prices. Find top designer scents from Chanel, Yves Saint Laurent, Gucci, and Dolce & Gabbana.",
    "heading": "Women's Designer Perfumes & Fragrances"
  },
  "unisex-fragrances": {
    "title": "Unisex Fragrances & Niche Perfumes | PerfumeRegistry",
    "desc": "Browse premium unisex fragrances and niche perfumes at discount outlet prices. Free shipping on orders of $50 or more.",
    "heading": "Unisex & Niche Fragrances"
  },
  "gift-sets": {
    "title": "Designer Fragrance Gift Sets on Sale | PerfumeRegistry",
    "desc": "Buy authentic perfume and cologne gift sets at outlet prices. Perfect gifts for men and women with free shipping on orders of $50 or more.",
    "heading": "Designer Fragrance Gift Sets"
  }
};
// generated-category-seo:end

function availabilityPresentation(product, spanish=false) {
 let status=product.availability;
 if(!status||status==='unknown')status=product.in_stock===true?'in_stock':product.in_stock===false?'out_of_stock':
  product.orderable!==false&&product.active!==false&&product.status!=='archived'&&product.id&&product.slug&&Number(product.price)>0?'in_stock':'unknown';
 const statuses={in_stock:'InStock',out_of_stock:'OutOfStock',pre_order:'PreOrder',backorder:'BackOrder'};
 const labels=spanish?{in_stock:'En stock según el catálogo.',out_of_stock:'Agotado según el catálogo.',pre_order:'Pedido anticipado según el catálogo.',backorder:'Pendiente de reposición según el catálogo.'}:{in_stock:'Catalog status: in stock.',out_of_stock:'Catalog status: out of stock.',pre_order:'Catalog status: preorder.',backorder:'Catalog status: backorder.'};
 const known=Object.hasOwn(statuses,status);
 return {schema:known?'https://schema.org/'+statuses[status]:null,
  text:(known?labels[status]:spanish?'Disponibilidad no verificada.':'Availability not verified.')+' '+(spanish?'Confirma la disponibilidad antes de pedir.':'Confirm availability before ordering.')};
}

// --- 6. HTMLRewriter — COMBINED META + GALLERY ---
function buildCombinedInjector(product, { title, description, image, canonical, jsonLd, brandFaqs }) {
  const productId = String(product.id || '');
  return new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(title); } })
    .on('meta[name="description"]', { element(el) { el.setAttribute('content', description); } })
    .on('meta[property="og:type"]', { element(el) { el.setAttribute('content', productId ? 'product' : 'website'); } })
    .on('meta[property="og:title"]', { element(el) { el.setAttribute('content', title); } })
    .on('meta[property="og:description"]', { element(el) { el.setAttribute('content', description); } })
    .on('meta[property="og:url"]', { element(el) { el.setAttribute('content', canonical); } })
    .on('meta[property="og:image"]', { element(el) { if (image) el.setAttribute('content', image); } })
    .on('link[rel="canonical"]', { element(el) { el.setAttribute('href', canonical); } })
    .on('#ldDynamic', { element(el) { if(product?.id&&!image){el.remove();return;} if (jsonLd) el.setInnerContent(JSON.stringify(jsonLd), { html: true }); } })
    .on('#brandFaq', { element(el) {
      if (brandFaqs) el.setInnerContent('<h2>Frequently Asked Questions</h2>' + brandFaqs.map(([q,a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join(''), { html: true });
    } })
    .on('#productVideoSlot', { element(el) { if (productId) el.remove(); } })
    .on('script[src^="/assets/product-gallery.js"]', { element(el) { if (productId) el.remove(); } })
    .on('#pdImageWrap', { element(el) { if (productId) el.after(`<div id="productVideoSlot" data-product-id="${escapeHtml(productId)}" hidden></div>`, { html: true }); } })
    .on('script[src="/assets/app-v2.js"]', { element(el) { if (productId) el.before('<script src="/assets/product-gallery.js?v=price-free-1"></script>', { html: true }); } });
}

// --- 7. PRE-RENDER HANDLER ---
async function handleEdgeSEO(request, env, url) {
  const originalPath = url.pathname;
  let lookupPath = originalPath;
  if (lookupPath.startsWith('/es/productos/')) lookupPath = lookupPath.replace('/es/productos/', '/products/');
  if (lookupPath.startsWith('/es/products/')) {
    lookupPath = lookupPath.replace('/es/products/', '/products/');
  }

  const parts = lookupPath.split('/').filter(Boolean);
  const canonical = `${SITE_URL}${originalPath}`;

  // --- Product Detail ---
  if (parts[0] === 'products' && parts[1]) {
    const catalog = await getCachedCatalog(env, request);
    if (!catalog) return publicPageError(request,503);
    const product = getCatalogIndexes(catalog).bySlug.get(parts[1]);
    if (!product) return publicPageError(request,404);

    const productName = formatProductName(product.brand, product.name);
    const size = String(product.size || '').trim();
    const displayName = cleanProductName(product.brand,productName,product.type,size);
    const title = `${displayName} | PerfumeRegistry`;
    const description = `Shop ${displayName}. Compare the listed size, concentration, packaging condition and current price at PerfumeRegistry.`;
    const image = product.image&&!/noimage|placeholder|\/assets\/logo/i.test(product.image)?product.image:'';
    const jsonLd = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": displayName,
      "image": image ? [image] : [],
      "description": productDescription(product),
      ...(product.id != null && String(product.id).trim() && String(product.id).trim().length <= 50 ? { sku: String(product.id).trim() } : {}),
      ...(product.mpn != null && String(product.mpn).trim() && String(product.mpn).trim().length <= 70 ? { mpn: String(product.mpn).trim() } : {}),
      "brand": { "@type": "Brand", "name": product.brand || "PerfumeRegistry" },
      "offers": {
        "shippingDetails": {"@type":"OfferShippingDetails", "shippingDestination":{"@type":"DefinedRegion","addressCountry":"US"}, "shippingRate":{"@type":"MonetaryAmount","value":retailPrice(product.price)>=50?"0.00":"7.95","currency":"USD"}, "deliveryTime":{"@type":"ShippingDeliveryTime","handlingTime":{"@type":"QuantitativeValue","minValue":1,"maxValue":2,"unitCode":"DAY"},"transitTime":{"@type":"QuantitativeValue","minValue":3,"maxValue":5,"unitCode":"DAY"}}, "shippingSettingsLink":`${SITE_URL}/shipping-and-returns`},
        "hasMerchantReturnPolicy": {"@type":"MerchantReturnPolicy","applicableCountry":"US","returnPolicyCategory":"https://schema.org/MerchantReturnFiniteReturnWindow","merchantReturnDays":30,"returnMethod":"https://schema.org/ReturnByMail","returnFees":"https://schema.org/ReturnFeesCustomerResponsibility","merchantReturnLink":`${SITE_URL}/shipping-and-returns`},
        "@type": "Offer", "url": canonical, "priceCurrency": "USD", "price": retailPrice(product.price).toFixed(2), "priceValidUntil": "2027-12-31", "validFrom": product.offer_valid_from || "2026-11-07", "itemCondition": "https://schema.org/NewCondition", ...(availabilityPresentation(product).schema?{availability:availabilityPresentation(product).schema}:{}), "seller": { "@id": "https://www.perfumeregistry.com/#store" } }
    };

    const assetRequest = new Request(`${SITE_URL}${lookupPath}`, { method: 'GET' });
    const assetResp = await env.ASSETS.fetch(assetRequest);
    if (!assetResp.ok) return assetResp;

    const transformed = activateEnglishView(buildCombinedInjector(product, { title, description, image, canonical, jsonLd }).transform(assetResp), "product", {product});
    const headers = new Headers(transformed.headers);
    headers.set('Content-Type', 'text/html; charset=utf-8');
    headers.set('Cache-Control', 'no-store, private, max-age=0');
    headers.set('CDN-Cache-Control', 'no-store');
    headers.set('X-Edge-SEO', 'no-store');
    return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
  }

  // --- Brand Hub ---
  if (parts[0] === 'brand' && parts[1]) {
    const hubSlug=({'mont-blanc':'montblanc','dolce-and-gabbana':'dolce-gabbana','mfk':'maison-francis-kurkdjian'})[parts[1]]||parts[1];
    const hub = BRAND_HUBS[hubSlug];
    if (!hub) return null;
    const title = hub.metaTitle || `Discount ${hub.name} Perfume & Cologne — Authentic Outlet Prices | PerfumeRegistry`;
    const description = hub.metaDescription || `Shop authentic ${hub.name} fragrances at discount outlet prices. ${hub.tagline}. Free shipping on orders of $50 or more at PerfumeRegistry.`;
    const jsonLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": "Brands", "item": `${SITE_URL}/shop` },
      { "@type": "ListItem", "position": 3, "name": hub.name, "item": canonical }
    ]};

    const assetResp = await env.ASSETS.fetch(request);
    if (!assetResp.ok) return assetResp;

    const brandFaqs = BRAND_FAQS[hubSlug];
    const schema = brandFaqs ? {'@context': 'https://schema.org', '@graph': [jsonLd, {'@type':'FAQPage', mainEntity: brandFaqs.map(([q,a]) => ({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}]} : jsonLd;
    const catalog=await getCachedCatalog(env,request);
    if(!catalog)return publicPageError(request,503);
    const items=catalog.filter(p=>(hub.matchers||[hub.name]).some(m=>String(p.brand||'').toLowerCase()===m.toLowerCase()));
    if(schema['@graph'])schema['@graph'].push({'@type':'CollectionPage',url:canonical,name:hub.heading || hub.name,inLanguage:'en',mainEntity:{'@type':'ItemList',numberOfItems:items.length,itemListElement:items.map((p,i)=>({'@type':'ListItem',position:i+1,name:formatProductName(p.brand,p.name),url:SITE_URL+'/products/'+p.slug}))}});
    const links=items.map((p,i)=>'<li><a href="/products/'+escapeHtml(p.slug)+'" style="display:block;text-decoration:none;color:inherit;border:1px solid #dedbd5;padding:12px;border-radius:8px">'+(p.image&&!/noimage|placeholder/i.test(p.image)?'<img src="'+escapeHtml(p.image)+'" alt="'+escapeHtml(formatProductName(p.brand,p.name))+'" width="180" height="180" loading="'+(i<4?'eager':'lazy')+'" style="width:100%;height:150px;object-fit:contain">':'<span>Product photo unavailable</span>')+'<span style="display:block">'+escapeHtml(formatProductName(p.brand,p.name))+'</span><strong>$'+retailPrice(p.price).toFixed(2)+'</strong></a></li>').join('');
    const intro='Compare '+hub.name+' fragrances by exact edition, concentration, size and packaging. Select a listing to check its current price and condition.';
    const shopping='<section class="catalog-discovery"><p>'+escapeHtml(intro)+'</p><ul class="catalog-discovery__products" data-brand-shopping-grid style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;list-style:none;padding:0">'+links+'</ul></section><div class="brand-editorial" data-brand-long-copy>'+(hub.introHtml||'')+'</div><p><a href="/es/marca/'+escapeHtml(hubSlug)+'" lang="es" hreflang="es">Leer en español</a> · <a href="/catalog/page/1">Browse the complete catalog</a> · <a href="/shop#noteFilterPills">Explore scent-note filters</a></p>';
    const transformed = activateEnglishView(buildCombinedInjector({ id: '' }, { title, description, image: '', canonical, jsonLd: schema, brandFaqs }).transform(assetResp), 'brand', {heading:hub.heading || hub.name+' Fragrances',hero:shopping});
    const headers = new Headers(transformed.headers);
    headers.set('Content-Type', 'text/html; charset=utf-8');
    headers.set('Cache-Control', 'no-store, private, max-age=0');
    headers.set('CDN-Cache-Control', 'no-store');
    headers.set('X-Edge-SEO', 'no-store');
    return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
  }

  // --- Shop Category ---
  if (parts[0] === 'shop' && parts[1] && CATEGORY_SEO[parts[1]]) {
    const seo = CATEGORY_SEO[parts[1]];
    const jsonLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": "Shop", "item": `${SITE_URL}/shop` },
      { "@type": "ListItem", "position": 3, "name": seo.heading || seo.title.split(' |')[0], "item": canonical }
    ]};

    const assetResp = await env.ASSETS.fetch(request);
    if (!assetResp.ok) return assetResp;

    const catalog=await getCachedCatalog(env,request);
    if(!catalog)return publicPageError(request,503);
    const category=({'mens-cologne':'mens','womens-perfume':'womens','unisex-fragrances':'unisex','gift-sets':'gift-sets'})[parts[1]];
    const links=catalog.filter(p=>p.category===category).slice(0,12).map(p=>'<a href="/products/'+escapeHtml(p.slug)+'">'+escapeHtml(formatProductName(p.brand,p.name))+'</a>').join(' · ');
    const transformed = activateEnglishView(buildCombinedInjector({ id: '' }, { title: seo.title, description: seo.desc, image: '', canonical, jsonLd }).transform(assetResp), 'shop', {heading:seo.heading || seo.title.split(' |')[0],links,advice:CATEGORY_ADVICE[parts[1]],advicePath:'/shop/'+parts[1]});
    const headers = new Headers(transformed.headers);
    headers.set('Content-Type', 'text/html; charset=utf-8');
    headers.set('Cache-Control', 'no-store, private, max-age=0');
    headers.set('CDN-Cache-Control', 'no-store');
    headers.set('X-Edge-SEO', 'no-store');
    return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
  }

  return null;
}

// Initial route content is identical for people and crawlers. Keep inactive SPA
// sections intact (but hidden) so client-side navigation remains reversible.
  function retailPrice(value){const n=Number(value);if(!Number.isFinite(n)||n<=0)throw new Error('Invalid catalog price');return Number((n*(n<30?1.5:1.35)).toFixed(2));}
  // Exact reviewed original-9PM EDP listings only; never match Elixir or other flankers.
  function reviewedProduct(p, language='en') {
    const variants={
      'afnan-9pm-eau-de-parfum-spray-unisex-3-4-oz':{id:'560304',size:'3.4 oz'},
      'afnan-9pm-eau-de-parfum-spray-unisex-5-07-oz':{id:'568063',size:'5.07 oz'}
    };
    const v=variants[p.slug];if(!v||String(p.id)!==v.id)return null;
    const es=language==='es';
    const description=es?
      'Afnan 9PM Eau de Parfum, '+v.size+'. Esta ficha corresponde al 9PM original en espray EDP, no a 9PM Elixir Intense ni a un set. Afnan describe su perfil como especiado y frutal. Su lista de notas indica bergamota, lavandín, canela y manzana en la salida; muguete y flor de azahar en el corazón; y pachulí, ámbar, vainilla y haba tonka en el fondo. Son notas publicadas por la marca, no un análisis de ingredientes ni una prueba de uso nuestra. La página de referencia del fabricante presenta el frasco de 100 ml; la cantidad de esta compra es la indicada en este título: '+v.size+'. Compara el tamaño y el precio de la versión exacta. Afnan presenta 9PM como Pour Homme, mientras nuestro catálogo clasifica estas fichas como unisex; esa etiqueta comercial no determina quién puede disfrutarlo. Si te atraen las descripciones de fruta, especias y vainilla, puede ser una opción para probar, sin garantizar duración, proyección ni cumplidos. No hemos realizado pruebas comparativas de uso. Consulta el estado del envase en la ficha y no presupongas precinto, tapón ni extras de regalo. Revisa el total, los gastos de envío y las condiciones de devolución antes de pedir.':
      'Afnan 9PM Eau de Parfum, '+v.size+'. This listing is the original 9PM EDP spray, not 9PM Elixir Intense or a gift set. Afnan describes its profile as spicy and fruity. The brand’s published note list names bergamot, lavandin, cinnamon and apple at the top; muguet and orange blossom in the heart; and patchouli, amber, vanilla and tonka bean in the base. These are manufacturer-described notes, not an ingredient analysis or our own wear-test results. The manufacturer reference presents a 100 ml bottle; the quantity purchased here is the size stated in this listing: '+v.size+'. Compare the exact size and price rather than assuming every 9PM offer is the same bottle. Afnan presents 9PM as Pour Homme, while our catalog classifies these listings as unisex; that shopping label does not determine who can enjoy the fragrance. If fruit, spice and vanilla descriptions appeal, it may be worth trying, without a promise of longevity, projection or compliments. We have not conducted comparative wear tests. Check the listed packaging condition rather than assuming a seal, cap or gift extras. Review your total, delivery charges and return terms before ordering.';
    return {description,sourceUrl:'https://my.afnan.com/products/9-pm',sourceLabel:es?'Fuente: Afnan, 9 PM; lista de notas del fabricante, no pruebas de duración':'Source: Afnan, 9 PM; manufacturer note list, not wear-time evidence'};
  }
  function productDescription(p, language='en') {
    const reviewed=reviewedProduct(p,language);if(reviewed)return reviewed.description;
    const es=language==='es',name=String(p.name||p.title||(es?'Fragancia':'Fragrance'));
    const parts=[name+'.'];
    if(p.brand)parts.push((es?'Marca: ':'Brand: ')+p.brand+'.');
    if(p.size&&!name.toLowerCase().includes(String(p.size).toLowerCase()))parts.push((es?'Tamaño: ':'Size: ')+p.size+'.');
    if(p.type&&!name.toLowerCase().includes(String(p.type).toLowerCase()))parts.push((es?'Presentación: ':'Format: ')+p.type+'.');
    return parts.join(' ');
  }
  // Condition is displayed once next to the purchase controls, not repeated in copy/FAQs.
  function productCondition(p,language='en'){
    const es=language==='es',identity=[p.slug,p.name,p.type].join(' ');
    if(/tester|probador/i.test(identity))return es?'Estado: tester. El embalaje y el tapón pueden variar.':'Condition: tester. Packaging and cap may vary.';
    if(/unboxed|sin.caja/i.test(identity))return es?'Estado: sin caja.':'Condition: unboxed.';
    if(/gift.set|estuche/i.test(identity))return es?'Presentación: set de regalo con los componentes indicados en el título.':'Format: gift set with the components listed in the title.';
    return '';
  }
  function productFAQ(p,language='en'){
    return language==='es'?[
      ['¿Cómo se envía mi pedido?','Envío estándar gratuito en EE. UU. a partir de $50; $7.95 para pedidos inferiores. Preparación: 1 a 2 días laborables. Transporte: 3 a 5 días laborables.'],
      ['¿Puedo devolver mi pedido?','Puedes devolver artículos sin abrir durante los 30 días siguientes a la entrega. El cliente paga el envío de devolución. Escribe a support@perfumeregistry.com para iniciar la devolución.'],
      ['¿Cómo debo guardar esta fragancia?','Guárdala en posición vertical en un lugar fresco y oscuro, lejos del sol directo y de la humedad del baño.']
    ]:[
      ['How is my order shipped?','Free standard US shipping on orders of $50 or more; $7.95 below $50. Handling: 1–2 business days. Transit: 3–5 business days.'],
      ['Can I return my order?','Unopened items can be returned within 30 days of delivery. Customer pays return postage. Contact support@perfumeregistry.com to start a return.'],
      ['How should I store this fragrance?','Store upright in a cool, dark place away from direct sunlight and bathroom humidity.']
    ];
  }

function activateEnglishView(response, view, {heading, hero, product, links, advice, advicePath} = {}) {
  const rewriter = new HTMLRewriter()
    .on('html', {element(el) {el.setAttribute('lang', 'en');}})
    .on('body', {element(el) {el.setAttribute('data-ssr-route','');}})
    .on('#spanishNotice', {element(el) {el.remove();}})
    .on('main > section[data-view]', {element(el) {
      if (el.getAttribute('data-view') === view) {el.removeAttribute('hidden');el.removeAttribute('inert');el.removeAttribute('aria-hidden');}
      else {el.setAttribute('hidden', '');el.setAttribute('inert','');el.setAttribute('aria-hidden', 'true');}
    }});
  if (view === 'product' && product) {
    const name = formatProductName(product.brand, product.name);
    rewriter.on('#pdCondition, #pdFaqAccordion',{element(el){el.remove();}})
      .on('#pdSize',{element(el){const condition=productCondition(product);if(condition)el.after('<p id="pdCondition">'+escapeHtml(condition)+'</p>',{html:true});}})
      .on('#pdRelatedSection',{element(el){el.before('<section id="pdFaqAccordion"><h2>Frequently Asked Questions</h2>'+productFAQ(product).map(([q,a])=>'<details><summary>'+escapeHtml(q)+'</summary><p>'+escapeHtml(a)+'</p></details>').join('')+'</section>',{html:true});}})
      .on('#pdName' , {element(el) {el.setInnerContent(name);}})
      .on('#pdBrand', {element(el) {el.setInnerContent(product.brand || 'PerfumeRegistry');}})
      .on('#pdSize', {element(el) {el.setInnerContent([product.type,product.size].filter(Boolean).join(' · '));}})
      .on('#pdPrice', {element(el) {el.setInnerContent('$'+retailPrice(product.price).toFixed(2));}})
      .on('#pdAvailability', {element(el) {el.remove();}})
      .on('#pdPrice', {element(el) {el.after('<p id="pdAvailability">'+escapeHtml(availabilityPresentation(product).text)+'</p>',{html:true});}})
      .on('#pdDesc', {element(el) {el.setInnerContent(productDescription(product));const ref=reviewedProduct(product);if(ref)el.after('<p id="pdEditorialSource"><a href="'+escapeHtml(ref.sourceUrl)+'">'+escapeHtml(ref.sourceLabel)+'</a></p>',{html:true});}})
      .on('#pdImage', {element(el) {if(product.image&&!/noimage|placeholder|\/assets\/logo/i.test(product.image))el.setAttribute('src',product.image);else{el.replace('<p id="pdImage">Product photo unavailable</p>',{html:true});return;}el.setAttribute('alt',name);}})
      .on('#pdBreadcrumb', {element(el) {el.setInnerContent('<a href="/shop">Shop</a> / '+escapeHtml(name), {html:true});}});
  }
  if (view === 'brand') rewriter.on('#brandHeroWrap', {element(el) {el.setInnerContent('<h1>'+escapeHtml(heading)+'</h1>'+(hero || ''),{html:true});}});
  if (view === 'shop' && heading) rewriter.on('#shopTitle', {element(el) {el.setInnerContent(heading);}});
  if (view === 'guides') rewriter.on('main', {element(el) {el.append('<section id="view-guides" data-view="guides"><h1>Fragrance Buying Guides</h1><nav aria-label="Fragrance guides">'+(links||'')+'</nav></section>',{html:true});}});
  const note=advice || (product && PRODUCT_BUYING_NOTES[product.slug]);
  if(note)rewriter.on('#view-'+view,{element(el){el.append('<section data-buying-advice data-advice-path="'+escapeHtml(advicePath || '/products/'+product.slug)+'"><h2>Before you choose</h2><p>'+escapeHtml(note)+'</p></section>',{html:true});}});
  if (links && view !== 'guides') rewriter.on('#view-'+view, {element(el) {el.append('<nav data-initial-route-links'+((view==='shop'||view==='brand')?' class="catalog-discovery"':'')+' aria-label="Browse this collection">'+links+'</nav>',{html:true});}});
  const transformed = rewriter.transform(response);
  transformed.headers.delete('content-length');transformed.headers.delete('etag');
  transformed.headers.set('Content-Language','en');
  return transformed;
}

const ENGLISH_PAGES = {
  '/': ['home','PerfumeRegistry — Authentic Designer Perfumes & Colognes at Outlet Prices'],
  '/shop': ['shop','Shop Authentic Designer Fragrances | PerfumeRegistry'],
  '/guides': ['guides','Fragrance Buying Guides | PerfumeRegistry'],
  '/about-us': ['about','About Us | PerfumeRegistry'],
  '/faq': ['faq','Frequently Asked Questions | PerfumeRegistry'],
  '/privacy': ['privacy','Privacy Policy | PerfumeRegistry'],
  '/terms': ['terms','Terms of Service | PerfumeRegistry'],
  '/shipping-and-returns': ['shipping-returns','Shipping & Return Policies | PerfumeRegistry'],
  '/track-order': ['track','Track Your Order | PerfumeRegistry'],
  '/wishlist': ['wishlist','Your Wishlist | PerfumeRegistry'],
};
function publicPageError(request, status) {
  const missing=status===404;
  // Path only: never log query strings, authorization headers or request bodies.
  if(status===503)console.warn('public_page_unavailable', {path:new URL(request.url).pathname,method:request.method});
  return new Response(request.method==='HEAD'?null:'<!doctype html><html lang="en"><head><meta name="robots" content="noindex,follow"><title>'+(missing?'Page Not Found':'Temporarily Unavailable')+'</title></head><body><main><h1>'+(missing?'Page Not Found':'Temporarily Unavailable')+'</h1><p><a href="/">Back to Home</a></p></main></body></html>', {status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, follow','Content-Language':'en','CDN-Cache-Control':'no-store',...(status===503?{'Retry-After':'60'}:{})}});
}
async function englishAlternates(path, request, env) {
  let hash=2166136261;for(let i=0;i<path.length;i++){hash^=path.charCodeAt(i);hash=Math.imul(hash,16777619);}
  const shard=(hash>>>0).toString(16).padStart(8,'0').slice(0,2);
  try {
    const response=await env.ASSETS.fetch(new Request(new URL('/assets/spanish-seo/'+shard+'.json',request.url)));
    if(!response.ok)return '';
    const record=(await response.json())[path];if(!record||!record.index)return '';
    return '<link rel="alternate" hreflang="en" href="'+SITE_URL+(record.englishPath||path)+'"><link rel="alternate" hreflang="es" href="'+SITE_URL+'/es'+(record.spanishPath==='/'?'':record.spanishPath)+'"><link rel="alternate" hreflang="x-default" href="'+SITE_URL+(record.englishPath||path)+'">';
  } catch (_) {return '';}
}
// Fetch a directory index internally to avoid .html auto-canonicalization and
// the former /ai -> /ai.html rewrite -> /ai redirect cycle.
// Feed snapshots must bypass SPA and bot renderers. Never return HTML as CSV.
async function handleProductFeed(request,env,url){
 const types={'/feed-es.csv':'text/csv; charset=utf-8','/feed-es.csv.gz':'application/gzip','/feed-es-status.json':'application/json; charset=utf-8','/feed.xml':'application/xml; charset=utf-8','/feed.csv':'text/csv; charset=utf-8','/feed.csv.gz':'application/gzip','/feed-status.json':'application/json; charset=utf-8'};
 const type=types[url.pathname];if(!type)return null;
 const headers=new Headers({'Content-Type':type,'Cache-Control':'no-store','CDN-Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
 if(!['GET','HEAD'].includes(request.method)){headers.set('Allow','GET, HEAD');return new Response(null,{status:405,headers});}
 const asset=await env.ASSETS.fetch(new Request(new URL(url.pathname,url),{method:'GET'}));
 const assetType=asset.headers.get('content-type')||'';
 if(asset.status!==200||/text\/html/i.test(assetType))return new Response(request.method==='HEAD'?null:'Feed temporarily unavailable',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
 const etag=asset.headers.get('etag');if(etag)headers.set('ETag',etag);
 return new Response(request.method==='HEAD'?null:asset.body,{status:200,headers});
}

async function handleAIResource(request, env, url) {
  if (!['/ai','/ai/','/ai.html'].includes(url.pathname)) return null;
  if (!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
  if (url.pathname !== '/ai') return Response.redirect(url.origin+'/ai'+url.search,301);
  const asset=await env.ASSETS.fetch(new Request(new URL('/_private/ai/',url),{method:'GET'}));
  if (asset.status!==200 || !(asset.headers.get('content-type')||'').includes('text/html')) return publicPageError(request,503);
  const headers=new Headers({'Content-Type':'text/html; charset=utf-8','Content-Language':'en','Cache-Control':'no-store','CDN-Cache-Control':'no-store','X-Robots-Tag':url.search?'noindex, follow':'index, follow','X-PR-AI-Route':'directory-v1'});
  return new Response(request.method==='HEAD'?null:asset.body,{headers});
}

const PAGE_DESCRIPTIONS = {
 home:'Shop designer perfumes and colognes by brand, size and concentration. Compare outlet prices and item conditions. Free standard US shipping at $50 or more.',
 shop:'Browse designer fragrances, compare bottle sizes and prices, and check tester or unboxed conditions. Explore the complete crawlable catalog directory.',
 guides:'Explore fragrance comparisons and buying guides. Check editions, sizes and listing conditions before choosing a perfume or cologne.',
 about:'Meet PerfumeRegistry and find our business information, customer support contacts and shopping policies.',
 faq:'Find answers about ordering fragrances, delivery estimates, unopened returns, item conditions and contacting PerfumeRegistry support.',
 privacy:'Read how PerfumeRegistry handles customer information and how to contact us with privacy questions.',
 terms:'Read the terms that apply when browsing PerfumeRegistry and purchasing fragrances from our online store.',
 track:'Find shipment tracking information for your PerfumeRegistry order and contact support for help.',
 wishlist:'View fragrances saved to your PerfumeRegistry wishlist and compare current product details.'
};
const CATEGORY_ADVICE = {
 'mens-cologne':'Compare concentration and bottle size as well as price: an EDT and an EDP with the same fragrance name are different listings. Check each product page for its packaging and condition before ordering.',
 'womens-perfume':'Use the concentration, bottle size and packaging description to compare listings. Gift sets can include additional items; read the listed contents rather than assuming every set contains the same bottle.',
 'unisex-fragrances':'Unisex is a shopping category, not a guarantee of how a fragrance will smell on you. Compare the exact edition and concentration, and check tester or unboxed conditions on each listing.',
 'gift-sets':'Read the components and sizes shown on each gift-set listing. Sets can combine fragrance with other products, so compare the complete contents rather than price alone.'
};
const PRODUCT_BUYING_NOTES = {
 'fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz':'For this Cuba Touch listing, compare the eau de parfum concentration and 3.3 oz size with the exact edition you want. Check the packaging condition before ordering. Fragrance performance varies; concentration alone does not promise a particular number of hours.'
};

async function handleCatalogDirectory(request,env,url) {
 if(!/^\/catalog(?:\/|$)/.test(url.pathname))return null;
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 if(['/catalog','/catalog/'].includes(url.pathname))return Response.redirect(url.origin+'/catalog/page/1',301);
 const match=url.pathname.match(/^\/catalog\/page\/([1-9]\d*)$/);if(!match)return publicPageError(request,404);
 const catalog=await getCachedCatalog(env,request);if(!catalog)return publicPageError(request,503);
 const size=24,page=Number(match[1]),pages=Math.max(1,Math.ceil(catalog.length/size));
 if(!Number.isSafeInteger(page)||page>pages)return publicPageError(request,404);
 const canonical=SITE_URL+'/catalog/page/'+page,title='Fragrance catalog — page '+page+' of '+pages+' | PerfumeRegistry';
 const items=catalog.slice((page-1)*size,page*size);
 const links=items.map(p=>'<li><a href="/products/'+encodeURIComponent(p.slug)+'">'+escapeHtml(formatProductName(p.brand,p.name))+'</a> — '+escapeHtml(p.size||'')+' — '+(Number.isFinite(Number(p.price))?'$'+retailPrice(p.price).toFixed(2):'See product page')+'</li>').join('');
 const navigation=(page>1?'<a rel="prev" href="/catalog/page/'+(page-1)+'">Previous page</a> · ':'')+(page<pages?'<a rel="next" href="/catalog/page/'+(page+1)+'">Next page</a>':'');
 const pageIndex=page===1?'<details><summary>All catalog pages</summary><nav aria-label="All catalog pages">'+Array.from({length:pages},(_,i)=>'<a href="/catalog/page/'+(i+1)+'">Page '+(i+1)+'</a>').join(' · ')+'</nav></details>':'';
 const schema={'@context':'https://schema.org','@type':'CollectionPage',url:canonical,name:title,mainEntity:{'@type':'ItemList',numberOfItems:items.length,itemListElement:items.map((p,i)=>({'@type':'ListItem',position:(page-1)*size+i+1,name:formatProductName(p.brand,p.name),url:SITE_URL+'/products/'+p.slug}))}};
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+escapeHtml(title)+'</title><meta name="description" content="Browse fragrance names, sizes and current catalog prices. Follow product links for details and listing conditions."><link rel="canonical" href="'+canonical+'"><meta name="robots" content="'+(url.search?'noindex,follow':'index,follow')+'"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header><a href="/">PerfumeRegistry</a> · <a href="/shop">Interactive shop</a></header><main><h1>Fragrance catalog — page '+page+' of '+pages+'</h1><p>Compare exact sizes and editions on the product page. Packaging varies by listing; testers and unboxed items may be available.</p><ul>'+links+'</ul><nav aria-label="Catalog pages">'+navigation+'</nav>'+pageIndex+'</main><footer><a href="/shipping-and-returns">Shipping and returns</a><address>PerfumeRegistry · 25 Hillcrest Ave, Iselin, NJ 08830, US · (732) 630-7166<br>Hannah Khatri, Customer Specialist · support@perfumeregistry.com · hannah@perfumeregistry.com<br>24/7 Email · Mon-Fri 9am-6pm EST Phone<br><a href="https://www.youtube.com/@PerfumeRegistry">YouTube @PerfumeRegistry</a></address></footer></body></html>';
 return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'en','Cache-Control':'no-store','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
}

async function handleEnglishPage(request, env, url) {
  if(!['GET','HEAD'].includes(request.method)||/^\/(?:es|fr)(?:\/|$)/.test(url.pathname))return null;
  const path=url.pathname.replace(/\/+$/,'')||'/';
  // Static/API/private paths retain their existing dispatch and cache rules.
  if(/\.[^/]+$/.test(path)||/^\/(?:assets|\.well-known|guide-content|guide-content-es)(?:\/|$)/.test(path)||path==='/ai')return null;
  const legacyAliases={'/brand/montblanc':'/brand/mont-blanc','/brand/dolce-gabbana':'/brand/dolce-and-gabbana'};
  if(legacyAliases[path])return Response.redirect(url.origin+legacyAliases[path]+url.search,301);
  let page=ENGLISH_PAGES[path], response;
  const parts=path.split('/').filter(Boolean);
  if(parts[0]==='products'||parts[0]==='brand'||(parts[0]==='shop'&&parts[1])) {
    if(parts.length!==2)return publicPageError(request,404);
    response=await handleEdgeSEO(new Request(request.url,{method:'GET',headers:request.headers}),env,new URL(url.origin+path+url.search));
    if(!response)return publicPageError(request,404);
    if(response.status!==200)return request.method==='HEAD'?new Response(null,response):response;
  } else if(page) {
    const shell=await env.ASSETS.fetch(new Request(new URL('/index.html',url),{method:'GET'}));
    if(!shell.ok||!(shell.headers.get('content-type')||'').includes('text/html'))return publicPageError(request,503);
    const canonical=SITE_URL+path;
    const description=page[0]==='shipping-returns'?'Free US shipping at $50+, otherwise $7.95. Handling 1–2 business days; transit 3–5. Unopened returns within 30 days; customer pays return postage.':PAGE_DESCRIPTIONS[page[0]] || page[1];
    const meta=new HTMLRewriter().on('title',{element(el){el.setInnerContent(page[1]);}})
      .on('link[rel="canonical"]',{element(el){el.setAttribute('href',canonical);}})
      .on('meta[name="description"], meta[property="og:description"]',{element(el){el.setAttribute('content',description);}})
      .on('meta[property="og:title"]',{element(el){el.setAttribute('content',page[1]);}})
      .on('meta[property="og:url"]',{element(el){el.setAttribute('content',canonical);}});
    let links='';
    if(page[0]==='guides') {
      const manifest=await env.ASSETS.fetch(new Request(new URL('/assets/guide-manifest.json',url)));
      if(!manifest.ok)return publicPageError(request,503);
      const data=await manifest.json();if(!Array.isArray(data.slugs))return publicPageError(request,503);
      links=(data.auditedSlugs||[]).map(slug=>'<a href="/guides/'+escapeHtml(slug)+'">'+escapeHtml(slug.replace(/-/g,' '))+'</a>').join(' · ');
    }
    if(page[0]==='shop'){
      const catalog=await getCachedCatalog(env,request);if(!catalog)return publicPageError(request,503);
      links='<div class="catalog-discovery__header"><div><h2>Explore the catalog</h2><p>Browse the complete collection or explore a fragrance below.</p></div><a class="catalog-discovery__browse" href="/catalog/page/1">Browse the complete catalog <span aria-hidden="true">→</span></a></div><ul class="catalog-discovery__products">'+catalog.slice(0,12).map(p=>'<li><a href="/products/'+escapeHtml(p.slug)+'">'+escapeHtml(formatProductName(p.brand,p.name))+'</a></li>').join('')+'</ul>';
    }
    response=activateEnglishView(meta.transform(shell),page[0],{links});
  } else {
    // Quiz/creator views are built by the legacy client and remain explicit routes.
    if(['/scent-quiz','/quiz','/creator','/creator-portal'].includes(path))return null;
    return publicPageError(request,404);
  }
  // Redirect only successfully resolved public pages; never turn unknown URLs
  // into redirecting soft 404s. Alias/numeric routing has already run above.
  if (url.pathname !== path) return Response.redirect(SITE_URL+path+url.search,301);
  const robots=url.search||['/track-order','/wishlist'].includes(path)?'noindex, follow':'index, follow';
  const alternates=await englishAlternates(path,request,env);
  response=new HTMLRewriter().on('link[rel="alternate"][hreflang="en"], link[rel="alternate"][hreflang="es"], link[rel="alternate"][hreflang="x-default"]',{element(el){el.remove();}})
    .on('meta[name="robots"]',{element(el){el.setAttribute('content',robots);}})
    .on('head',{element(el){el.append(alternates,{html:true});}}).transform(response);
  const headers=new Headers(response.headers);headers.delete('content-length');headers.delete('etag');
  headers.set('Cache-Control','no-store, private');headers.set('CDN-Cache-Control','no-store');headers.set('Content-Language','en');headers.set('X-Robots-Tag',robots);
  return new Response(request.method==='HEAD'?null:response.body,{status:response.status,headers});
}

// --- 8. MAIN WORKER ---

async function readVideoBody(request) {
  const MAX = 20 * 1024 * 1024;
  const type = request.headers.get('Content-Type') || '';
  if (!/^video\/webm(?:;|$)/i.test(type)) return new Response('Expected video/webm', {status:415});
  if (!request.body) return new Response('Empty video', {status:400});
  const reader = request.body.getReader(), chunks = []; let size = 0;
  while (true) {
    const {done, value} = await reader.read(); if (done) break;
    size += value.byteLength;
    if (size > MAX) { await reader.cancel(); return new Response('Video exceeds 20 MiB', {status:413}); }
    chunks.push(value);
  }
  if (!size) return new Response('Empty video', {status:400});
  return new Blob(chunks).arrayBuffer();
}

// Password stays on the server. Browser media uploads use a short-lived signed,
// HttpOnly session; private authoring HTML is never served by the asset fallback.
const ADMIN_COOKIE = '__Host-pr_admin';
const loginAttempts = new Map(); // Best-effort per-isolate throttle; not a global rate limiter.
const adminHeaders = {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store, private','CDN-Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data: blob:; connect-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"};
async function adminKey(secret) {
  return crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
const hex = bytes => [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('');
async function newAdminSession(secret) {
  const payload = `${Date.now()+4*60*60*1000}.${crypto.randomUUID()}`;
  return payload+'.'+hex(await crypto.subtle.sign('HMAC',await adminKey(secret),new TextEncoder().encode(payload)));
}
async function validAdminSession(request, secret) {
  if (!secret) return false;
  const token = (request.headers.get('Cookie')||'').split(';').map(c=>c.trim()).find(c=>c.startsWith(ADMIN_COOKIE+'='))?.slice(ADMIN_COOKIE.length+1)||'';
  const parts=token.split('.');
  if(parts.length!==3 || !/^\d+$/.test(parts[0]) || Number(parts[0])<Date.now() || Number(parts[0])>Date.now()+4*60*60*1000 || !/^[a-f0-9]{64}$/.test(parts[2])) return false;
  const signature=Uint8Array.from(parts[2].match(/../g),n=>parseInt(n,16));
  return crypto.subtle.verify('HMAC',await adminKey(secret),signature,new TextEncoder().encode(parts[0]+'.'+parts[1]));
}
async function matchesAdminPassword(value, secret) {
  const encode=new TextEncoder();
  const hashes=await Promise.all([value,secret].map(v=>crypto.subtle.digest('SHA-256',encode.encode(v))));
  const left=new Uint8Array(hashes[0]),right=new Uint8Array(hashes[1]);let mismatch=0;
  for(let i=0;i<left.length;i++)mismatch|=left[i]^right[i];
  return mismatch===0;
}
async function authorizedAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  // Existing trusted upload tools continue to work without browser sessions.
  const supplied=request.headers.get('X-Admin-Password');
  if (supplied && await matchesAdminPassword(supplied,env.ADMIN_PASSWORD)) return true;
  if (!['GET','HEAD'].includes(request.method) && request.headers.get('Origin')!==new URL(request.url).origin) return false;
  return validAdminSession(request,env.ADMIN_PASSWORD);
}
function adminLogin(message='', status=200) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin dashboard login</title></head><body style="font-family:system-ui;background:#f7f6f2;padding:40px 20px"><main style="max-width:400px;margin:8vh auto;padding:28px;background:white;border-radius:16px"><h1>Admin dashboard</h1><p>Sign in to manage orders, newsletter subscribers and price-free product videos.</p><p role="status">${message}</p><form method="post" action="/admin/login"><label>Admin password<input name="password" type="password" autocomplete="current-password" required maxlength="256" style="display:block;width:100%;box-sizing:border-box;margin:12px 0;padding:12px"></label><button type="submit" style="padding:12px 20px">Sign in</button></form></main></body></html>`,{status,headers:adminHeaders});
}
// Fixed upstream + exact route/method allowlist: never expose an arbitrary proxy.
async function handleAdminData(request, env, path) {
  const routes = {
    '/admin/api/orders': {path:'/api/orders',methods:['GET','POST','DELETE']},
    '/admin/api/newsletter': {path:'/api/newsletter',methods:['GET']},
    '/admin/api/prospect-creators': {path:'/api/prospect-creators',methods:['GET']}
  };
  const jsonHeaders={...adminHeaders,'Content-Type':'application/json; charset=utf-8'};
  const error=(message,status)=>Response.json({error:message},{status,headers:jsonHeaders});
  const route=routes[path];
  if(!route)return error('Not found',404);
  if(!await authorizedAdmin(request,env))return error('Unauthorized',401);
  if(!route.methods.includes(request.method))return error('Method not allowed',405);
  const upstream=new URL(route.path,'https://orders-api.khatrihemant.workers.dev');
  const id=new URL(request.url).searchParams.get('id');
  if(id && path==='/admin/api/orders')upstream.searchParams.set('id',id);
  if(request.method==='DELETE'&&!id)return error('Missing order id',400);
  let body;
  if(request.method==='POST'){
    if(!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||''))return error('Expected application/json',415);
    const reader=request.body?.getReader();if(!reader)return error('Missing body',400);
    const chunks=[];let size=0;
    while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>1024*1024){await reader.cancel();return error('Order update exceeds 1 MiB',413);}chunks.push(value);}
    body=await new Blob(chunks).text();
    try{const data=JSON.parse(body);if(!data||typeof data!=='object'||Array.isArray(data))return error('Expected order object',400);}catch(_){return error('Invalid JSON',400);}
  }
  const headers={'Accept':'application/json','X-Admin-Password':env.ORDERS_ADMIN_PASSWORD||env.ADMIN_PASSWORD};
  if(body)headers['Content-Type']='application/json';
  try{
    const forwarded=new Request(upstream,{method:request.method,headers,...(body?{body}:{}),redirect:'manual'});
    const response=env.ORDERS_SERVICE?await env.ORDERS_SERVICE.fetch(forwarded):await fetch(forwarded);
    if(response.status===401||response.status===403)return error('Orders service rejected server credentials. Check the ORDERS_ADMIN_PASSWORD Worker secret.',502);
    if(response.status>=300&&response.status<400)return error('Orders service returned an unexpected redirect',502);
    if(response.status===204)return new Response(null,{status:204,headers:jsonHeaders});
    if(!/^application\/json(?:;|$)/i.test(response.headers.get('Content-Type')||''))return error('Orders service returned an unexpected response',502);
    // Rebuild headers: upstream cookies, CORS/cache headers and redirects never escape.
    return new Response(response.body,{status:response.status,headers:jsonHeaders});
  }catch(_){return error('Orders service is unavailable. Try again later.',502);}
}

async function handleAdmin(request, env, path) {
  // Reject encoded/private paths as well as extensionless and trailing-slash forms.
  let normalized=path;
  try { for(let i=0;i<4;i++){const next=decodeURIComponent(normalized);if(next===normalized)break;normalized=next;} } catch (_) {return new Response('Bad path',{status:400});}
  normalized=normalized.replace(/\\/g,'/').replace(/\/+/g,'/');
  if (/^\/_private(?:\/|$)/i.test(normalized) || /^\/marketing-automation-hub(?:\/|$)/i.test(normalized)) return new Response('Not found',{status:404,headers:adminHeaders});
  if (!/^\/admin(?:\.html)?(?:\/|$)/i.test(normalized)) return null;
  if (!env.ADMIN_PASSWORD) return adminLogin('Admin access is not configured. The site owner must set the ADMIN_PASSWORD Worker secret.',503);
  if (normalized.startsWith('/admin/api/')) return handleAdminData(request,env,normalized);
  if (normalized==='/admin/login' && ['GET','HEAD'].includes(request.method)) return new Response(null,{status:303,headers:{...adminHeaders,Location:'/admin.html'}});
  if (normalized==='/admin/login' && request.method==='POST') {
    if(request.headers.get('Origin')!==new URL(request.url).origin) return adminLogin('Sign-in was blocked because the browser did not send a matching site origin. Reload this page and try again on the same site address.',403);
    const ip=request.headers.get('CF-Connecting-IP')||'unknown';
    const now=Date.now();
    for(const [key,value] of loginAttempts)if(value.until<now)loginAttempts.delete(key);
    const attempts=loginAttempts.get(ip)||{count:0,until:now+15*60*1000};
    if(attempts.count>=5)return adminLogin('Too many attempts. Try again later.',429);
    attempts.count++;loginAttempts.set(ip,attempts);
    if(loginAttempts.size>1000)loginAttempts.delete(loginAttempts.keys().next().value);
    // Stream-bound the form rather than trusting Content-Length.
    let body='',size=0;const reader=request.body?.getReader();
    if(reader){const decoder=new TextDecoder();while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();return adminLogin('Form too large.',413);}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();}
    const password=new URLSearchParams(body).get('password')||'';
    if(!await matchesAdminPassword(password,env.ADMIN_PASSWORD))return adminLogin('Incorrect password.',401);
    loginAttempts.delete(ip);
    const token=await newAdminSession(env.ADMIN_PASSWORD);
    return new Response(null,{status:303,headers:{...adminHeaders,Location:'/admin.html','Set-Cookie':`${ADMIN_COOKIE}=${token}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=14400`}});
  }
  if(normalized==='/admin/logout' && request.method==='POST') {
    if(request.headers.get('Origin')!==new URL(request.url).origin)return new Response('Forbidden',{status:403,headers:adminHeaders});
    return new Response(null,{status:303,headers:{...adminHeaders,Location:'/admin.html','Set-Cookie':`${ADMIN_COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`}});
  }
  if(!['/admin','/admin/','/admin.html'].includes(normalized))return new Response('Not found',{status:404,headers:adminHeaders});
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:adminHeaders});
  if(!await validAdminSession(request,env.ADMIN_PASSWORD))return adminLogin();
  const asset=await env.ASSETS.fetch(new Request(new URL('/_private/admin',request.url)));
  if(!asset.ok)return new Response('Admin page missing from deployment',{status:503,headers:adminHeaders});
  const html=await asset.text();
  if(!html.includes('id="genVideoBtn"'))return new Response('Admin page missing from deployment',{status:503,headers:adminHeaders});
  return new Response(request.method==='HEAD'?null:html.replace('<script>','<script>window.__MEDIA_ADMIN_SESSION=true;'),{headers:adminHeaders});
}

// Dedicated automation credential is scoped to publishing, not customer/admin data.
async function authorizedShortPublisher(request, env) {
  const bearer=(request.headers.get('Authorization')||'').match(/^Bearer (.+)$/)?.[1];
  if(env.SHORTS_AUTOMATION_TOKEN && bearer && await matchesAdminPassword(bearer,env.SHORTS_AUTOMATION_TOKEN))return true;
  return authorizedAdmin(request,env);
}
const shortPublishLocks=new Set(); // KV isn't a distributed lock: use one scheduler; KV does not provide cross-isolate exclusion.
async function publishYouTubeShort(env,id,clip,meta) {
  if(!env.YOUTUBE_CLIENT_ID||!env.YOUTUBE_CLIENT_SECRET||!env.YOUTUBE_REFRESH_TOKEN)
    return {status:503,error:'Configure YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET and YOUTUBE_REFRESH_TOKEN Worker secrets. Queue unchanged.'};
  const privacy=env.YOUTUBE_PRIVACY_STATUS||'private';
  if(!['private','unlisted','public'].includes(privacy))return {status:503,error:'Invalid YOUTUBE_PRIVACY_STATUS. Queue unchanged.'};
  const send=req=>env.YOUTUBE_SERVICE?env.YOUTUBE_SERVICE.fetch(req):fetch(req);
  let token;
  try {
    const response=await send(new Request('https://oauth2.googleapis.com/token',{method:'POST',redirect:'manual',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.YOUTUBE_CLIENT_ID,client_secret:env.YOUTUBE_CLIENT_SECRET,refresh_token:env.YOUTUBE_REFRESH_TOKEN,grant_type:'refresh_token'})}));
    const data=await response.json();
    if(!response.ok||!data.access_token)return {status:502,error:'YouTube authorization failed. Check OAuth credentials and youtube.upload scope. Queue unchanged.'};
    token=data.access_token;
  }catch(_){return {status:502,error:'YouTube authorization service unavailable. Queue unchanged.'};}
  const clean=value=>String(value||'').replace(/#?rangoutlet/gi,'PerfumeRegistry').replace(/[<>]/g,'').trim();
  let product=null;
  if(env.ASSETS){const catalog=await getCachedCatalog(env,new Request(SITE_URL+'/'));product=catalog&&getCatalogIndexes(catalog).byId.get(String(meta.productId));if(product&&product.slug!==meta.slug)product=null;}
  const brand=clean(product?.brand||meta.brand),brandTag=brand.replace(/[^\p{L}\p{N}]/gu,'');
  let rawTitle=clean(product?.name||meta.title)||'Authentic fragrances | PerfumeRegistry';
  if(brand&&rawTitle.toLowerCase().startsWith(brand.toLowerCase()+' ')){
    let suffix=rawTitle.slice(brand.length).trim(),last=brand.split(/\s+/).at(-1);
    if(suffix.toLowerCase().startsWith(last.toLowerCase()+' '))suffix=suffix.slice(last.length).trim();
    rawTitle=brand+' '+suffix;
  }
  rawTitle=rawTitle.replace(/\b([\p{L}\p{N}]+)(?:\s+\1)+\b/giu,'$1');
  const tags=[...new Set(['PerfumeRegistry','Shorts','Fragrances',...(brandTag?[brandTag]:[])])];
  const title=[...rawTitle].slice(0,100).join('');
  const hub=Object.entries(BRAND_HUBS).find(([,h])=>h.name.toLowerCase()===brand.toLowerCase());
  const productLink=product?SITE_URL+'/products/'+product.slug:SITE_URL+'/shop';
  const description=`Discover authentic ${brand?brand+' ':''}fragrances at PerfumeRegistry.\nShop: ${productLink}${hub?'\nBrand: '+SITE_URL+'/brand/'+hub[0]:''}\n\n${tags.map(tag=>'#'+tag).join(' ')}`;
  const metadata={snippet:{title,description,tags,categoryId:'26'},status:{privacyStatus:privacy,selfDeclaredMadeForKids:false}};
  const boundary='perfume-registry-'+crypto.randomUUID();
  const body=new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: video/webm\r\n\r\n`,clip,`\r\n--${boundary}--\r\n`]);
  // Persist an uncertainty guard BEFORE transmitting bytes. Never auto-retry an
  // ambiguous upload response: that could create duplicate videos on the channel.
  await env.VIDEOS.put('short_upload_state:'+id,JSON.stringify({status:'uploading',startedAt:Date.now()}));
  try {
    const response=await send(new Request('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=multipart&part=snippet,status',{method:'POST',redirect:'manual',headers:{Authorization:'Bearer '+token,'Content-Type':'multipart/related; boundary='+boundary},body}));
    if(!response.ok){
      if(response.status>=400&&response.status<500)await env.VIDEOS.delete('short_upload_state:'+id);
      return {status:502,error:`YouTube rejected the upload (HTTP ${response.status}). Queue retained. Check channel/quota before retrying.`};
    }
    const data=await response.json();
    if(!data.id||!/^[A-Za-z0-9_-]+$/.test(data.id))throw new Error('Missing YouTube video ID');
    const receipt={youtubeVideoId:data.id,youtubeUrl:'https://www.youtube.com/watch?v='+data.id,title,privacyStatus:privacy,uploadedAt:Date.now()};
    await env.VIDEOS.put('short_youtube:'+id,JSON.stringify(receipt));
    // Public confirmed uploads only. Exact product index avoids scanning KV on PDP requests.
    if(product&&privacy==='public'&&/^[A-Za-z0-9_-]{11}$/.test(data.id))await env.VIDEOS.put('product_youtube:'+product.id,JSON.stringify({...receipt,productId:String(product.id),slug:product.slug}));
    await env.VIDEOS.delete('short_upload_state:'+id);
    return {status:200,receipt};
  }catch(_){return {status:502,error:'Upload outcome is uncertain. Queue retained; check YouTube channel before retrying. Automatic retry is blocked to prevent duplicates.'};}
}

async function publishNextShort(env) {
  const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
      if (!env.VIDEOS) return json({ok:false,error:'Video store unavailable'},503);
      const queue=JSON.parse(await env.VIDEOS.get('short_queue')||'[]');
      for(const id of queue){
        const clip=await env.VIDEOS.getWithMetadata('short_blob:'+id,{type:'arrayBuffer'});
        if(!clip.value||clip.metadata?.priceFree!==true)continue;
        if(shortPublishLocks.has(id))return json({ok:false,error:'Publish in progress. Do not run overlapping schedulers.'},409);
        shortPublishLocks.add(id);
        try{
          let receipt=JSON.parse(await env.VIDEOS.get('short_youtube:'+id)||'null');
          if(!receipt){
            if(await env.VIDEOS.get('short_upload_state:'+id))return json({ok:false,error:'Previous upload may be in progress or uncertain. Check YouTube before retrying; queue retained.'},409);
            const meta=JSON.parse(await env.VIDEOS.get('short_meta:'+id)||'{}');
            const result=await publishYouTubeShort(env,id,clip.value,meta);
            if(!result.receipt)return json({ok:false,error:result.error},result.status);
            receipt=result.receipt;
          }
          const latest=JSON.parse(await env.VIDEOS.get('short_queue')||'[]');
          await env.VIDEOS.put('short_queue',JSON.stringify(latest.filter(item=>item!==id)));
          return json({ok:true,videoId:id,...receipt});
        }finally{shortPublishLocks.delete(id);}
      }
      return json({ok:false,error:'No price-free clips in queue. Render and queue Shorts first; attaching a product video is a separate action.'});
}

// Disabled by default: absent binding/flag adds no KV request or network dependency.
async function withConfirmedProductVideo(request,response,env){
 const match=new URL(request.url).pathname.match(/^\/(?:products|es\/productos)\/([^/]+)\/?$/);
 if(env.PRODUCT_VIDEO_SCHEMA!=='true'||!env.VIDEOS||request.method!=='GET'||!match||response.status!==200)return response;
 try{
  const product=await getProductBySlug(match[1],env,request);if(!product)return response;
  const receipt=await Promise.race([env.VIDEOS.get('product_youtube:'+product.id,{type:'json'}),new Promise(resolve=>setTimeout(()=>resolve(null),75))]);
  if(!receipt||receipt.privacyStatus!=='public'||receipt.productId!==String(product.id)||receipt.slug!==product.slug||!/^[A-Za-z0-9_-]{11}$/.test(receipt.youtubeVideoId)||!Number.isFinite(receipt.uploadedAt))return response;
  const id=receipt.youtubeVideoId,url=SITE_URL+'/products/'+product.slug;
  const video={'@context':'https://schema.org','@type':'VideoObject',name:receipt.title||product.name,description:'Product video: '+product.name,thumbnailUrl:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg',uploadDate:new Date(receipt.uploadedAt).toISOString(),embedUrl:'https://www.youtube.com/embed/'+id,about:{'@type':'Product','@id':url,sku:String(product.id),url}};
  return new HTMLRewriter().on('head',{element(el){el.append('<script type="application/ld+json" data-confirmed-product-video>'+JSON.stringify(video).replace(/</g,'\\u003c')+'</script>',{html:true})}}).on('#pdImageWrap',{element(el){el.after('<p data-confirmed-product-video><a href="https://www.youtube.com/watch?v='+id+'">'+(new URL(request.url).pathname.startsWith('/es/')?'Ver vídeo del producto':'Watch product video')+'</a></p>',{html:true})}}).transform(response);
 }catch(_){return response;}
}

export default {
  async scheduled(controller, env, ctx) {
    // One queued clip per invocation. Never retry an ambiguous upload here.
    try {
      const response = await publishNextShort(env);
      const result = await response.json();
      const record = {event:'shorts.scheduled', cron:controller.cron, scheduledTime:controller.scheduledTime,
        status:response.status, ok:result.ok, videoId:result.videoId,
        youtubeVideoId:result.youtubeVideoId, youtubeUrl:result.youtubeUrl,
        privacyStatus:result.privacyStatus, error:result.error};
      if (!response.ok) {
        console.error(JSON.stringify(record));
        throw new Error('Scheduled Shorts publishing failed (HTTP ' + response.status + ')');
      }
      console.log(JSON.stringify(record));
    } catch (error) {
      console.error(JSON.stringify({event:'shorts.scheduled.failed', message:'Publishing failed; inspect preceding result. Do not retry uncertain uploads without channel review.'}));
      throw error;
    }
  },
  async fetch(request, env, ctx) {
    const urlAtEntry = new URL(request.url);
    // One canonical host. Resolve known product/guide aliases before emitting
    // the host redirect so protected historical identities do not gain a hop.
    if (urlAtEntry.hostname === 'perfumeregistry.com') {
      if (['GET','HEAD'].includes(request.method)) {
        const productRedirect = await handleRetiredProductURL(request,env,urlAtEntry.pathname);
        if (productRedirect?.status === 301) return productRedirect;
      }
      let targetPath=urlAtEntry.pathname;
      const clean=targetPath.replace(/\/+$/,'')||'/';
      if(clean==='/pages/shipping-returns')targetPath='/shipping-and-returns';
      else if(clean==='/pages/terms-of-services')targetPath='/terms';
      else if (legacyGuideTargets[clean]) targetPath=legacyGuideTargets[clean];
      else if (clean==='/sitemap') targetPath='/sitemap.xml';
      else if (clean==='/brand/mfk') targetPath='/brand/maison-francis-kurkdjian';
      else if (clean==='/brand/montblanc') targetPath='/brand/mont-blanc';
      else if (clean==='/brand/dolce-gabbana') targetPath='/brand/dolce-and-gabbana';
      else if (/^\/(?:guides|products|brand|shop)(?:\/|$)/.test(targetPath)) targetPath=clean;
      return new Response(null,{status:['GET','HEAD'].includes(request.method)?301:308,headers:{Location:SITE_URL+targetPath+urlAtEntry.search,'Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
    }
    const path = urlAtEntry.pathname;
    // These resources are not published. Stop the SPA asset fallback from
    // returning an indexable storefront at metadata/sitemap URLs. Keep this
    // explicit: other .well-known resources and the real sitemaps remain valid.
    const unsupportedPublicResources = new Set([
      '/sitemap_index.xml', '/sitemap-index.xml', '/wp-sitemap.xml',
      '/.well-known/api-catalog',
      '/.well-known/oauth-protected-resource',
      '/.well-known/oauth-authorization-server'
    ]);
    if (unsupportedPublicResources.has(path.replace(/\/+$/, ''))) {
      return new Response(request.method === 'HEAD' ? null : 'Not found\n', {
        status: 404,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Robots-Tag': 'noindex, follow',
          'Cache-Control': 'no-store',
          'CDN-Cache-Control': 'no-store'
        }
      });
    }
    const legacyPolicy={'/pages/shipping-returns':'/shipping-and-returns','/pages/terms-of-services':'/terms'};
    if(legacyPolicy[path])return Response.redirect(SITE_URL+legacyPolicy[path]+urlAtEntry.search,301);
    const adminResponse = await handleAdmin(request, env, path);
    if (adminResponse) return adminResponse;
    const retiredProduct = await handleRetiredProductURL(request,env,path);
    if(retiredProduct)return retiredProduct;
    const oldGuide=path.replace(/\/+$/,'');
    if(legacyGuideTargets[oldGuide])return Response.redirect(new URL(legacyGuideTargets[oldGuide],request.url).toString(),301);
    if (path === '/sitemap' || path === '/sitemap/') return Response.redirect(new URL('/sitemap.xml',request.url).toString(),301);
    if (path === '/brand/mfk' || path === '/brand/mfk/') return Response.redirect(new URL('/brand/maison-francis-kurkdjian', request.url).toString(), 301);
    // 0. Video/Shorts APIs — all blobs live in VIDEOS KV (separate from ORDERS_KV)
    const u0 = new URL(request.url);
    if (u0.pathname === '/api/shorts-queue') {
      if (!await authorizedAdmin(request, env)) return new Response('Unauthorized', {status:401});
      if (!env.VIDEOS) return new Response('Video store unavailable', {status:503});
      if (!['GET','DELETE'].includes(request.method)) return new Response('Method not allowed', {status:405});
      const queue = JSON.parse(await env.VIDEOS.get('short_queue') || '[]');
      if (request.method === 'DELETE') {
        await env.VIDEOS.put('short_queue', '[]');
        return Response.json({success:true, deletedCount:queue.length}, {headers:{'Cache-Control':'no-store'}});
      }
      return Response.json({queue, queueCount:queue.length}, {headers:{'Cache-Control':'no-store'}});
    }
    if (u0.pathname === '/api/enqueue-short' && request.method === 'POST') {
      if (!await authorizedAdmin(request, env)) return new Response('Unauthorized', { status: 401 });
      if (!env.VIDEOS) return new Response('Video store unavailable', { status: 503 });
      const id = (u0.searchParams.get('id') || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!id) return new Response('Missing id', { status: 400 });
      if (request.headers.get('X-Video-Price-Free') !== 'true') return new Response('Price-free video confirmation required', {status:422});
      const blob = await readVideoBody(request);
      if (blob instanceof Response) return blob;
      const clipId=id+'_'+crypto.randomUUID();
      await env.VIDEOS.put('short_blob:' + clipId, blob, { metadata: { priceFree: true } });
      await env.VIDEOS.put('short_latest:'+id,clipId);
      const meta = { id:clipId, productId:id, title: u0.searchParams.get('title') || '', brand: u0.searchParams.get('brand') || '', slug: u0.searchParams.get('slug') || id, queuedAt: Date.now() };
      await env.VIDEOS.put('short_meta:' + clipId, JSON.stringify(meta));
      const queue = JSON.parse((await env.VIDEOS.get('short_queue')) || '[]');
      queue.push(clipId); await env.VIDEOS.put('short_queue', JSON.stringify(queue));
      return Response.json({ ok: true, videoId: clipId, productId:id });
    }
    if (u0.pathname === '/api/publish-next-short' && request.method === 'POST') {
      const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
      if (!await authorizedShortPublisher(request,env)) return json({ok:false,error:'Unauthorized'},401);
      return publishNextShort(env);
    }
    if (u0.pathname === '/api/video') {
      const videoResponse=(body,init={})=>{const headers=new Headers(init.headers);headers.set('X-Robots-Tag','noindex, nofollow');headers.set('Cache-Control','no-store');return new Response(body,{...init,headers});};
      const id = (u0.searchParams.get('id') || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!id) return videoResponse('Missing id', { status: 400 });
      if (request.method === 'POST') {
        if (!await authorizedAdmin(request, env))
          return videoResponse('Unauthorized', { status: 401 });
        if (!env.VIDEOS || typeof env.VIDEOS.put !== 'function')
          return videoResponse('Video store unavailable', { status: 503 });
        if (request.headers.get('X-Video-Price-Free') !== 'true') return videoResponse('Price-free video confirmation required', {status:422});
        const body = await readVideoBody(request);
        if (body instanceof Response) return body;
        await env.VIDEOS.put('video:' + id, body, { metadata: { priceFree: true } });
        return videoResponse('ok', { status: 200 });
      }
      if (request.method === 'GET' || request.method === 'HEAD') {
        if (!env.VIDEOS) return videoResponse(null, { status: 204 });
        // product video first, then auto-short blob
        // Legacy clips may contain baked-in prices. Keep their bytes intact but
        // don't expose them until regenerated/reviewed and uploaded as price-free.
        let clip = await env.VIDEOS.getWithMetadata('video:' + id, { type: 'arrayBuffer' });
        if (!clip.value || clip.metadata?.priceFree !== true)
          clip = await env.VIDEOS.getWithMetadata('short_blob:' + id, { type: 'arrayBuffer' });
        if (!clip.value || clip.metadata?.priceFree !== true) {
          const latest=await env.VIDEOS.get('short_latest:'+id);
          if(latest)clip=await env.VIDEOS.getWithMetadata('short_blob:'+latest,{type:'arrayBuffer'});
        }
        if (!clip.value || clip.metadata?.priceFree !== true)
          return videoResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
        return videoResponse(request.method === 'HEAD' ? null : clip.value, { headers: { 'Content-Type': 'video/webm', 'Cache-Control': 'no-store' } });
      }
      return videoResponse('Method not allowed', { status: 405 });
    }


    if (path.startsWith('/api/')) return new Response('Not found', {status:404, headers:{'Cache-Control':'no-store'}});
    const verification = indexNowResponse(request, env);
    if (verification) return verification;

    if (!env.ASSETS || typeof env.ASSETS.fetch !== 'function') {
      return new Response('Service Unavailable', { status: 503 });
    }

    const url = new URL(request.url);
    if(['/assets/catalog.json','/catalog.json','/assets/products.json','/data/catalog.json','/data/products.json'].includes(path))return new Response(null,{status:301,headers:{Location:SITE_URL+'/products.json','X-Robots-Tag':'noindex, follow','Cache-Control':'no-store'}});
    if(path==='/products.json'){
      const asset=await env.ASSETS.fetch(new Request(new URL('/products.json',url),{method:request.method==='HEAD'?'HEAD':'GET'}));
      if(!asset.ok||!/(?:application|text)\/json/i.test(asset.headers.get('content-type')||''))return new Response(null,{status:503,headers:{'X-Robots-Tag':'noindex','Cache-Control':'no-store'}});
      const headers=new Headers(asset.headers);headers.set('X-Robots-Tag','noindex, follow');headers.set('Cache-Control','no-store');headers.set('CDN-Cache-Control','no-store');
      return new Response(request.method==='HEAD'?null:asset.body,{status:asset.status,headers});
    }
    const productFeed=await handleProductFeed(request,env,url);
    if(productFeed)return productFeed;
    if (/^\/es(?:\/|$)/.test(url.pathname) && ['GET','HEAD'].includes(request.method)) {
      const localized = await handleSpanishSEO(request, env.ASSETS.fetch.bind(env.ASSETS));
      if (localized) {
        const headers = new Headers(localized.headers);
        headers.set('Cache-Control', 'no-store, private');
        headers.set('CDN-Cache-Control', 'no-store');
        return withConfirmedProductVideo(request,new Response(localized.body, {status:localized.status, headers}),env);
      }
    }
    // Full HTML for every known English guide, identically for people and crawlers.
    const guideMatch = url.pathname.match(/^\/guides\/([a-z0-9-]+)\/?$/);
    if (guideMatch && ['GET','HEAD'].includes(request.method)) {
      const unavailable=()=>new Response('Guide temporarily unavailable',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
      let manifest;
      try {
        const response=await env.ASSETS.fetch(new Request(new URL('/assets/guide-manifest.json',url)));
        if(!response.ok)return unavailable();
        manifest=await response.json();
        if(manifest.version!==1||!Array.isArray(manifest.slugs)||!Array.isArray(manifest.auditedSlugs))return unavailable();
      } catch(_){return unavailable();}
      if(!manifest.slugs.includes(guideMatch[1]))return new Response('Guide not found',{status:404,headers:{'X-Robots-Tag':'noindex'}});
      if(url.pathname.endsWith('/'))return Response.redirect(url.origin+url.pathname.slice(0,-1)+url.search,301);
      const assetURL=new URL('/guide-content/'+guideMatch[1],url);
      const page=await env.ASSETS.fetch(new Request(assetURL,{method:'GET'}));
      if(!page.ok||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
      const html=await page.text();
      if(!html.includes('data-guide-slug="'+guideMatch[1]+'"'))return unavailable();
      const headers=new Headers(page.headers);headers.set('Cache-Control','no-store');
      headers.set('X-Guide-Content',manifest.auditedSlugs.includes(guideMatch[1])?'audited-v1':'legacy-v1');
      const noindex=Boolean(url.search)||(Array.isArray(manifest.withdrawnSlugs)&&manifest.withdrawnSlugs.includes(guideMatch[1]));
      headers.set('X-Robots-Tag',noindex?'noindex, follow':'index, follow');
      const response=new Response(request.method==='HEAD'?null:html,{status:page.status,headers});
      if(noindex && request.method!=='HEAD')return new HTMLRewriter().on('meta[name="robots"]',{element(el){el.setAttribute('content','noindex, follow');}}).transform(response);
      return response;
    }
    try {
      const resource = await handleAIResource(request,env,url);
      if(resource)return resource;
      const directory = await handleCatalogDirectory(request,env,url);
      if(directory)return directory;
      const english = await handleEnglishPage(request, env, url);
      if (english) return withConfirmedProductVideo(request,english,env);
    } catch (err) {
      console.warn('English route rendering unavailable:', err);
      return publicPageError(request,503);
    }

    const fallback = await env.ASSETS.fetch(request);
    const fh = new Headers(fallback.headers);
    // Only successful, public static assets may be browser-cached. Never cache
    // HTML fallbacks, catalog/SEO JSON, API data, errors or personalized replies.
    const type = (fallback.headers.get('Content-Type') || '').split(';')[0].toLowerCase();
    const extension = url.pathname.match(/^\/assets\/[^?#]+\.(css|js|mjs|png|jpe?g|webp|avif|svg|gif|ico|woff2?)$/i)?.[1]?.toLowerCase();
    const expected = extension && (['js','mjs'].includes(extension) ? /^(application|text)\/(javascript|ecmascript)$/ : extension==='css' ? /^text\/css$/ : ['woff','woff2'].includes(extension) ? /^(font\/|application\/(font|x-font|vnd.ms-fontobject))/ : /^image\//);
    const publicAsset = ['GET','HEAD'].includes(request.method) && fallback.status===200 && !request.headers.has('Authorization') && expected && expected.test(type) && !fh.has('Set-Cookie') && !/private|no-store/i.test(fh.get('Cache-Control')||'');
    if (publicAsset) {
      // URLs are not content-hashed: do not mark immutable or cache for a year.
      const ttl = ['js','mjs','css'].includes(extension) ? 3600 : 86400;
      fh.set('Cache-Control', `public, max-age=${ttl}, must-revalidate`);
      fh.delete('CDN-Cache-Control');
    } else {
      fh.set('Cache-Control', 'no-store, private');
      fh.set('CDN-Cache-Control', 'no-store');
    }
    fh.set('X-Worker-Debug', 'fallback');
    return new Response(fallback.body, { status: fallback.status, statusText: fallback.statusText, headers: fh });
  }
};
