// =================================================================
// FILE 4: app-v2.js
// Router, Global API, Boot
// =================================================================

function showView(viewId) {
  const views = ['home-view', 'shop-view', 'product-view', 'brand-hub-view', 'wishlist-view', 'guides-view', 'guide-detail-view', 'error-view'];
  views.forEach(v => { const el = document.getElementById(v); if (el) el.style.display = 'none'; });
  const active = document.getElementById(viewId);
  if (active) active.style.display = 'block';
}

function show404() {
  showView('error-view');
  const view = document.getElementById('error-view');
  if (view) view.innerHTML = `<div style="padding:60px 20px;text-align:center;"><h1>404</h1><p>Page not found.</p><button onclick="window.go(event, '/')" style="padding:12px 30px;background:#000;color:#fff;border:none;cursor:pointer;margin-top:20px;">Back to Home</button></div>`;
}

function go(e, path) {
  if (typeof e === 'string' && !path) { path = e; e = null; }
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  if (!path) return;
  window.history.pushState({}, '', path);
  route();
}

document.addEventListener('click', e => {
  const link = e.target.closest('a');
  if (!link) return;
  const href = link.getAttribute('href');
  if (!href || !href.startsWith('/') || link.getAttribute('target')) return;
  if (href.includes('.') && !href.endsWith('.html')) return;
  e.preventDefault();
  go(null, href);
});

window.onpopstate = () => route();

async function route() {
  const path = window.location.pathname;
  if (window.updateRouteSEO) window.updateRouteSEO(path);
  if (window.updateMobileNavActive) window.updateMobileNavActive(path);

  if (window.state && window.state.all.length <= 8 && (path.includes('/product/') || path.includes('/brand/') || path === '/shop')) {
    if (window.loadCatalog) await window.loadCatalog();
  }

  if (path === '/' || path === '/index.html' || path.includes('test-index') || path === '') {
    if (window.renderHome) window.renderHome();
    showView('home-view');
  } else if (path === '/shop') {
    if (window.renderShop) window.renderShop();
    showView('shop-view');
  } else if (path.startsWith('/category/')) {
    const cat = path.split('/category/')[1];
    if (window.renderShop) window.renderShop(cat);
    showView('shop-view');
  } else if (path.startsWith('/product/')) {
    const slug = path.split('/product/')[1];
    let p = window.state.all.find(x => x.slug === slug || x.id === slug);
    if (!p) { const clean = slug.replace(/-for-(men|women)$/i, ''); p = window.state.all.find(x => x.slug && x.slug.includes(clean)); }
    if (p && window.renderProductDetail) { window.renderProductDetail(p); showView('product-view'); }
    else show404();
  } else if (path.startsWith('/brand/')) {
    const brand = path.split('/brand/')[1].split('/')[0];
    if (window.renderBrandHub) window.renderBrandHub(brand);
    showView('brand-hub-view');
  } else if (path === '/wishlist') {
    if (window.renderWishlistPage) window.renderWishlistPage();
    showView('wishlist-view');
  } else if (path === '/guides') {
    if (window.renderGuidesIndex) window.renderGuidesIndex();
    showView('guides-view');
  } else if (path.startsWith('/guides/')) {
    const slug = path.split('/guides/')[1];
    if (window.renderGuideDetail) window.renderGuideDetail(slug);
    showView('guide-detail-view');
  } else {
    show404();
  }

  const sp = document.getElementById('search-panel');
  if (sp) sp.classList.remove('active');
}

window.route = route;
window.go = go;
window.showView = showView;
window.show404 = show404;

// Public API
window.RangOutlet = {
  getCart: () => ({ ...window.cart }),
  getCartTotals: () => ({ subtotal: window.cartSubtotal(), shipping: window.computeShipping(), discount: window.cart.discount, total: window.cartSubtotal() + window.computeShipping() - window.cart.discount }),
  getCartItemsList: () => [...window.cart.items],
  clearCart: () => { window.cart.items = []; window.saveCart(); },
  saveOrder: (d) => window.saveOrder(d),
  generateOrderId: () => window.generateOrderId(),
  trackEvent: (n, p) => window.trackEvent && window.trackEvent(n, p),
  applyPromoCode: (c) => window.applyPromoCode(c),
  openDrawer: () => window.openDrawer(),
  closeDrawer: () => window.closeDrawer(),
  toast: (m) => window.toast(m)
};

// BOOT
function boot() {
  if (window.renderCart) window.renderCart();
  if (window.renderWishBadge) window.renderWishBadge();
  if (window.initMobileNav) window.initMobileNav();
  if (window.initNewsletterForm) window.initNewsletterForm();
  if (window.initAnnounceRotator) window.initAnnounceRotator();
  if (window.initQuiz) window.initQuiz();
  if (window.wireDrawerButtons) window.wireDrawerButtons();

  // Run route after everything is wired
  route();

  // Load catalog in background
  setTimeout(() => { if (window.loadCatalog) window.loadCatalog(); }, 500);

  // Deferred loaders
  window.addEventListener('load', () => {
    setTimeout(() => { if (window.loadPayPalSDK) window.loadPayPalSDK(); }, 4000);
    setTimeout(() => {
      if (window.initExitIntentPopup) window.initExitIntentPopup();
      if (window.renderSocialShareBar) window.renderSocialShareBar();
      if (window.initPWA) window.initPWA();
    }, 5000);
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

// Patches
window.addEventListener('rang:cart-updated', e => {
  const badge = document.querySelector('.cart-count');
  if (badge) badge.innerText = e.detail.cart.reduce((a, i) => a + i.qty, 0);
});

window.addEventListener('rang:drawer-opened', () => {
  if (window.cart && window.cart.items.length > 0 && !document.querySelector('.cart-item')) {
    if (window.renderCart) window.renderCart();
  }
});
