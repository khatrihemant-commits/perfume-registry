if (typeof window.getCatalog !== 'function') {
  window.getCatalog = function() {
    return (window.state && Array.isArray(window.state.all)) ? window.state.all : [];
  };
}
if (typeof window.loadCatalog !== 'function') {
  window.loadCatalog = async function() {
    return (window.state && Array.isArray(window.state.all)) ? window.state.all : [];
  };
}

function hideAllViews() {
  const views = [
    'view-home', 'view-shop', 'view-product', 'view-brand',
    'view-wishlist', 'view-track', 'view-faq', 'view-about',
    'view-privacy', 'view-terms', 'view-shipping-returns', 'view-notfound'
  ];
  views.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}

function showView(id) {
  hideAllViews();
  const target = document.getElementById(id);
  if (target) {
    target.style.display = 'block';
  } else {
    const nf = document.getElementById('view-notfound');
    if (nf) nf.style.display = 'block';
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function go(pathOrHash) {
  if (pathOrHash.startsWith('#')) {
    window.location.hash = pathOrHash;
  } else {
    window.location.hash = pathOrHash.replace(/^\//, '');
  }
}

function toggleSearchUI() {
  const searchPanel = document.getElementById('searchPanel');
  const searchInput = document.getElementById('navSearchInput');

  if (searchPanel) {
    const isVisible = searchPanel.style.display === 'block';
    searchPanel.style.display = isVisible ? 'none' : 'block';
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
    featEl.innerHTML = feat.length ? feat.map(productCard).join('') : '<p class="text-muted" style="padding:1rem;">Loading featured scents...</p>';
  }

  const moreEl = document.getElementById('moreGrid');
  if (moreEl) {
    const more = catalog.slice(8, 24);
    moreEl.innerHTML = more.length ? more.map(productCard).join('') : '<p class="text-muted" style="padding:1rem;">Loading products...</p>';
  }

  const brandPillsEl = document.getElementById('brandPills');
  if (brandPillsEl) {
    const brands = Array.from(new Set(catalog.map(p => p.brand).filter(Boolean))).sort();
    brandPillsEl.innerHTML = brands.map(b => `<button class="brand-pill" data-filter-brand="${escapeHtml(b)}">${escapeHtml(b)}</button>`).join('');
  }

  const brandGridEl = document.getElementById('brandGrid');
  if (brandGridEl) {
    const brands = Array.from(new Set(catalog.map(p => p.brand).filter(Boolean))).sort();
    brandGridEl.innerHTML = brands.map(b => `
      <div class="brand-card" data-filter-brand="${escapeHtml(b)}">
        <div class="brand-card-name">${escapeHtml(b)}</div>
      </div>
    `).join('');
  }

  const catGridEl = document.getElementById('categoryGrid');
  if (catGridEl && catGridEl.children.length === 0) {
    const labels = window.CATEGORY_LABELS || {};
    const categories = Array.from(new Set(catalog.map(p => p.category).filter(Boolean))).sort();
    catGridEl.innerHTML = categories.map(c => `
      <div class="cat-card" data-filter-cat="${escapeHtml(c)}">
        <div class="cat-card-name">${escapeHtml(labels[c] || c)}</div>
      </div>
    `).join('');
  }
}

function renderShop() {
  showView('view-shop');
  const catalog = window.getCatalog();
  const shopState = (window.state && window.state.shop) || { category: 'all', brands: new Set(), sort: 'featured', visibleCount: 16 };

  let list = catalog.slice();

  if (shopState.category && shopState.category !== 'all') {
    list = list.filter(p => {
      if (shopState.category === 'cologne' || shopState.category === 'mens') return p.category === 'cologne' || p.category === 'mens';
      if (shopState.category === 'perfume' || shopState.category === 'womens') return p.category === 'perfume' || p.category === 'womens';
      return p.category === shopState.category;
    });
  }

  if (shopState.brands && shopState.brands.size > 0) {
    list = list.filter(p => shopState.brands.has(p.brand));
  }

  const total = list.length;
  const visible = list.slice(0, shopState.visibleCount || 16);

  const grid = document.getElementById('shopGrid');
  if (grid) {
    grid.innerHTML = visible.length ? visible.map(productCard).join('') : '<div class="no-results" style="padding:2rem;">No products match your filters.</div>';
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
      </li>
    `).join('');
  }

  const brandListEl = document.getElementById('brandFilterList');
  if (brandListEl) {
    const brands = Array.from(new Set(catalog.map(p => p.brand).filter(Boolean))).sort();
    brandListEl.innerHTML = brands.map(b => `
      <label class="filter-checkbox">
        <input type="checkbox" value="${escapeHtml(b)}" ${shopState.brands && shopState.brands.has(b) ? 'checked' : ''} class="brand-filter-cb">
        <span>${escapeHtml(b)}</span>
      </label>
    `).join('');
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
    grid.innerHTML = list.length ? list.map(productCard).join('') : '<div class="no-results" style="padding:2rem;">No products found for this brand.</div>';
  }

  const countEl = document.getElementById('brandResultCount');
  if (countEl) countEl.textContent = `Showing ${list.length} products`;
}

function renderProductDetail(slugOrId) {
  showView('view-product');
  const catalog = window.getCatalog();
  let p = typeof findProductBySlugOrId === 'function' ? findProductBySlugOrId(slugOrId) : null;
  if (!p && catalog.length > 0) {
    p = catalog.find(x => String(x.slug) === String(slugOrId) || String(x.id) === String(slugOrId));
  }

  if (!p) {
    showView('view-notfound');
    return;
  }

  const titleEl = document.getElementById('pdpTitle') || document.getElementById('pdp-title');
  if (titleEl) titleEl.textContent = p.name || p.title || '';

  const brandEl = document.getElementById('pdpBrand') || document.getElementById('pdp-brand');
  if (brandEl) brandEl.textContent = p.brand || '';

  const priceEl = document.getElementById('pdpPrice') || document.getElementById('pdp-price');
  if (priceEl) priceEl.textContent = typeof fmt === 'function' ? fmt(p.price) : `$${Number(p.price).toFixed(2)}`;

  const descEl = document.getElementById('pdpDesc') || document.getElementById('pdp-desc');
  if (descEl) descEl.textContent = p.desc || p.description || '';

  const imgEl = document.getElementById('pdpImage') || document.getElementById('pdp-image');
  if (imgEl) {
    imgEl.src = p.image || '';
    imgEl.alt = p.name || p.title || '';
  }

  const addBtn = document.getElementById('pdpAddBtn') || document.getElementById('pdp-add-btn');
  if (addBtn) addBtn.setAttribute('data-id', p.id);

  renderFBT(p, catalog);

  if (typeof injectProductSchema === 'function') {
    injectProductSchema(p);
  }
}

function renderFBT(mainProduct, catalog) {
  const fbtBox = document.getElementById('frequently-bought-together');
  if (!fbtBox) return;

  const related = catalog.filter(x => String(x.id) !== String(mainProduct.id) && (x.category === mainProduct.category || x.brand === mainProduct.brand)).slice(0, 2);
  if (related.length === 0) {
    fbtBox.style.display = 'none';
    return;
  }

  fbtBox.style.display = 'block';
  const bundle = [mainProduct, ...related];
  const bundlePrice = bundle.reduce((sum, item) => sum + (Number(item.price) || 0), 0);

  fbtBox.innerHTML = `
    <h3 style="font-size:18px;margin-bottom:12px;">Frequently Bought Together</h3>
    <div class="fbt-items" style="display:flex;align-items:center;gap:12px;overflow-x:auto;">
      ${bundle.map(item => `
        <div class="fbt-item" style="text-align:center;min-width:110px;">
          <img src="${escapeHtml(item.image || '')}" alt="${escapeHtml(item.name || item.title || '')}" style="width:70px;height:70px;object-fit:cover;border-radius:6px;">
          <div class="fbt-item-title" style="font-size:12px;font-weight:600;margin-top:4px;">${escapeHtml(item.name || item.title || '')}</div>
          <div class="fbt-item-price" style="font-size:12px;color:#666;">$${Number(item.price).toFixed(2)}</div>
        </div>
      `).join('<div class="fbt-plus" style="font-size:18px;font-weight:bold;color:#888;">+</div>')}
    </div>
    <div class="fbt-total" style="margin-top:14px;display:flex;align-items:center;gap:16px;">
      <span>Total Price: <strong>$${bundlePrice.toFixed(2)}</strong></span>
      <button class="btn btn-primary" data-fbt-add="${bundle.map(i => i.id).join(',')}">Add Bundle to Cart</button>
    </div>
  `;
}

function renderWishlist() {
  showView('view-wishlist');
  const catalog = window.getCatalog();
  const wishIds = JSON.parse(localStorage.getItem('wishlist') || '[]');
  const list = catalog.filter(p => wishIds.includes(String(p.id)));

  const grid = document.getElementById('wishlistGrid');
  if (grid) {
    grid.innerHTML = list.length ? list.map(productCard).join('') : '<div class="no-results" style="padding:2rem;">Your wishlist is empty.</div>';
  }
}

async function route() {
  if (typeof window.loadCatalog === 'function' && window.getCatalog().length === 0) {
    try { await window.loadCatalog(); } catch(e) {}
  }

  let hash = window.location.hash.slice(1);
  let path = window.location.pathname;

  path = path.replace('/test-index.html', '').replace('/test-index', '');
  if (path === '/' || path === '') path = '';

  if (hash) {
    if (hash === 'shop') return renderShop();
    if (hash === 'wishlist') return renderWishlist();
    if (hash === 'cart') { if (typeof openDrawer === 'function') openDrawer(); return; }
    if (hash === 'mens' || hash === 'cologne') { window.state.shop.category = 'cologne'; return renderShop(); }
    if (hash === 'womens' || hash === 'perfume') { window.state.shop.category = 'perfume'; return renderShop(); }
    if (hash === 'gift-sets') { window.state.shop.category = 'gift-sets'; return renderShop(); }
    if (hash.startsWith('product/')) {
      const slugOrId = hash.replace('product/', '');
      return renderProductDetail(slugOrId);
    }
    if (hash.startsWith('brand/')) {
      const brand = decodeURIComponent(hash.replace('brand/', ''));
      return renderBrand(brand);
    }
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
    if (path.startsWith('/product/')) {
      const slugOrId = path.replace('/product/', '');
      return renderProductDetail(slugOrId);
    }
    if (path.startsWith('/brand/')) {
      const brand = decodeURIComponent(path.replace('/brand/', ''));
      return renderBrand(brand);
    }
    if (path === '/track') return showView('view-track');
    if (path === '/faq') return showView('view-faq');
    if (path === '/about') return showView('view-about');
    if (path === '/privacy') return showView('view-privacy');
    if (path === '/terms') return showView('view-terms');
    if (path === '/shipping-returns') return showView('view-shipping-returns');

    const cleanSlug = path.replace(/^\//, '');
    const found = window.getCatalog().find(x => String(x.slug) === cleanSlug || String(x.id) === cleanSlug);
    if (found) {
      return renderProductDetail(found.slug || found.id);
    }

    return showView('view-notfound');
  }

  renderHome();
}

function initEventDelegation() {
  if (window._delegationInitialized) return;
  window._delegationInitialized = true;

  document.addEventListener('click', function(e) {
    const searchTog = e.target.closest('#searchToggle, .search-toggle, [aria-label*="Search"], [aria-label*="search"], a[href="#search"]');
    if (searchTog) {
      e.preventDefault();
      toggleSearchUI();
      return;
    }

    const cartTog = e.target.closest('#cartToggle, .cart-toggle, .cart-btn, [data-action="cart"], a[href="#cart"], .header-cart, #headerCart, [aria-label*="Cart"], [aria-label*="cart"]');
    if (cartTog) {
      e.preventDefault();
      if (typeof openDrawer === 'function') openDrawer();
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
      const idsStr = fbtBtn.getAttribute('data-fbt-add');
      if (idsStr && typeof addToCart === 'function') {
        idsStr.split(',').forEach(id => addToCart(id.trim(), 1));
      }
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
    if (card) {
      if (e.target.closest('.add-mini') || e.target.closest('.wish-btn')) return;
      const slug = card.getAttribute('data-slug');
      const id = card.getAttribute('data-id');
      go('/product/' + (slug || id));
      return;
    }

    const catCard = e.target.closest('[data-filter-cat], [data-cat]');
    if (catCard) {
      let cat = catCard.getAttribute('data-filter-cat') || catCard.getAttribute('data-cat');
      if (cat) {
        if (cat === 'mens') cat = 'cologne';
        if (cat === 'womens') cat = 'perfume';
        if (!window.state) window.state = {};
        if (!window.state.shop) window.state.shop = { category: 'all', brands: new Set() };
        window.state.shop.category = cat;
        go('/shop');
      }
      return;
    }

    const navLink = e.target.closest('a, button');
    if (navLink) {
      const text = (navLink.textContent || '').trim().toLowerCase();
      const href = navLink.getAttribute('href') || '';

      if (text === "men's" || text === "mens" || href === "#mens" || href === "#cologne") {
        e.preventDefault();
        window.state.shop.category = 'cologne';
        go('/shop');
        return;
      }
      if (text === "women's" || text === "womens" || href === "#womens" || href === "#perfume") {
        e.preventDefault();
        window.state.shop.category = 'perfume';
        go('/shop');
        return;
      }
      if (text === "gift sets" || text === "gift-sets" || href === "#gift-sets") {
        e.preventDefault();
        window.state.shop.category = 'gift-sets';
        go('/shop');
        return;
      }
    }

    const brandCard = e.target.closest('[data-filter-brand]');
    if (brandCard) {
      const brand = brandCard.getAttribute('data-filter-brand');
      if (brand) go('/brand/' + encodeURIComponent(brand));
      return;
    }

    const wishTog = e.target.closest('#wishToggle, .wish-toggle');
    if (wishTog) {
      e.preventDefault();
      go('/wishlist');
      return;
    }

    const closeBtn = e.target.closest('#closeDrawer, .close-drawer, #overlay');
    if (closeBtn) {
      if (typeof closeDrawer === 'function') closeDrawer();
      return;
    }

    const promoBtn = e.target.closest('#promoApply');
    if (promoBtn) {
      e.preventDefault();
      if (typeof applyPromoCode === 'function') applyPromoCode();
      return;
    }
  });
}

window.RangOutlet = {
  route: route,
  renderHome: renderHome,
  renderShop: renderShop,
  renderProductDetail: renderProductDetail,
  renderBrand: renderBrand,
  renderWishlist: renderWishlist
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

if (document.readyState === 'complete' || document.readyState === 'interactive') {
  boot();
} else {
  document.addEventListener('DOMContentLoaded', boot);
}

window.addEventListener('hashchange', () => route().catch(err => console.error('Route error:', err)));
window.addEventListener('popstate', () => route().catch(err => console.error('Route error:', err)));
