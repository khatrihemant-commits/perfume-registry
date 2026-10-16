/* ==========================================================================
   RANGOUTLET - VIEW RENDERER & ROUTER ENGINE (/assets/app.js)
   Reads from state.all (NOT state.products)
   Uses event delegation for .add-mini / .p-card / .wish-btn
   ========================================================================== */

// --- GLOBAL STATE ACCESSOR ---
function getCatalog() {
  if (window.state && Array.isArray(window.state.all) && window.state.all.length) return window.state.all;
  if (window.ALL_PRODUCTS && window.ALL_PRODUCTS.length) return window.ALL_PRODUCTS;
  if (window.products && window.products.length) return window.products;
  return [];
}

// --- FREQUENTLY BOUGHT TOGETHER ---
function renderFrequentlyBoughtTogether(currentProduct) {
  const container = document.getElementById('frequently-bought-together');
  const products = getCatalog();
  if (!container || !currentProduct || products.length === 0) return;

  const sameBrand = products.filter(p => p.id !== currentProduct.id && p.brand === currentProduct.brand);
  const companion = sameBrand.length > 0 ? sameBrand[0] : products.find(p => p.id !== currentProduct.id);

  if (!companion) {
    container.style.display = 'none';
    return;
  }

  const bundleTotal = (Number(currentProduct.price) + Number(companion.price)).toFixed(2);
  const safeCurrentTitle = escapeHtml(currentProduct.name || currentProduct.title || '');
  const safeCompanionTitle = escapeHtml(companion.name || companion.title || '');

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
      <button data-fbt-add data-id1="${currentProduct.id}" data-id2="${companion.id}" style="padding:8px 14px; background:#b48956; color:#fff; border:none; border-radius:4px; cursor:pointer; font-weight:600; font-size:13px;">Add Both</button>
    </div>
  `;
  container.style.display = 'block';
}

// --- HOME VIEW ---
async function renderHome() {
  if (typeof loadCatalog === 'function') await loadCatalog();

  const products = getCatalog();
  if (!products.length) {
    console.warn('renderHome: catalog empty');
    return;
  }

  // 1. Featured Picks (#featuredScroll)
  const featuredScroll = document.getElementById('featuredScroll');
  if (featuredScroll && typeof productCard === 'function') {
    featuredScroll.innerHTML = products.slice(0, 8).map((p, i) => productCard(p, i === 0)).join('');
  }

  // 2. More to Explore (#moreGrid)
  const moreGrid = document.getElementById('moreGrid');
  if (moreGrid && typeof productCard === 'function') {
    moreGrid.innerHTML = products.slice(8, 24).map(p => productCard(p)).join('');
  }

  // 3. Shop by Brand (#brandPills and #brandGrid)
  const brandPills = document.getElementById('brandPills');
  const brandGridEl = document.getElementById('brandGrid');

  if (typeof BRAND_HUBS !== 'undefined') {
    const brandCardsHtml = Object.entries(BRAND_HUBS).map(([key, hub]) => {
      const count = products.filter(p => productBelongsToBrand(p, key)).length;
      return `
        <a class="brand-card brand-pill" href="/brand/${key}" onclick="go('/brand/${key}'); return false;" style="cursor:pointer; display:inline-flex; flex-direction:column; align-items:center; justify-content:center; min-width:140px; padding:16px; border:1px solid #e4e4e7; border-radius:12px; text-align:center; background:#fff; text-decoration:none; color:inherit;">
          <div style="font-weight:700; font-size:15px; color:#111;">${escapeHtml(hub.name)}</div>
          <div style="font-size:12px; color:#888; margin-top:4px;">${count > 0 ? count + ' Fragrances' : (hub.tagline || 'Explore')}</div>
        </a>
      `;
    }).join('');

    if (brandPills) brandPills.innerHTML = brandCardsHtml;
    if (brandGridEl) brandGridEl.innerHTML = brandCardsHtml;
  }

  // 4. Category Grid (#categoryGrid)
  const categoryGrid = document.getElementById('categoryGrid');
  if (categoryGrid) {
    const cats = [
      { key: 'mens', title: "Men's Fragrances", img: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=600&q=80' },
      { key: 'womens', title: "Women's Fragrances", img: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80' },
      { key: 'unisex', title: 'Unisex Collection', img: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=600&q=80' },
      { key: 'gift-sets', title: 'Gift Sets', img: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=600&q=80' }
    ];

    categoryGrid.innerHTML = cats.map(c => `
      <div class="category-card" data-cat="${c.key}" style="cursor:pointer; position:relative; border-radius:8px; overflow:hidden; height:160px;">
        <img src="${c.img}" alt="${c.title}" style="width:100%; height:100%; object-fit:cover; filter:brightness(0.75);">
        <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; color:#fff; font-weight:700; font-size:18px; text-shadow:0 2px 4px rgba(0,0,0,0.5);">
          ${c.title}
        </div>
      </div>
    `).join('');
  }
}

// --- SHOP FILTERS ---
function shopFilteredList() {
  const products = getCatalog();
  if (!products.length) return [];

  let list = [...products];
  const s = (window.state && window.state.shop) || {};

  if (s.category && s.category !== '') {
    list = list.filter(p => p.category === s.category);
  }
  if (s.brands && s.brands.size > 0) {
    list = list.filter(p => Array.from(s.brands).some(b => productBelongsToBrand(p, b)));
  }
  if (s.notes && s.notes.size > 0) {
    list = list.filter(p => Array.from(s.notes).some(n => productHasNote(p, n)));
  }
  if (s.priceMin || s.priceMax) {
    list = list.filter(p => {
      const price = Number(p.price) || 0;
      return price >= (s.priceMin || 0) && price <= (s.priceMax || 999999);
    });
  }
  if (s.query) {
    const q = s.query.toLowerCase();
    list = list.filter(p =>
      (p.name || '').toLowerCase().includes(q) ||
      (p.brand || '').toLowerCase().includes(q)
    );
  }

  if (s.sort === 'price-asc') list.sort((a, b) => Number(a.price) - Number(b.price));
  if (s.sort === 'price-desc') list.sort((a, b) => Number(b.price) - Number(a.price));
  if (s.sort === 'rating') list.sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0));

  return list;
}

function populateShopFilters() {
  const catList = document.getElementById('categoryFilterList');
  const brandList = document.getElementById('brandFilterList');
  const s = (window.state && window.state.shop) || {};

  if (catList && typeof CATEGORY_LABELS !== 'undefined') {
    catList.innerHTML = Object.entries(CATEGORY_LABELS).map(([key, label]) => `
      <button class="filter-pill ${s.category === key ? 'active' : ''}" data-filter-cat="${key}">${label}</button>
    `).join('');
  }

  if (brandList && typeof BRAND_HUBS !== 'undefined') {
    brandList.innerHTML = Object.entries(BRAND_HUBS).map(([key, hub]) => {
      const active = s.brands && s.brands.has(key);
      return `<button class="filter-pill ${active ? 'active' : ''}" data-filter-brand="${key}">${hub.name}</button>`;
    }).join('');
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

  const limit = (window.state && window.state.shop && window.state.shop.visibleCount) || 24;
  grid.innerHTML = list.slice(0, limit).map(p => productCard(p)).join('');
}

// --- BRAND HUB ---
function brandFilteredList(brandKey) {
  const products = getCatalog();
  return products.filter(p => productBelongsToBrand(p, brandKey));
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
  const products = getCatalog();

  container.innerHTML = Object.entries(BRAND_HUBS).map(([key, hub]) => {
    const count = products.filter(p => productBelongsToBrand(p, key)).length;
    return `
      <a class="brand-card" href="/brand/${key}" onclick="go('/brand/${key}');return false;" style="cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:16px; border:1px solid #eee; border-radius:8px; text-align:center; text-decoration:none; color:inherit; background:#fff;">
        <div style="font-weight:700; font-size:16px;">${escapeHtml(hub.name)}</div>
        <div style="font-size:12px; color:#888; margin-top:4px;">${count > 0 ? count + ' Fragrances' : (hub.tagline || 'Explore Collection')}</div>
      </a>
    `;
  }).join('');
}

// --- WISHLIST ---
function renderWishlistPage() {
  const grid = document.getElementById('wishlistGrid');
  if (!grid) return;

  const products = getCatalog();
  const wishedProducts = products.filter(p => isWished(p.id));

  if (wishedProducts.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; padding:40px; text-align:center; color:#888;">Your wishlist is empty.</div>';
    return;
  }

  grid.innerHTML = wishedProducts.map(p => productCard(p)).join('');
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

  const title = p.name || p.title || 'Fragrance';

  if (pdpImg) pdpImg.src = p.image;
  if (pdpTitle) pdpTitle.textContent = title;
  if (pdpBrand) pdpBrand.textContent = p.brand || '';
  if (pdpPrice) pdpPrice.textContent = fmt(p.price);
  if (pdpDesc) pdpDesc.textContent = p.desc || p.description || (typeof generateUniqueDescription === 'function' ? generateUniqueDescription(p) : title);

  if (pdpNotes) {
    const notesArr = Array.isArray(p.notes) ? p.notes : (p.notes ? String(p.notes).split(',') : []);
    pdpNotes.innerHTML = notesArr.map(n => `<span class="note-pill">${escapeHtml(n.trim())}</span>`).join('');
  }

  if (pdpAddBtn) {
    pdpAddBtn.onclick = () => {
      if (typeof addToCart === 'function') addToCart(p.id, 1);
    };
  }

  renderFrequentlyBoughtTogether(p);
}

// --- GUIDES ---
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

// --- ROUTER ---
function hideAllViews() {
  const views = ['home', 'shop', 'product', 'brand', 'wishlist', 'track', 'faq', 'about', 'privacy', 'terms', 'shipping-returns', 'notfound'];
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
  if (typeof loadCatalog === 'function') await loadCatalog();

  // Sanitize path for test-index parallel testing
  let path = window.location.pathname.replace('/test-index.html', '').replace('/test-index', '');
  if (!path) path = '/';

  try { if (typeof updateRouteSEO === 'function') updateRouteSEO(path); } catch (e) {}
  const parts = path.split('/').filter(Boolean);
  try { if (typeof trackEvent === 'function') trackEvent('page_view', { page_path: path }); } catch (e) {}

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
    showView('brand');
    if (parts[1]) renderBrandHub(parts[1]);
    else renderBrandGrid();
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

  const staticViews = ['track', 'faq', 'about', 'privacy', 'terms', 'shipping-returns'];
  if (staticViews.includes(first)) {
    showView(first);
    return;
  }

  // Try to resolve as direct product slug (/givenchy-oblique-rwd-123456)
  if (typeof findProductBySlugOrId === 'function') {
    const p = findProductBySlugOrId(first);
    if (p) {
      showView('product');
      renderProductDetail(p.slug || p.id);
      return;
    }
  }

  show404();
}

// --- EVENT DELEGATION (Add buttons, cards, wishlist, filters) ---
function initEventDelegation() {
  document.addEventListener('click', function (e) {
    // 1. Add to cart (.add-mini)
    const addBtn = e.target.closest('.add-mini');
    if (addBtn) {
      e.preventDefault();
      e.stopPropagation();
      const id = addBtn.getAttribute('data-id');
      if (id && typeof addToCart === 'function') addToCart(id, 1);
      return;
    }

    // 2. Frequently Bought Together bundle
    const fbtBtn = e.target.closest('[data-fbt-add]');
    if (fbtBtn) {
      e.preventDefault();
      e.stopPropagation();
      const id1 = fbtBtn.getAttribute('data-id1');
      const id2 = fbtBtn.getAttribute('data-id2');
      if (typeof addToCart === 'function') {
        if (id1) addToCart(id1, 1);
        if (id2) addToCart(id2, 1);
      }
      return;
    }

    // 3. Wishlist (.wish-btn)
    const wishBtn = e.target.closest('.wish-btn, [data-wish]');
    if (wishBtn) {
      e.preventDefault();
      e.stopPropagation();
      const id = wishBtn.getAttribute('data-wish');
      if (id && typeof toggleWish === 'function') {
        toggleWish(id);
        const nowWished = isWished(id);
        const svg = wishBtn.querySelector('svg');
        if (svg) svg.style.fill = nowWished ? '#b8935a' : 'none';
        wishBtn.classList.toggle('active', nowWished);
      }
      return;
    }

    // 4. Category card
    const catCard = e.target.closest('.category-card[data-cat]');
    if (catCard) {
      e.preventDefault();
      const cat = catCard.getAttribute('data-cat');
      if (window.state && window.state.shop) window.state.shop.category = cat;
      go('/shop');
      return;
    }

    // 5. Shop filter pills
    const filterCat = e.target.closest('[data-filter-cat]');
    if (filterCat) {
      e.preventDefault();
      const cat = filterCat.getAttribute('data-filter-cat');
      if (window.state && window.state.shop) {
        window.state.shop.category = window.state.shop.category === cat ? '' : cat;
      }
      renderShop();
      return;
    }

    const filterBrand = e.target.closest('[data-filter-brand]');
    if (filterBrand) {
      e.preventDefault();
      const brand = filterBrand.getAttribute('data-filter-brand');
      if (window.state && window.state.shop) {
        if (!window.state.shop.brands) window.state.shop.brands = new Set();
        if (window.state.shop.brands.has(brand)) window.state.shop.brands.delete(brand);
        else window.state.shop.brands.add(brand);
      }
      renderShop();
      return;
    }

    // 6. Product card click → PDP
    const card = e.target.closest('.p-card');
    if (card) {
      e.preventDefault();
      const slug = card.getAttribute('data-slug') || card.getAttribute('data-id');
      if (slug) go('/product/' + slug);
      return;
    }
  });
}

// --- PUBLIC API ---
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
window.showView = showView;
window.show404 = show404;

// --- DOM BOOTSTRAP ---
window.addEventListener('popstate', route);

document.addEventListener('DOMContentLoaded', async () => {
  initEventDelegation();

  if (typeof loadCatalog === 'function') await loadCatalog();
  if (typeof renderCartBadge === 'function') renderCartBadge();
  if (typeof renderWishBadge === 'function') renderWishBadge();
  if (typeof initSearchUI === 'function') initSearchUI();
  if (typeof initNewsletterForm === 'function') initNewsletterForm();

  await route();
});
