/* ============================================================================
   RangOutlet — Catalog & State Module (/assets/catalog.js)
   ============================================================================ */
/* ==========================================================================
   RANGOUTLET - CATALOG & DATA STORE
   ========================================================================== */

// Explicitly attach state to window so all split script files access the same object
window.state = window.state || {
  products: [],
  filters: { cat: 'all', brand: 'all', note: 'all', price: 'all', sort: 'featured' },
  wishlist: []
};
var state = window.state;

var SITE_URL = window.SITE_URL || 'https://www.rangoutlet.com';
var PAGE_SIZE = 24;
window.PAGE_SIZE = PAGE_SIZE;

window.__svgPh = function() {
  return `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#faf6ee;color:#b8935a;font-size:2.5rem;" aria-label="Fragrance Placeholder">🌸</div>`;
};

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}
window.escapeHtml = escapeHtml;

function fmt(n) {
  if (n == null || isNaN(n)) return '$0.00';
  if (typeof n === 'string') n = parseFloat(n.replace(/[^0-9.]/g, '')) || 0;
  return '$' + Number(n).toFixed(2);
}
window.fmt = fmt;

function hashCode(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = ((h<<5)-h) + str.charCodeAt(i), h |= 0;
  return Math.abs(h);
}
window.hashCode = hashCode;

var CATEGORY_LABELS = { mens: "Men's", womens: "Women's", unisex: "Unisex", 'gift-sets': "Gift Sets" };
window.CATEGORY_LABELS = CATEGORY_LABELS;

var CATEGORY_PATH = { mens:'mens-cologne', womens:'womens-perfume', unisex:'unisex-fragrances', 'gift-sets':'gift-sets' };
window.CATEGORY_PATH = CATEGORY_PATH;

var PATH_CATEGORY = Object.fromEntries(Object.entries(CATEGORY_PATH).map(([k,v]) => [v,k]));
window.PATH_CATEGORY = PATH_CATEGORY;

