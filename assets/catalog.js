// =================================================================
// FILE 2: catalog-v2.js
// Constants, State, Catalog Loader, UI Renderers
// =================================================================

window.SITE_URL = 'https://rangoutlet.com';
window.ORDER_WEBHOOK_URL = 'https://orders-api.khatrihemant.workers.dev/api/orders';
window.NEWSLETTER_API = 'https://orders-api.khatrihemant.workers.dev/api/newsletter';
window.FREE_SHIP_THRESHOLD = 50;
window.FLAT_SHIPPING = 7.95;
window.PAGE_SIZE = 24;

window.__svgPh = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="%23f5f5f5"/><text x="150" y="150" text-anchor="middle" fill="%23999" font-family="sans-serif" font-size="14">No Image</text></svg>';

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
  if (!t) {
    t = document.createElement('div');
    t.id = 'global-toast';
    t.className = 'global-toast';
    document.body.appendChild(t);
  }
  t.innerText = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

window.CATEGORY_LABELS = { 'mens-cologne': "Men's Cologne", 'womens-perfume': "Women's Perfume", 'unisex': "Unisex", 'gift-sets': "Gift Sets", 'niche': "Niche" };
window.BRAND_HUBS = ['calvin-klein','versace','dior','gucci','chanel','ysl','burberry','dolce-gabbana','armani','prada','hugo-boss','ralph-lauren','tom-ford','jean-paul-gaultier','paco-rabanne','azzaro','davidoff','issey-miyake','montblanc','lacoste','bvlgari','carolina-herrera','escada'];
window.PROMO_CODES = { 'WELCOME10': { type: 'percent', value: 0.10 }, 'BUNDLE5': { type: 'percent', value: 0.05 }, 'SAVE15': { type: 'percent', value: 0.15 }, 'FREESHIP': { type: 'flat', value: 7.95 } };
window.ANNOUNCE_MESSAGES = ['🔥 FREE Shipping on orders over $50', '✨ 100% Authentic Guarantee', '💝 Use code WELCOME10 for 10% off', '🚚 Fast US Shipping'];

const GUIDES_DATA_RAW = [
  { slug: 'best-mens-cologne-2025', title: 'Best Men\'s Cologne 2025', date: 'Jan 2025', excerpt: 'Top picks for men\'s cologne this year.', body: '<p>Our editors tested the top 50 colognes.</p>' },
  { slug: 'womens-perfume-guide', title: 'Ultimate Women\'s Perfume Guide', date: 'Jan 2025', excerpt: 'Complete guide to women\'s perfume.', body: '<p>Pick the perfect scent for every occasion.</p>' },
  { slug: 'how-to-choose-fragrance', title: 'How to Choose a Fragrance', date: 'Feb 2025', excerpt: 'Tips for picking the right scent.', body: '<p>Consider skin chemistry, season, and occasion.</p>' },
  { slug: 'top-niche-brands', title: 'Top Niche Fragrance Brands', date: 'Feb 2025', excerpt: 'Discover indie perfume houses.', body: '<p>Niche brands offer unique scents.</p>' },
  { slug: 'gift-sets-guide', title: 'Fragrance Gift Sets Guide', date: 'Mar 2025', excerpt: 'Best gift sets for every budget.', body: '<p>Perfect for birthdays and holidays.</p>' },
  { slug: 'oud-fragrances', title: 'Guide to Oud Fragrances', date: 'Mar 2025', excerpt: 'All about oud.', body: '<p>Oud is prized in perfumery.</p>' }
];
window.GUIDES_DATA = GUIDES_DATA_RAW.map(g => ({ ...g, path: `/guides/${g.slug}` }));

