if (typeof window.getCatalog !== 'function') {
  window.getCatalog = function () {
    return (window.state && Array.isArray(window.state.all)) ? window.state.all : [];
  };
}
if (typeof window.loadCatalog !== 'function') {
  window.loadCatalog = async function () {
    return (window.state && Array.isArray(window.state.all)) ? window.state.all : [];
  };
}

function hideAllViews() {
  [
    'view-home', 'view-shop', 'view-product', 'view-brand',
    'view-wishlist', 'view-track', 'view-faq', 'view-about',
    'view-privacy', 'view-terms', 'view-shipping-returns', 'view-notfound'
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}

function showView(id) {
  hideAllViews();
  const target = document.getElementById(id);
  if (target) target.style.display = 'block';
  else {
    const nf = document.getElementById('view-notfound');
    if (nf) nf.style.display = 'block';
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function go(pathOrHash) {
  if (pathOrHash.startsWith('#')) window.location.hash = pathOrHash;
  else window.location.hash = pathOrHash.replace(/^\//, '');
}

function toggleSearchUI() {
  const searchPanel = document.getElementById('searchPanel');
  const searchInput = document.getElementById('navSearchInput');
  if (searchPanel) {
    searchPanel.style.display = searchPanel.style.display === 'block' ? 'none' : 'block';
  }
  if (searchInput) {
    searchInput.focus();
    searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
window.toggleSearchUI = toggleSearchUI;

async function renderHome() {
  showView('view-home');
  const catalog = window.getCatalog();

  const featEl = document.getElementById('featuredScroll');
  if (featEl) {
    const feat = catalog.slice(0, 8);
    featEl.innerHTML = feat.length
      ? feat.map(productCard).join('')
      : '<p class="text-muted">Loading featured scents...</p>';
  }

  const moreEl = document.getElementById('moreGrid');
  if (moreEl) {
    const more = catalog.slice(8, 24);
    moreEl.innerHTML = more.length
      ? more.map(productCard).join('')
      : '<p class="text-muted">Loading products...</p>';
  }

  const brandPillsEl = document.getElementById('brandPills');
  if (brandPillsEl) {
    const brands = Array.from(new Set(catalog.map(p => p.brand).filter(Boolean))).sort();
    brandPillsEl.innerHTML = brands
      .map(b => `<button type="button" class="brand-pill" data-filter-brand="${escapeHtml(b)}">${escapeHtml(b)}</button>`)
      .join('');
  }

  // DO NOT touch #categoryGrid — original HTML icons/counts stay

  // Guides: render into #homeGuidesGrid if empty
  if (typeof renderHomeGuides === 'function') renderHomeGuides();
}

function renderShop() {
  showView('view-shop');
  const catalog = window.getCatalog();
  const shopState = (window.state && window.state.shop) || {
    category: 'all', brands: new Set(), sort: 'featured', visibleCount: 16
  };

  let list = catalog.slice();
  if (shopState.category && shopState.category !== 'all') {
    list = list.filter(p => {
      const c = shopState.category;
      if (c === 'cologne' || c === 'mens') return p.category === 'cologne' || p.category === 'mens';
      if (c === 'perfume' || c === 'womens') return p.category === 'perfume' || p.category === 'womens';
      return p.category === c;
    });
  }
  if (shopState.brands && shopState.brands.size > 0) {
    list = list.filter(p => shopState.brands.has(p.brand));
  }

  const total = list.length;
  const visible = list.slice(0, shopState.visibleCount || 16);
  const grid = document.getElementById('shopGrid');
  if (grid) {
    grid.innerHTML = visible.length
      ? visible.map(productCard).join('')
      : '<div class="no-results">No products match your filters.</div>';
  }
  const countEl = document.getElementById('resultCount');
  if (countEl) countEl.textContent = `Showing ${visible.length} of ${total} products`;
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  if (loadMoreBtn) loadMoreBtn.style.display = visible.length < total ? 'block' : 'none';

  renderShopFilters(catalog, shopState);
}

function renderShopFilters(catalog, shopState) {
  const catListEl = document.getElementById('categoryFilterList');
  if (catListEl) {
    const labels = window.CATEGORY_LABELS || {};
    const cats = ['all', ...Array.from(new Set(catalog.map(p => p.category).filter(Boolean))).sort()];
    catListEl.innerHTML = cats.map(c => `
      <li class="${shopState.category === c ? 'active' : ''}" data-cat="${escapeHtml(c)}">
        ${c === 'all' ? 'All Fragrances' : escapeHtml(labels[c] || c)}
      </li>`).join('');
  }
  const brandListEl = document.getElementById('brandFilterList');
  if (brandListEl) {
    const brands = Array.from(new Set(catalog.map(p => p.brand).filter(Boolean))).sort();
    brandListEl.innerHTML = brands.map(b => `
      <label class="filter-checkbox">
        <input type="checkbox" value="${escapeHtml(b)}" class="brand-filter-cb" ${shopState.brands && shopState.brands.has(b) ? 'checked' : ''}>
        <span>${escapeHtml(b)}</span>
      </label>`).join('');
  }
}

function renderBrand(brandName) {
  showView('view-brand');
  const catalog = window.getCatalog();
  const nameEl = document.getElementById('brandTitle') || document.getElementById('brandHeaderName');
  if (nameEl) nameEl.textContent = brandName;
  const list = catalog.filter(p => (p.brand || '').toLowerCase() === brandName.toLowerCase());
  const grid = document.getElementById('brandGrid') || document.getElementById('brandShopGrid');
  if (grid) {
    grid.innerHTML = list.length
      ? list.map(productCard).join('')
      : '<div class="no-results">No products found for this brand.</div>';
  }
  const countEl = document.getElementById('brandResultCount');
  if (countEl) countEl.textContent = `Showing ${list.length} products`;
}

function renderProductDetail(slugOrId) {
  showView('view-product');
  const catalog = window.getCatalog();
  let p = typeof findProductBySlugOrId === 'function' ? findProductBySlugOrId(slugOrId) : null;
  if (!p) p = catalog.find(x => String(x.slug) === String(slugOrId) || String(x.id) === String(slugOrId));
  if (!p) { showView('view-notfound'); return; }

  const titleEl = document.getElementById('pdpTitle') || document.getElementById('pdp-title');
  if (titleEl) titleEl.textContent = p.name || p.title || '';
  const brandEl = document.getElementById('pdpBrand') || document.getElementById('pdp-brand');
  if (brandEl) brandEl.textContent = p.brand || '';
  const priceEl = document.getElementById('pdpPrice') || document.getElementById('pdp-price');
  if (priceEl) priceEl.textContent = typeof fmt === 'function' ? fmt(p.price) : `$${Number(p.price).toFixed(2)}`;
  const descEl = document.getElementById('pdpDesc') || document.getElementById('pdp-desc');
  if (descEl) descEl.textContent = p.desc || p.description || '';
  const imgEl = document.getElementById('pdpImage') || document.getElementById('pdp-image');
  if (imgEl) { imgEl.src = p.image || ''; imgEl.alt = p.name || p.title || ''; }
  const addBtn = document.getElementById('pdpAddBtn') || document.getElementById('pdp-add-btn');
  if (addBtn) addBtn.setAttribute('data-id', p.id);

  renderFBT(p, catalog);
  if (typeof injectProductSchema === 'function') injectProductSchema(p);
}

function renderFBT(mainProduct, catalog) {
  const fbtBox = document.getElementById('frequently-bought-together');
  if (!fbtBox) return;
  const related = catalog
    .filter(x => String(x.id) !== String(mainProduct.id) && (x.category === mainProduct.category || x.brand === mainProduct.brand))
    .slice(0, 2);
  if (!related.length) { fbtBox.style.display = 'none'; return; }

  fbtBox.style.display = 'block';
  const bundle = [mainProduct, ...related];
  const bundlePrice = bundle.reduce((s, i) => s + (Number(i.price) || 0), 0);
  fbtBox.innerHTML = `
    <h3 class="fbt-title">Frequently Bought Together</h3>
    <div class="fbt-items">
      ${bundle.map(item => `
        <div class="fbt-item">
          <img src="${escapeHtml(item.image || '')}" alt="${escapeHtml(item.name || item.title || '')}" class="fbt-item-img">
          <div class="fbt-item-title">${escapeHtml(item.name || item.title || '')}</div>
          <div class="fbt-item-price">$${Number(item.price).toFixed(2)}</div>
        </div>`).join('<div class="fbt-plus">+</div>')}
    </div>
    <div class="fbt-total">
      <span>Total Price: <strong>$${bundlePrice.toFixed(2)}</strong></span>
      <button type="button" class="btn btn-primary" data-fbt-add="${bundle.map(i => i.id).join(',')}">Add Bundle to Cart</button>
    </div>`;
}

function renderWishlist() {
  showView('view-wishlist');
  const catalog = window.getCatalog();
  const wishIds = JSON.parse(localStorage.getItem('wishlist') || '[]');
  const list = catalog.filter(p => wishIds.includes(String(p.id)));
  const grid = document.getElementById('wishlistGrid');
  if (grid) {
    grid.innerHTML = list.length
      ? list.map(productCard).join('')
      : '<div class="no-results">Your wishlist is empty.</div>';
  }
}

async function route() {
  if (typeof window.loadCatalog === 'function' && window.getCatalog().length === 0) {
    try { await window.loadCatalog(); } catch (e) {}
  }

  let hash = window.location.hash.slice(1);
  let path = window.location.pathname
    .replace('/test-index.html', '')
    .replace('/test-index', '');
  if (path === '/' || path === '') path = '';

  if (hash) {
    if (hash === 'shop') return renderShop();
    if (hash === 'wishlist') return renderWishlist();
    if (hash === 'cart') { if (typeof openDrawer === 'function') openDrawer(); return; }
    if (hash === 'mens' || hash === 'cologne') { window.state.shop.category = 'cologne'; return renderShop(); }
    if (hash === 'womens' || hash === 'perfume') { window.state.shop.category = 'perfume'; return renderShop(); }
    if (hash === 'gift-sets') { window.state.shop.category = 'gift-sets'; return renderShop(); }
    if (hash === 'unisex') { window.state.shop.category = 'unisex'; return renderShop(); }
    if (hash.startsWith('product/')) return renderProductDetail(hash.replace('product/', ''));
    if (hash.startsWith('brand/')) return renderBrand(decodeURIComponent(hash.replace('brand/', '')));
    if (hash.startsWith('guide/')) return showView('view-home'); // guides stay on home for now
    if (hash === 'track') return showView('view-track');
    if (hash === 'faq') return showView('view-faq');
    if (hash === 'about') return showView('view-about');
    if (hash === 'privacy') return showView('view-privacy');
    if (hash === 'terms') return showView('view-terms');
    if (hash === 'shipping-returns') return showView('view-shipping-returns');
  }

  if (path) {
    if (path === '/shop') return renderShop();
    if (path === '/wishlist') return renderWishlist();
    if (path.startsWith('/product/')) return renderProductDetail(path.replace('/product/', ''));
    if (path.startsWith('/brand/')) return renderBrand(decodeURIComponent(path.replace('/brand/', '')));
    const cleanSlug = path.replace(/^\//, '');
    const found = window.getCatalog().find(x => String(x.slug) === cleanSlug || String(x.id) === cleanSlug);
    if (found) return renderProductDetail(found.slug || found.id);
    return showView('view-notfound');
  }

  renderHome();
}

function initEventDelegation() {
  if (window._delegationInitialized) return;
  window._delegationInitialized = true;

  document.addEventListener('click', function (e) {
    if (e.target.closest('#searchToggle, .search-toggle, [data-action="search"]')) {
      e.preventDefault();
      toggleSearchUI();
      return;
    }
    if (e.target.closest('#cartToggle, .cart-toggle, .cart-btn, [data-action="cart"], .header-cart')) {
      e.preventDefault();
      if (typeof openDrawer === 'function') openDrawer();
      return;
    }
    if (e.target.closest('#closeDrawer, .close-drawer, #overlay')) {
      if (typeof closeDrawer === 'function') closeDrawer();
      return;
    }
    if (e.target.closest('#promoApply')) {
      e.preventDefault();
      if (typeof applyPromoCode === 'function') applyPromoCode();
      return;
    }

    const addBtn = e.target.closest('.add-mini');
    if (addBtn) {
      e.preventDefault();
      e.stopPropagation();
      const id = addBtn.getAttribute('data-id');
      if (id && typeof addToCart === 'function') addToCart(id, 1);
      return;
    }

    const fbtBtn = e.target.closest('[data-fbt-add]');
    if (fbtBtn) {
      e.preventDefault();
      (fbtBtn.getAttribute('data-fbt-add') || '').split(',').forEach(id => {
        if (id.trim() && typeof addToCart === 'function') addToCart(id.trim(), 1);
      });
      return;
    }

    const wishBtn = e.target.closest('.wish-btn, [data-wish]');
    if (wishBtn) {
      e.preventDefault();
      e.stopPropagation();
      const id = wishBtn.getAttribute('data-wish') || wishBtn.getAttribute('data-id');
      if (id && typeof toggleWish === 'function') toggleWish(id);
      return;
    }

    const card = e.target.closest('.p-card');
    if (card && !e.target.closest('.add-mini, .wish-btn')) {
      go('/product/' + (card.getAttribute('data-slug') || card.getAttribute('data-id')));
      return;
    }

    const catCard = e.target.closest('[data-filter-cat], [data-cat], .cat-card');
    if (catCard) {
      let cat = catCard.getAttribute('data-filter-cat') || catCard.getAttribute('data-cat');
      if (!cat) {
        const txt = (catCard.textContent || '').toLowerCase();
        if (txt.includes('men')) cat = 'cologne';
        else if (txt.includes('women')) cat = 'perfume';
        else if (txt.includes('unisex')) cat = 'unisex';
        else if (txt.includes('gift')) cat = 'gift-sets';
      }
      if (cat === 'mens') cat = 'cologne';
      if (cat === 'womens') cat = 'perfume';
      if (cat) {
        if (!window.state) window.state = {};
        if (!window.state.shop) window.state.shop = { category: 'all', brands: new Set() };
        window.state.shop.category = cat;
        go('/shop');
      }
      return;
    }

    const brandCard = e.target.closest('[data-filter-brand]');
    if (brandCard) {
      const brand = brandCard.getAttribute('data-filter-brand');
      if (brand) go('/brand/' + encodeURIComponent(brand));
      return;
    }

    if (e.target.closest('#wishToggle, .wish-toggle')) {
      e.preventDefault();
      go('/wishlist');
    }
  });
}

window.RangOutlet = {
  route, renderHome, renderShop, renderProductDetail, renderBrand, renderWishlist
};

let isBooted = false;
function boot() {
  if (isBooted) return;
  isBooted = true;
  initEventDelegation();
  if (typeof initSearchUI === 'function') initSearchUI();
  if (typeof initNewsletterForm === 'function') initNewsletterForm();
  if (typeof updateCartBadge === 'function') updateCartBadge();
  if (typeof updateWishBadge === 'function') updateWishBadge();
  route().catch(err => console.error('Route error:', err));
}

if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
else document.addEventListener('DOMContentLoaded', boot);

window.addEventListener('hashchange', () => route().catch(err => console.error('Route error:', err)));
window.addEventListener('popstate', () => route().catch(err => console.error('Route error:', err)));
