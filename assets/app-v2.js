/* ==========================================================================
   RANGOUTLET - VIEW RENDERER & ROUTER ENGINE
   ========================================================================== */

// --- GLOBAL STATE ACCESSOR ---
function getGlobalState() {
  if (window.state && Array.isArray(window.state.products)) return window.state;
  if (typeof state !== 'undefined' && state && Array.isArray(state.products)) return state;
  return { products: [], filters: { cat: 'all', brand: 'all', note: 'all', price: 'all', sort: 'featured' } };
}

// --- FREQUENTLY BOUGHT TOGETHER COMPONENT ---
function renderFrequentlyBoughtTogether(currentProduct) {
  const container = document.getElementById('frequently-bought-together');
  const currentState = getGlobalState();
  const products = currentState.products || [];

  if (!container || !currentProduct || products.length === 0) return;

  const list = products.filter(p => p.id !== currentProduct.id && p.brand === currentProduct.brand);
  const companion = list.length > 0 ? list[0] : products.find(p => p.id !== currentProduct.id);

  if (!companion) {
    container.style.display = 'none';
    return;
  }

  const bundleTotal = (Number(currentProduct.price) + Number(companion.price)).toFixed(2);
  const safeCurrentTitle = typeof escapeHtml === 'function' ? escapeHtml(currentProduct.title) : currentProduct.title;
  const safeCompanionTitle = typeof escapeHtml === 'function' ? escapeHtml(companion.title) : companion.title;

  container.innerHTML = `
    <h3 style="font-size:16px; font-weight:700; margin-bottom:12px;">Frequently Bought Together</h3>
    <div style="display:flex; gap:12px; align-items:center; background:#f9f9f9; padding:16px; border-radius:8px;">
      <img src="${currentProduct.image}" style="width:60px; height:60px; object-fit:cover; border-radius:4px;">
      <span style="font-size:18px; font-weight:700;">+</span>
      <img src="${companion.image}" style="width:60px; height:60px; object-fit:cover; border-radius:4px;">
      <div style="flex:1; margin-left:8px;">
        <div style="font-size:13px; font-weight:600;">${safeCurrentTitle} + ${safeCompanionTitle}</div>
        <div style="font-size:14px; font-weight:700; color:#b48956; margin-top:4px;">Total: $${bundleTotal}</div>
      </div>
      <button onclick="addToCart('${currentProduct.id}'); addToCart('${companion.id}');" style="padding:8px 14px; background:#b48956; color:#fff; border:none; border-radius:4px; cursor:pointer; font-weight:600; font-size:13px;">Add Both</button>
    </div>
  `;
  container.style.display = 'block';
}