const FALLBACK_SAMPLE = [
  { id: 'fb1', name: 'Obsession by Calvin Klein', slug: 'obsession-calvin-klein', brand: 'Calvin Klein', category: 'mens-cologne', price: 60.74, image: window.__svgPh, description: 'Classic masculine fragrance.' },
  { id: 'fb2', name: 'Versace Eros', slug: 'versace-eros', brand: 'Versace', category: 'mens-cologne', price: 72.00, image: window.__svgPh, description: 'Intense and seductive.' },
  { id: 'fb3', name: 'Dior Sauvage', slug: 'dior-sauvage', brand: 'Dior', category: 'mens-cologne', price: 95.00, image: window.__svgPh, description: 'Modern and fresh.' },
  { id: 'fb4', name: 'Chanel No 5', slug: 'chanel-no5', brand: 'Chanel', category: 'womens-perfume', price: 110.00, image: window.__svgPh, description: 'The timeless classic.' },
  { id: 'fb5', name: 'Gucci Bloom', slug: 'gucci-bloom', brand: 'Gucci', category: 'womens-perfume', price: 88.00, image: window.__svgPh, description: 'Floral explosion.' },
  { id: 'fb6', name: 'Tom Ford Oud Wood', slug: 'tom-ford-oud-wood', brand: 'Tom Ford', category: 'unisex', price: 250.00, image: window.__svgPh, description: 'Luxurious oud blend.' },
  { id: 'fb7', name: 'Armani Code', slug: 'armani-code', brand: 'Armani', category: 'mens-cologne', price: 78.00, image: window.__svgPh, description: 'Mysterious and bold.' },
  { id: 'fb8', name: 'YSL Black Opium', slug: 'ysl-black-opium', brand: 'YSL', category: 'womens-perfume', price: 95.00, image: window.__svgPh, description: 'Addictive coffee notes.' }
];

var state = window.state = window.state || { all: FALLBACK_SAMPLE.slice(), wishlist: [], filters: { category: null } };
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
  } catch(e) { console.warn('Catalog fallback used', e); } finally { catalogLoading = false; }
  
  if (typeof window.route === 'function') window.route();
}

