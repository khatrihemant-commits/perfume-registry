// ============================================================
// app-v2.js — Router, Search, Mobile Nav, Exit Intent, PWA, Boot
// LOAD ORDER: 4th / LAST (depends on config.js → core.js → views.js)
// SEO FIXES APPLIED: #1 (Soft 404 Sanitization) + #2 (Canonical Tag Engine)
// ============================================================

(function () {
  const SITE_URL = window.SITE_URL;
  const PAGE_SIZE = window.PAGE_SIZE;
  const VIEWS = window.VIEWS;
  const PATH_CATEGORY = window.PATH_CATEGORY;

  // ==========================================
  // 🔧 SEO FIX #2: DYNAMIC CANONICAL URL ENGINE
  // ==========================================
  function updateCanonicalURL(pathname) {
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    const cleanPath = (pathname || '/').split('?')[0].split('#')[0];
    const absoluteUrl = `https://www.rangoutlet.com${cleanPath === '/' ? '' : cleanPath}`;
    canonical.setAttribute('href', absoluteUrl);
  }
  window.updateCanonicalURL = updateCanonicalURL;

  // Wrap existing updateRouteSEO to always run canonical update
  const _origUpdateRouteSEO = window.updateRouteSEO;
  window.updateRouteSEO = function (path) {
    try { updateCanonicalURL(path); } catch (e) {}
    if (typeof _origUpdateRouteSEO === 'function') {
      try { _origUpdateRouteSEO(path); } catch (e) {}
    }
  };

  // ==========================================
  // EXIT INTENT & PWA
  // ==========================================
  window.initExitIntentPopup = function () {
    // Disabled
    return;
  };

  let deferredInstallPrompt = null;
  window.initPWA = function () {
    if ('serviceWorker' in navigator) { navigator.serviceWorker.register('/sw.js').catch(() => {}); }
    const prompt = document.getElementById('pwaPrompt');
    if (!prompt) return;
    const SEEN_KEY = 'rangoutlet_pwa_prompt_seen';
    if (localStorage.getItem(SEEN_KEY)) return;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault(); deferredInstallPrompt = e;
      setTimeout(() => { prompt.style.display = 'flex'; }, 15000);
    });
    const installBtn = document.getElementById('pwaInstallBtn');
    const closeBtn = document.getElementById('pwaCloseBtn');
    if (installBtn) installBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) { prompt.style.display = 'none'; return; }
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      prompt.style.display = 'none';
      localStorage.setItem(SEEN_KEY, '1');
      deferredInstallPrompt = null;
    });
    if (closeBtn) closeBtn.addEventListener('click', () => { prompt.style.display = 'none'; localStorage.setItem(SEEN_KEY, '1'); });
  };

  // ==========================================
  // MOBILE NAV
  // ==========================================
  window.initMobileNav = function () {
    const mnavSearch = document.getElementById('mnavSearch');
    const mnavCart = document.getElementById('mnavCart');
    if (mnavSearch) mnavSearch.addEventListener('click', () => {
      const searchPanel = document.getElementById('searchPanel');
      const searchToggle = document.getElementById('searchToggle');
      if (searchPanel) {
        searchPanel.classList.toggle('open');
        if (searchToggle) searchToggle.setAttribute('aria-expanded', searchPanel.classList.contains('open'));
        const input = document.getElementById('navSearchInput');
        if (input) input.focus();
      }
    });
    if (mnavCart) mnavCart.addEventListener('click', window.openDrawer);
    window.updateMobileNavActive();
  };

  window.updateMobileNavActive = function () {
    const path = window.location.pathname;
    document.querySelectorAll('.mnav-item').forEach(item => {
      item.classList.remove('active');
      const nav = item.getAttribute('data-nav');
      if (nav === 'home' && (path === '/' || path.includes('test-index'))) item.classList.add('active');
      else if (nav === 'shop' && path.startsWith('/shop')) item.classList.add('active');
      else if (nav === 'wishlist' && path === '/wishlist') item.classList.add('active');
    });
  };

  // ---------------- Search ----------------
  const searchToggle = document.getElementById('searchToggle');
  const searchPanel = document.getElementById('searchPanel');
  const navSearchInput = document.getElementById('navSearchInput');
  if (searchToggle && searchPanel) {
    searchToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = searchPanel.classList.toggle('open');
      searchToggle.setAttribute('aria-expanded', isOpen);
      if (isOpen && navSearchInput) navSearchInput.focus();
    });
    document.addEventListener('click', (e) => {
      if (!searchPanel.contains(e.target) && !searchToggle.contains(e.target)) {
        searchPanel.classList.remove('open');
        if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
  if (navSearchInput) {
    navSearchInput.addEventListener('focus', () => {
      if (!window.catalogLoaded) window.loadCatalog();
    });
    navSearchInput.addEventListener('input', (e) => {
      if (!window.catalogLoaded) window.loadCatalog();
      const query = e.target.value.trim().toLowerCase();
      let resultsBox = document.getElementById('navSearchResults');
      if (!resultsBox && searchPanel) {
        resultsBox = document.createElement('div');
        resultsBox.id = 'navSearchResults';
        resultsBox.className = 'search-results-dropdown';
        searchPanel.appendChild(resultsBox);
      }
      if (!query || query.length < 2) { if (resultsBox) resultsBox.style.display = 'none'; return; }
      const matches = window.state.all.filter(p =>
        p.name.toLowerCase().includes(query) || p.brand.toLowerCase().includes(query)
      ).slice(0, 6);
      if (matches.length === 0) {
        resultsBox.innerHTML = `<div class="search-no-res">No fragrances found for "${query}"</div>`;
      } else {
        resultsBox.innerHTML = matches.map(p =>
          `<div class="search-res-item" onclick="window.__goProduct('${p.slug || p.id}')"><img src="${p.image}" alt="${p.name}" onerror="this.style.display='none'"><div style="flex-grow:1;"><div class="s-brand">${p.brand}</div><div class="s-name">${p.name} ${p.size || ''}</div></div><div class="s-price">$${p.price.toFixed(2)}</div></div>`
        ).join('');
      }
      resultsBox.style.display = 'block';
    });
    navSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = navSearchInput.value.trim();
        if (q) {
          if (!window.catalogLoaded) window.loadCatalog();
          window.state.shop.query = q;
          window.state.shop.visibleCount = PAGE_SIZE;
          if (searchPanel) searchPanel.classList.remove('open');
          const resBox = document.getElementById('navSearchResults');
          if (resBox) resBox.style.display = 'none';
          window.go('/shop');
          window.populateShopFilters();
          window.renderShop();
        }
      }
    });
  }
  window.__goProduct = function (slug) {
    if (searchPanel) searchPanel.classList.remove('open');
    const resBox = document.getElementById('navSearchResults');
    if (resBox) resBox.style.display = 'none';
    window.go('/products/' + slug);
  };

  // ---------------- Router ----------------
  function isHomePath(path, parts) {
    if (!parts || parts.length === 0) return true;
    const first = (parts[0] || '').toLowerCase();
    return (
      first === 'index.html' ||
      first === 'test-index' ||
      first === 'test-index.html' ||
      path === '/' ||
      path === ''
    );
  }

  // ==========================================
  // 🔧 SEO FIX #1: SOFT 404 DOM SANITIZATION
  // ==========================================
  window.showView = function (name) {
    if (typeof window.clearProductSchema === 'function' && name !== 'product') window.clearProductSchema();
    if (name !== 'shop') {
      const bcScript = document.getElementById('ldCategoryBreadcrumb');
      if (bcScript) bcScript.remove();
    }
    if (typeof window.clearGuideSchema === 'function' && name !== 'guides' && name !== 'guide-detail') window.clearGuideSchema();
    if (typeof window.clearBrandSchema === 'function' && name !== 'brand') window.clearBrandSchema();

    VIEWS.forEach(v => {
      const el = document.getElementById('view-' + v);
      if (el) {
        const isTarget = (v === name);
        el.hidden = !isTarget;
        el.style.display = isTarget ? '' : 'none';
        // SANITIZE HIDDEN HEADINGS TO PREVENT SOFT 404 DOM CONTAMINATION
        if (!isTarget) {
          el.setAttribute('aria-hidden', 'true');
        } else {
          el.removeAttribute('aria-hidden');
        }
      }
    });
    window.scrollTo(0, 0);
    window.updateMobileNavActive();
  };

  window.show404 = function () { window.showView('notfound'); };

  window.go = function (path) {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    window.route();
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//')) return;
    if (a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    window.go(href);
  });
  window.addEventListener('popstate', () => window.route());

  async function route() {
    let path = window.location.pathname;
    try { window.updateRouteSEO(path); } catch (e) {}
    const parts = path.split('/').filter(Boolean);
    try { window.trackEvent('page_view', { page_path: path }); } catch (e) {}

    if (isHomePath(path, parts)) {
      window.showView('home');
      window.renderHome();
    }
    else if (parts[0] === 'shop') {
      const catPath = parts[1] || '';
      window.state.shop.category = PATH_CATEGORY[catPath] || '';
      window.state.shop.visibleCount = PAGE_SIZE;
      window.showView('shop');
      window.populateShopFilters();
      window.renderShop();
      window.observeFades();
    }
    else if (parts[0] === 'brand' && parts[1]) {
      window.state.brand = { slug: parts[1], notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', visibleCount: PAGE_SIZE };
      window.showView('brand');
      window.renderBrandHub(parts[1]);
      window.observeFades();
    }
    else if (parts[0] === 'products' && parts[1]) {
      window.showView('product');

      if ((!window.ALL_PRODUCTS || window.ALL_PRODUCTS.length < 50) && typeof window.loadCatalog === 'function') {
        await window.loadCatalog();
      }

      const rawQuery = decodeURIComponent(parts[1]).toLowerCase().trim();
      const catalog = window.ALL_PRODUCTS || window.products || (typeof window.state !== 'undefined' ? window.state.all : []);
      let targetIdentifier = parts[1];

      if (catalog && catalog.length > 0) {
        let matched = catalog.find(p => (p.slug && p.slug.toLowerCase() === rawQuery) || String(p.id) === rawQuery);

        if (!matched) {
          const deduped = rawQuery.split('-').filter((w, i, a) => i === 0 || w !== a[i - 1]).join('-');
          matched = catalog.find(p => p.slug && (p.slug.toLowerCase() === deduped || deduped.includes(p.slug.toLowerCase())));
        }

        if (!matched) {
          const stopWords = ['products', 'by', 'for', 'men', 'women', 'cologne', 'perfume', 'eau', 'de', 'toilette', 'parfum', 'spray', 'oz', 'ml'];
          const tokens = rawQuery.split(/[-_\s]+/).filter(t => t.length > 1 && !stopWords.includes(t));
          if (tokens.length >= 2) {
            let bestScore = 0, bestP = null;
            catalog.forEach(p => {
              const targetStr = `${p.brand || ''} ${p.name || ''} ${p.size || ''} ${p.slug || ''}`.toLowerCase();
              const score = tokens.filter(tok => targetStr.includes(tok)).length;
              if (score > bestScore) { bestScore = score; bestP = p; }
            });
            if (bestScore >= Math.min(2, tokens.length)) matched = bestP;
          }
        }

        if (matched) {
          targetIdentifier = matched.slug || matched.id;
        }
      }

      window.renderProductDetail(targetIdentifier);
    }
    else if (parts[0] === 'guides') {
      if (parts[1]) { window.renderGuideDetail(parts[1]); window.showView('guide-detail'); }
      else { window.renderGuidesIndex(); window.showView('guides'); }
    }
    else if (parts[0] === 'about-us') { window.showView('about'); }
    else if (parts[0] === 'faq') { window.showView('faq'); }
    else if (parts[0] === 'wishlist') { window.showView('wishlist'); window.renderWishlistPage(); }
    else if (parts[0] === 'track-order') { window.showView('track'); }
    else if (parts[0] === 'privacy') { window.showView('privacy'); }
    else if (parts[0] === 'terms') { window.showView('terms'); }
    else if (parts[0] === 'shipping-and-returns') { window.showView('shipping-returns'); }
    else { window.show404(); }
  }

  window.route = route;
  window.handleRoute = route;

  // ==========================================
  // 🌐 GLOBAL PUBLIC API BRIDGE
  // ==========================================
  window.RangOutlet = {
    getCart: () => window.cart,
    getCartTotals: () => {
      const subtotal = window.cartSubtotal();
      const shipping = window.computeShipping(subtotal);
      const discount = window.computeDiscount(subtotal);
      const total = Math.max(0, +(subtotal + shipping - discount).toFixed(2));
      return {
        subtotal,
        shipping,
        discount,
        total,
        totalCents: Math.round(total * 100),
        promo: window.state.promo
      };
    },
    getCartItemsList: () => {
      return Object.keys(window.cart).map(id => {
        const p = window.state.byId[id] || {};
        return {
          id,
          name: p.name || 'Fragrance',
          brand: p.brand || 'RangOutlet',
          size: p.size || '',
          quantity: window.cart[id],
          price: p.price || 0,
          cost: p.cost || 0,
          lineTotal: +((p.price || 0) * window.cart[id]).toFixed(2)
        };
      });
    },
    clearCart: () => {
      window.cart = {};
      window.saveCart();
      window.renderCart();
    },
    saveOrder: window.saveOrder,
    generateOrderId: window.generateOrderId,
    trackEvent: window.trackEvent,
    applyPromoCode: window.applyPromoCode,
    openDrawer: window.openDrawer,
    closeDrawer: window.closeDrawer,
    toast: window.toast
  };

  // ---------------- ⚡ INSTANT ZERO-DELAY BOOT (0ms) ----------------
  try { route(); } catch (e) { console.warn('initial route err:', e); }
  try { window.renderCart(); } catch (e) { console.warn('renderCart err:', e); }
  try { window.renderWishBadge(); } catch (e) { console.warn('renderWishBadge err:', e); }
  try { window.initMobileNav(); } catch (e) { console.warn('initMobileNav err:', e); }
  try { window.initNewsletterForm(); } catch (e) { console.warn('initNewsletterForm err:', e); }
  try { window.initAnnounceRotator(); } catch (e) { console.warn('initAnnounceRotator err:', e); }
  try { window.initQuiz(); } catch (e) { console.warn('initQuiz err:', e); }

  function scheduleCatalogLoad() {
    if (window.location.pathname.startsWith('/products/') || window.location.search.includes('p=')) {
      window.loadCatalog();
    } else {
      setTimeout(window.loadCatalog, 5000);
    }
  }
  ['touchstart', 'scroll', 'click'].forEach(evt => {
    window.addEventListener(evt, window.loadCatalog, { once: true, passive: true });
  });

  if (document.readyState === 'complete') {
    scheduleCatalogLoad();
  } else {
    window.addEventListener('load', scheduleCatalogLoad);
  }

  window.addEventListener('load', function () {
    setTimeout(() => { try { window.loadPayPalSDK(); } catch (e) {} }, 4000);
    setTimeout(() => {
      try { window.initPWA(); } catch (e) {}
    }, 5000);
  });
})();


