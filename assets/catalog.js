// =================================================================
// FILE 2: catalog-v2.js
// Constants, State, Catalog Loader, Rendering
// =================================================================

const SITE_URL = 'https://rangoutlet.com';
const ORDER_WEBHOOK_URL = 'https://orders-api.khatrihemant.workers.dev/api/orders';
const NEWSLETTER_API = 'https://orders-api.khatrihemant.workers.dev/api/newsletter';
const FREE_SHIP_THRESHOLD = 50;
const FLAT_SHIPPING = 7.95;
const PAGE_SIZE = 24;

const __svgPh = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="%23f5f5f5"/><text x="150" y="150" text-anchor="middle" fill="%23999" font-family="sans-serif" font-size="14">No Image</text></svg>';

function escapeHtml(str) { return !str ? '' : String(str).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' }[m])); }
function fmt(n) { return '$' + Number(n).toFixed(2); }
function productRating(id) { const r = window.getRatingAndReviews ? window.getRatingAndReviews(id) : { rating: 4.5 }; return r.rating.toFixed(1); }
function starsHtml(rating) { return window.renderStarsHtml ? window.renderStarsHtml(rating) : '★★★★★'; }

function updateRouteSEO(path) {
  if (path === '/' || path.includes('index')) document.title = 'RangOutlet - Authentic Designer Fragrances';
  else if (path === '/shop') document.title = 'Shop All Fragrances | RangOutlet';
  else if (path === '/wishlist') document.title = 'My Wishlist | RangOutlet';
  else if (path === '/guides') document.title = 'Fragrance Guides | RangOutlet';
}

function toast(msg) {
  let t = document.getElementById('global-toast');
  if (!t) { t = document.createElement('div'); t.id = 'global-toast'; t.className = 'global-toast'; t.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:12px 24px;border-radius:4px;z-index:9999;opacity:0;transition:opacity 0.3s;'; document.body.appendChild(t); }
  t.innerText = msg;
  t.style.opacity = '1';
  setTimeout(() => t.style.opacity = '0', 2500);
}

const CATEGORY_LABELS = { 'mens-cologne': "Men's Cologne", 'womens-perfume': "Women's Perfume", 'unisex': "Unisex", 'gift-sets': "Gift Sets", 'niche': "Niche" };
const BRAND_HUBS = ['calvin-klein','versace','dior','gucci','chanel','ysl','burberry','dolce-gabbana','armani','prada','hugo-boss','ralph-lauren','tom-ford','jean-paul-gaultier','paco-rabanne','azzaro','davidoff','issey-miyake','montblanc','lacoste','bvlgari','carolina-herrera','escada'];
const PROMO_CODES = { 'WELCOME10': { type: 'percent', value: 0.10 }, 'BUNDLE5': { type: 'percent', value: 0.05 }, 'SAVE15': { type: 'percent', value: 0.15 }, 'FREESHIP': { type: 'flat', value: 7.95 } };
const ANNOUNCE_MESSAGES = ['🔥 FREE Shipping on orders over $50', '✨ 100% Authentic Guarantee', '💝 Use code WELCOME10 for 10% off', '🚚 Fast US Shipping'];

const GUIDES_DATA_RAW = [
  { slug: 'best-mens-cologne-2025', title: 'Best Men\'s Cologne 2025', date: 'Jan 2025', excerpt: 'Top picks for men\'s cologne this year.', body: '<p>Our editors tested the top 50 colognes.</p>' },
  { slug: 'womens-perfume-guide', title: 'Ultimate Women\'s Perfume Guide', date: 'Jan 2025', excerpt: 'Complete guide to women\'s perfume.', body: '<p>Pick the perfect scent for every occasion.</p>' },
  { slug: 'how-to-choose-fragrance', title: 'How to Choose a Fragrance', date: 'Feb 2025', excerpt: 'Tips for picking the right scent.', body: '<p>Consider skin chemistry, season, and occasion.</p>' },
  { slug: 'top-niche-brands', title: 'Top Niche Fragrance Brands', date: 'Feb 2025', excerpt: 'Discover indie perfume houses.', body: '<p>Niche brands offer unique scents.</p>' },
  { slug: 'gift-sets-guide', title: 'Fragrance Gift Sets Guide', date: 'Mar 2025', excerpt: 'Best gift sets for every budget.', body: '<p>Perfect for birthdays and holidays.</p>' },
  { slug: 'oud-fragrances', title: 'Guide to Oud Fragrances', date: 'Mar 2025', excerpt: 'All about oud.', body: '<p>Oud is prized in perfumery.</p>' }
];
const GUIDES_DATA = GUIDES_DATA_RAW.map(g => ({ ...g, path: `/guides/${g.slug}` }));

const FALLBACK_SAMPLE = [
  { id: 'fb1', name: 'Obsession by Calvin Klein', slug: 'obsession-calvin-klein', brand: 'Calvin Klein', category: 'mens-cologne', price: 60.74, image: __svgPh, description: 'Classic masculine fragrance.' },
  { id: 'fb2', name: 'Versace Eros', slug: 'versace-eros', brand: 'Versace', category: 'mens-cologne', price: 72.00, image: __svgPh, description: 'Intense and seductive.' },
  { id: 'fb3', name: 'Dior Sauvage', slug: 'dior-sauvage', brand: 'Dior', category: 'mens-cologne', price: 95.00, image: __svgPh, description: 'Modern and fresh.' },
  { id: 'fb4', name: 'Chanel No 5', slug: 'chanel-no5', brand: 'Chanel', category: 'womens-perfume', price: 110.00, image: __svgPh, description: 'The timeless classic.' },
  { id: 'fb5', name: 'Gucci Bloom', slug: 'gucci-bloom', brand: 'Gucci', category: 'womens-perfume', price: 88.00, image: __svgPh, description: 'Floral explosion.' },
  { id: 'fb6', name: 'Tom Ford Oud Wood', slug: 'tom-ford-oud-wood', brand: 'Tom Ford', category: 'unisex', price: 250.00, image: __svgPh, description: 'Luxurious oud blend.' },
  { id: 'fb7', name: 'Armani Code', slug: 'armani-code', brand: 'Armani', category: 'mens-cologne', price: 78.00, image: __svgPh, description: 'Mysterious and bold.' },
  { id: 'fb8', name: 'YSL Black Opium', slug: 'ysl-black-opium', brand: 'YSL', category: 'womens-perfume', price: 95.00, image: __svgPh, description: 'Addictive coffee notes.' }
];

const state = { all: FALLBACK_SAMPLE.slice(), wishlist: [], filters: { category: null } };
try { state.wishlist = JSON.parse(localStorage.getItem('rangoutlet_wish') || '[]'); } catch(e) {}

function productBelongsToBrand(p, brandSlug) { return p && p.brand && p.brand.toLowerCase().replace(/\s+/g, '-') === brandSlug; }

function toggleWishlist(id) {
  const idx = state.wishlist.indexOf(id);
  if (idx >= 0) state.wishlist.splice(idx, 1); else state.wishlist.push(id);
  try { localStorage.setItem('rangoutlet_wish', JSON.stringify(state.wishlist)); } catch(e) {}
  renderWishBadge();
}
function isInWishlist(id) { return state.wishlist.includes(id); }
function renderWishBadge() { const b = document.querySelector('.wish-count'); if (b) b.innerText = state.wishlist.length; }

let catalogLoading = false, catalogLoaded = false;
async function loadCatalog() {
  if (catalogLoading || catalogLoaded) return;
  catalogLoading = true;
  try {
    const res = await fetch('/products.json', { cache: 'force-cache' });
    if (res.ok) {
      const raw = await res.json();
      const items = Array.isArray(raw) ? raw : (raw.items || raw.products || []);
      if (items.length) {
        state.all = items.map(p => {
          const price = parseFloat(p.price) || 0;
          return { ...p, price: +(price * (price < 30 ? 1.5 : 1.35)).toFixed(2) };
        });
        catalogLoaded = true;
      }
    }
  } catch(e) { console.warn('Catalog fallback', e); } finally { catalogLoading = false; }
  // Refresh current view
  if (typeof window.route === 'function') window.route();
}

function productCard(p) {
  const card = document.createElement('div');
  card.className = 'product-card fade-in';
  const r = productRating(p.id);
  const inWish = isInWishlist(p.id);
  card.innerHTML = `
    <div class="product-card-image">
      <img src="${p.image || __svgPh}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.src='${__svgPh}'">
      <button class="p-wish-btn ${inWish ? 'active' : ''}" aria-label="Wishlist">♡</button>
    </div>
    <div class="product-card-info">
      <div class="p-brand">${escapeHtml((p.brand || '').toUpperCase())}</div>
      <div class="p-name">${escapeHtml(p.name)}</div>
      <div class="p-rating">${starsHtml(r)} <span class="p-rate-num">${r}</span> <span class="p-rate-count">(247)</span></div>
      <div class="p-row">
        <div class="p-price">${fmt(p.price)}</div>
        <button class="p-add-btn">Add</button>
      </div>
    </div>`;
  return card;
}

function wireCardEvents(card, p) {
  const addBtn = card.querySelector('.p-add-btn');
  if (addBtn) addBtn.addEventListener('click', (e) => {
    e.stopPropagation(); e.preventDefault();
    if (window.addToCart) {
      window.addToCart(p.id, 1);
      addBtn.classList.add('added');
      addBtn.innerText = '✓';
      setTimeout(() => { addBtn.classList.remove('added'); addBtn.innerText = 'Add'; }, 1500);
    }
  });
  const wishBtn = card.querySelector('.p-wish-btn');
  if (wishBtn) wishBtn.addEventListener('click', (e) => {
    e.stopPropagation(); e.preventDefault();
    toggleWishlist(p.id);
    wishBtn.classList.toggle('active', isInWishlist(p.id));
  });
  card.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    if (window.go) window.go(null, `/product/${p.slug || p.id}`);
  });
}

