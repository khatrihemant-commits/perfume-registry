// =================================================================
// FILE 2: catalog-v2.js
// Contains: Constants, State, Catalog Loader, Rendering (Home/Shop/Brand/Wishlist/Guides)
// =================================================================

// ---------------- Constants ----------------
const SITE_URL = 'https://rangoutlet.com';
const ORDER_WEBHOOK_URL = 'https://orders-api.khatrihemant.workers.dev/api/orders';
const NEWSLETTER_API = 'https://orders-api.khatrihemant.workers.dev/api/newsletter';
const FREE_SHIP_THRESHOLD = 50;
const FLAT_SHIPPING = 7.95;
const PAGE_SIZE = 24;

const __svgPh = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="%23f5f5f5"/><text x="150" y="150" text-anchor="middle" fill="%23999" font-family="sans-serif" font-size="14">No Image</text></svg>';

function updateRouteSEO(path) {
  // Lightweight SEO sync per route
  if (path === '/' || path.includes('index')) {
    document.title = 'RangOutlet - Authentic Designer Fragrances';
  } else if (path === '/shop') {
    document.title = 'Shop All Fragrances | RangOutlet';
  } else if (path === '/wishlist') {
    document.title = 'My Wishlist | RangOutlet';
  } else if (path === '/guides') {
    document.title = 'Fragrance Guides | RangOutlet';
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' }[m]));
}

function fmt(n) {
  return '$' + Number(n).toFixed(2);
}

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function productRating(id) {
  const h = hashCode(String(id));
  return (4.2 + (h % 8) / 10).toFixed(1);
}

function starsHtml(rating) {
  const r = parseFloat(rating);
  let h = '<span class="stars">';
  for (let i = 1; i <= 5; i++) {
    if (i <= r) h += '★';
    else if (i - 0.5 <= r) h += '⯨';
    else h += '☆';
  }
  h += '</span>';
  return h;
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

// ---------------- Category / Brand Maps ----------------
const CATEGORY_LABELS = {
  'mens-cologne': "Men's Cologne",
  'womens-perfume': "Women's Perfume",
  'unisex': "Unisex",
  'gift-sets': "Gift Sets",
  'niche': "Niche"
};

const CATEGORY_PATH = {
  'mens-cologne': '/category/mens-cologne',
  'womens-perfume': '/category/womens-perfume',
  'unisex': '/category/unisex',
  'gift-sets': '/category/gift-sets',
  'niche': '/category/niche'
};

const CATEGORY_VIEWS = {
  'mens-cologne': "Men's Fragrances",
  'womens-perfume': "Women's Fragrances"
};

const BRAND_HUBS = [
  'calvin-klein','versace','dior','gucci','chanel','ysl','burberry','dolce-gabbana',
  'armani','prada','hugo-boss','ralph-lauren','tom-ford','jean-paul-gaultier',
  'paco-rabanne','azzaro','davidoff','issey-miyake','montblanc','lacoste',
  'bvlgari','carolina-herrera','escada'
];

const SCENT_NOTES = {
  'citrus': ['bergamot','lemon','orange','grapefruit','mandarin'],
  'floral': ['rose','jasmine','lily','violet','iris'],
  'woody': ['sandalwood','cedar','oud','vetiver','patchouli'],
  'oriental': ['vanilla','amber','musk','spices','incense'],
  'fresh': ['mint','marine','green','ozone','aquatic']
};

const CATEGORY_SEO = {
  'mens-cologne': { title: "Men's Cologne & Fragrances", desc: 'Authentic designer colognes for men.' },
  'womens-perfume': { title: "Women's Perfume & Fragrances", desc: 'Luxury perfumes for women.' }
};

const PROMO_CODES = {
  'WELCOME10': { type: 'percent', value: 0.10 },
  'BUNDLE5':   { type: 'percent', value: 0.05 },
  'SAVE15':    { type: 'percent', value: 0.15 },
  'FREESHIP':  { type: 'flat',    value: 7.95 }
};

function trackEvent(name, params) {
  try {
    if (window.gtag) window.gtag('event', name, params || {});
    if (window.fbq && name === 'purchase') window.fbq('track', 'Purchase', params);
  } catch(e) {}
}

function renderSocialShareBar() {
  // Lightweight share bar — no-op if already present
}

// ---------------- Guides ----------------
function buildGuideHtml(g) {
  return `<article class="guide-article">
    <h1>${g.title}</h1>
    <p class="guide-meta">${g.date || ''}</p>
    <div class="guide-body">${g.body || ''}</div>
  </article>`;
}

const GUIDES_DATA_RAW = [
  { slug: 'best-mens-cologne-2025', title: 'Best Men\'s Cologne 2025', date: 'Jan 2025', excerpt: 'Our top picks for men\'s cologne this year.', body: '<p>Our editors tested the top 50 colognes to bring you this definitive list.</p>' },
  { slug: 'womens-perfume-guide', title: 'Ultimate Women\'s Perfume Guide', date: 'Jan 2025', excerpt: 'A complete guide to choosing women\'s perfume.', body: '<p>Learn how to pick the perfect scent for every occasion.</p>' },
  { slug: 'how-to-choose-fragrance', title: 'How to Choose a Fragrance', date: 'Feb 2025', excerpt: 'Tips for picking the right scent.', body: '<p>Consider your skin chemistry, the season, and the occasion.</p>' },
  { slug: 'top-niche-brands', title: 'Top Niche Fragrance Brands', date: 'Feb 2025', excerpt: 'Discover indie perfume houses.', body: '<p>Niche brands offer unique scents you won\'t find at the mall.</p>' },
  { slug: 'gift-sets-guide', title: 'Fragrance Gift Sets Guide', date: 'Mar 2025', excerpt: 'Best gift sets for every budget.', body: '<p>Perfect for birthdays, holidays, and anniversaries.</p>' },
  { slug: 'oud-fragrances', title: 'Guide to Oud Fragrances', date: 'Mar 2025', excerpt: 'All about oud.', body: '<p>Oud is one of the most prized ingredients in perfumery.</p>' },
  { slug: 'summer-scents', title: 'Best Summer Scents', date: 'Apr 2025', excerpt: 'Fresh fragrances for hot days.', body: '<p>Light, citrusy, and aquatic notes rule the summer.</p>' },
  { slug: 'winter-fragrances', title: 'Winter Fragrance Picks', date: 'Apr 2025', excerpt: 'Warm, cozy scents for cold weather.', body: '<p>Spicy, woody, and amber notes work best in winter.</p>' },
  { slug: 'date-night-cologne', title: 'Date Night Cologne Picks', date: 'May 2025', excerpt: 'Impress your date.', body: '<p>Choose a scent that\'s confident but not overwhelming.</p>' },
  { slug: 'office-friendly-scents', title: 'Office Friendly Scents', date: 'May 2025', excerpt: 'Professional fragrances.', body: '<p>Keep it subtle at the workplace.</p>' },
  { slug: 'luxury-perfumes-2025', title: 'Luxury Perfumes 2025', date: 'Jun 2025', excerpt: 'High-end picks.', body: '<p>Investment-worthy fragrances.</p>' },
  { slug: 'affordable-cologne', title: 'Affordable Cologne Picks', date: 'Jun 2025', excerpt: 'Quality on a budget.', body: '<p>You don\'t need to spend a fortune.</p>' },
  { slug: 'citrus-fragrances', title: 'Best Citrus Fragrances', date: 'Jul 2025', excerpt: 'Zesty and refreshing.', body: '<p>Citrus notes are universally appealing.</p>' },
  { slug: 'woody-fragrances', title: 'Best Woody Fragrances', date: 'Jul 2025', excerpt: 'Deep and grounding.', body: '<p>Woody scents offer timeless elegance.</p>' },
  { slug: 'floral-perfumes', title: 'Best Floral Perfumes', date: 'Aug 2025', excerpt: 'Romantic and elegant.', body: '<p>Classic femininity in a bottle.</p>' },
  { slug: 'oriental-fragrances', title: 'Oriental Fragrances Guide', date: 'Aug 2025', excerpt: 'Exotic and warm.', body: '<p>Rich oriental scents transport you.</p>' },
  { slug: 'fragrance-layering', title: 'Fragrance Layering Tips', date: 'Sep 2025', excerpt: 'Create your signature scent.', body: '<p>Mix and match to make your own blend.</p>' },
  { slug: 'perfume-storage', title: 'Perfume Storage Guide', date: 'Sep 2025', excerpt: 'Make your fragrance last.', body: '<p>Keep bottles cool, dark, and dry.</p>' },
  { slug: 'top-10-colognes', title: 'Top 10 Colognes Ever', date: 'Oct 2025', excerpt: 'Iconic masculine scents.', body: '<p>The classics never go out of style.</p>' },
  { slug: 'top-10-perfumes', title: 'Top 10 Perfumes Ever', date: 'Oct 2025', excerpt: 'Iconic feminine scents.', body: '<p>Legendary fragrances every woman should try.</p>' },
  { slug: 'fragrance-mistakes', title: 'Common Fragrance Mistakes', date: 'Nov 2025', excerpt: 'Avoid these errors.', body: '<p>Don\'t over-apply or rub your wrists together.</p>' }
];

const GUIDES_DATA = GUIDES_DATA_RAW.map(g => ({ ...g, path: `/guides/${g.slug}` }));

const ANNOUNCE_MESSAGES = [
  '🔥 FREE Shipping on orders over $50',
  '✨ 100% Authentic Guarantee',
  '💝 Use code WELCOME10 for 10% off your first order',
  '🚚 Fast US Shipping'
];

const SOCIAL_PROOF_NAMES = ['John', 'Sarah', 'Mike', 'Emma', 'David', 'Lisa', 'Chris', 'Anna'];
const SOCIAL_PROOF_CITIES = ['NY', 'LA', 'Chicago', 'Houston', 'Miami', 'Seattle', 'Boston', 'Dallas'];

const QUIZ_QUESTIONS = [
  { q: 'What vibe are you going for?', a: ['Fresh & Clean', 'Warm & Sexy', 'Bold & Spicy', 'Light & Floral'] },
  { q: 'When will you wear it?', a: ['Day Office', 'Night Out', 'Date Night', 'Casual'] },
  { q: 'Your budget?', a: ['Under $40', '$40-$80', '$80-$150', 'Luxury'] }
];

const FALLBACK_SAMPLE = [
  { id: 'fb1', name: 'Obsession by Calvin Klein', slug: 'obsession-calvin-klein', brand: 'Calvin Klein', category: 'mens-cologne', price: 60.74, image: 'https://images.rangoutlet.com/obsession-ck.jpg', description: 'Classic masculine fragrance.' },
  { id: 'fb2', name: 'Obsession by Calvin Klein 6.7 oz', slug: 'obsession-ck-67oz', brand: 'Calvin Klein', category: 'mens-cologne', price: 45.89, image: 'https://images.rangoutlet.com/obsession-ck.jpg', description: 'Classic in larger size.' },
  { id: 'fb3', name: 'Obsession by Calvin Klein 5 oz', slug: 'obsession-ck-5oz', brand: 'Calvin Klein', category: 'mens-cologne', price: 28.48, image: 'https://images.rangoutlet.com/obsession-ck.jpg', description: 'Mid-size bottle.' },
  { id: 'fb4', name: 'Obsession by Calvin Klein 2.6 oz', slug: 'obsession-ck-26oz', brand: 'Calvin Klein', category: 'mens-cologne', price: 13.48, image: 'https://images.rangoutlet.com/obsession-ck.jpg', description: 'Travel size.' },
  { id: 'fb5', name: 'Obsession by Calvin Klein 4 oz', slug: 'obsession-ck-4oz', brand: 'Calvin Klein', category: 'mens-cologne', price: 37.48, image: 'https://images.rangoutlet.com/obsession-ck.jpg', description: 'Standard bottle.' },
  { id: 'fb6', name: 'Obsession by Calvin Klein 4 oz EDT', slug: 'obsession-ck-4oz-edt', brand: 'Calvin Klein', category: 'mens-cologne', price: 35.98, image: 'https://images.rangoutlet.com/obsession-ck.jpg', description: 'Eau de toilette.' },
  { id: 'fb7', name: 'Obsession by Calvin Klein 1 oz', slug: 'obsession-ck-1oz', brand: 'Calvin Klein', category: 'womens-perfume', price: 31.48, image: 'https://images.rangoutlet.com/obsession-ck-w.jpg', description: 'Compact size.' },
  { id: 'fb8', name: 'Obsession by Calvin Klein 3.4 oz', slug: 'obsession-ck-34oz', brand: 'Calvin Klein', category: 'womens-perfume', price: 38.98, image: 'https://images.rangoutlet.com/obsession-ck-w.jpg', description: 'Full size.' },
  { id: 'fb9', name: 'Versace Eros', slug: 'versace-eros', brand: 'Versace', category: 'mens-cologne', price: 72.00, image: __svgPh, description: 'Intense and seductive.' },
  { id: 'fb10', name: 'Dior Sauvage', slug: 'dior-sauvage', brand: 'Dior', category: 'mens-cologne', price: 95.00, image: __svgPh, description: 'Modern and fresh.' },
  { id: 'fb11', name: 'Chanel No 5', slug: 'chanel-no5', brand: 'Chanel', category: 'womens-perfume', price: 110.00, image: __svgPh, description: 'The timeless classic.' }
];

// ---------------- State ----------------
const state = {
  all: FALLBACK_SAMPLE.slice(),
  wishlist: [],
  filters: { category: null, brand: null, scent: null, sort: 'featured' }
};

function productHasNote(p, note) {
  if (!p || !p.description) return false;
  return p.description.toLowerCase().includes(note.toLowerCase());
}

function productBelongsToBrand(p, brandSlug) {
  if (!p || !p.brand) return false;
  return p.brand.toLowerCase().replace(/\s+/g, '-') === brandSlug;
}

// ---------------- Wishlist ----------------
try {
  state.wishlist = JSON.parse(localStorage.getItem('rangoutlet_wish') || '[]');
} catch(e) {}

function toggleWishlist(id) {
  const idx = state.wishlist.indexOf(id);
  if (idx >= 0) state.wishlist.splice(idx, 1);
  else state.wishlist.push(id);
  try { localStorage.setItem('rangoutlet_wish', JSON.stringify(state.wishlist)); } catch(e) {}
  renderWishBadge();
}

function isInWishlist(id) {
  return state.wishlist.includes(id);
}

function renderWishBadge() {
  const b = document.querySelector('.wish-count');
  if (b) b.innerText = state.wishlist.length;
}

// ---------------- Catalog Loader ----------------
let catalogLoading = false;
let catalogLoaded = false;

async function loadCatalog() {
  if (catalogLoading || catalogLoaded) return;
  catalogLoading = true;
  try {
    const res = await fetch('/products.json', { cache: 'force-cache' });
    if (res.ok) {
      const raw = await res.json();
      const items = Array.isArray(raw) ? raw : (raw.items || raw.products || []);
      if (items.length) {
        // Apply margin rule
        const scaled = items.map(p => {
          const price = parseFloat(p.price) || 0;
          const multiplier = price < 30 ? 1.5 : 1.35;
          return { ...p, price: +(price * multiplier).toFixed(2) };
        });
        state.all = scaled;
        catalogLoaded = true;
      }
    }
  } catch(e) {
    console.warn('Catalog load failed, using fallback', e);
  } finally {
    catalogLoading = false;
  }
  
  // Re-render if currently on a dynamic view
  if (typeof route === 'function') route();
}

// ---------------- Product Card ----------------
function productCard(p) {
  const card = document.createElement('div');
  card.className = 'product-card fade-in';
  const rating = productRating(p.id);
  const inWish = isInWishlist(p.id);
  card.innerHTML = `
    <div class="product-card-image">
      <img src="${p.image || __svgPh}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.src='${__svgPh}'">
      <button class="p-wish-btn ${inWish ? 'active' : ''}" aria-label="Wishlist">♡</button>
    </div>
    <div class="product-card-info">
      <div class="p-brand">${escapeHtml((p.brand || '').toUpperCase())}</div>
      <div class="p-name">${escapeHtml(p.name)}</div>
      <div class="p-size">${escapeHtml(p.size || '')}</div>
      <div class="p-rating">${starsHtml(rating)} <span class="p-rate-num">${rating}</span> <span class="p-rate-count">(247)</span></div>
      <div class="p-row">
        <div class="p-price">${fmt(p.price)}</div>
        <button class="p-add-btn">Add</button>
      </div>
    </div>
  `;
  return card;
}

function wireCardEvents(card, p) {
  // Target .p-add-btn directly so it doesn't select .p-wish-btn by mistake
  const addBtn = card.querySelector('.p-add-btn') || card.querySelector('.add-to-cart-btn') || card.querySelector('.btn-add');
  if (addBtn) {
    addBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      const addFn = window.addToCart || (typeof addToCart === 'function' ? addToCart : null);
      if (addFn) {
        addFn(p.id, 1);
        addBtn.classList.add('added');
        addBtn.innerText = '✓';
      }
    });
  }
  
  const wishBtn = card.querySelector('.p-wish-btn');
  if (wishBtn) {
    wishBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      const toggleFn = window.toggleWishlist || (typeof toggleWishlist === 'function' ? toggleWishlist : null);
      if (toggleFn) toggleFn(p.id);
      const isWishFn = window.isInWishlist || (typeof isInWishlist === 'function' ? isInWishlist : null);
      if (isWishFn) wishBtn.classList.toggle('active', isWishFn(p.id));
    });
  }

  card.addEventListener('click', (e) => {
    if (e.target.closest('.p-wish-btn') || e.target.closest('.p-add-btn') || e.target.closest('button')) return;
    const targetUrl = `/product/${p.slug || p.id}`;
    const goFn = window.go || (typeof go === 'function' ? go : null);
    if (goFn) goFn(null, targetUrl);
  });
}