// ================================================================
// PATCH 1: fixDirectPDP
// ================================================================
(function fixDirectPDP() {
  async function resolveDirectPDP() {
    const path = window.location.pathname;
    if (!path.startsWith('/products/')) return;

    const rawSlug = path.replace('/products/', '').replace(/\/+$/, '');
    if (!rawSlug || rawSlug === 'index.html' || rawSlug === 'test-index' || rawSlug === 'test-index.html') return;

    if (typeof window.loadCatalog === 'function' && (!window.ALL_PRODUCTS || !window.ALL_PRODUCTS.length)) {
      try { window.loadCatalog(); } catch (e) {}
    }

    let attempts = 0;
    while ((!window.ALL_PRODUCTS || !window.ALL_PRODUCTS.length) && attempts < 40) {
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }

    const catalog = window.ALL_PRODUCTS || window.products || window.catalog || [];
    if (!catalog.length) return;

    const cleanQuery = decodeURIComponent(rawSlug).toLowerCase().trim();

    const product = catalog.find(p => String(p.id) === cleanQuery)
      || catalog.find(p => p.slug && p.slug.toLowerCase() === cleanQuery)
      || catalog.find(p => {
           if (!p.slug) return false;
           const normSlug = p.slug.toLowerCase().replace(/[^a-z0-9]/g, '');
           const normQuery = cleanQuery.replace(/[^a-z0-9]/g, '');
           return normSlug === normQuery || normQuery.includes(normSlug) || normSlug.includes(normQuery);
         });

    if (product) {
      const renderFn = window.renderPDP || window.showPDP || window.renderProduct || window.showProductDetail || window.renderProductDetail;
      if (typeof renderFn === 'function') {
        renderFn(product.slug || product.id || product);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', resolveDirectPDP);
  } else {
    resolveDirectPDP();
  }
  window.addEventListener('popstate', resolveDirectPDP);
})();


// ================================================================
// PATCH 2: 🚀 SMART GOOGLE URL RESOLVER
// ================================================================
(function initGoogleUrlResolver() {
  async function resolveGooglePDP() {
    const path = window.location.pathname;
    if (!path.startsWith('/products/')) return;

    const rawSlug = path.replace('/products/', '').replace(/\/+$/, '').split('?')[0];
    if (!rawSlug || rawSlug === 'index.html' || rawSlug === 'test-index' || rawSlug === 'test-index.html') return;

    if (typeof window.loadCatalog === 'function' && (!window.ALL_PRODUCTS || !window.ALL_PRODUCTS.length)) {
      try { window.loadCatalog(); } catch (e) {}
    }

    let attempts = 0;
    while ((!window.ALL_PRODUCTS || !window.ALL_PRODUCTS.length) && attempts < 50) {
      await new Promise(r => setTimeout(r, 100));
      attempts++;
    }

    const catalog = window.ALL_PRODUCTS || window.products || [];
    if (!catalog || !catalog.length) return;

    const cleanSlug = decodeURIComponent(rawSlug).toLowerCase().trim();

    let matchedProduct = null;

    matchedProduct = catalog.find(p => (p.slug && p.slug.toLowerCase() === cleanSlug) || String(p.id) === cleanSlug);

    if (!matchedProduct) {
      const dedupedSlug = cleanSlug.split('-').filter((word, i, arr) => i === 0 || word !== arr[i - 1]).join('-');
      matchedProduct = catalog.find(p => p.slug && (p.slug.toLowerCase() === dedupedSlug || dedupedSlug.includes(p.slug.toLowerCase())));
    }

    if (!matchedProduct) {
      const sizeMatch = cleanSlug.match(/\d+(\.\d+)?\s*(oz|ml)?/g);
      const targetSizes = sizeMatch ? sizeMatch.map(s => s.replace(/[^0-9.]/g, '')) : [];

      const stopWords = ['products', 'by', 'for', 'men', 'women', 'cologne', 'perfume', 'eau', 'de', 'toilette', 'parfum', 'spray', 'oz', 'ml'];
      const tokens = cleanSlug.split(/[-_\s]+/).filter(t => t.length > 1 && !stopWords.includes(t));

      let bestScore = 0;
      let bestMatch = null;

      catalog.forEach(p => {
        const pSearchStr = `${p.brand || ''} ${p.name || ''} ${p.title || ''} ${p.size || ''} ${p.slug || ''}`.toLowerCase();
        let score = 0;
        tokens.forEach(tok => {
          if (pSearchStr.includes(tok)) score += 2;
        });
        if (targetSizes.length > 0 && p.size) {
          const pSizeNorm = p.size.toLowerCase();
          if (targetSizes.some(sz => pSizeNorm.includes(sz))) {
            score += 5;
          }
        }
        if (score > bestScore) {
          bestScore = score;
          bestMatch = p;
        }
      });

      if (bestScore >= 4) {
        matchedProduct = bestMatch;
      }
    }

    if (matchedProduct) {
      console.log('🎯 Smart Resolver Matched:', matchedProduct.brand, matchedProduct.name, matchedProduct.size);

      const hide404 = () => {
        const headings = Array.from(document.querySelectorAll('h1, h2, div, p'));
        const errEl = headings.find(el => el.textContent.includes('Page not found') || el.textContent.includes("doesn't exist"));
        if (errEl) {
          const card = errEl.closest('.card, main, section, .wrap, div');
          if (card) card.style.display = 'none';
        }
      };
      hide404();

      const renderFn = window.renderPDP || window.showProductDetail || window.renderProduct || window.showPDP || window.renderProductDetail;
      if (typeof renderFn === 'function') {
        renderFn(matchedProduct.slug || matchedProduct.id || matchedProduct);
        window.scrollTo(0, 0);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', resolveGooglePDP);
  } else {
    resolveGooglePDP();
  }
  window.addEventListener('popstate', resolveGooglePDP);
})();


// ================================================================
// PATCH 3: 🛒 COLD-LOAD CART DRAWER RE-HYDRATION
// ================================================================
(function fixColdCartDrawer() {
  function getStoredCartItems() {
    try {
      const raw = localStorage.getItem('rangoutlet_cart') || localStorage.getItem('cart');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [];
  }

  function syncAndRenderCart() {
    const stored = getStoredCartItems();
    if (!stored.length) return;

    if (window.state) {
      if (!window.state.cart || window.state.cart.length === 0) {
        window.state.cart = stored;
      }
    }
    if (typeof window.cart !== 'undefined' && (!window.cart || window.cart.length === 0)) {
      window.cart = stored;
    }

    const renderFn = window.renderCart || window.renderCartItems || window.updateCartUI || window.renderBag;
    if (typeof renderFn === 'function') {
      try { renderFn(); } catch (e) {}
    }

    window.dispatchEvent(new CustomEvent('rang:cart-updated'));
  }

  document.addEventListener('click', function (e) {
    const cartTrigger = e.target.closest('.cart-btn, .cart-icon, #cart-btn, [data-action="open-cart"], .bag-icon, a[href*="cart"], button[onclick*="Drawer"], button[onclick*="cart"]');
    if (cartTrigger) {
      syncAndRenderCart();
    }
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncAndRenderCart);
  } else {
    syncAndRenderCart();
  }
})();


// ================================================================
// PATCH 4: 🛒 CART DRAWER & BADGE DEEP SYNC
// ================================================================
(function fixCartBadgeAndDrawerSync() {
  "use strict";

  function getUnifiedCart() {
    let cart = [];
    try {
      const raw1 = localStorage.getItem('rangoutlet_cart');
      const raw2 = localStorage.getItem('cart');
      const parsed1 = 
