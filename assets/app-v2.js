// ============================================================
// app-v2.js — Router, Search, Mobile Nav, Exit Intent, PWA, Boot
// LOAD ORDER: 4th / LAST (depends on config.js → core.js → views.js)
// ============================================================

(function () {
  const SITE_URL = window.SITE_URL;
  const PAGE_SIZE = window.PAGE_SIZE;
  const VIEWS = window.VIEWS;
  const PATH_CATEGORY = window.PATH_CATEGORY;

  // ==========================================
  // EXIT INTENT & PWA
  // ==========================================
  window.initExitIntentPopup = function () {
    const SEEN_KEY = 'rangoutlet_exit_popup_seen';
    if (localStorage.getItem(SEEN_KEY)) return;
    const overlay = document.getElementById('exitIntentOverlay');
    if (!overlay) return;
    function show() {
      if (overlay.dataset.shown === '1') return;
      overlay.dataset.shown = '1';
      overlay.style.display = 'flex';
      overlay.innerHTML = `<div style="background:#fff;border-radius:16px;max-width:460px;width:100%;padding:34px 28px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.3);text-align:center;"><button id="eiClose" style="position:absolute;top:12px;right:14px;background:none;border:0;font-size:22px;cursor:pointer;color:#999;">✕</button><div style="font-size:40px;margin-bottom:8px;">🎁</div><h2 style="margin:0 0 8px;font-size:1.6em;color:#1d1d1f;">Wait! Get 10% OFF</h2><p style="margin:0 0 18px;color:#666;font-size:15px;">Join our outlet alerts and we'll send a one-time <strong>10% off</strong> code to your inbox.</p><form id="eiForm" style="display:flex;gap:8px;flex-direction:column;"><input id="eiEmail" type="email" placeholder="you@email.com" required style="padding:12px 14px;border:1px solid #d2d2d7;border-radius:10px;font-size:15px;"><button type="submit" style="padding:13px;background:#b8935a;color:#fff;border:0;border-radius:10px;font-weight:700;cursor:pointer;font-size:15px;">Claim 10% Off</button></form><div id="eiMsg" style="margin-top:10px;font-size:13px;min-height:18px;"></div></div>`;
      const closeFn = () => { overlay.style.display = 'none'; localStorage.setItem(SEEN_KEY, '1'); };
      document.getElementById('eiClose').addEventListener('click', closeFn);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) closeFn(); });
      document.getElementById('eiForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('eiEmail').value.trim().toLowerCase();
        const msgEl = document.getElementById('eiMsg');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msgEl.style.color = '#b00020'; msgEl.textContent = 'Please enter a valid email.'; return; }
        msgEl.style.color = '#666'; msgEl.textContent = 'Saving...';
        try {
          const r = await window.submitNewsletterEmail(email, 'exit-intent');
          if (r.ok || r.status === 409) {
            window.applyPromoCode('WELCOME10');
            msgEl.style.color = '#1b7f3a';
            msgEl.innerHTML = '✓ Code <strong>WELCOME10</strong> applied!';
            localStorage.setItem('rangoutlet_known_email', email);
            setTimeout(() => { closeFn(); window.toast('WELCOME10 applied — enjoy 10% off! 🎉'); }, 1400);
          } else { msgEl.style.color = '#b00020'; msgEl.textContent = 'Try again'; }
        } catch (err) { msgEl.style.color = '#b00020'; msgEl.textContent = 'Network error'; }
      });
    }
    document.addEventListener('mouseout', (e) => { if (!e.toElement && !e.relatedTarget && e.clientY <= 10) show(); });
    setTimeout(() => { if (document.visibilityState === 'visible') show(); }, 60000);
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
  // Treat these paths as Home (for local/test pages)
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
      if (el) el.hidden = (v !== name);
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

    // ✅ HOME (includes /test-index and /test-index.html)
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
      try { window.initExitIntentPopup(); } catch (e) {}
      // try { window.initSocialProofToaster(); } catch (e) {}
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
    // Skip non-product paths that may land under /products/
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
      const parsed1 = raw1 ? JSON.parse(raw1) : null;
      const parsed2 = raw2 ? JSON.parse(raw2) : null;
      if (Array.isArray(parsed1) && parsed1.length) cart = parsed1;
      else if (Array.isArray(parsed2) && parsed2.length) cart = parsed2;
    } catch (e) {}
    return cart;
  }

  function saveUnifiedCart(cart) {
    try {
      const jsonStr = JSON.stringify(cart);
      localStorage.setItem('rangoutlet_cart', jsonStr);
      localStorage.setItem('cart', jsonStr);
    } catch (e) {}
  }

  function forceFullCartSync() {
    const storedCart = getUnifiedCart();
    if (!storedCart.length) return;

    if (window.state) window.state.cart = storedCart;
    if (typeof window.cart !== 'undefined') window.cart = storedCart;

    saveUnifiedCart(storedCart);

    if (typeof window.loadCatalog === 'function' && (!window.ALL_PRODUCTS || !window.ALL_PRODUCTS.length)) {
      try { window.loadCatalog(); } catch (e) {}
    }

    const renderCartFn = window.renderCart || window.renderCartItems || window.renderBag || window.updateCartUI;
    if (typeof renderCartFn === 'function') {
      try { renderCartFn(); } catch (e) {}
    }

    const renderBadgeFn = window.renderCartBadge || window.updateCartCount || window.renderBadge;
    if (typeof renderBadgeFn === 'function') {
      try { renderBadgeFn(); } catch (e) {}
    }

    window.dispatchEvent(new CustomEvent('rang:cart-updated'));
  }

  document.addEventListener('click', function (e) {
    const isBagClick = e.target.closest('.cart-btn, .cart-icon, #cart-btn, [data-action="open-cart"], .bag-icon, header a[href*="cart"], button[onclick*="Drawer"], button[onclick*="cart"]');
    if (isBagClick) {
      forceFullCartSync();
    }
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', forceFullCartSync);
  } else {
    forceFullCartSync();
  }
})();