// --- HOME VIEW RENDERER (AUTO-HYDRATING & VERIFIED DOM IDs) ---
async function renderHome() {
  // Ensure catalog data is fetched if arriving on cold page load
  let currentState = getGlobalState();
  if ((!currentState.products || currentState.products.length === 0) && typeof loadCatalog === 'function') {
    await loadCatalog();
    currentState = getGlobalState();
  }

  const products = currentState.products || [];
  if (products.length === 0) return;

  // 1. Featured Picks Scroll (#featuredScroll)
  const featuredScroll = document.getElementById('featuredScroll');
  if (featuredScroll && typeof productCard === 'function') {
    const featured = products.slice(0, 8);
    featuredScroll.innerHTML = featured.map(p => productCard(p)).join('');
  }

  // 2. More to Explore Grid (#moreGrid)
  const moreGrid = document.getElementById('moreGrid');
  if (moreGrid && typeof productCard === 'function') {
    const explore = products.slice(8, 20);
    moreGrid.innerHTML = explore.map(p => productCard(p)).join('');
  }

  // 3. Shop by Brand (#brandPills and #brandGrid)
  const brandPills = document.getElementById('brandPills');
  const brandGrid = document.getElementById('brandGrid');

  if (typeof BRAND_HUBS !== 'undefined') {
    const safeEscape = typeof escapeHtml === 'function' ? escapeHtml : (s => s);
    const brandCardsHtml = Object.entries(BRAND_HUBS).map(([key, hub]) => {
      const count = products.filter(p => typeof productBelongsToBrand === 'function' ? productBelongsToBrand(p, key) : p.brand === hub.name).length;
      return `
        <div class="brand-card" onclick="go('/brand/${key}')" style="cursor:pointer; padding:16px; border:1px solid #eee; border-radius:8px; text-align:center; background:#fff;">
          <div style="font-weight:700; font-size:16px; color:#111;">${safeEscape(hub.name)}</div>
          <div style="font-size:12px; color:#888; margin-top:4px;">${count > 0 ? count + ' Fragrances' : (hub.tagline || 'Explore Collection')}</div>
        </div>
      `;
    }).join('');

    if (brandPills) brandPills.innerHTML = brandCardsHtml;
    if (brandGrid) brandGrid.innerHTML = brandCardsHtml;
  }

  // 4. Category Grid Cards (#categoryGrid)
  const categoryGrid = document.getElementById('categoryGrid');
  if (categoryGrid) {
    const cats = [
      { key: 'mens', title: "Men's Fragrances", img: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=600&q=80' },
      { key: 'womens', title: "Women's Fragrances", img: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80' },
      { key: 'unisex', title: 'Unisex Collection', img: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=600&q=80' },
      { key: 'gift-sets', title: 'Gift Sets', img: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=600&q=80' }
    ];

    categoryGrid.innerHTML = cats.map(c => `
      <div class="category-card" onclick="if(window.state && window.state.filters) window.state.filters.cat='${c.key}'; go('/shop');" style="cursor:pointer; position:relative; border-radius:8px; overflow:hidden; height:160px;">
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
  const currentState = getGlobalState();
  const products = currentState.products || [];
  if (products.length === 0) return [];

  let list = [...products];
  const filters = currentState.filters || {};
  const { cat, brand, note, price, sort } = filters;

  if (cat && cat !== 'all') {
    list = list.filter(p => p.category === cat);
  }
  if (brand && brand !== 'all') {
    list = list.filter(p => typeof productBelongsToBrand === 'function' ? productBelongsToBrand(p, brand) : p.brand === brand);
  }
  if (note && note !== 'all') {
    list = list.filter(p => typeof productHasNote === 'function' ? productHasNote(p, note) : true);
  }
  if (price && price !== 'all') {
    const [min, max] = price.split('-').map(Number);
    list = list.filter(p => p.price >= min && (max ? p.price <= max : true));
  }

  if (sort === 'price-asc') list.sort((a,b) => a.price - b.price);
  if (sort === 'price-desc') list.sort((a,b) => b.price - a.price);
  if (sort === 'rating') list.sort((a,b) => (b.rating || 0) - (a.rating || 0));

  return list;
}

function populateShopFilters() {
  const currentState = getGlobalState();
  const catList = document.getElementById('categoryFilterList');
  const brandList = document.getElementById('brandFilterList');
  const activeCat = currentState.filters ? currentState.filters.cat : 'all';
  const activeBrand = currentState.filters ? currentState.filters.brand : 'all';

  if (catList && typeof CATEGORY_LABELS !== 'undefined') {
    catList.innerHTML = Object.entries(CATEGORY_LABELS).map(([key, label]) => `
      <button class="filter-pill ${activeCat === key ? 'active' : ''}" onclick="if(window.state && window.state.filters) window.state.filters.cat='${key}'; renderShop();">${label}</button>
    `).join('');
  }

  if (brandList && typeof BRAND_HUBS !== 'undefined') {
    brandList.innerHTML = Object.entries(BRAND_HUBS).map(([key, hub]) => `
      <button class="filter-pill ${activeBrand === key ? 'active' : ''}" onclick="if(window.state && window.state.filters) window.state.filters.brand='${key}'; renderShop();">${hub.name}</button>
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

  if (typeof productCard === 'function') {
    grid.innerHTML = list.map(p => productCard(p)).join('');
  }
}

// --- BRAND HUB & GRID ---
function brandFilteredList(brandKey) {
  const currentState = getGlobalState();
  const products = currentState.products || [];
  return products.filter(p => typeof productBelongsToBrand === 'function' ? productBelongsToBrand(p, brandKey) : p.brand === brandKey);
}

function renderBrandHub(brandKey) {
  if (typeof BRAND_HUBS === 'undefined') return;
  const hub = BRAND_HUBS[brandKey];
  const grid = document.getElementById('brandGrid');
  const countEl = document.getElementById('brandResultCount');
  if (!hub || !grid) return;

  if (typeof updateBrandSEO === 'function') updateBrandSEO(brandKey);
  const list = brandFilteredList(brandKey);
  if (countEl) countEl.textContent = `${list.length} Fragrances`;

  if (typeof productCard === 'function') {
    grid.innerHTML = list.map(p => productCard(p)).join('');
  }
}

function renderBrandGrid() {
  const container = document.getElementById('brandGrid') || document.getElementById('brandPills');
  if (!container || typeof BRAND_HUBS === 'undefined') return;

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
  const currentState = getGlobalState();
  const products = currentState.products || [];
  if (!grid) return;

  const wishedProducts = products.filter(p => typeof isWished === 'function' && isWished(p.id));

  if (wishedProducts.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; padding:40px; text-align:center; color:#888;">Your wishlist is empty.</div>';
    return;
  }

  if (typeof productCard === 'function') {
    grid.innerHTML = wishedProducts.map(p => productCard(p)).join('');
  }
}

// --- PRODUCT DETAIL PAGE (PDP) ---
function renderProductDetail(productSlugOrId) {
  const p = typeof findProductBySlugOrId === 'function' ? findProductBySlugOrId(productSlugOrId) : null;
  if (!p) {
    show404();
    return;
  }

  if (typeof updateProductSchema === 'function') updateProductSchema(p);

  const pdpImg = document.getElementById('pdp-main-image');
  const pdpTitle = document.getElementById('pdp-title');
  const pdpBrand = document.getElementById('pdp-brand');
  const pdpPrice = document.getElementById('pdp-price');
  const pdpDesc = document.getElementById('pdp-description');
  const pdpNotes = document.getElementById('pdp-notes-list');
  const pdpAddBtn = document.getElementById('pdp-add-btn');

  const priceFmt = typeof fmt === 'function' ? fmt(p.price) : `$${Number(p.price).toFixed(2)}`;
  const safeEscape = typeof escapeHtml === 'function' ? escapeHtml : (s => s);

  if (pdpImg) pdpImg.src = p.image;
  if (pdpTitle) pdpTitle.textContent = p.title;
  if (pdpBrand) pdpBrand.textContent = p.brand;
  if (pdpPrice) pdpPrice.textContent = priceFmt;
  if (pdpDesc) pdpDesc.textContent = p.description || (typeof generateUniqueDescription === 'function' ? generateUniqueDescription(p) : p.title);
  
  if (pdpNotes) {
    const notesArr = Array.isArray(p.notes) ? p.notes : (p.notes ? String(p.notes).split(',') : []);
    pdpNotes.innerHTML = notesArr.map(n => `<span class="note-pill">${safeEscape(n.trim())}</span>`).join('');
  }

  if (pdpAddBtn) {
    pdpAddBtn.onclick = () => {
      if (typeof addToCart === 'function') addToCart(p.id, 1);
    };
  }

  renderFrequentlyBoughtTogether(p);
}

// --- GUIDES VIEWS ---
function renderHomeGuides() {
  const grid = document.getElementById('homeGuidesGrid');
  if (!grid || typeof GUIDES_DATA === 'undefined') return;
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
  if (!grid || typeof GUIDES_DATA === 'undefined') return;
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
  if (typeof GUIDES_DATA === 'undefined') return;
  const g = GUIDES_DATA[slug];
  const container = document.getElementById('guideArticleContainer');
  if (!g || !container) {
    show404();
    return;
  }
  const shareHtml = typeof renderSocialShareBar === 'function' ? renderSocialShareBar(window.location.href, g.title) : '';
  container.innerHTML = `
    <h1 style="font-size:28px; font-weight:800; margin-bottom:12px;">${g.title}</h1>
    <div style="font-size:13px; color:#666; margin-bottom:20px;">${g.date} • ${g.readTime}</div>
    <img src="${g.image}" style="width:100%; max-height:400px; object-fit:cover; border-radius:8px; margin-bottom:24px;">
    <div class="article-body" style="font-size:16px; line-height:1.7; color:#333;">${g.content}</div>
    ${shareHtml}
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
  // Guarantee catalog products are loaded before resolving views
  if (typeof loadCatalog === 'function') {
    await loadCatalog();
  }

  // Sanitizes test-index URLs for parallel testing
  let path = window.location.pathname.replace('/test-index.html', '').replace('/test-index', '');
  if (!path) path = '/';

  try { if (typeof updateRouteSEO === 'function') updateRouteSEO(path); } catch(e){}
  const parts = path.split('/').filter(Boolean);
  try { if (typeof trackEvent === 'function') trackEvent('page_view', { page_path: path }); } catch(e){}

  if (parts.length === 0) {
    showView('home');
    await renderHome();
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

// --- PUBLIC API BRIDGE & GLOBAL EXPORTS ---
window.RangOutlet = {
  go,
  route,
  addToCart: (...args) => typeof addToCart === 'function' && addToCart(...args),
  openDrawer: () => typeof openDrawer === 'function' && openDrawer(),
  closeDrawer: () => typeof closeDrawer === 'function' && closeDrawer(),
  applyPromoCode: () => typeof applyPromoCode === 'function' && applyPromoCode()
};

window.renderHome = renderHome;
window.renderShop = renderShop;
window.renderBrandHub = renderBrandHub;
window.renderBrandGrid = renderBrandGrid;
window.renderProductDetail = renderProductDetail;
window.renderWishlistPage = renderWishlistPage;
window.go = go;
window.route = route;

// --- DOM BOOTSTRAP INITIALIZER ---
window.addEventListener('popstate', route);

document.addEventListener('DOMContentLoaded', async () => {
  if (typeof loadCatalog === 'function') {
    await loadCatalog();
  }
  if (typeof renderCartBadge === 'function') renderCartBadge();
  if (typeof initSearchUI === 'function') initSearchUI();
  if (typeof initNewsletterForm === 'function') initNewsletterForm();
  
  await route();
});