function observeFades() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.fade-in:not(.visible)').forEach(el => io.observe(el));
}

// ---------------- Announcements / Social / Quiz ----------------
let announceIdx = 0;
function initAnnounceRotator() {
  const bar = document.getElementById('announce-bar-text');
  if (!bar) return;
  bar.innerText = ANNOUNCE_MESSAGES[0];
  setInterval(() => {
    announceIdx = (announceIdx + 1) % ANNOUNCE_MESSAGES.length;
    bar.innerText = ANNOUNCE_MESSAGES[announceIdx];
  }, 4000);
}

function initSocialProofToaster() {
  setInterval(() => {
    const name = SOCIAL_PROOF_NAMES[Math.floor(Math.random() * SOCIAL_PROOF_NAMES.length)];
    const city = SOCIAL_PROOF_CITIES[Math.floor(Math.random() * SOCIAL_PROOF_CITIES.length)];
    const prod = state.all[Math.floor(Math.random() * state.all.length)];
    if (prod) toast(`${name} from ${city} just bought ${prod.name}`);
  }, 25000);
}

function initQuiz() {
  // Lightweight quiz init — no-op if element not present
  const el = document.getElementById('fragrance-quiz');
  if (!el) return;
}

// ---------------- Home ----------------
function renderHomeGuides() {
  const grid = document.getElementById('homeGuidesGrid');
  if (!grid || grid.children.length > 0) return;
  const picks = GUIDES_DATA.slice(0, 6);
  grid.innerHTML = picks.map(g => `
    <a class="guide-card" href="${g.path}" onclick="go(event, '${g.path}')">
      <h3>${g.title}</h3>
      <p>${g.excerpt}</p>
    </a>
  `).join('');
}