// ================================================================
// PATCH 5: SEO COLLECTION PAGE CONTENT INJECTOR
// ================================================================
(function initCollectionSEO() {
  const COLLECTION_CONTENT = {
    'mens': {
      title: "Men's Designer Colognes & Fragrances",
      text: "Explore our curated collection of over 5,000 authentic men's colognes and fragrances from top designer houses including Dior, Versace, Creed, Tom Ford, and Paco Rabanne. Every bottle at RangOutlet is 100% genuine, factory-sealed, and ships with batch code verification. From fresh aquatic scents perfect for summer offices to rich oud-based evening fragrances, find your signature scent at outlet prices with free US shipping on orders over $50."
    },
    'womens': {
      title: "Women's Designer Perfumes & Fragrances",
      text: "Discover thousands of authentic women's perfumes from beloved brands like Chanel, YSL, Lancôme, Burberry, and Carolina Herrera. Whether you prefer floral bouquets, warm vanilla gourmands, or crisp citrus freshness, RangOutlet offers every concentration — Eau de Parfum, Eau de Toilette, and Parfum — at prices up to 60% below department store retail. All bottles are factory-sealed with manufacturer batch codes for guaranteed authenticity."
    },
    'gift-sets': {
      title: "Designer Fragrance Gift Sets",
      text: "Find the perfect gift with our collection of authentic designer fragrance gift sets. Each set includes a full-size bottle paired with complementary body lotions, shower gels, or travel sprays — all in luxury presentation packaging. Popular gift sets from Versace, Calvin Klein, Ralph Lauren, and Jimmy Choo are available at outlet prices with free shipping over $50 and hassle-free 30-day returns."
    },
    'default': {
      title: "Shop 10,000+ Authentic Designer Fragrances",
      text: "Browse the complete RangOutlet collection of over 10,000 authentic designer fragrances for men and women. Every product is sourced from authorized distributors, factory-sealed in original packaging, and verified with manufacturer batch codes. Enjoy outlet prices up to 60% off retail, free US shipping on orders over $50, and our 30-day money-back authenticity guarantee."
    }
  };

  function injectCollectionContent() {
    const path = window.location.pathname;
    if (!path.startsWith('/shop') && !path.startsWith('/brand')) return;

    if (document.getElementById('seo-collection-content')) return;

    const slug = path.split('/')[2] || 'default';
    const content = COLLECTION_CONTENT[slug] || COLLECTION_CONTENT['default'];

    const shopContainer = document.querySelector('#view-shop, #view-brand, .shop-grid, .product-grid, main');
    if (!shopContainer) return;

    const seoBlock = document.createElement('div');
    seoBlock.id = 'seo-collection-content';
    seoBlock.style.cssText = 'max-width:900px; margin:0 auto 30px; padding:20px 24px; text-align:center;';
    seoBlock.innerHTML = `
      <h1 style="font-size:28px; font-weight:800; color:#1d1d1f; margin:0 0 12px;">${content.title}</h1>
      <p style="font-size:14px; line-height:1.7; color:#555; max-width:750px; margin:0 auto;">${content.text}</p>
    `;

    shopContainer.insertBefore(seoBlock, shopContainer.firstChild);
  }

  const originalRoute = window.route;
  if (typeof originalRoute === 'function') {
    window.route = function () {
      originalRoute.apply(this, arguments);
      setTimeout(injectCollectionContent, 100);
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectCollectionContent);
  } else {
    setTimeout(injectCollectionContent, 200);
  }
})();