var BRAND_HUBS = {
  'tom-ford': { name: 'Tom Ford', matchers: ['tom ford'], tagline: 'Luxurious dark elegance for the modern icon', color: '#1a1a1a' },
  'versace': { name: 'Versace', matchers: ['versace'], tagline: 'Bold Italian glamour & Mediterranean passion', color: '#C8A96A' },
  'chanel': { name: 'Chanel', matchers: ['chanel'], tagline: 'Timeless French elegance since 1909', color: '#000000' },
  'dior': { name: 'Dior', matchers: ['dior', 'christian dior'], tagline: 'Modern luxury from the house of Dior', color: '#1d1d1f' },
  'creed': { name: 'Creed', matchers: ['creed'], tagline: 'Niche masterpieces crafted since 1760', color: '#2a3d2a' },
  'yves-saint-laurent': { name: 'Yves Saint Laurent', matchers: ['yves saint laurent', 'ysl'], tagline: 'Daring, sensual, revolutionary scents', color: '#4a0e0e' },
  'armaf': { name: 'Armaf', matchers: ['armaf'], tagline: 'Luxury Oriental fragrance at unbeatable value', color: '#6d4a1f' },
  'calvin-klein': { name: 'Calvin Klein', matchers: ['calvin klein'], tagline: 'Minimalist modern American classics', color: '#1d1d1f' },
  'hugo-boss': { name: 'Hugo Boss', matchers: ['hugo boss'], tagline: 'Confident scents for the modern professional', color: '#2b2b2b' },
  'burberry': { name: 'Burberry', matchers: ['burberry'], tagline: 'Timeless British sophistication', color: '#3b2f22' },
  'gucci': { name: 'Gucci', matchers: ['gucci'], tagline: 'Italian luxury with bold personality', color: '#004225' },
  'giorgio-armani': { name: 'Giorgio Armani', matchers: ['giorgio armani', 'armani'], tagline: 'Elegant Italian craftsmanship', color: '#1d1d1f' },
  'paco-rabanne': { name: 'Paco Rabanne', matchers: ['paco rabanne'], tagline: 'Bold, metallic, unforgettable scents', color: '#8c7853' },
  'dolce-gabbana': { name: 'Dolce & Gabbana', matchers: ['dolce & gabbana', 'dolce and gabbana', 'dolce&gabbana', 'd&g'], tagline: 'Passionate Italian luxury and Mediterranean allure', color: '#1a1a1a' },
  'prada': { name: 'Prada', matchers: ['prada'], tagline: 'Avant-garde Italian elegance and sophisticated modern luxury', color: '#000000' },
  'bvlgari': { name: 'Bvlgari', matchers: ['bvlgari', 'bulgari'], tagline: 'Opulent Roman jewelry craftsmanship captured in fragrance', color: '#8c7853' },
  'montblanc': { name: 'Montblanc', matchers: ['montblanc', 'mont blanc'], tagline: 'Refined Swiss craftsmanship for the modern adventurer', color: '#1d1d1f' },
  'afnan': { name: 'Afnan', matchers: ['afnan'], tagline: 'Exquisite Middle Eastern craftsmanship and viral long-lasting scents', color: '#6d4a1f' },
  'lattafa': { name: 'Lattafa', matchers: ['lattafa'], tagline: 'Authentic Arabian luxury and beast-mode performance', color: '#8b6b3f' },
  'mancera': { name: 'Mancera', matchers: ['mancera'], tagline: 'Intense Parisian niche perfumery with oriental richness', color: '#2b2b2b' },
  'montale': { name: 'Montale', matchers: ['montale'], tagline: 'High-concentration Parisian Aoud and rare oriental essences', color: '#1a1a1a' },
  'givenchy': { name: 'Givenchy', matchers: ['givenchy'], tagline: 'Aristocratic French chic and rebellious haute couture scents', color: '#000000' },
  'carolina-herrera': { name: 'Carolina Herrera', matchers: ['carolina herrera'], tagline: 'Empowered Manhattan elegance and iconic modern allure', color: '#2f1a24' }
};
window.BRAND_HUBS = BRAND_HUBS;

var SCENT_NOTES = {
  'oud': { label: '🪵 Oud', keywords: ['oud', 'agarwood'] },
  'vanilla': { label: '🍦 Vanilla', keywords: ['vanilla', 'vanille'] },
  'amber': { label: '✨ Amber', keywords: ['amber', 'ambergris', 'ambroxan'] },
  'rose': { label: '🌹 Rose', keywords: ['rose', 'rosa'] },
  'citrus': { label: '🍋 Citrus/Fresh', keywords: ['citrus', 'lemon', 'bergamot', 'orange', 'grapefruit', 'lime', 'fresh', 'aquatic'] },
  'woody': { label: '🌲 Woody', keywords: ['cedar', 'sandalwood', 'wood', 'vetiver', 'patchouli'] },
  'floral': { label: '🌸 Floral', keywords: ['jasmine', 'floral', 'flower', 'lily', 'tuberose', 'gardenia', 'orchid'] },
  'leather': { label: '🧥 Leather', keywords: ['leather', 'suede'] },
  'spicy': { label: '🌶️ Spicy', keywords: ['spicy', 'pepper', 'cinnamon', 'cardamom', 'clove', 'ginger'] },
  'sweet': { label: '🍯 Sweet/Gourmand', keywords: ['sweet', 'chocolate', 'caramel', 'honey', 'tonka', 'praline'] }
};
window.SCENT_NOTES = SCENT_NOTES;