function observeFades() {
  if (!window.IntersectionObserver) return;
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }), { threshold: 0.1 });
  document.querySelectorAll('.fade-in:not(.visible)').forEach(el => io.observe(el));
}

let announceIdx = 0;
function initAnnounceRotator() {
  const bar = document.getElementById('announce-bar-text') || document.querySelector('.announce-text');
  if (!bar) return;
  bar.innerText = ANNOUNCE_MESSAGES[0];
  setInterval(() => { announceIdx = (announceIdx + 1) % ANNOUNCE_MESSAGES.length; bar.innerText = ANNOUNCE_MESSAGES[announceIdx]; }, 4000);
}
function initQuiz() {}
function initSocialProofToaster() {}
function trackEvent(name, params) { try { if (window.gtag) window.gtag('event', name, params || {}); } catch(e) {} }
function renderSocialShareBar() {}

// ============ RENDER FUNCTIONS ============
// RULE: Each render writes ONLY to its own view container.
// Home view is static HTML in index.html — we only populate sub-grids.

function renderHome() {
  // Populate Guides grid if present
  const guidesGrid = document.getElementById('homeGuidesGrid');
  if (guidesGrid && guidesGrid.children.length === 0) {
    guidesGrid.innerHTML = GUIDES_DATA.slice(0, 6).map(g => `
      <a class="guide-card" href="${g.path}" onclick="window.go(event, '${g.path}')">
        <h3>${g.title}</h3>
        <p>${g.excerpt}</p>
      </a>`).join('');
  }

  // Populate Featured Picks
  const featured = document.getElementById('home-featured-grid') || document.getElementById('featuredGrid') || document.getElementById('featured-grid');
  if (featured) {
    featured.innerHTML = '';
    state.all.slice(0, 8).forEach(p => { const c = productCard(p); featured.appendChild(c); wireCardEvents(c, p); });
  }

  // Populate More to Explore
  const more = document.getElementById('home-more-grid') || document.getElementById('moreGrid') || document.getElementById('more-grid');
  if (more) {
    more.innerHTML = '';
    state.all.slice(8, 20).forEach(p => { const c = productCard(p); more.appendChild(c); wireCardEvents(c, p); });
  }

  observeFades();
}