function renderFrequentlyBoughtTogether() {
  // No-op if FBT container absent on home
}

function renderHome() {
  const main = document.getElementById('main-content');
  if (!main) return;
  // Keep existing static HTML intact if home-view already rendered
  renderHomeGuides();
  
  // Hero / featured products grid injection
  const featured = document.getElementById('home-featured-grid');
  if (featured && featured.children.length === 0) {
    const picks = state.all.slice(0, 8);
    picks.forEach(p => {
      const c = productCard(p);
      featured.appendChild(c);
      wireCardEvents(c, p);
    });
  }
  observeFades();
}

// ---------------- Shop ----------------
function updateCategorySEO(cat) {
  const meta = CATEGORY_SEO[cat];
  if (!meta) return;
  document.title = meta.title + ' | RangOutlet';
  const d = document.querySelector('meta[name="description"]');
  if (d) d.setAttribute('content', meta.desc);
}

function updateCategoryBreadcrumbSchema(cat) {
  const label = CATEGORY_LABELS[cat] || cat;
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": "Shop", "item": SITE_URL + '/shop' },
      { "@type": "ListItem", "position": 3, "name": label, "item": SITE_URL + CATEGORY_PATH[cat] }
    ]
  };
  let s = document.getElementById('json-ld-breadcrumb');
  if (!s) {
    s = document.createElement('script');
    s.id = 'json-ld-breadcrumb';
    s.type = 'application/ld+json';
    document.head.appendChild(s);
  }
  s.textContent = JSON.stringify(schema);
}