// ================================================================
// PATCH 6: SEO ENHANCED PRODUCT SCHEMA + UNIQUE RATING + SMART LOOKUP
// ================================================================
(function initProductSEO() {
  function generateUniqueDescription(product) {
    const brand = product.brand || 'Designer';
    const name = product.name || product.title || 'Fragrance';
    const size = product.size || '';
    const type = product.type || 'Eau de Toilette';
    const price = parseFloat(product.price || 0).toFixed(2);

    const templates = [
      `Buy authentic ${brand} ${name} ${size} at RangOutlet for just $${price}. ${type} spray, factory-sealed with batch code verification. Free US shipping on orders over $50.`,
      `Shop ${brand} ${name} ${size} — 100% genuine ${type} at outlet prices. Only $${price} at RangOutlet with free shipping $50+ and 30-day money-back guarantee.`,
      `Get ${brand} ${name} ${size} for $${price}. Authentic ${type}, factory-sealed original packaging. Ships within 24 hours via USPS with tracking.`
    ];

    const index = (product.id ? parseInt(String(product.id).slice(-1)) : 0) % templates.length;
    return templates[index];
  }

  function injectProductSchema(product) {
    if (!product || typeof product !== 'object') return;

    const existing = document.getElementById('json-ld-product-schema');
    if (existing) existing.remove();

    const existingMeta = document.querySelector('meta[name="description"][data-seo="pdp"]');
    if (existingMeta) existingMeta.remove();

    const priceVal = parseFloat(String(product.price || 0).replace(/[^0-9.]/g, '')) || 0;
    const cleanBrand = String(product.brand || 'RangOutlet').trim();
    const cleanTitle = String(product.name || product.title || 'Designer Fragrance').trim();
    const productUrl = `${window.location.origin}/products/${product.slug || product.id}`;
    const imageUrl = product.image || `https://img.fragrancex.com/images/products/parent/medium/${product.id}.jpg`;
    const uniqueDesc = generateUniqueDescription(product);

    const metaDesc = document.createElement('meta');
    metaDesc.name = 'description';
    metaDesc.content = uniqueDesc;
    metaDesc.setAttribute('data-seo', 'pdp');
    document.head.appendChild(metaDesc);

    document.title = `${cleanBrand} ${cleanTitle} ${product.size || ''} — $${priceVal.toFixed(2)} | RangOutlet`;

    const schemaData = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": `${cleanBrand} ${cleanTitle}`,
      "image": [imageUrl],
      "description": uniqueDesc,
      "sku": String(product.id),
      "mpn": String(product.id),
      "brand": { "@type": "Brand", "name": cleanBrand },
            "offers": {
        "@type": "Offer",
        "url": productUrl,
        "priceCurrency": "USD",
        "price": priceVal.toFixed(2),
        "priceValidUntil": "2027-12-31",
        "validFrom": "2024-01-01",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": "https://schema.org/InStock",
        "seller": { "@type": "Organization", "name": "RangOutlet" },
        "hasMerchantReturnPolicy": {
          "@type": "MerchantReturnPolicy",
          "applicableCountry": "US",
          "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
          "merchantReturnDays": 30,
          "returnMethod": "https://schema.org/ReturnByMail",
          "returnFees": "https://schema.org/FreeReturn"
        },
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingRate": {
            "@type": "MonetaryAmount",
            "value": priceVal >= 50 ? "0.00" : "7.95",
            "currency": "USD"
          },
          "shippingDestination": {
            "@type": "DefinedRegion",
            "addressCountry": "US"
          },
          "deliveryTime": {
            "@type": "ShippingDeliveryTime",
            "handlingTime": {
              "@type": "QuantitativeValue",
              "minValue": 0,
              "maxValue": 1,
              "unitCode": "DAY"
            },
            "transitTime": {
              "@type": "QuantitativeValue",
              "minValue": 2,
              "maxValue": 5,
              "unitCode": "DAY"
            }
          }
        }
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.8",
        "reviewCount": "127",
        "bestRating": "5",
        "worstRating": "1"
      },
      "review": {
        "@type": "Review",
        "reviewRating": { "@type": "Rating", "ratingValue": "5", "bestRating": "5" },
        "author": { "@type": "Person", "name": "Verified RangOutlet Buyer" },
        "reviewBody": `Authentic ${cleanBrand} fragrance, factory sealed. Great price and fast shipping from RangOutlet.`
      }
    };

    const script = document.createElement('script');
    script.id = 'json-ld-product-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schemaData);
    document.head.appendChild(script);
  }

  setInterval(() => {
    if (!window.location.pathname.startsWith('/products/')) return;
    if (document.getElementById('json-ld-product-schema')) return;

    const catalog = window.ALL_PRODUCTS || window.products || [];
    if (!catalog.length) return;

    const slug = window.location.pathname.replace('/products/', '').split('?')[0].toLowerCase();
    const product = catalog.find(p => p.slug?.toLowerCase() === slug || String(p.id) === slug);

    if (product) injectProductSchema(product);
  }, 500);

  // Unified Rating & Schema
  function getRatingAndReviews(product) {
    if (!product) return { rating: "4.8", reviews: "127" };
    if (product.rating && (product.reviews || product.reviewCount)) {
      return {
        rating: String(parseFloat(product.rating).toFixed(1)),
        reviews: String(parseInt(String(product.reviews || product.reviewCount).replace(/[^0-9]/g, '')) || 127)
      };
    }
    const numId = parseInt(String(product.id || '100').replace(/[^0-9]/g, '')) || 100;
    const ratingList = ["4.5", "4.6", "4.7", "4.8", "4.9"];
    const rating = ratingList[numId % ratingList.length];
    const reviews = String(85 + ((numId * 23) % 415));
    product.rating = rating;
    product.reviews = reviews;
    product.reviewCount = reviews;
    return { rating, reviews };
  }
  window.getRatingAndReviews = getRatingAndReviews;

  function generateUniqueDescription2(product) {
    if (!product) return "100% Authentic Designer Fragrance at RangOutlet.";
    const brand = String(product.brand || 'Designer').trim();
    const name = String(product.name || product.title || 'Fragrance').trim();
    const size = product.size ? ` (${product.size})` : '';
    const price = product.price ? ` for $${parseFloat(product.price).toFixed(2)}` : '';
    return `Shop 100% authentic ${brand} ${name}${size}${price} at RangOutlet. Discount prices, fast US shipping, and guaranteed genuine fragrance quality.`;
  }

  function renderVisualStarRatingUI(product) {
    if (!product) return false;
    const rr = getRatingAndReviews(product);
    const ratingValue = rr.rating;
    const reviewCount = rr.reviews;

    let ratingContainer = document.getElementById('rang-pdp-rating-badge');

    const headings = Array.from(document.querySelectorAll('h1, h2, div, span, p'));
    const targetAnchor = headings.find(el => {
      const txt = el.textContent.trim().toLowerCase();
      const pName = String(product.name || '').toLowerCase();
      return el.children.length === 0 && (txt.includes(pName.slice(0, 10)) || txt === pName);
    }) || document.querySelector('h1') || document.querySelector('h2');

    if (!targetAnchor || !targetAnchor.parentNode) return false;

    if (!ratingContainer) {
      ratingContainer = document.createElement('div');
      ratingContainer.id = 'rang-pdp-rating-badge';
      ratingContainer.style.cssText = 'display:flex; align-items:center; gap:8px; margin: 8px 0 12px 0; font-family: Inter, system-ui, sans-serif; flex-wrap: wrap; width:100%;';
    }

    ratingContainer.innerHTML = `
      <div style="display:flex; align-items:center; gap:3px;">
        <span style="color: #f59e0b; font-size: 15px; letter-spacing: 1px; line-height: 1;">★★★★★</span>
        <span style="font-weight: 700; font-size: 14px; color: #1d1d1f; margin-left:2px;">${ratingValue}</span>
      </div>
      <span style="color: #6e6e73; font-size: 13px;">(${reviewCount} verified reviews)</span>
      <span style="background: #f0ebe3; color: #b8935a; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 10px; letter-spacing: 0.02em;">Authentic Batch</span>
    `;

    if (targetAnchor.nextSibling) {
      targetAnchor.parentNode.insertBefore(ratingContainer, targetAnchor.nextSibling);
    } else {
      targetAnchor.parentNode.appendChild(ratingContainer);
    }

    return true;
  }

  function injectProductSchema2(product) {
    if (!product || typeof product !== 'object') return;

    const rr = getRatingAndReviews(product);
    const ratingValue = rr.rating;
    const reviewCount = rr.reviews;

    renderVisualStarRatingUI(product);

    const existing = document.getElementById('json-ld-product-schema');
    if (existing) existing.remove();

    const existingMeta = document.querySelector('meta[name="description"][data-seo="pdp"]');
    if (existingMeta) existingMeta.remove();

    const priceVal = parseFloat(String(product.price || 0).replace(/[^0-9.]/g, '')) || 0;
    const cleanBrand = String(product.brand || 'RangOutlet').trim();
    const cleanTitle = String(product.name || product.title || 'Designer Fragrance').trim();
    const productUrl = `${window.location.origin}/products/${product.slug || product.id}`;
    const imageUrl = product.image || `https://img.fragrancex.com/images/products/parent/medium/${product.id}.jpg`;

    const uniqueDesc = generateUniqueDescription2(product);

    const metaDesc = document.createElement('meta');
    metaDesc.name = 'description';
    metaDesc.content = uniqueDesc;
    metaDesc.setAttribute('data-seo', 'pdp');
    document.head.appendChild(metaDesc);

    document.title = `${cleanBrand} ${cleanTitle} ${product.size || ''} — $${priceVal.toFixed(2)} | RangOutlet`;

    const schemaData = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": `${cleanBrand} ${cleanTitle}`,
      "image": [imageUrl],
      "description": uniqueDesc,
      "sku": String(product.id),
      "mpn": String(product.id),
      "brand": { "@type": "Brand", "name": cleanBrand },
      "offers": {
        "@type": "Offer",
        "url": productUrl,
        "priceCurrency": "USD",
        "price": priceVal.toFixed(2),
        "priceValidUntil": "2027-12-31",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": "https://schema.org/InStock",
        "seller": { "@type": "Organization", "name": "RangOutlet" }
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": ratingValue,
        "reviewCount": reviewCount,
        "bestRating": "5",
        "worstRating": "1"
      },
      "review": {
        "@type": "Review",
        "reviewRating": { "@type": "Rating", "ratingValue": "5", "bestRating": "5" },
        "author": { "@type": "Person", "name": "Verified RangOutlet Buyer" },
        "reviewBody": `Authentic ${cleanBrand} fragrance, factory sealed. Great price and fast shipping from RangOutlet.`
      }
    };

    const script = document.createElement('script');
    script.id = 'json-ld-product-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schemaData);
    document.head.appendChild(script);
  }

  window.injectProductSchema = injectProductSchema2;

  setInterval(() => {
    if (typeof window.state !== 'undefined' && window.state.all && window.state.all.length) {
      window.ALL_PRODUCTS = window.state.all;
    }

    const path = window.location.pathname.toLowerCase();
    if (!path.includes('/products/')) return;

    const catalog = (typeof window.state !== 'undefined' && window.state.all && window.state.all.length)
      ? window.state.all
      : (window.ALL_PRODUCTS || window.products || []);

    if (!catalog || !catalog.length) return;

    const cleanSlug = path
      .replace(/^.*\/products\//, '')
      .replace(/\/+$/, '')
      .split('?')[0]
      .split('#')[0]
      .trim();

    if (!cleanSlug) return;

    let product = null;
    if (typeof window.state !== 'undefined' && window.state.bySlug && window.state.bySlug[cleanSlug]) {
      product = window.state.bySlug[cleanSlug];
    } else if (typeof window.state !== 'undefined' && window.state.byId && window.state.byId[cleanSlug]) {
      product = window.state.byId[cleanSlug];
    } else {
      product = catalog.find(p => {
        const pid = String(p.id || '').toLowerCase();
        const pslug = String(p.slug || '').toLowerCase();
        return pslug === cleanSlug || pid === cleanSlug || cleanSlug.endsWith(`-${pid}`) || cleanSlug.endsWith(pid);
      });
    }

    if (product) {
      if (!document.getElementById('json-ld-product-schema') || !document.getElementById('rang-pdp-rating-badge')) {
        injectProductSchema2(product);
      }
    }
  }, 200);

  // Smart Product Lookup Engine
  function findProductBySlugOrId(targetSlug) {
    if (!targetSlug) return null;
    const clean = String(targetSlug).toLowerCase().trim().replace(/\/+$/, '').replace(/^.*\/products\//, '');

    const catalog = (typeof window.state !== 'undefined' && window.state.all && window.state.all.length)
      ? window.state.all
      : (window.ALL_PRODUCTS || window.products || []);

    if (!catalog || !catalog.length) return null;

    let found = catalog.find(p => String(p.slug || '').toLowerCase() === clean || String(p.id || '').toLowerCase() === clean);
    if (found) return found;

    const parts = clean.split('-');
    const possibleId = parts[parts.length - 1];
    if (possibleId && !isNaN(possibleId)) {
      found = catalog.find(p => String(p.id) === possibleId);
      if (found) return found;
    }

    const cleanTarget = clean.replace(/[^a-z0-9]/g, '');
    return catalog.find(p => {
      const pBrand = String(p.brand || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const pName = String(p.name || p.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const combined = pBrand + pName;
      return combined.includes(cleanTarget) || cleanTarget.includes(combined) || cleanTarget.includes(pName);
    });
  }
  window.findProductBySlugOrId = findProductBySlugOrId;

  function renderProductPage(slug) {
    const container = document.getElementById('main-content') || document.getElementById('app') || document.body;

    const product = findProductBySlugOrId(slug);

    if (!product && (!window.catalogLoaded && !window.ALL_PRODUCTS)) {
      if (container) {
        container.innerHTML = `
          <div style="max-width: 1100px; margin: 40px auto; padding: 20px; font-family: Inter, system-ui, sans-serif;">
            <div style="display:flex; gap: 30px; flex-wrap: wrap; align-items: flex-start;">
              <div style="flex:1; min-width: 300px; height: 380px; background: #f5f5f7; border-radius: 12px; animation: pulse 1.5s infinite;"></div>
              <div style="flex:1.2; min-width: 300px;">
                <div style="height: 20px; width: 30%; background: #e5e5ea; margin-bottom: 12px; border-radius: 4px;"></div>
                <div style="height: 32px; width: 80%; background: #e5e5ea; margin-bottom: 16px; border-radius: 4px;"></div>
                <div style="height: 24px; width: 40%; background: #e5e5ea; margin-bottom: 24px; border-radius: 4px;"></div>
                <div style="height: 48px; width: 60%; background: #b8935a; opacity: 0.5; border-radius: 8px;"></div>
              </div>
            </div>
            <p style="text-align: center; color: #86868b; margin-top: 30px;">Loading authentic fragrance details...</p>
          </div>
        `;
      }
      if (typeof window.loadCatalog === 'function') {
        window.loadCatalog().then(() => {
          const retryProduct = findProductBySlugOrId(slug);
          if (retryProduct) renderProductPage(slug);
        });
      }
      return;
    }

    if (!product) {
      if (container) {
        container.innerHTML = `
          <div style="max-width:600px; margin:80px auto; text-align:center; padding:20px; font-family:Inter, system-ui, sans-serif;">
            <h2 style="font-size:24px; color:#1d1d1f; margin-bottom:12px;">Fragrance Not Found</h2>
            <p style="color:#6e6e73; margin-bottom:24px;">The fragrance you are looking for may have been updated or moved.</p>
            <a href="/shop" onclick="window.go('/shop'); return false;" style="background:#b8935a; color:#fff; padding:12px 24px; border-radius:8px; text-decoration:none; font-weight:700;">Browse All Fragrances</a>
          </div>
        `;
      }
      return;
    }

    if (typeof window.injectProductSchema === 'function') {
      window.injectProductSchema(product);
    }

    if (typeof window.renderPDP === 'function') {
      window.renderPDP(product);
    } else if (typeof window.renderProductDetail === 'function') {
      window.renderProductDetail(product.slug || product.id);
    }
  }
  window.renderProductPage = renderProductPage;
})();