function renderShop(cat) {
  if (cat) state.filters.category = cat;
  const view = document.getElementById('shop-view');
  if (!view) return;
  const label = cat ? (CATEGORY_LABELS[cat] || cat) : 'Shop All';
  view.innerHTML = `
    <div class="shop-container" style="padding:40px 20px;max-width:1400px;margin:0 auto;">
      <h1 style="margin-bottom:30px;">${label}</h1>
      <div class="product-grid" id="shop-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:20px;"></div>
    </div>`;
  const grid = document.getElementById('shop-grid');
  const list = state.all.filter(p => !cat || p.category === cat);
  list.slice(0, PAGE_SIZE).forEach(p => { const c = productCard(p); grid.appendChild(c); wireCardEvents(c, p); });
  observeFades();
}

function renderBrandHub(brand) {
  const view = document.getElementById('brand-hub-view');
  if (!view) return;
  const label = brand.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  view.innerHTML = `
    <div class="brand-hub" style="padding:40px 20px;max-width:1400px;margin:0 auto;">
      <h1>${label}</h1>
      <div class="product-grid" id="brand-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:20px;"></div>
    </div>`;
  const grid = document.getElementById('brand-grid');
  const list = state.all.filter(p => productBelongsToBrand(p, brand));
  if (!list.length) grid.innerHTML = '<p>Loading products...</p>';
  list.forEach(p => { const c = productCard(p); grid.appendChild(c); wireCardEvents(c, p); });
}