function shopFilteredList() {
  let list = state.all.slice();
  if (state.filters.category) list = list.filter(p => p.category === state.filters.category);
  if (state.filters.brand) list = list.filter(p => productBelongsToBrand(p, state.filters.brand));
  if (state.filters.scent) list = list.filter(p => productHasNote(p, state.filters.scent));
  if (state.filters.sort === 'price-asc') list.sort((a,b) => a.price - b.price);
  else if (state.filters.sort === 'price-desc') list.sort((a,b) => b.price - a.price);
  return list;
}

function populateShopFilters() {
  // No-op in this split
}

function renderShop(cat) {
  if (cat) {
    state.filters.category = cat;
    updateCategorySEO(cat);
    updateCategoryBreadcrumbSchema(cat);
  }
  const main = document.getElementById('main-content');
  if (!main) return;
  const list = shopFilteredList();
  
  main.innerHTML = `
    <div class="shop-container">
      <h1>${cat ? (CATEGORY_LABELS[cat] || 'Shop') : 'Shop All'}</h1>
      <div class="product-grid" id="shop-grid"></div>
    </div>
  `;
  
  const grid = document.getElementById('shop-grid');
  list.slice(0, PAGE_SIZE).forEach(p => {
    const c = productCard(p);
    grid.appendChild(c);
    wireCardEvents(c, p);
  });
  observeFades();
}

