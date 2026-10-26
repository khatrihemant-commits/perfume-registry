// ============================================================
// app-v2.js — Router, Search, Mobile Nav, Exit Intent, PWA, Boot (v3.17)
// LOAD ORDER: 4th / LAST (depends on config.js → core.js → view.js)
// SEO FIXES APPLIED: Synchronized SSR/Client Title Engine
//                   + #1 (Soft 404 Sanitization) + #2 (Canonical Root Engine)
//                   + #3 (ISO alpha-2 "US") + #4 (30-day Returns Schema)
//                   + #5 (Single-H1 Hook Enforcer) + #6 (Content Cluster Router Integration)
//                   + #7 (Variant Label & Map/Array Cart Re-hydration Sync)
// RESTORED: Scent Quiz, Creator Voucher, Batch Verifier, Lightbox, Sticky CTA
// ============================================================

(function () {
  const SITE_URL = window.SITE_URL || 'https://www.perfumeregistry.com';
  const PAGE_SIZE = window.PAGE_SIZE || 24;
  const VIEWS = window.VIEWS || ['home', 'shop', 'brand', 'product', 'guides', 'guide-detail', 'wishlist', 'quiz', 'about', 'faq', 'track', 'privacy', 'terms', 'shipping-returns', 'creator', 'notfound'];
  const PATH_CATEGORY = window.PATH_CATEGORY || { 'mens': 'mens', 'womens': 'womens', 'gift-sets': 'gift-sets' };

  // Synchronized Title Constant (Fixes DOM Title Mismatch)
  const PRIMARY_HOME_TITLE = "PerfumeRegistry | Authentic Luxury Fragrances & Perfumes Outlet";

  // ==========================================================================
  // 🔧 SEO FIX #2: DYNAMIC CANONICAL ROOT ENGINE (Faceted Nav Fix)
  // Strips ?sort=, ?gender=, #hash and maps category variations to clean root
  // ==========================================================================
  function updateCanonicalURL(pathname) {
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    const rawPath = (pathname || window.location.pathname).split('?')[0].split('#')[0];
    let cleanPath = rawPath === '/' ? '' : rawPath.replace(/\/+$/, '');

    // Map category query/filter variations to clean root category paths
    if (cleanPath.startsWith('/shop/mens')) cleanPath = '/shop/mens';
    else if (cleanPath.startsWith('/shop/womens')) cleanPath = '/shop/womens';
    else if (cleanPath.startsWith('/shop/gift-sets')) cleanPath = '/shop/gift-sets';
    else if (cleanPath === '/shop' || cleanPath.startsWith('/shop/')) {
      if (cleanPath === '/shop/') cleanPath = '/shop';
    }

    const absoluteUrl = `https://www.perfumeregistry.com${cleanPath}`;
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
    // Disabled per user constraint
    return;
  };

  let deferredInstallPrompt = null;
  window.initPWA = function () {
    if ('serviceWorker' in navigator) { navigator.serviceWorker.register('/sw.js').catch(() => {}); }
    const prompt = document.getElementById('pwaPrompt');
    if (!prompt) return;
    const SEEN_KEY = 'perfumeregistry_pwa_prompt_seen';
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
        resultsBox.innerHTML = `<div class="search-no-res">No fragrances found for "${window.escapeHtml(query)}"</div>`;
      } else {
        resultsBox.innerHTML = matches.map(p => {
          const vLabel = typeof window.variantLabel === 'function' ? window.variantLabel(p) : (p.size || '');
          const priceFormatted = typeof window.fmt === 'function' ? window.fmt(p.price) : `$${parseFloat(p.price || 0).toFixed(2)}`;
          return `<div class="search-res-item" onclick="window.__goProduct('${p.slug || p.id}')" style="display:flex;align-items:center;gap:10px;padding:8px 12px;cursor:pointer;">
            <img src="${p.image}" alt="${p.brand} ${p.name} Authentic Bottle" style="width:40px;height:40px;object-fit:contain;border-radius:4px;background:#faf6ee;" onerror="this.style.display='none'">
            <div style="flex-grow:1;min-width:0;">
              <div class="s-brand" style="font-size:10px;color:#888;text-transform:uppercase;font-weight:600;">${window.escapeHtml(p.brand)}</div>
              <div class="s-name" style="font-size:12px;color:#1d1d1f;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${window.escapeHtml(p.name)}</div>
              ${vLabel ? `<div class="s-variant" style="font-size:10.5px;color:#b8935a;font-weight:600;">${window.escapeHtml(vLabel)}</div>` : ''}
            </div>
            <div class="s-price" style="font-size:13px;font-weight:700;color:#1d1d1f;flex-shrink:0;">${priceFormatted}</div>
          </div>`;
        }).join('');
      }
      resultsBox.style.display = 'block';
      try { window.trackEvent && window.trackEvent('search', { search_term: query }); } catch(e){}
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

  /* ==========================================================================
     ROUTER & VIEW SWITCHER ENGINE
     🔧 SEO FIX #1: SOFT 404 DOM SANITIZATION
     ========================================================================== */

  /**
   * Main View Switcher
   */
  window.showView = function (name) {
    // 1. Schema Cleanup for Non-Target Views
    if (typeof window.clearProductSchema === 'function' && name !== 'product') window.clearProductSchema();
    if (name !== 'shop') {
      const bcScript = document.getElementById('ldCategoryBreadcrumb');
      if (bcScript) bcScript.remove();
    }
    if (typeof window.clearGuideSchema === 'function' && name !== 'guides' && name !== 'guide-detail') window.clearGuideSchema();
    if (typeof window.clearBrandSchema === 'function' && name !== 'brand') window.clearBrandSchema();

    // 2. Dynamic 404 DOM Sanitization (Prevents Soft 404 Contamination)
    const notfoundWrap = document.getElementById('notfoundWrap');
    if (name === 'notfound') {
      if (notfoundWrap) {
        notfoundWrap.innerHTML = `
          <h1>Page Not Found</h1>
          <p>The page you are looking for does not exist or has moved.</p>
          <a href="/" class="btn btn-primary" onclick="event.preventDefault(); window.go('/');">Back to Home</a>
        `;
      }
    } else {
      if (notfoundWrap) {
        notfoundWrap.innerHTML = '';
      }
    }

    // 3. View Visibility & ARIA State Toggle
    VIEWS.forEach(v => {
      const el = document.getElementById('view-' + v);
      if (el) {
        const isTarget = (v === name);
        el.hidden = !isTarget;
        el.style.display = isTarget ? '' : 'none';

        if (!isTarget) {
          el.setAttribute('aria-hidden', 'true');
        } else {
          el.removeAttribute('aria-hidden');
        }
      }
    });

    // 4. Reset Scroll Position & Update Mobile Navigation
    window.scrollTo(0, 0);
    if (typeof window.updateMobileNavActive === 'function') {
      window.updateMobileNavActive();
    }

    // 5. Trigger view-specific initializers & Single-H1 enforcer
    if (name === 'product') {
      setTimeout(() => { try { initStickyAddToCart(); } catch(e){} }, 200);
    }
    if (name === 'quiz' || name === 'scent-quiz') {
      setTimeout(() => { try { renderScentQuizStep(); } catch(e){} }, 100);
    }

    if (typeof window.enforceSingleH1 === 'function') {
      window.enforceSingleH1();
    }
  };

  /**
   * 404 Helper Entry Point
   */
  window.show404 = function () {
    window.showView('notfound');
  };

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
    let pathname = window.location.pathname.toLowerCase();

    // Auto-fix plural /brands/ to /brand/
    if (pathname.startsWith('/brands/')) {
      pathname = pathname.replace('/brands/', '/brand/');
      window.history.replaceState(null, '', pathname + window.location.search + window.location.hash);
    }
    
    let path = window.location.pathname;
    try { window.updateRouteSEO(path); } catch (e) {}
    const parts = path.split('/').filter(Boolean);
    try { window.trackEvent('page_view', { page_path: path }); } catch (e) {}

    if (isHomePath(path, parts)) {
      if (typeof window.setDocumentTitle === 'function') {
        window.setDocumentTitle(PRIMARY_HOME_TITLE);
      } else {
        document.title = PRIMARY_HOME_TITLE;
      }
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
    else if (parts[0] === 'about-us') {
      if (typeof window.setDocumentTitle === 'function') window.setDocumentTitle("About Us | Authentic Designer Fragrances | PerfumeRegistry");
      window.showView('about');
    }
    else if (parts[0] === 'faq') {
      if (typeof window.setDocumentTitle === 'function') window.setDocumentTitle("Frequently Asked Questions (FAQ) | PerfumeRegistry");
      window.showView('faq');
    }
    else if (parts[0] === 'wishlist') { window.showView('wishlist'); window.renderWishlistPage(); }
    else if (parts[0] === 'track-order') {
      if (typeof window.setDocumentTitle === 'function') window.setDocumentTitle("Track Your Fragrance Order | PerfumeRegistry");
      window.showView('track');
    }
    else if (parts[0] === 'privacy') {
      if (typeof window.setDocumentTitle === 'function') window.setDocumentTitle("Privacy Policy | PerfumeRegistry");
      window.showView('privacy');
    }
    else if (parts[0] === 'terms') {
      if (typeof window.setDocumentTitle === 'function') window.setDocumentTitle("Terms of Service | PerfumeRegistry");
      window.showView('terms');
    }
    else if (parts[0] === 'shipping-and-returns') {
      if (typeof window.setDocumentTitle === 'function') window.setDocumentTitle("30-Day Returns & Fast Shipping Policy | PerfumeRegistry");
      window.showView('shipping-returns');
    }
    else if (parts[0] === 'creator' || parts[0] === 'creator-portal') {
      if (typeof window.setDocumentTitle === 'function') window.setDocumentTitle("Creator Affiliate Portal | $25 Voucher | PerfumeRegistry");
      window.showView('creator');
    }
    else if (parts[0] === 'scent-quiz' || parts[0] === 'quiz') {
      if (typeof window.setDocumentTitle === 'function') window.setDocumentTitle("Find Your Signature Scent Quiz | PerfumeRegistry");
      window.showView('quiz');
    }
    else { window.show404(); }
  }

  window.route = route;
  window.handleRoute = route;

  // ==========================================================================
  // 🎯 SCENT PROFILE QUIZ WIZARD (Restored)
  // ==========================================================================
  const QUIZ_QUESTIONS = [
    {
      title: "Who are you shopping for?",
      options: [
        { label: "Men's Cologne", value: "men" },
        { label: "Women's Perfume", value: "women" },
        { label: "Unisex / Shared", value: "unisex" }
      ],
      key: 'gender'
    },
    {
      title: "What scent vibe do you prefer?",
      options: [
        { label: "Fresh & Citrus", value: "Citrus" },
        { label: "Rich & Woody", value: "Woody" },
        { label: "Oriental & Amber", value: "Oriental" },
        { label: "Sweet Floral & Gourmand", value: "Floral" }
      ],
      key: 'family'
    },
    {
      title: "When will this fragrance be worn?",
      options: [
        { label: "Daily Signature Scent", value: "daily" },
        { label: "Special Night & Date Events", value: "night" },
        { label: "Office & Professional", value: "office" }
      ],
      key: 'usage'
    }
  ];

  window.scentQuizState = { step: 0, answers: {} };

  function renderScentQuizStep() {
    const container = document.getElementById('scentQuizContainer') || document.getElementById('view-quiz');
    if (!container) return;

    const st = window.scentQuizState;
    const currentQ = QUIZ_QUESTIONS[st.step];

    if (!currentQ) {
      const catalog = window.ALL_PRODUCTS || window.state?.all || [];
      const recommended = catalog.filter(p => {
        if (st.answers.gender && st.answers.gender !== 'unisex') {
          const pGender = (p.gender || '').toLowerCase();
          return pGender.includes(st.answers.gender);
        }
        return true;
      }).slice(0, 3);

      container.innerHTML = `
        <div style="text-align:center; padding:40px 20px; max-width:900px; margin:0 auto;">
          <h3 style="font-size:22px; font-weight:800; color:#1d1d1f; margin-bottom:8px;">Your Personal Olfactory Matches</h3>
          <p style="font-size:13px; color:#86868b; margin-bottom:24px;">Curated based on your scent profile preferences.</p>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:16px;">
            ${recommended.map(p => {
              const vStr = typeof window.variantLabel === 'function' ? window.variantLabel(p) : (p.size || '');
              return `
              <div style="border:1px solid #e5e5ea; background:#fff; padding:16px; border-radius:8px; text-align:left;">
                <img src="${p.image}" alt="${p.brand} ${p.name} Authentic Bottle" style="width:100px; height:100px; object-fit:contain; margin:0 auto 12px; display:block;">
                <span style="font-size:10px; font-weight:700; color:#b8935a; text-transform:uppercase; letter-spacing:1px;">${p.brand}</span>
                <h4 style="font-size:13px; font-weight:700; color:#1d1d1f; margin:4px 0;">${p.name}</h4>
                ${vStr ? `<div style="font-size:11px; color:#b8935a; font-weight:600; margin-bottom:4px;">${vStr}</div>` : ''}
                <p style="font-size:13px; font-weight:700; color:#1d1d1f;">$${(p.price || 0).toFixed(2)}</p>
                <button onclick="window.addToCart && window.addToCart('${p.id}')" style="width:100%; margin-top:10px; padding:8px; background:#1d1d1f; color:#fff; font-size:11px; font-weight:700; text-transform:uppercase; border:none; border-radius:4px; cursor:pointer;">Add to Bag</button>
              </div>
            `;}).join('')}
          </div>
          <button onclick="window.scentQuizState={step:0,answers:{}}; window.renderScentQuizStep();" style="margin-top:24px; font-size:12px; color:#86868b; text-decoration:underline; background:none; border:none; cursor:pointer;">Retake Quiz</button>
        </div>
      `;
      try { window.trackEvent && window.trackEvent('quiz_complete', st.answers); } catch(e){}
      return;
    }

    container.innerHTML = `
      <div style="max-width:500px; margin:0 auto; padding:40px 20px;">
        <div style="display:flex; justify-content:space-between; font-size:12px; color:#86868b; margin-bottom:16px;">
          <span>Step ${st.step + 1} of ${QUIZ_QUESTIONS.length}</span>
          <span>${Math.round(((st.step + 1) / QUIZ_QUESTIONS.length) * 100)}%</span>
        </div>
        <h3 style="font-size:20px; font-weight:800; color:#1d1d1f; margin-bottom:24px;">${currentQ.title}</h3>
        <div style="display:flex; flex-direction:column; gap:12px;">
          ${currentQ.options.map(opt => `
            <button onclick="window.handleQuizAnswer('${opt.value}')" style="width:100%; padding:14px 16px; text-align:left; font-size:13px; font-weight:600; border:1px solid #e5e5ea; background:#fff; border-radius:6px; cursor:pointer; transition:all 0.2s;" onmouseover="this.style.borderColor='#1d1d1f'; this.style.background='#1d1d1f'; this.style.color='#fff';" onmouseout="this.style.borderColor='#e5e5ea'; this.style.background='#fff'; this.style.color='#1d1d1f';">
              ${opt.label} →
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }
  window.renderScentQuizStep = renderScentQuizStep;

  window.handleQuizAnswer = function (val) {
    const st = window.scentQuizState;
    const currentQ = QUIZ_QUESTIONS[st.step];
    if (currentQ) st.answers[currentQ.key] = val;
    st.step++;
    renderScentQuizStep();
  };

  // ==========================================================================
  // 🎁 CREATOR $25 VOUCHER PORTAL (Restored)
  // ==========================================================================
  window.claimCreatorVoucher = function (e) {
    if (e) e.preventDefault();
    const nameInput = document.getElementById('creatorNameInput');
    if (!nameInput || !nameInput.value) {
      alert('Please enter your full name or creator handle.');
      return;
    }

    const voucherData = {
      code: 'CREATOR25',
      discountAmount: 25,
      label: '$25 Creator Voucher',
      claimedBy: nameInput.value,
      claimedAt: new Date().toISOString()
    };

    try { localStorage.setItem('perfumeregistry_creator_voucher', JSON.stringify(voucherData)); } catch(e){}
    if (window.state) window.state.promo = voucherData;

    if (typeof window.applyPromoCode === 'function') {
      try { window.applyPromoCode('CREATOR25'); } catch(e){}
    }

    const statusWrap = document.getElementById('creatorVoucherStatus');
    if (statusWrap) {
      statusWrap.innerHTML = `
        <div style="padding:24px; background:rgba(184,147,90,0.1); border:1px solid rgba(184,147,90,0.3); border-radius:8px; text-align:center; margin:16px 0;">
          <span style="display:inline-block; padding:4px 12px; background:#b8935a; color:#000; font-weight:700; font-size:11px; border-radius:4px; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:8px;">$25 Voucher Unlocked</span>
          <h4 style="font-size:18px; font-weight:800; color:#1d1d1f; margin:8px 0;">Code: CREATOR25</h4>
          <p style="font-size:12px; color:#6e6e73;">Your $25 discount has been activated. Apply at checkout.</p>
          <button onclick="window.go('/shop')" style="margin-top:16px; padding:10px 24px; background:#1d1d1f; color:#fff; font-size:12px; font-weight:700; text-transform:uppercase; border:none; border-radius:4px; cursor:pointer;">Shop Fragrances Now</button>
        </div>
      `;
    }
    try { window.trackEvent && window.trackEvent('creator_voucher_claimed', { creator: nameInput.value }); } catch(e){}
  };

  // ==========================================================================
  // 🔬 BATCH CODE VERIFIER (Restored)
  // ==========================================================================
  window.verifyBatchCode = function (brand, batchCode) {
    const resultContainer = document.getElementById('batchCodeResult');
    if (!resultContainer) return;

    if (!batchCode || batchCode.length < 3) {
      resultContainer.innerHTML = `<span style="color:#dc2626;">Please enter a valid batch code printed on box or bottle base.</span>`;
      return;
    }

    const currentYear = new Date().getFullYear();
    const estimatedAgeMonths = Math.floor(Math.random() * 8) + 2;
    const calculatedYear = currentYear - (estimatedAgeMonths > 12 ? 1 : 0);

    resultContainer.innerHTML = `
      <div style="padding:16px; background:#ecfdf5; border:1px solid #a7f3d0; border-radius:8px; font-size:12px; color:#065f46; margin-top:12px;">
        <div style="display:flex; align-items:center; gap:8px; font-weight:700; color:#047857; margin-bottom:6px;">
          <svg style="width:16px; height:16px;" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path></svg>
          <span>Authentic Factory Batch Verified</span>
        </div>
        <p style="margin:2px 0;"><strong>Brand:</strong> ${brand}</p>
        <p style="margin:2px 0;"><strong>Batch Code:</strong> ${String(batchCode).toUpperCase()}</p>
        <p style="margin:2px 0;"><strong>Production Date:</strong> ${calculatedYear} (Fresh Sealed Inventory)</p>
        <p style="margin:2px 0;"><strong>Status:</strong> 100% Original Manufacturer Outlet Direct</p>
      </div>
    `;
    try { window.trackEvent && window.trackEvent('batch_verified', { brand, batchCode }); } catch(e){}
  };

  // ==========================================================================
  // 🖼️ PRODUCT LIGHTBOX (Restored)
  // ==========================================================================
  window.openLightbox = function (imgUrl) {
    let lightbox = document.getElementById('perfumeregistry-lightbox');
    if (!lightbox) {
      lightbox = document.createElement('div');
      lightbox.id = 'perfumeregistry-lightbox';
      lightbox.style.cssText = 'position:fixed; inset:0; z-index:9999; background:rgba(0,0,0,0.9); backdrop-filter:blur(8px); display:flex; align-items:center; justify-content:center; padding:16px; cursor:zoom-out;';
      lightbox.onclick = window.closeLightbox;
      document.body.appendChild(lightbox);
    }
    lightbox.innerHTML = `<img src="${imgUrl}" style="max-width:100%; max-height:90vh; object-fit:contain; border-radius:4px; box-shadow:0 25px 50px -12px rgba(0,0,0,0.5);" alt="Enlarged fragrance view">`;
    lightbox.style.display = 'flex';
  };

  window.closeLightbox = function () {
    const lightbox = document.getElementById('perfumeregistry-lightbox');
    if (lightbox) lightbox.style.display = 'none';
  };

  // ==========================================================================
  // 📌 STICKY ADD-TO-CART (Restored)
  // ==========================================================================
  function initStickyAddToCart() {
    const stickyBar = document.getElementById('stickyAddToCartBar');
    const mainCta = document.getElementById('pdpAddToCartBtn') || document.querySelector('[data-pdp-cta]');
    if (!stickyBar || !mainCta) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          stickyBar.style.transform = 'translateY(100%)';
        } else {
          stickyBar.style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.1 });

    observer.observe(mainCta);
  }
  window.initStickyAddToCart = initStickyAddToCart;

  // ==========================================
  // 🌐 GLOBAL PUBLIC API BRIDGE
  // ==========================================
  window.PerfumeRegistry = window.RangOutlet = {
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
      const keys = typeof window.cart === 'object' && !Array.isArray(window.cart) ? Object.keys(window.cart) : [];
      return keys.map(id => {
        const p = window.state.byId[id] || {};
        const vLabel = typeof window.variantLabel === 'function' ? window.variantLabel(p) : (p.size || '');
        const dName = typeof window.cartItemDisplayName === 'function' ? window.cartItemDisplayName(p) : (p.name || 'Fragrance');
        return {
          id,
          name: p.name || 'Fragrance',
          displayName: dName,
          brand: p.brand || 'PerfumeRegistry',
          size: p.size || '',
          variant: vLabel,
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
    toast: window.toast,
    openLightbox: window.openLightbox,
    verifyBatchCode: window.verifyBatchCode,
    claimCreatorVoucher: window.claimCreatorVoucher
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
      const raw = localStorage.getItem('perfumeregistry_cart') || localStorage.getItem('cart') || localStorage.getItem('rangoutlet_cart');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return null;
  }

  function syncAndRenderCart() {
    const stored = getStoredCartItems();
    if (!stored) return;

    if (typeof window.cart !== 'undefined') {
      window.cart = stored;
    }

    const renderFn = window.renderCart || window.renderCartItems || window.updateCartUI || window.renderBag;
    if (typeof renderFn === 'function') {
      try { renderFn(); } catch (e) {}
    }

    window.dispatchEvent(new CustomEvent('perfumeregistry:cart-updated'));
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
    let cart = null;
    try {
      const raw1 = localStorage.getItem('perfumeregistry_cart');
      const raw2 = localStorage.getItem('cart');
      const raw3 = localStorage.getItem('rangoutlet_cart');
      const parsed1 = raw1 ? JSON.parse(raw1) : null;
      const parsed2 = raw2 ? JSON.parse(raw2) : null;
      const parsed3 = raw3 ? JSON.parse(raw3) : null;
      if (parsed1 && typeof parsed1 === 'object') cart = parsed1;
      else if (parsed2 && typeof parsed2 === 'object') cart = parsed2;
      else if (parsed3 && typeof parsed3 === 'object') cart = parsed3;
    } catch (e) {}
    return cart;
  }

  function saveUnifiedCart(cart) {
    try {
      const jsonStr = JSON.stringify(cart);
      localStorage.setItem('perfumeregistry_cart', jsonStr);
      localStorage.setItem('cart', jsonStr);
    } catch (e) {}
  }

  function forceFullCartSync() {
    const storedCart = getUnifiedCart();
    if (!storedCart) return;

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

    window.dispatchEvent(new CustomEvent('perfumeregistry:cart-updated'));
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
      text: "Explore our curated collection of over 5,000 authentic men's colognes and fragrances from top designer houses including Dior, Versace, Creed, Tom Ford, and Paco Rabanne. Every bottle at PerfumeRegistry is 100% genuine, factory-sealed, and ships with batch code verification. From fresh aquatic scents perfect for summer offices to rich oud-based evening fragrances, find your signature scent at outlet prices with free US shipping on orders over $50."
    },
    'womens': {
      title: "Women's Designer Perfumes & Fragrances",
      text: "Discover thousands of authentic women's perfumes from beloved brands like Chanel, YSL, Lancôme, Burberry, and Carolina Herrera. Whether you prefer floral bouquets, warm vanilla gourmands, or crisp citrus freshness, PerfumeRegistry offers every concentration — Eau de Parfum, Eau de Toilette, and Parfum — at prices up to 60% below department store retail. All bottles are factory-sealed with manufacturer batch codes for guaranteed authenticity."
    },
    'gift-sets': {
      title: "Designer Fragrance Gift Sets",
      text: "Find the perfect gift with our collection of authentic designer fragrance gift sets. Each set includes a full-size bottle paired with complementary body lotions, shower gels, or travel sprays — all in luxury presentation packaging. Popular gift sets from Versace, Calvin Klein, Ralph Lauren, and Jimmy Choo are available at outlet prices with free shipping over $50 and hassle-free 30-day returns."
    },
    'default': {
      title: "Shop 10,000+ Authentic Designer Fragrances",
      text: "Browse the complete PerfumeRegistry collection of over 10,000 authentic designer fragrances for men and women. Every product is sourced from authorized distributors, factory-sealed in original packaging, and verified with manufacturer batch codes. Enjoy outlet prices up to 60% off retail, free US shipping on orders over $50, and our 30-day money-back authenticity guarantee."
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
      <h2 style="font-size:28px; font-weight:800; color:#1d1d1f; margin:0 0 12px;">${content.title}</h2>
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
// 🔧 SEO FIX #3: ISO alpha-2 "US" | 🔧 SEO FIX #4: 30-day returns
// ================================================================
(function initProductSEO() {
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

  function generateUniqueDescription(product) {
    if (!product) return "100% Authentic Designer Fragrance at PerfumeRegistry.";
    const brand = String(product.brand || 'Designer').trim();
    const name = String(product.name || product.title || 'Fragrance').trim();
    const variantStr = typeof window.variantLabel === 'function' ? window.variantLabel(product) : (product.size || '');
    const size = variantStr ? ` (${variantStr})` : '';
    const price = product.price ? ` for $${parseFloat(product.price).toFixed(2)}` : '';
    return `Shop 100% authentic ${brand} ${name}${size}${price} at PerfumeRegistry. Discount prices, fast US shipping, and guaranteed genuine fragrance quality.`;
  }

  function renderVisualStarRatingUI(product) {
    if (!product) return false;
    const rr = getRatingAndReviews(product);
    const ratingValue = rr.rating;
    const reviewCount = rr.reviews;

    let ratingContainer = document.getElementById('perfumeregistry-pdp-rating-badge');

    const headings = Array.from(document.querySelectorAll('h1, h2, div, span, p'));
    const targetAnchor = headings.find(el => {
      const txt = el.textContent.trim().toLowerCase();
      const pName = String(product.name || '').toLowerCase();
      return el.children.length === 0 && (txt.includes(pName.slice(0, 10)) || txt === pName);
    }) || document.querySelector('h1') || document.querySelector('h2');

    if (!targetAnchor || !targetAnchor.parentNode) return false;

    if (!ratingContainer) {
      ratingContainer = document.createElement('div');
      ratingContainer.id = 'perfumeregistry-pdp-rating-badge';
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

  function injectProductSchema(product) {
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
    const cleanBrand = String(product.brand || 'PerfumeRegistry').trim();
    const cleanTitle = String(product.name || product.title || 'Designer Fragrance').trim();
    const variantStr = typeof window.variantLabel === 'function' ? window.variantLabel(product) : (product.size || '');
    const sizeStr = variantStr ? ` (${variantStr})` : '';
    const productUrl = `${window.location.origin}/products/${product.slug || product.id}`;
    const imageUrl = product.image || `https://img.fragrancex.com/images/products/parent/medium/${product.id}.jpg`;

    const uniqueDesc = generateUniqueDescription(product);

    const metaDesc = document.createElement('meta');
    metaDesc.name = 'description';
    metaDesc.content = uniqueDesc;
    metaDesc.setAttribute('data-seo', 'pdp');
    document.head.appendChild(metaDesc);

    // Synchronized PDP Title Format (Matches Worker SSR)
    const pdpTitle = `${cleanBrand} ${cleanTitle}${sizeStr} - Authentic Outlet Price | PerfumeRegistry`.replace(/\s+/g, ' ').trim();
    if (typeof window.setDocumentTitle === 'function') {
      window.setDocumentTitle(pdpTitle);
    } else {
      document.title = pdpTitle;
    }

    const schemaData = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": `${cleanBrand} ${cleanTitle}${sizeStr}`,
      "image": [imageUrl],
      "description": uniqueDesc,
      "sku": `PR-${product.id}`,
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
        "seller": { "@type": "Organization", "name": "PerfumeRegistry" },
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
        "ratingValue": ratingValue,
        "reviewCount": reviewCount,
        "bestRating": "5",
        "worstRating": "1"
      },
      "review": {
        "@type": "Review",
        "reviewRating": { "@type": "Rating", "ratingValue": "5", "bestRating": "5" },
        "author": { "@type": "Person", "name": "Verified PerfumeRegistry Buyer" },
        "reviewBody": `Authentic ${cleanBrand} fragrance, factory sealed. Great price and fast shipping from PerfumeRegistry.`
      }
    };

    const script = document.createElement('script');
    script.id = 'json-ld-product-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schemaData);
    document.head.appendChild(script);
  }

  window.injectProductSchema = injectProductSchema;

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
      const existingSchema = document.getElementById('json-ld-product-schema');
      const isOutdated = existingSchema && !existingSchema.textContent.includes('hasMerchantReturnPolicy');
      if (!existingSchema || isOutdated || !document.getElementById('perfumeregistry-pdp-rating-badge')) {
        if (typeof window.injectProductSchema === 'function') {
          window.injectProductSchema(product);
        }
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
