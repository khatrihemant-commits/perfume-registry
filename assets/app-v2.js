/* ==========================================================================
   RANGOUTLET - VIEW RENDERER & ROUTER ENGINE
   ========================================================================== */

// --- FREQUENTLY BOUGHT TOGETHER COMPONENT ---
function renderFrequentlyBoughtTogether(currentProduct) {
  const container = document.getElementById('frequently-bought-together');
  if (!container || !window.state || !window.state.products) return;

  const list = window.state.products.filter(p => p.id !== currentProduct.id && p.brand === currentProduct.brand);
  const companion = list.length > 0 ? list[0] : window.state.products.find(p => p.id !== currentProduct.id);

  if (!companion) {
    container.style.display = 'none';
    return;
  }

  const bundleTotal = (currentProduct.price + companion.price).toFixed(2);

  container.innerHTML = `
    <h3 style="font-size:16px; font-weight:700; margin-bottom:12px;">Frequently Bought Together</h3>
    <div style="display:flex; gap:12px; align-items:center; background:#f9f9f9; padding:16px; border-radius:8px;">
      <img src="${currentProduct.image}" style="width:60px; height:60px; object-fit:cover; border-radius:4px;">
      <span style="font-size:18px; font-weight:700;">+</span>
      <img src="${companion.image}" style="width:60px; height:60px; object-fit:cover; border-radius:4px;">
      <div style="flex:1; margin-left:8px;">
        <div style="font-size:13px; font-weight:600;">${escapeHtml(currentProduct.title)} + ${escapeHtml(companion.title)}</div>
        <div style="font-size:14px; font-weight:700; color:#b48956; margin-top:4px;">Total: $${bundleTotal}</div>
      </div>
      <button onclick="addToCart('${currentProduct.id}'); addToCart('${companion.id}');" style="padding:8px 14px; background:#b48956; color:#fff; border:none; border-radius:4px; cursor:pointer; font-weight:600; font-size:13px;">Add Both</button>
    </div>
  `;
  container.style.display = 'block';
}

// --- HOME VIEW RENDERER (RESTORED WITH BRAND FEATURE PICKS & CATEGORIES) ---
function getGlobalState() {
  if (typeof state !== 'undefined') return state;
  if (window.state) return window.state;
  return { products: [], filters: {} };
}