// ---------------- Brand Hub ----------------
function brandFilteredList(brand) {
  return state.all.filter(p => productBelongsToBrand(p, brand));
}

function updateBrandSEO(brand) {
  const label = brand.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  document.title = `${label} Fragrances | RangOutlet`;
  const d = document.querySelector('meta[name="description"]');
  if (d) d.setAttribute('content', `Shop authentic ${label} fragrances at RangOutlet.`);
}

function renderBrandHub(brand) {
  updateBrandSEO(brand);
  const main = document.getElementById('main-content');
  if (!main) return;
  const label = brand.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  main.innerHTML = `
    <div class="brand-hub">
      <h1>${label}</h1>
      <div class="product-grid" id="brand-grid"></div>
    </div>
  `;
  renderBrandGrid(brand);
}

function renderBrandGrid(brand) {
  const grid = document.getElementById('brand-grid');
  if (!grid) return;
  const list = brandFilteredList(brand);
  if (list.length === 0) {
    grid.innerHTML = '<p>No products found for this brand yet.</p>';
    return;
  }
  list.forEach(p => {
    const c = productCard(p);
    grid.appendChild(c);
    wireCardEvents(c, p);
  });
}

// ---------------- Wishlist Page ----------------
function renderWishlistPage() {
  const main = document.getElementById('main-content');
  if (!main) return;
  const list = state.all.filter(p => state.wishlist.includes(p.id));
  main.innerHTML = `
    <div class="wishlist-page">
      <h1>My Wishlist</h1>
      <div class="product-grid" id="wish-grid"></div>
    </div>
  `;
  const grid = document.getElementById('wish-grid');
  if (list.length === 0) {
    grid.innerHTML = '<p>Your wishlist is empty.</p>';
    return;
  }
  list.forEach(p => {
    const c = productCard(p);
    grid.appendChild(c);
    wireCardEvents(c, p);
  });
}