function productCard(p) {
  const card = document.createElement('div');
  card.className = 'product-card fade-in';
  const r = productRating(p.id);
  const inWish = isInWishlist(p.id);
  card.innerHTML = `
    <div class="product-card-image">
      <img src="${p.image || window.__svgPh}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.src='${window.__svgPh}'">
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
  const addBtn = card.querySelector('.p-add-btn') || card.querySelector('.add-to-cart-btn');
  if (addBtn) {
    addBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (typeof window.addToCart === 'function') {
        window.addToCart(p.id, 1);
        addBtn.classList.add('added');
        addBtn.innerText = '✓';
        setTimeout(() => { addBtn.classList.remove('added'); addBtn.innerText = 'Add'; }, 1500);
      }
    });
  }

  const wishBtn = card.querySelector('.p-wish-btn');
  if (wishBtn) {
    wishBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      toggleWishlist(p.id);
      wishBtn.classList.toggle('active', isInWishlist(p.id));
    });
  }

  card.addEventListener('click', (e) => {
    if (e.target.closest('.p-wish-btn') || e.target.closest('.p-add-btn') || e.target.closest('button')) return;
    if (typeof window.go === 'function') window.go(null, `/product/${p.slug || p.id}`);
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
  bar.innerText = window.ANNOUNCE_MESSAGES[0];
  setInterval(() => { announceIdx = (announceIdx + 1) % window.ANNOUNCE_MESSAGES.length; bar.innerText = window.ANNOUNCE_MESSAGES[announceIdx]; }, 4000);
}
function initQuiz() {}
function initSocialProofToaster() {}
function trackEvent(name, params) { try { if (window.gtag) window.gtag('event', name, params || {}); } catch(e) {} }
function renderSocialShareBar() {}

function renderHomeGuides() {
  const grid = document.getElementById('homeGuidesGrid');
  if (grid && grid.children.length === 0) {
    grid.innerHTML = window.GUIDES_DATA.slice(0, 6).map(g => `
      <a class="guide-card" href="${g.path}" onclick="window.go(event, '${g.path}')">
        <h3>${g.title}</h3>
        <p>${g.excerpt}</p>
      </a>`).join('');
  }
}

function renderHome() {
  renderHomeGuides();

  const featured = document.getElementById('home-featured-grid') ||
                   document.getElementById('featuredGrid') ||
                   document.getElementById('featured-grid') ||
                   document.querySelector('#home-view .featured-products .product-grid') ||
                   document.querySelector('#home-view .product-grid');

  if (featured) {
    featured.innerHTML = '';
    const prods = (window.state && window.state.all) ? window.state.all : [];
    prods.slice(0, 8).forEach(p => {
      const c = productCard(p);
      featured.appendChild(c);
      wireCardEvents(c, p);
    });
  }

  const more = document.getElementById('home-more-grid') ||
               document.getElementById('moreGrid') ||
               document.getElementById('more-grid') ||
               document.querySelectorAll('#home-view .product-grid')[1];

  if (more) {
    more.innerHTML = '';
    const prods = (window.state && window.state.all) ? window.state.all : [];
    prods.slice(8, 20).forEach(p => {
      const c = productCard(p);
      more.appendChild(c);
      wireCardEvents(c, p);
    });
  }

  observeFades();
}

function renderShop(cat) {
  if (cat) state.filters.category = cat;
  const view = document.getElementById('shop-view');
  if (!view) return;
  
  let grid = document.getElementById('shop-grid') || view.querySelector('.product-grid');
  if (!grid) {
    const label = cat ? (window.CATEGORY_LABELS[cat] || cat) : 'Shop All';
    view.innerHTML = `<div class="shop-container" style="padding:20px;max-width:1400px;margin:0 auto;"><h1 style="margin-bottom:20px;">${label}</h1><div class="product-grid" id="shop-grid"></div></div>`;
    grid = document.getElementById('shop-grid');
  }
  
  grid.innerHTML = '';
  const list = state.all.filter(p => !cat || p.category === cat);
  list.slice(0, window.PAGE_SIZE).forEach(p => { const c = productCard(p); grid.appendChild(c); wireCardEvents(c, p); });
  observeFades();
}

function renderBrandHub(brand) {
  const view = document.getElementById('brand-hub-view');
  if (!view) return;
  
  let grid = document.getElementById('brand-grid') || view.querySelector('.product-grid');
  if (!grid) {
    const label = brand.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    view.innerHTML = `<div class="brand-hub" style="padding:20px;max-width:1400px;margin:0 auto;"><h1>${label}</h1><div class="product-grid" id="brand-grid"></div></div>`;
    grid = document.getElementById('brand-grid');
  }

  grid.innerHTML = '';
  const list = state.all.filter(p => productBelongsToBrand(p, brand));
  if (!list.length) { grid.innerHTML = '<p>No products found for this brand.</p>'; return; }
  list.forEach(p => { const c = productCard(p); grid.appendChild(c); wireCardEvents(c, p); });
}

function renderWishlistPage() {
  const view = document.getElementById('wishlist-view');
  if (!view) return;

  let grid = document.getElementById('wish-grid') || view.querySelector('.product-grid');
  if (!grid) {
    view.innerHTML = `<div class="wishlist-page" style="padding:20px;max-width:1400px;margin:0 auto;"><h1>My Wishlist</h1><div class="product-grid" id="wish-grid"></div></div>`;
    grid = document.getElementById('wish-grid');
  }

  grid.innerHTML = '';
  const list = state.all.filter(p => state.wishlist.includes(p.id));
  if (!list.length) { grid.innerHTML = '<p>Your wishlist is empty.</p>'; return; }
  list.forEach(p => { const c = productCard(p); grid.appendChild(c); wireCardEvents(c, p); });
}

function renderGuidesIndex() {
  const view = document.getElementById('guides-view');
  if (!view) return;
  view.innerHTML = `
    <div class="guides-index" style="padding:20px;max-width:1400px;margin:0 auto;">
      <h1>Fragrance Guides</h1>
      <div class="guides-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px;margin-top:20px;">
        ${window.GUIDES_DATA.map(g => `
          <a class="guide-card" href="${g.path}" onclick="window.go(event, '${g.path}')">
            <h3>${g.title}</h3>
            <p>${g.excerpt}</p>
          </a>`).join('')}
      </div>
    </div>`;
}

function renderGuideDetail(slug) {
  const view = document.getElementById('guide-detail-view');
  if (!view) return;
  const g = window.GUIDES_DATA.find(x => x.slug === slug);
  view.innerHTML = g ? `<article class="guide-article"><h1>${g.title}</h1><p class="guide-meta">${g.date}</p><div class="guide-body">${g.body}</div></article>` : '<p>Guide not found.</p>';
}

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
window.renderSocialShareBar = renderSocialShareBar;