function renderHome() {
  const currentState = getGlobalState();
  const products = currentState.products || [];

  if (products.length === 0) return;

  // 1. Featured Picks Scroll (#featuredScroll)
  const featuredScroll = document.getElementById('featuredScroll');
  if (featuredScroll) {
    const featured = products.slice(0, 8);
    featuredScroll.innerHTML = featured.map(p => productCard(p)).join('');
  }

  // 2. More to Explore Grid (#moreGrid)
  const moreGrid = document.getElementById('moreGrid');
  if (moreGrid) {
    const explore = products.slice(8);
    moreGrid.innerHTML = explore.map(p => productCard(p)).join('');
  }

  // 3. Brand Feature Pills / Picks (#brandPills)
  const brandPills = document.getElementById('brandPills');
  if (brandPills && typeof BRAND_HUBS !== 'undefined') {
    brandPills.innerHTML = Object.entries(BRAND_HUBS).map(([key, hub]) => `
      <a class="brand-pill" href="/brand/${key}" onclick="go('/brand/${key}'); return false;" style="display:inline-flex; align-items:center; gap:8px; padding:8px 16px; border:1px solid #e4e4e7; border-radius:9999px; text-decoration:none; color:inherit; font-weight:600; font-size:13px; white-space:nowrap; background:#fff; transition:all 0.2s;">
        <span>${escapeHtml(hub.name)}</span>
      </a>
    `).join('');
  }

  // 4. Category Grid Cards (#categoryGrid)
  const categoryGrid = document.getElementById('categoryGrid');
  if (categoryGrid && typeof CATEGORY_LABELS !== 'undefined') {
    const cats = [
      { key: 'mens', title: "Men's Fragrances", img: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=600&q=80' },
      { key: 'womens', title: "Women's Fragrances", img: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80' },
      { key: 'unisex', title: 'Unisex Collection', img: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=600&q=80' },
      { key: 'gift-sets', title: 'Gift Sets', img: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=600&q=80' }
    ];

    categoryGrid.innerHTML = cats.map(c => `
      <div class="category-card" onclick="state.filters.cat='${c.key}'; go('/shop');" style="cursor:pointer; position:relative; border-radius:8px; overflow:hidden; height:160px;">
        <img src="${c.img}" alt="${c.title}" style="width:100%; height:100%; object-fit:cover; filter:brightness(0.75);">
        <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; color:#fff; font-weight:700; font-size:18px; text-shadow:0 2px 4px rgba(0,0,0,0.5);">
          ${c.title}
        </div>
      </div>
    `).join('');
  }
}

// --- SHOP VIEW & FILTERS ---
function shopFilteredList() {
  if (!window.state || !window.state.products) return [];
  let list = [...window.state.products];
  const { cat, brand, note, price, sort } = window.state.filters;

  if (cat && cat !== 'all') {
    list = list.filter(p => p.category === cat);
  }
  if (brand && brand !== 'all') {
    list = list.filter(p => productBelongsToBrand(p, brand));
  }
  if (note && note !== 'all') {
    list = list.filter(p => productHasNote(p, note));
  }
  if (price && price !== 'all') {
    const [min, max] = price.split('-').map(Number);
    list = list.filter(p => p.price >= min && (max ? p.price <= max : true));
  }

  if (sort === 'price-asc') list.sort((a,b) => a.price - b.price);
  if (sort === 'price-desc') list.sort((a,b) => b.price - a.price);
  if (sort === 'rating') list.sort((a,b) => b.rating - a.rating);

  return list;
}

function populateShopFilters() {
  const catList = document.getElementById('categoryFilterList');
  const brandList = document.getElementById('brandFilterList');
  if (!window.state) return;

  if (catList && CATEGORY_LABELS) {
    catList.innerHTML = Object.entries(CATEGORY_LABELS).map(([key, label]) => `
      <button class="filter-pill ${window.state.filters.cat === key ? 'active' : ''}" onclick="state.filters.cat='${key}'; renderShop();">${label}</button>
    `).join('');
  }

  if (brandList && BRAND_HUBS) {
    brandList.innerHTML = Object.entries(BRAND_HUBS).map(([key, hub]) => `
      <button class="filter-pill ${window.state.filters.brand === key ? 'active' : ''}" onclick="state.filters.brand='${key}'; renderShop();">${hub.name}</button>
    `).join('');
  }
}

function renderShop() {
  const grid = document.getElementById('shopGrid');
  const countEl = document.getElementById('resultCount');
  if (!grid) return;

  populateShopFilters();
  const list = shopFilteredList();

  if (countEl) countEl.textContent = `${list.length} Fragrances Found`;

  if (list.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; padding:40px; text-align:center; color:#888;">No fragrances match your active filters.</div>';
    return;
  }

  grid.innerHTML = list.map(p => productCard(p)).join('');
}

// --- BRAND HUB & GRID ---
function brandFilteredList(brandKey) {
  if (!window.state || !window.state.products) return [];
  return window.state.products.filter(p => productBelongsToBrand(p, brandKey));
}

function renderBrandHub(brandKey) {
  const hub = BRAND_HUBS[brandKey];
  const grid = document.getElementById('brandGrid');
  const countEl = document.getElementById('brandResultCount');
  if (!hub || !grid) return;

  updateBrandSEO(brandKey);
  const list = brandFilteredList(brandKey);
  if (countEl) countEl.textContent = `${list.length} Fragrances`;
  grid.innerHTML = list.map(p => productCard(p)).join('');
}

function renderBrandGrid() {
  const container = document.getElementById('brandPills');
  if (!container || !BRAND_HUBS) return;
  container.innerHTML = Object.entries(BRAND_HUBS).map(([key, hub]) => `
    <div class="brand-card" onclick="go('/brand/${key}')" style="cursor:pointer; padding:16px; border:1px solid #eee; border-radius:8px; text-align:center;">
      <div style="font-weight:700; font-size:16px;">${hub.name}</div>
      <div style="font-size:12px; color:#888; margin-top:4px;">${hub.tagline || 'Explore Collection'}</div>
    </div>
  `).join('');
}

// --- WISHLIST PAGE ---
function renderWishlistPage() {
  const grid = document.getElementById('wishlistGrid');
  if (!grid || !window.state) return;

  const wishedProducts = window.state.products.filter(p => isWished(p.id));

  if (wishedProducts.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; padding:40px; text-align:center; color:#888;">Your wishlist is empty.</div>';
    return;
  }

  grid.innerHTML = wishedProducts.map(p => productCard(p)).join('');
}

// --- PRODUCT DETAIL PAGE (PDP) ---
function renderProductDetail(productSlugOrId) {
  const p = findProductBySlugOrId(productSlugOrId);
  if (!p) {
    show404();
    return;
  }

  updateProductSchema(p);

  const pdpImg = document.getElementById('pdp-main-image');
  const pdpTitle = document.getElementById('pdp-title');
  const pdpBrand = document.getElementById('pdp-brand');
  const pdpPrice = document.getElementById('pdp-price');
  const pdpDesc = document.getElementById('pdp-description');
  const pdpNotes = document.getElementById('pdp-notes-list');
  const pdpAddBtn = document.getElementById('pdp-add-btn');

  if (pdpImg) pdpImg.src = p.image;
  if (pdpTitle) pdpTitle.textContent = p.title;
  if (pdpBrand) pdpBrand.textContent = p.brand;
  if (pdpPrice) pdpPrice.textContent = fmt(p.price);
  if (pdpDesc) pdpDesc.textContent = p.description || generateUniqueDescription(p);
  
  if (pdpNotes) {
    const notesArr = Array.isArray(p.notes) ? p.notes : (p.notes ? p.notes.split(',') : []);
    pdpNotes.innerHTML = notesArr.map(n => `<span class="note-pill">${escapeHtml(n.trim())}</span>`).join('');
  }

  if (pdpAddBtn) {
    pdpAddBtn.onclick = () => addToCart(p.id, 1);
  }

  renderFrequentlyBoughtTogether(p);
}

// --- GUIDES VIEWS ---
function renderHomeGuides() {
  const grid = document.getElementById('homeGuidesGrid');
  if (!grid) return;
  grid.innerHTML = Object.entries(GUIDES_DATA).slice(0, 2).map(([slug, g]) => `
    <div class="guide-card" onclick="go('/guides/${slug}')" style="cursor:pointer; border:1px solid #eee; border-radius:8px; overflow:hidden;">
      <img src="${g.image}" style="width:100%; height:180px; object-fit:cover;">
      <div style="padding:16px;">
        <span style="font-size:11px; text-transform:uppercase; color:#b48956; font-weight:700;">${g.category}</span>
        <h4 style="font-size:15px; font-weight:700; margin:6px 0;">${g.title}</h4>
        <span style="font-size:12px; color:#888;">${g.readTime}</span>
      </div>
    </div>
  `).join('');
}

function renderGuidesIndex() {
  const grid = document.getElementById('guidesGrid');
  if (!grid) return;
  grid.innerHTML = Object.entries(GUIDES_DATA).map(([slug, g]) => `
    <div class="guide-card" onclick="go('/guides/${slug}')" style="cursor:pointer; border:1px solid #eee; border-radius:8px; overflow:hidden;">
      <img src="${g.image}" style="width:100%; height:200px; object-fit:cover;">
      <div style="padding:16px;">
        <span style="font-size:11px; text-transform:uppercase; color:#b48956; font-weight:700;">${g.category}</span>
        <h3 style="font-size:16px; font-weight:700; margin:6px 0;">${g.title}</h3>
        <span style="font-size:12px; color:#888;">${g.date} • ${g.readTime}</span>
      </div>
    </div>
  `).join('');
}

function renderGuideDetail(slug) {
  const g = GUIDES_DATA[slug];
  const container = document.getElementById('guideArticleContainer');
  if (!g || !container) {
    show404();
    return;
  }
  container.innerHTML = `
    <h1 style="font-size:28px; font-weight:800; margin-bottom:12px;">${g.title}</h1>
    <div style="font-size:13px; color:#666; margin-bottom:20px;">${g.date} • ${g.readTime}</div>
    <img src="${g.image}" style="width:100%; max-height:400px; object-fit:cover; border-radius:8px; margin-bottom:24px;">
    <div class="article-body" style="font-size:16px; line-height:1.7; color:#333;">${g.content}</div>
    ${renderSocialShareBar(window.location.href, g.title)}
  `;
}

// --- ROUTER ENGINE ---
function hideAllViews() {
  const views = ['home','shop','product','brand','wishlist','track','faq','about','privacy','terms','shipping-returns','notfound'];
  views.forEach(v => {
    const el = document.getElementById(`view-${v}`);
    if (el) el.style.display = 'none';
  });
}

function showView(viewName) {
  hideAllViews();
  const el = document.getElementById(`view-${viewName}`);
  if (el) el.style.display = 'block';
  window.scrollTo(0, 0);
}

function show404() {
  showView('notfound');
}

function go(path) {
  window.history.pushState({}, '', path);
  route();
}

async function route() {
  if ((!window.state || !window.state.products || window.state.products.length === 0) && typeof loadCatalog === 'function') {
    await loadCatalog();
  }

  // Sanitizes test-index URLs for parallel testing
  let path = window.location.pathname.replace('/test-index.html', '').replace('/test-index', '');
  if (!path) path = '/';

  try { updateRouteSEO(path); } catch(e){}
  const parts = path.split('/').filter(Boolean);
  try { trackEvent('page_view', { page_path: path }); } catch(e){}

  if (parts.length === 0) {
    showView('home');
    renderHome();
    renderHomeGuides();
    return;
  }

  const first = parts[0];

  if (first === 'shop') {
    showView('shop');
    renderShop();
    return;
  }

  if (first === 'product' && parts[1]) {
    showView('product');
    renderProductDetail(parts[1]);
    return;
  }

  if (first === 'brand') {
    if (parts[1]) {
      showView('brand');
      renderBrandHub(parts[1]);
    } else {
      showView('brand');
      renderBrandGrid();
    }
    return;
  }

  if (first === 'wishlist') {
    showView('wishlist');
    renderWishlistPage();
    return;
  }

  if (first === 'guides') {
    if (parts[1]) {
      showView('guides-detail');
      renderGuideDetail(parts[1]);
    } else {
      showView('guides-index');
      renderGuidesIndex();
    }
    return;
  }

  const staticViews = ['track','faq','about','privacy','terms','shipping-returns'];
  if (staticViews.includes(first)) {
    showView(first);
    return;
  }

  show404();
}

// --- PUBLIC API BRIDGE ---
window.RangOutlet = {
  go,
  route,
  addToCart,
  openDrawer,
  closeDrawer,
  applyPromoCode
};

// --- DOM BOOTSTRAP ---
window.addEventListener('popstate', route);

document.addEventListener('DOMContentLoaded', async () => {
  if (typeof loadCatalog === 'function') {
    await loadCatalog();
  }
  renderCartBadge();
  initSearchUI();
  initNewsletterForm();
  route();
});