// ---------------- Guides Index & Detail ----------------
function renderGuidesIndex() {
  const main = document.getElementById('main-content');
  if (!main) return;
  main.innerHTML = `
    <div class="guides-index">
      <h1>Fragrance Guides</h1>
      <div class="guides-grid">
        ${GUIDES_DATA.map(g => `
          <a class="guide-card" href="${g.path}" onclick="go(event, '${g.path}')">
            <h3>${g.title}</h3>
            <p>${g.excerpt}</p>
          </a>
        `).join('')}
      </div>
    </div>
  `;
  injectGuidesIndexSchema();
}

function injectGuidesIndexSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Fragrance Guides",
    "url": SITE_URL + '/guides'
  };
  let s = document.getElementById('json-ld-guides');
  if (!s) {
    s = document.createElement('script');
    s.id = 'json-ld-guides';
    s.type = 'application/ld+json';
    document.head.appendChild(s);
  }
  s.textContent = JSON.stringify(schema);
}

function renderGuideDetail(slug) {
  const g = GUIDES_DATA.find(x => x.slug === slug);
  const main = document.getElementById('main-content');
  if (!main) return;
  if (!g) {
    main.innerHTML = '<p>Guide not found.</p>';
    return;
  }
  main.innerHTML = buildGuideHtml(g);
  injectGuideSchema(g);
}