function renderWishlistPage() {
  const view = document.getElementById('wishlist-view');
  if (!view) return;
  view.innerHTML = `
    <div class="wishlist-page" style="padding:40px 20px;max-width:1400px;margin:0 auto;">
      <h1>My Wishlist</h1>
      <div class="product-grid" id="wish-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:20px;"></div>
    </div>`;
  const grid = document.getElementById('wish-grid');
  const list = state.all.filter(p => state.wishlist.includes(p.id));
  if (!list.length) grid.innerHTML = '<p>Your wishlist is empty.</p>';
  list.forEach(p => { const c = productCard(p); grid.appendChild(c); wireCardEvents(c, p); });
}

function renderGuidesIndex() {
  const view = document.getElementById('guides-view');
  if (!view) return;
  view.innerHTML = `
    <div class="guides-index" style="padding:40px 20px;max-width:1400px;margin:0 auto;">
      <h1>Fragrance Guides</h1>
      <div class="guides-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px;margin-top:30px;">
        ${GUIDES_DATA.map(g => `
          <a class="guide-card" href="${g.path}" onclick="window.go(event, '${g.path}')" style="display:block;padding:20px;border:1px solid #e5e5e5;border-radius:8px;text-decoration:none;color:inherit;">
            <h3 style="margin:0 0 10px;">${g.title}</h3>
            <p style="margin:0;color:#666;">${g.excerpt}</p>
          </a>`).join('')}
      </div>
    </div>`;
}

function renderGuideDetail(slug) {
  const view = document.getElementById('guide-detail-view');
  if (!view) return;
  const g = GUIDES_DATA.find(x => x.slug === slug);
  view.innerHTML = g ? `
    <article style="padding:40px 20px;max-width:800px;margin:0 auto;">
      <h1>${g.title}</h1>
      <p style="color:#666;">${g.date}</p>
      <div>${g.body}</div>
    </article>` : '<p style="padding:40px;text-align:center;">Guide not found.</p>';
}

// Exports
window.state = state;
window.productCard = productCard;
window.wireCardEvents = wireCardEvents;
window.loadCatalog = loadCatalog;
window.renderHome = renderHome;
window.renderShop = renderShop;
window.renderBrandHub = renderBrandHub;
window.renderWishlistPage = renderWishlistPage;
window.renderGuidesIndex = renderGuidesIndex;
window.renderGuideDetail = renderGuideDetail;
window.toggleWishlist = toggleWishlist;
window.isInWishlist = isInWishlist;
window.renderWishBadge = renderWishBadge;
window.toast = toast;
window.fmt = fmt;
window.escapeHtml = escapeHtml;
window.starsHtml = starsHtml;
window.productRating = productRating;
window.trackEvent = trackEvent;
window.initAnnounceRotator = initAnnounceRotator;
window.initQuiz = initQuiz;
window.updateRouteSEO = updateRouteSEO;
window.FREE_SHIP_THRESHOLD = FREE_SHIP_THRESHOLD;
window.FLAT_SHIPPING = FLAT_SHIPPING;
window.PROMO_CODES = PROMO_CODES;
window.ORDER_WEBHOOK_URL = ORDER_WEBHOOK_URL;
window.NEWSLETTER_API = NEWSLETTER_API;
window.GUIDES_DATA = GUIDES_DATA;
window.BRAND_HUBS = BRAND_HUBS;
window.CATEGORY_LABELS = CATEGORY_LABELS;
window.renderSocialShareBar = renderSocialShareBar;