var CATEGORY_SEO = {
  'mens': { title: "Discount Men's Cologne & Fragrances Sale | RangOutlet", desc: "Shop authentic designer cologne for men at outlet prices. Browse top brands including Versace, Tom Ford, Hugo Boss, and Calvin Klein with free shipping over $50.", heading: "Men's Designer Colognes & Fragrances" },
  'womens': { title: "Discount Women's Perfume & Fragrances | RangOutlet", desc: "Discover luxury women's perfumes at outlet prices. Find top designer scents from Chanel, Yves Saint Laurent, Gucci, and Dolce & Gabbana.", heading: "Women's Designer Perfumes & Fragrances" },
  'unisex': { title: "Unisex Fragrances & Niche Perfumes | RangOutlet", desc: "Browse premium unisex fragrances and niche perfumes at discount outlet prices. Free shipping on orders over $50.", heading: "Unisex & Niche Fragrances" },
  'gift-sets': { title: "Designer Fragrance Gift Sets on Sale | RangOutlet", desc: "Buy authentic perfume and cologne gift sets at outlet prices. Perfect gifts for men and women with free shipping over $50.", heading: "Designer Fragrance Gift Sets" },
  'default': { title: "All Fragrances — Discount Designer Perfume & Cologne | RangOutlet", desc: "Browse over 10,000 authentic designer fragrances at outlet prices. Men's colognes, women's perfumes, and gift sets with free shipping over $50.", heading: "All Fragrances" }
};
window.CATEGORY_SEO = CATEGORY_SEO;

var FALLBACK_SAMPLE = [
  {"id":"571506","name":"Obsession","brand":"Calvin Klein","type":"Eau De Toilette Spray (Tester) 4.2 oz","size":"4.2 oz","gender":"Men","category":"mens","desc":"A refreshing, oriental, woody fragrance with lavender, mandarin, clove, nutmeg and amber.","image":"https://img.fragrancex.com/images/products/sku/large/ObsCM42EDP.jpg","cost":15.0,"price":20.99},
  {"id":"400105","name":"Opium","brand":"Yves Saint Laurent","type":"Eau De Toilette Spray 3.3 oz","size":"3.3 oz","gender":"Men","category":"mens","desc":"A sharp, oriental, woody fragrance with vanilla, ginger, pepper and cedar.","image":"https://img.fragrancex.com/images/products/sku/large/OPI100TSM.jpg","cost":99.0,"price":138.99},
  {"id":"429836","name":"PACO Unisex","brand":"Paco Rabanne","type":"Eau De Toilette Spray (Unisex Tester) 3.4 oz","size":"3.4 oz","gender":"Men","category":"unisex","desc":"A fresh blend of citrus, berries, grass and musk.","image":"https://img.fragrancex.com/images/products/sku/large/putests.jpg","cost":18.17,"price":25.99},
  {"id":"401019","name":"Red Jeans","brand":"Versace","type":"Eau De Toilette Spray 2.5 oz","size":"2.5 oz","gender":"Women","category":"womens","desc":"A sharp, flowery fragrance with jasmine, vanilla, musk, sandalwood and lily.","image":"https://img.fragrancex.com/images/products/sku/large/W140766R.jpg","cost":15.34,"price":21.99},
  {"id":"532708","name":"Coco Mademoiselle","brand":"Chanel","type":"Eau De Parfum Spray 1.7 oz","size":"1.7 oz","gender":"Women","category":"womens","desc":"Sweet and woody notes of bergamot, mandarin orange and orange blossom.","image":"https://img.fragrancex.com/images/products/sku/large/COMES17.jpg","cost":151.6,"price":211.99},
  {"id":"402424","name":"Weekend","brand":"Burberry","type":"Eau De Toilette Spray 3.4 oz","size":"3.4 oz","gender":"Men","category":"mens","desc":"A sharp, woody, mossy fragrance of crisp woods and citrus.","image":"https://img.fragrancex.com/images/products/sku/large/M141060W.jpg","cost":27.83,"price":38.99},
  {"id":"450140","name":"Baldessarini","brand":"Hugo Boss","type":"Eau De Cologne Spray (Tester) 2.5 oz","size":"2.5 oz","gender":"Men","category":"mens","desc":"Rich, earthy and euphoric, refined by living patchouli flower.","image":"https://img.fragrancex.com/images/products/sku/large/BM25U.jpg","cost":23.0,"price":31.99},
  {"id":"411205","name":"Dolce & Gabbana","brand":"Dolce & Gabbana","type":"Eau De Toilette Spray 4.2 oz","size":"4.2 oz","gender":"Men","category":"mens","desc":"Refined, spicy, lavender and amber with lemon, orange and cedar.","image":"https://img.fragrancex.com/images/products/sku/large/MDOLCE.jpg","cost":37.24,"price":51.99},
  {"id":"412776","name":"Emporio Armani","brand":"Giorgio Armani","type":"Eau De Toilette Spray 3.4 oz","size":"3.4 oz","gender":"Men","category":"mens","desc":"A sharp, woody, mossy fragrance with spices, vetiver and aromatic woods.","image":"https://img.fragrancex.com/images/products/sku/large/MEMPORA.jpg","cost":58.0,"price":80.99},
  {"id":"413786","name":"Gucci Rush","brand":"Gucci","type":"Eau De Toilette Spray 1.7 oz","size":"1.7 oz","gender":"Women","category":"womens","desc":"Floral gardenia, coriander seeds, jasmine, rose and vanilla.","image":"https://img.fragrancex.com/images/products/sku/large/RUSTS17.jpg","cost":69.0,"price":96.99},
  {"id":"463402","name":"Black Orchid","brand":"Tom Ford","type":"Eau De Parfum Spray 1 oz","size":"1 oz","gender":"Women","category":"womens","desc":"An intoxicating, luxurious blend developed under the Tom Ford name.","image":"https://img.fragrancex.com/images/products/sku/large/TOMFBOES1.jpg","cost":56.71,"price":79.99}
];
window.FALLBACK_SAMPLE = FALLBACK_SAMPLE;