function injectGuideSchema(g) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": g.title,
    "datePublished": g.date,
    "url": SITE_URL + g.path
  };
  let s = document.getElementById('json-ld-guide');
  if (!s) {
    s = document.createElement('script');
    s.id = 'json-ld-guide';
    s.type = 'application/ld+json';
    document.head.appendChild(s);
  }
  s.textContent = JSON.stringify(schema);
}

function clearGuideSchema() {
  const s = document.getElementById('json-ld-guide');
  if (s) s.remove();
}

function clearBrandSchema() {
  const s = document.getElementById('json-ld-brand');
  if (s) s.remove();
}

// ---------------- Global Exports ----------------
window.state = state;
window.productCard = productCard;
window.wireCardEvents = wireCardEvents;
window.loadCatalog = loadCatalog;
window.renderShop = renderShop;
window.renderHome = renderHome;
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
window.initSocialProofToaster = initSocialProofToaster;
window.renderSocialShareBar = renderSocialShareBar;
window.updateRouteSEO = updateRouteSEO;
window.FREE_SHIP_THRESHOLD = FREE_SHIP_THRESHOLD;
window.FLAT_SHIPPING = FLAT_SHIPPING;
window.PROMO_CODES = PROMO_CODES;
window.ORDER_WEBHOOK_URL = ORDER_WEBHOOK_URL;
window.NEWSLETTER_API = NEWSLETTER_API;
window.GUIDES_DATA = GUIDES_DATA;
window.CATEGORY_LABELS = CATEGORY_LABELS;
window.BRAND_HUBS = BRAND_HUBS;