var state = {
  all: [...FALLBACK_SAMPLE], byId: {}, bySlug: {}, usingFallback: true,
  shop: { category: '', brands: new Set(), notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', query: '', visibleCount: PAGE_SIZE },
  brand: { slug: '', notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', visibleCount: PAGE_SIZE },
  promo: null
};
state.all.forEach(p => { p.slug = p.slug || p.id; state.byId[p.id] = p; state.bySlug[p.slug] = p; });
window.state = state;

function productHasNote(p, noteKey) {
  const note = SCENT_NOTES[noteKey];
  if (!note) return false;
  const haystack = ((p.name || '') + ' ' + (p.desc || '') + ' ' + (p.type || '')).toLowerCase();
  return note.keywords.some(kw => haystack.includes(kw));
}
window.productHasNote = productHasNote;

function productBelongsToBrand(p, brandSlug) {
  const hub = BRAND_HUBS[brandSlug];
  if (!hub) return false;
  const brand = (p.brand || '').toLowerCase();
  return hub.matchers.some(m => brand.includes(m));
}
window.productBelongsToBrand = productBelongsToBrand;

var wishlist = [];
try { wishlist = JSON.parse(localStorage.getItem('rangoutlet_wishlist') || '[]'); } catch(e){ wishlist = []; }
window.wishlist = wishlist;

function saveWishlist(){ try { localStorage.setItem('rangoutlet_wishlist', JSON.stringify(wishlist)); } catch(e){} }
window.saveWishlist = saveWishlist;

function isWished(id){ return wishlist.includes(id); }
window.isWished = isWished;

function toggleWish(id){
  if (isWished(id)) wishlist = wishlist.filter(x => x !== id);
  else { wishlist.push(id); try { if (window.trackEvent) trackEvent('add_to_wishlist', { item_id: id }); } catch(e){} }
  saveWishlist();
  renderWishBadge();
}
window.toggleWish = toggleWish;

function renderWishBadge(){
  const badge = document.getElementById('wishCount');
  if(badge){ badge.hidden = wishlist.length === 0; badge.textContent = wishlist.length; }
  const mbadge = document.getElementById('mnavWishBadge');
  if(mbadge){ mbadge.hidden = wishlist.length === 0; mbadge.textContent = wishlist.length; }
}
window.renderWishBadge = renderWishBadge;

var catalogLoading = false;
var catalogLoaded = false;
window.catalogLoaded = catalogLoaded;

async function loadCatalog() {
  if (window._catalogFetching) return;
  window._catalogFetching = true;

  console.log("🔄 Fetching full catalog database...");

  const candidateUrls = [
    '/assets/catalog.json',
    '/catalog.json',
    '/assets/products.json',
    '/products.json',
    '/data/catalog.json',
    '/data/products.json'
  ];

  let rawData = null;
  let successUrl = '';

  for (const url of candidateUrls) {
    try {
      const res = await fetch(url, { 
        headers: { 'Accept': 'application/json' },
        cache: 'no-cache'
      });
      if (res.ok) {
        const text = await res.text();
        const trimmed = text.trim();
        if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
          const parsed = JSON.parse(trimmed);
          const list = Array.isArray(parsed) ? parsed : (parsed.products || parsed.items || []);
          if (list && list.length > 50) {
            rawData = list;
            successUrl = url;
            break;
          }
        }
      }
    } catch (e) {}
  }

  if (rawData && rawData.length > 0) {
    console.log(`✅ Loaded ${rawData.length} products successfully from: ${successUrl}`);

    if (typeof state === 'undefined' || !state) {
      window.state = { all: [], byId: {}, bySlug: {}, cart: [] };
    }

    const processed = rawData.map(p => {
      const rawPrice = parseFloat(p.price) || 0;
      if (rawPrice < 30) {
        p.price = (rawPrice * 1.5).toFixed(2);
      } else {
        p.price = (rawPrice * 1.35).toFixed(2);
      }

      p.slug = p.slug || (p.brand + '-' + p.name + '-' + (p.size || '') + '-' + p.id)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const rr = window.getRatingAndReviews ? window.getRatingAndReviews(p) : { rating: "4.8", reviews: "127" };
      p.rating = rr.rating;
      p.reviews = rr.reviews;
      p.reviewCount = rr.reviews;

      state.byId[p.id] = p;
      state.bySlug[p.slug] = p;

      return p;
    });

    state.all = processed;
    window.ALL_PRODUCTS = processed;
    window.products = processed;
    window.catalogLoaded = true;

    if (typeof window.route === 'function') {
      window.route();
    } else if (typeof window.handleRoute === 'function') {
      window.handleRoute();
    } else if (typeof renderShop === 'function') {
      renderShop();
    }
  } else {
    console.warn("⚠️ Full catalog JSON file not found on asset paths. Using initial featured catalog.");
  }

  window._catalogFetching = false;
}
window.loadCatalog = loadCatalog;

if (document.readyState === 'complete' || document.readyState === 'interactive') {
  loadCatalog();
} else {
  document.addEventListener('DOMContentLoaded', loadCatalog);
}

function productCard(p, isFirstCard) {
  if (!p) return '';
  try {
    const id = p.id || p.sku || '0';
    const slug = p.slug || id;
    const name = typeof escapeHtml === 'function' ? escapeHtml(p.name || 'Designer Fragrance') : (p.name || '');
    const brand = typeof escapeHtml === 'function' ? escapeHtml(p.brand || 'RangOutlet') : (p.brand || '');
    const size = typeof escapeHtml === 'function' ? escapeHtml(p.size || '') : (p.size || '');
    const image = p.image || `https://img.fragrancex.com/images/products/parent/medium/${id}.jpg`;
    const price = typeof fmt === 'function' ? fmt(p.price) : `$${parseFloat(p.price || 0).toFixed(2)}`;

    const rr = window.getRatingAndReviews(p);
    const starGraphics = window.renderStarsHtml(rr.rating);

    const wished = typeof isWished === 'function' ? isWished(id) : false;
    const imgAttr = isFirstCard ? 'loading="eager" fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';

    return `<div class="p-card" data-id="${id}" data-slug="${slug}" role="link" tabindex="0" style="min-width:200px;max-width:240px;background:#fff;border:1px solid #e8e8ed;border-radius:12px;padding:12px;flex:0 0 210px;box-shadow:0 2px 8px rgba(0,0,0,0.04);position:relative;display:flex;flex-direction:column;justify-content:space-between;">
      <button class="wish-btn ${wished ? 'active' : ''}" data-wish="${id}" aria-label="Save to wishlist" style="position:absolute;top:10px;right:10px;background:rgba(255,255,255,0.85);border:0;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2;">
        <svg viewBox="0 0 24 24" stroke-width="2" style="width:18px;height:18px;stroke:#666;fill:${wished ? '#b8935a' : 'none'}"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.6Z"/></svg>
      </button>
      <div class="thumb" style="height:180px;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-bottom:10px;background:#faf6ee;border-radius:8px;">
        <img src="${image}" alt="${name}" ${imgAttr} width="200" height="180" style="max-width:100%;max-height:100%;object-fit:contain;" onerror="if(window.__svgPh) this.parentElement.innerHTML=window.__svgPh();">
      </div>
      <div class="body">
        <div class="pbrand" style="font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px;font-weight:600;">${brand}</div>
        <h4 style="margin:4px 0;font-size:14px;color:#1d1d1f;line-height:1.3;height:36px;overflow:hidden;">${name}</h4>
        <div class="psize" style="font-size:12px;color:#666;margin-bottom:4px;">${size}</div>
        <div class="p-rating" style="display:flex;align-items:center;gap:4px;margin:4px 0 6px;">
          ${starGraphics}
          <span style="font-weight:700;font-size:12px;color:#1d1d1f;margin-left:2px;">${rr.rating}</span>
          <span style="color:#666;font-size:11px;">(${rr.reviews})</span>
        </div>
        <div class="prow" style="display:flex;justify-content:space-between;align-items:center;">
          <span class="price" style="font-size:16px;font-weight:700;color:#1d1d1f;">${price}</span>
          <button class="add-mini" data-id="${id}" style="background:#b8935a;color:#fff;border:0;padding:6px 14px;border-radius:6px;font-weight:700;cursor:pointer;font-size:12px;">Add</button>
        </div>
      </div>
    </div>`;
  } catch(err) {
    console.error('productCard render error:', err, p);
    return '';
  }
}
window.productCard = productCard;

function findProductBySlugOrId(targetSlug) {
  if (!targetSlug) return null;
  const clean = String(targetSlug).toLowerCase().trim().replace(/\/+$/, '').replace(/^.*\/products\//, '');
  
  const catalog = (typeof state !== 'undefined' && state.all && state.all.length)
    ? state.all
    : (window.ALL_PRODUCTS || window.products || []);

  if (!catalog || !catalog.length) return null;

  let found = catalog.find(p => String(p.slug || '').toLowerCase() === clean || String(p.id || '').toLowerCase() === clean);
  if (found) return found;

  const parts = clean.split('-');
  const possibleId = parts[parts.length - 1];
  if (possibleId && !isNaN(possibleId)) {
    found = catalog.find(p => String(p.id) === possibleId);
    if (found) return found;
  }

  const cleanTarget = clean.replace(/[^a-z0-9]/g, '');
  return catalog.find(p => {
    const pBrand = String(p.brand || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const pName = String(p.name || p.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const combined = pBrand + pName;
    return combined.includes(cleanTarget) || cleanTarget.includes(combined) || cleanTarget.includes(pName);
  });
}
window.findProductBySlugOrId = findProductBySlugOrId;
window.state = state;
