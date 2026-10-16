/**
 * RangOutlet - Core Web Application (assets/app.js)
 * Router, View Handlers, Cart Drawer UI, Search Engine, & Mobile Navigation.
 */
(function () {
  'use strict';

  var SITE_URL = 'https://rangoutlet.com';
  var PAGE_SIZE = 24;
  var FREE_SHIP_THRESHOLD = 50.00;
  var FLAT_SHIPPING = 7.95;
  var NEWSLETTER_API = 'https://orders-api.khatrihemant.workers.dev/api/newsletter';
  var ORDER_WEBHOOK_URL = 'https://orders-api.khatrihemant.workers.dev/api/orders';

  var CATEGORY_PATH = { 'mens': 'mens', 'womens': 'womens', 'gift-sets': 'gift-sets' };
  var PATH_CATEGORY = { 'mens': 'mens', 'womens': 'womens', 'gift-sets': 'gift-sets' };
  var CATEGORY_LABELS = { 'mens': "Men's Cologne", 'womens': "Women's Perfume", 'gift-sets': "Gift Sets" };

  var PROMO_CODES = {
    'WELCOME10': { type: 'percent', value: 10, label: '10% OFF' },
    'BUNDLE5': { type: 'percent', value: 5, label: '5% Bundle Discount' },
    'FREESHIP': { type: 'freeship', value: 0, label: 'Free Shipping' }
  };

  var GUIDES_DATA = {
    'mens-cologne-buying-guide': {
      slug: 'mens-cologne-buying-guide',
      title: "The Ultimate Men's Cologne Buying Guide for 2025",
      metaDescription: "Learn how to choose your signature men's cologne, understand fragrance concentrations, and find top designer scents at outlet prices.",
      category: 'Buying Guide', author: 'RangOutlet Fragrance Team', publishDate: '2025-01-15', readTime: '6 min read',
      content: '<article style="max-width:800px;margin:0 auto;padding:40px 20px;line-height:1.7;"><nav aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:#666;"><a href="/" style="color:#b8935a;">Home</a> / <a href="/guides" style="color:#b8935a;">Guides</a> / <span>Men\'s Cologne Guide</span></nav><h1 style="font-size:2.2em;margin-bottom:16px;">The Ultimate Men\'s Cologne Buying Guide</h1><p style="font-size:1.1em;color:#555;">Choosing a signature scent is one of the most personal style decisions a man can make. This guide covers concentrations, fragrance families, and seasonal tips.</p></article>'
    }
  };

  var VIEWS = ['home', 'shop', 'brand', 'product', 'guides', 'guide-detail', 'wishlist', 'track', 'about', 'faq', 'privacy', 'terms', 'shipping-returns', 'notfound'];

  // Global Toast Helper
  function toast(msg) {
    var t = document.getElementById('rangToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'rangToast';
      t.style.cssText = 'position:fixed;bottom:24px;right:24px;background:#1d1d1f;color:#fff;padding:12px 20px;border-radius:10px;font-size:14px;font-weight:600;z-index:999999;box-shadow:0 10px 30px rgba(0,0,0,0.2);transition:opacity 0.3s ease;opacity:0;pointer-events:none;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    setTimeout(function() { t.style.opacity = '0'; }, 3000);
  }
  window.toast = toast;

  function trackEvent(name, params) {
    if (window.gtag) { window.gtag('event', name, params); }
  }
  window.trackEvent = trackEvent;

  function observeFades() {
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.fade-in:not(.visible)').forEach(function(el) { observer.observe(el); });
  }

  // ---------------- SHOP & FILTER LOGIC ----------------
  function populateShopFilters() {
    var notesWrap = document.getElementById('noteChips');
    if (notesWrap && (window.state.all || []).length > 0) {
      var allNotes = new Set();
      window.state.all.forEach(function(p) {
        if (Array.isArray(p.notes)) p.notes.forEach(function(n) { allNotes.add(n); });
      });
      notesWrap.innerHTML = Array.from(allNotes).slice(0, 15).map(function(note) {
        return '<button class="chip ' + (window.state.shop.notes.has(note) ? 'active' : '') + '" data-note="' + note + '">' + note + '</button>';
      }).join('');
      notesWrap.querySelectorAll('button').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var note = btn.getAttribute('data-note');
          if (window.state.shop.notes.has(note)) window.state.shop.notes.delete(note);
          else window.state.shop.notes.add(note);
          btn.classList.toggle('active');
          renderShop();
        });
      });
    }

    var priceBtns = document.querySelectorAll('#shopPricePresets button, #brandPricePresets button');
    priceBtns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        priceBtns.forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        window.state.shop.priceMin = parseFloat(btn.getAttribute('data-min')) || 0;
        window.state.shop.priceMax = parseFloat(btn.getAttribute('data-max')) || 999999;
        window.state.shop.visibleCount = PAGE_SIZE;
        renderShop();
      });
    });

    var sortSel = document.getElementById('shopSortSelect');
    if (sortSel) {
      sortSel.value = window.state.shop.sort;
      sortSel.onchange = function(e) { window.state.shop.sort = e.target.value; renderShop(); };
    }
  }

  function wireCardEvents(container) {
    if (!container) return;
    container.querySelectorAll('.card').forEach(function(card) {
      var id = card.getAttribute('data-id');
      var slug = card.getAttribute('data-slug');
      card.onclick = function(e) {
        if (!e.target.closest('button')) go('/products/' + (slug || id));
      };
    });
  }

  function renderHome() {
    if (!window.catalogLoaded) window.loadCatalog().then(function() { renderHome(); });
    var catalog = window.state.all || [];
    var featured = catalog.slice(0, 12);
    var grid = document.getElementById('homeFeaturedGrid');
    if (grid && featured.length > 0) {
      grid.innerHTML = featured.map(function(p, i) { return window.productCard(p, i === 0); }).join('');
      wireCardEvents(grid);
    }
    observeFades();
  }

  function shopFilteredList() {
    var list = window.state.all || [];
    if (window.state.shop.category) list = list.filter(function(p) { return p.category === window.state.shop.category; });
    if (window.state.shop.query) {
      var q = window.state.shop.query.toLowerCase();
      list = list.filter(function(p) { return p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q); });
    }
    if (window.state.shop.notes.size > 0) {
      list = list.filter(function(p) {
        return Array.isArray(p.notes) && Array.from(window.state.shop.notes).some(function(n) { return p.notes.includes(n); });
      });
    }
    list = list.filter(function(p) { return p.price >= window.state.shop.priceMin && p.price <= window.state.shop.priceMax; });

    if (window.state.shop.sort === 'price-low') list.sort(function(a,b) { return a.price - b.price; });
    else if (window.state.shop.sort === 'price-high') list.sort(function(a,b) { return b.price - a.price; });
    else if (window.state.shop.sort === 'name') list.sort(function(a,b) { return a.name.localeCompare(b.name); });

    return list;
  }

  function renderShop() {
    var list = shopFilteredList();
    var countEl = document.getElementById('shopResultCount');
    if (countEl) countEl.textContent = list.length.toLocaleString() + (list.length === 1 ? ' result' : ' results');
    var grid = document.getElementById('shopGrid');
    if (!grid) return;
    if (list.length === 0) {
      grid.innerHTML = '<div class="empty-state">No products match your search or filter.</div>';
      var lm0 = document.getElementById('shopLoadMoreWrap');
      if (lm0) lm0.style.display = 'none';
      return;
    }
    var visible = list.slice(0, window.state.shop.visibleCount);
    grid.innerHTML = visible.map(function(p, i) { return window.productCard(p, i === 0); }).join('');
    wireCardEvents(grid);

    var lm = document.getElementById('shopLoadMoreWrap');
    if (lm) lm.style.display = visible.length < list.length ? 'block' : 'none';
  }

  var shopLoadMoreBtn = document.getElementById('shopLoadMoreBtn');
  if (shopLoadMoreBtn) shopLoadMoreBtn.addEventListener('click', function() { window.state.shop.visibleCount += PAGE_SIZE; renderShop(); });

  function brandFilteredList(slug) {
    var cleanSlug = slug.toLowerCase();
    var list = (window.state.all || []).filter(function(p) {
      return (p.brand || '').toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleanSlug;
    });
    list = list.filter(function(p) { return p.price >= window.state.brand.priceMin && p.price <= window.state.brand.priceMax; });
    return list;
  }

  function renderBrandHub(slug) {
    var brandName = slug.replace(/-/g, ' ').toUpperCase();
    var titleEl = document.getElementById('brandTitle');
    if (titleEl) titleEl.textContent = brandName;

    var sortSel = document.getElementById('brandSortSelect');
    if (sortSel) { sortSel.value = window.state.brand.sort; sortSel.onchange = function(e) { window.state.brand.sort = e.target.value; renderBrandGrid(); }; }

    renderBrandGrid();
  }

  function renderBrandGrid() {
    var list = brandFilteredList(window.state.brand.slug);
    var rc = document.getElementById('brandResultCount');
    if (rc) rc.textContent = list.length.toLocaleString() + (list.length === 1 ? ' result' : ' results');
    var grid = document.getElementById('brandGrid');
    if (!grid) return;
    if (list.length === 0) {
      grid.innerHTML = '<div class="empty-state">No products match these filters.</div>';
      var lm0 = document.getElementById('brandLoadMoreWrap');
      if (lm0) lm0.style.display = 'none';
      return;
    }
    var visible = list.slice(0, window.state.brand.visibleCount);
    grid.innerHTML = visible.map(function(p, i) { return window.productCard(p, i === 0); }).join('');
    wireCardEvents(grid);

    var lm = document.getElementById('brandLoadMoreWrap');
    if (lm) lm.style.display = visible.length < list.length ? 'block' : 'none';
  }

  var brandLoadMoreBtn = document.getElementById('brandLoadMoreBtn');
  if (brandLoadMoreBtn) brandLoadMoreBtn.addEventListener('click', function() { window.state.brand.visibleCount += PAGE_SIZE; renderBrandGrid(); });

  function renderWishlistPage(){
    var grid = document.getElementById('wishlistGrid');
    if(!grid) return;
    var items = window.wishlist.map(function(id) { return window.state.byId[id]; }).filter(Boolean);
    if (items.length === 0){ grid.innerHTML = '<div class="wishlist-empty">Your wishlist is empty. <a href="/shop" style="text-decoration:underline;">Start browsing</a> to save your favorites.</div>'; return; }
    grid.innerHTML = items.map(function(p, i) { return window.productCard(p, i === 0); }).join('');
    wireCardEvents(grid);
  }

  var wishTog = document.getElementById('wishToggle');
  if(wishTog) wishTog.addEventListener('click', function() { go('/wishlist'); });

  function renderGuidesIndex() {
    document.title = "Fragrance Buying Guides & Reviews | RangOutlet";
    var container = document.getElementById('view-guides');
    if (!container) { container = document.createElement('section'); container.id = 'view-guides'; container.hidden = true; (document.querySelector('main') || document.body).appendChild(container); }
    var guideCards = Object.values(GUIDES_DATA).map(function(g) {
      return '<article class="guide-card" style="background:#fff;border:1px solid #eee;border-radius:12px;overflow:hidden;cursor:pointer;" onclick="window.__goGuide(\'' + g.slug + '\')"><div style="height:180px;background:linear-gradient(135deg,#b8935a 0%, #8b6b3f 100%);display:flex;align-items:center;justify-content:center;color:#fff;font-size:3em;">📖</div><div style="padding:20px;"><span style="font-size:11px;color:#b8935a;text-transform:uppercase;letter-spacing:1px;font-weight:600;">' + (g.category || 'Guide') + '</span><h3 style="margin:8px 0;font-size:1.15em;line-height:1.3;color:#222;">' + g.title + '</h3><p style="color:#666;font-size:14px;line-height:1.5;margin:10px 0;">' + g.metaDescription.slice(0,120) + '</p><div style="color:#999;font-size:13px;margin-top:12px;">' + (g.readTime || '5 min read') + ' • By ' + g.author + '</div></div></article>';
    }).join('');
    container.innerHTML = '<div style="max-width:1200px;margin:0 auto;padding:40px 20px;"><nav aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:#666;"><a href="/" style="color:#b8935a;">Home</a> / <span>Guides</span></nav><header style="text-align:center;margin-bottom:40px;"><h1 style="font-size:2.4em;margin-bottom:12px;">Fragrance Buying Guides</h1><p style="color:#666;font-size:1.1em;max-width:640px;margin:0 auto;">Expert reviews, scent comparisons, and buying guides to help you find your signature fragrance at outlet prices.</p></header><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px;">' + guideCards + '</div></div>';
    if (window.injectGuidesIndexSchema) window.injectGuidesIndexSchema(GUIDES_DATA);
  }

  function renderGuideDetail(slug) {
    var guide = GUIDES_DATA[slug];
    if (!guide) { show404(); return; }
    document.title = guide.title + " | RangOutlet";
    var container = document.getElementById('view-guide-detail');
    if (!container) { container = document.createElement('section'); container.id = 'view-guide-detail'; container.hidden = true; (document.querySelector('main') || document.body).appendChild(container); }
    container.innerHTML = guide.content;
    if (window.injectGuideSchema) window.injectGuideSchema(guide);
    window.scrollTo(0, 0);
  }

  window.__goGuide = function(slug) { go('/guides/' + slug); };

  // ---------------- PRODUCT DETAIL ----------------
  var pdQty = 1;

  function renderFrequentlyBoughtTogether(product) {
    var matching = (window.state.all || []).filter(function(x) { return x.id !== product.id && x.brand === product.brand; }).slice(0, 2);
    if (matching.length === 0) return '';
    var bundleTotal = matching.reduce(function(sum, item) { return sum + item.price; }, product.price);
    var bundleDiscounted = bundleTotal * 0.95;

    return [
      '<div style="background:#faf6ee; border:1px solid #eae2d5; border-radius:12px; padding:20px; margin:30px 0;">',
        '<h3 style="font-size:16px; font-weight:800; margin-bottom:12px;">Frequently Bought Together</h3>',
        '<div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">',
          '<div style="font-weight:700; font-size:13px;">', product.name, '</div>',
          matching.map(function(m) { return '<span>+</span><div style="font-size:13px;">' + m.name + '</div>'; }).join(''),
        '</div>',
        '<div style="margin-top:14px; display:flex; align-items:center; gap:16px;">',
          '<div><span style="font-size:18px; font-weight:800; color:#b8935a;">', window.fmt(bundleDiscounted), '</span> <span style="text-decoration:line-through; color:#888; font-size:13px;">', window.fmt(bundleTotal), '</span></div>',
          '<button id="addBundleBtn" data-bundle-ids="', [product.id].concat(matching.map(function(m) { return m.id; })).join(','), '" style="background:#b8935a; color:#fff; border:0; padding:8px 16px; border-radius:6px; font-weight:700; cursor:pointer;">Add Bundle to Bag (Save 5%)</button>',
        '</div>',
      '</div>'
    ].join('');
  }

  function renderProductDetail(id){
    if (!window.catalogLoaded) window.loadCatalog();
    var p = window.findProductBySlugOrId(id);
    if (!p){ show404(); return; }
    pdQty = 1;
    try { trackEvent('view_item', { item_id: p.id, item_name: p.name, item_brand: p.brand, price: p.price }); } catch(e){}

    if(document.getElementById('pdQtyVal')) document.getElementById('pdQtyVal').textContent = '1';
    if(document.getElementById('pdBreadcrumb')) document.getElementById('pdBreadcrumb').innerHTML = '<a href="/">Home</a> / <a href="/shop/' + (CATEGORY_PATH[p.category] || 'mens') + '">' + (CATEGORY_LABELS[p.category]||'Shop') + '</a> / ' + p.name;

    var pdImg = document.getElementById('pdImage');
    var pdImgWrap = document.getElementById('pdImageWrap');

    if (pdImg) {
      pdImg.style.display = 'block';
      pdImg.style.opacity = '1';
      pdImg.style.visibility = 'visible';
      pdImg.style.maxWidth = '100%';
      pdImg.style.maxHeight = '100%';
      pdImg.style.objectFit = 'contain';

      var imgSrc = p.image || '';
      if (imgSrc.startsWith('//')) imgSrc = 'https:' + imgSrc;
      pdImg.src = imgSrc;
      pdImg.alt = (p.brand || '') + ' ' + (p.name || '');

      pdImg.onerror = function() {
        this.onerror = null;
        if (p.id && !this.dataset.retried) {
          this.dataset.retried = 'true';
          this.src = 'https://img.fragrancex.com/images/products/sku/large/' + p.id + '.jpg';
        } else if (pdImgWrap) {
          pdImgWrap.innerHTML = window.__svgPh();
        }
      };
    }

    var videoApiUrl = 'https://orders-api.khatrihemant.workers.dev/api/video?id=' + p.id;
    var pdVideo = document.getElementById('pdVideo');
    if (pdVideo) pdVideo.style.display = 'none';

    fetch(videoApiUrl, { method: 'HEAD' })
      .then(function(res) {
        var contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('video')) {
          if (!pdVideo && pdImg && pdImg.parentElement) {
            pdVideo = document.createElement('video');
            pdVideo.id = 'pdVideo';
            pdVideo.autoplay = true;
            pdVideo.loop = true;
            pdVideo.muted = true;
            pdVideo.playsInline = true;
            pdVideo.style.cssText = "width:100%; height:100%; object-fit:contain; border-radius:12px; display:none;";
            pdImg.parentElement.insertBefore(pdVideo, pdImg);
          }
          if (pdVideo) {
            pdVideo.src = videoApiUrl;
            pdVideo.oncanplay = function() {
              pdVideo.style.display = 'block';
              if (pdImg) pdImg.style.display = 'none';
            };
          }
        }
      })
      .catch(function() {});

    if(document.getElementById('pdBrand')) document.getElementById('pdBrand').textContent = p.brand;
    if(document.getElementById('pdName')) document.getElementById('pdName').textContent = p.name;
    if(document.getElementById('pdSize')) document.getElementById('pdSize').textContent = [p.size, p.type].filter(Boolean).join(' · ');
    if(document.getElementById('pdPrice')) document.getElementById('pdPrice').textContent = window.fmt(p.price);
    if(document.getElementById('pdDesc')) document.getElementById('pdDesc').textContent = p.desc || 'No additional description available for this fragrance.';

    var addBtn = document.getElementById('pdAddBtn');
    if(addBtn) addBtn.onclick = function() { addToCart(p.id, pdQty); toast('Added to bag ✓'); };
    var buyBtn = document.getElementById('pdBuyNowBtn');
    if(buyBtn) buyBtn.onclick = function() { addToCart(p.id, pdQty); openDrawer(); };
    var minusBtn = document.getElementById('pdQtyMinus');
    if(minusBtn) minusBtn.onclick = function() { pdQty = Math.max(1, pdQty-1); document.getElementById('pdQtyVal').textContent = pdQty; };
    var plusBtn = document.getElementById('pdQtyPlus');
    if(plusBtn) plusBtn.onclick = function() { pdQty += 1; document.getElementById('pdQtyVal').textContent = pdQty; };
    var wishBtn = document.getElementById('pdWishBtn');
    if(wishBtn){ wishBtn.classList.toggle('active', window.isWished(p.id)); wishBtn.onclick = function() { window.toggleWish(p.id); wishBtn.classList.toggle('active', window.isWished(p.id)); }; }
    if(document.getElementById('stickyCtaName')) document.getElementById('stickyCtaName').textContent = p.name;
    if(document.getElementById('stickyCtaPrice')) document.getElementById('stickyCtaPrice').textContent = window.fmt(p.price);
    if(document.getElementById('stickyCtaBtn')) document.getElementById('stickyCtaBtn').onclick = function() { addToCart(p.id, 1); toast('Added to bag ✓'); };

    if (buyBtn && buyBtn.parentElement) {
      var trustContainer = document.getElementById('pdTrustSignals');
      if (!trustContainer) {
        trustContainer = document.createElement('div');
        trustContainer.id = 'pdTrustSignals';
        buyBtn.parentElement.appendChild(trustContainer);
      }
      trustContainer.innerHTML = [
        '<div class="product-trust-signals" style="margin-top:18px;padding:14px;background:#faf6ee;border:1px solid #eae2d5;border-radius:10px;">',
          '<div style="display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;font-weight:700;color:#2c3e50;margin-bottom:8px;">',
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#b8935a" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
            '<span>Guaranteed Safe &amp; Secure Checkout</span>',
          '</div>',
          '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">',
            '<span style="background:#fff;border:1px solid #dcdcdc;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;">',
              '<svg width="28" height="10" viewBox="0 0 120 40"><path fill="#1A1F71" d="M45 38L53 3h12l-8 35zM93 3c-3 0-6 1-7 4l-15 31h12l2-7h15l1 7h11L101 3zm-5 19l5-13 3 13zM32 3H19L1 30l13-2c3-1 6-4 7-7l8-18zM69 13c0-3 3-5 8-5 4 0 8 1 10 2l2-9C86 2 82 1 77 1c-12 0-20 6-20 15 0 13 18 8 18 16 0 3-4 5-9 5-6 0-11-2-13-4l-2 10c3 1 8 2 14 2 13 0 21-6 21-16 0-13-17-9-17-16z"/></svg>',
            '</span>',
            '<span style="background:#fff;border:1px solid #dcdcdc;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;">',
              '<svg width="24" height="15" viewBox="0 0 50 30"><circle cx="18" cy="15" r="14" fill="#EB001B"/><circle cx="32" cy="15" r="14" fill="#F79E1B"/><path d="M25 4.6a13.9 13.9 0 0 0-7 10.4 13.9 13.9 0 0 0 7 10.4 13.9 13.9 0 0 0 7-10.4A13.9 13.9 0 0 0 25 4.6z" fill="#FF5F00"/></svg>',
            '</span>',
            '<span style="background:#016FD0;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;color:#fff;font-family:sans-serif;font-size:9px;font-weight:900;">AMEX</span>',
            '<span style="background:#fff;border:1px solid #dcdcdc;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;">',
              '<svg width="28" height="10" viewBox="0 0 100 20"><path fill="#FF6000" d="M40 10a10 10 0 1 1 20 0 10 10 0 0 1-20 0z"/><text x="0" y="15" font-family="sans-serif" font-size="16" font-weight="bold" fill="#000">DISCOVER</text></svg>',
            '</span>',
            '<span style="background:#fff;border:1px solid #dcdcdc;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;">',
              '<svg width="28" height="12" viewBox="0 0 100 32"><path fill="#003087" d="M12 2h14c6 0 10 3 9 8-1 6-6 10-12 10h-5l-2 10H4L12 2z"/><path fill="#0079C1" d="M32 8h14c6 0 10 3 9 8-1 6-6 10-12 10h-5l-2 10H24L32 8z"/></svg>',
            '</span>',
          '</div>',
          '<div style="display:flex;justify-content:space-around;align-items:center;font-size:11px;color:#555;border-top:1px solid #e3d9cc;padding-top:8px;margin-top:2px;">',
            '<span>💯 <strong>100% Authentic</strong></span>',
            '<span>🚚 <strong>Free US Ship $50+</strong></span>',
            '<span>🔄 <strong>30-Day Return</strong></span>',
          '</div>',
        '</div>'
      ].join('');
    }

    // Dynamic PDP FAQ Accordion Setup
    var faqBrand = p.brand || 'Designer';
    var faqProduct = p.name || 'this fragrance';
    var faqSize = p.size || '';
    var faqType = p.type || '';

    var existingFaq = document.getElementById('pdFaqAccordion');
    if (existingFaq) existingFaq.remove();

    var existingFaqSchema = document.getElementById('json-ld-faq-schema');
    if (existingFaqSchema) existingFaqSchema.remove();

    setTimeout(function() {
      var faqContainer = document.createElement('div');
      faqContainer.id = 'pdFaqAccordion';

      var relatedSection = document.getElementById('relatedScroll');
      var fbtSection = document.getElementById('fbtContainer');
      var insertBeforeEl = fbtSection || relatedSection;

      if (insertBeforeEl && insertBeforeEl.parentElement) {
        insertBeforeEl.parentElement.insertBefore(faqContainer, insertBeforeEl);
      } else {
        var pdView = document.getElementById('view-product') || document.querySelector('main');
        if (pdView) pdView.appendChild(faqContainer);
      }

      faqContainer.innerHTML = [
        '<div style="max-width:680px; margin:30px auto 20px; padding:0 16px;">',
          '<div style="border-top:1px solid #e8e8ed; padding-top:20px;">',
            '<h3 style="font-size:15px; font-weight:800; margin-bottom:14px; color:#1d1d1f;">Frequently Asked Questions</h3>',
            '<details style="margin-bottom:8px; border-bottom:1px solid #f0f0f0; padding-bottom:8px;">',
              '<summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:#1d1d1f;">Is ', faqProduct, ' by ', faqBrand, ' 100% authentic at RangOutlet?</summary>',
              '<p style="margin:8px 0 0; font-size:12.5px; color:#555; line-height:1.6;">Yes. Every bottle sold at RangOutlet is 100% genuine, sourced from authorized distributors, factory-sealed in original packaging, and features a verifiable manufacturer batch code on the bottom of the box and bottle.</p>',
            '</details>',
            '<details style="margin-bottom:8px; border-bottom:1px solid #f0f0f0; padding-bottom:8px;">',
              '<summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:#1d1d1f;">How long does ', faqProduct, ' ', faqSize, ' last on skin?</summary>',
              '<p style="margin:8px 0 0; font-size:12.5px; color:#555; line-height:1.6;">Longevity depends on the concentration', faqType ? (' (' + faqType + ')') : '', ' and your skin chemistry. For maximum performance, apply an unscented moisturizer to your pulse points (neck, wrists, inner elbows) before spraying. Avoid rubbing your wrists together, as friction breaks down the delicate top notes.</p>',
            '</details>',
            '<details style="margin-bottom:8px; border-bottom:1px solid #f0f0f0; padding-bottom:8px;">',
              '<summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:#1d1d1f;">How should I store my ', faqBrand, ' bottle to preserve it?</summary>',
              '<p style="margin:8px 0 0; font-size:12.5px; color:#555; line-height:1.6;">Store your fragrance upright in a cool, dark place (like a bedroom closet or dresser drawer) away from direct sunlight and bathroom humidity. Keep it in the original box for UV protection. Properly stored bottles can maintain their scent integrity for 5 to 10+ years.</p>',
            '</details>',
            '<details style="margin-bottom:8px; border-bottom:1px solid #f0f0f0; padding-bottom:8px;">',
              '<summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:#1d1d1f;">What is RangOutlet\'s return policy?</summary>',
              '<p style="margin:8px 0 0; font-size:12.5px; color:#555; line-height:1.6;">RangOutlet offers a 30-day hassle-free money-back guarantee on all orders. If you are not satisfied with your purchase for any reason, contact <a href="mailto:support@rangoutlet.com" style="color:#b8935a;">support@rangoutlet.com</a> for a full refund or exchange.</p>',
            '</details>',
            '<details style="margin-bottom:8px;">',
              '<summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:#1d1d1f;">Do you offer free shipping on ', faqProduct, '?</summary>',
              '<p style="margin:8px 0 0; font-size:12.5px; color:#555; line-height:1.6;">Yes! All US orders over $50 qualify for free standard shipping via USPS. Orders under $50 ship for a flat rate of $7.95. Most orders are dispatched within 24 hours with full USPS tracking provided via email.</p>',
            '</details>',
          '</div>',
        '</div>'
      ].join('');

      var faqSchemaData = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Is " + faqProduct + " by " + faqBrand + " 100% authentic at RangOutlet?",
            "acceptedAnswer": { "@type": "Answer", "text": "Yes. Every bottle sold at RangOutlet is 100% genuine, sourced from authorized distributors, factory-sealed in original packaging, and features a verifiable manufacturer batch code." }
          },
          {
            "@type": "Question",
            "name": "How long does " + faqProduct + " last on skin?",
            "acceptedAnswer": { "@type": "Answer", "text": "Longevity depends on the concentration and skin chemistry. Apply unscented moisturizer to pulse points before spraying for maximum performance." }
          },
          {
            "@type": "Question",
            "name": "How should I store my " + faqBrand + " bottle?",
            "acceptedAnswer": { "@type": "Answer", "text": "Store upright in a cool, dark place away from direct sunlight and bathroom humidity. Properly stored bottles maintain integrity for 5-10+ years." }
          },
          {
            "@type": "Question",
            "name": "What is RangOutlet's return policy?",
            "acceptedAnswer": { "@type": "Answer", "text": "RangOutlet offers a 30-day hassle-free money-back guarantee. Contact support@rangoutlet.com for a full refund or exchange." }
          },
          {
            "@type": "Question",
            "name": "Do you offer free shipping on " + faqProduct + "?",
            "acceptedAnswer": { "@type": "Answer", "text": "Yes. All US orders over $50 qualify for free USPS shipping. Orders under $50 ship for $7.95 flat rate." }
          }
        ]
      };

      var faqScriptEl = document.createElement('script');
      faqScriptEl.id = 'json-ld-faq-schema';
      faqScriptEl.type = 'application/ld+json';
      faqScriptEl.textContent = JSON.stringify(faqSchemaData);
      document.head.appendChild(faqScriptEl);
    }, 300);

    var related = (window.state.all || []).filter(function(x) { return x.brand === p.brand && x.id !== p.id; }).slice(0, 10);
    var relScroll = document.getElementById('relatedScroll');
    if(relScroll){ relScroll.innerHTML = related.map(function(p, i) { return window.productCard(p, i === 0); }).join(''); wireCardEvents(relScroll); }

    var fbtHtml = renderFrequentlyBoughtTogether(p);
    if (fbtHtml && relScroll && relScroll.parentElement) {
      var fbtContainer = document.getElementById('fbtContainer');
      if (!fbtContainer) { fbtContainer = document.createElement('div'); fbtContainer.id = 'fbtContainer'; relScroll.parentElement.insertBefore(fbtContainer, relScroll.previousElementSibling || relScroll); }
      fbtContainer.innerHTML = fbtHtml;

      var bundleBtn = document.getElementById('addBundleBtn');
      if (bundleBtn) {
        bundleBtn.addEventListener('click', function() {
          var bundleIds = (bundleBtn.getAttribute('data-bundle-ids') || '').split(',').filter(Boolean);
          bundleIds.forEach(function(bId) { addToCart(bId, 1); });
          if (!window.state.promo || (window.state.promo.type === 'percent' && window.state.promo.value < 5)) {
            applyPromoCode('BUNDLE5');
            var msg = document.getElementById('promoMsg');
            if (msg) { msg.style.color = '#1b7f3a'; msg.textContent = '✓ 5% Bundle Savings applied!'; }
          }
          toast('Bundle added to bag with 5% discount ✓');
          openDrawer();
        });
      }
    }

    if (window.injectProductSchema) window.injectProductSchema(p);
    window.scrollTo(0,0);
  }

  // ---------------- CART ENGINE ----------------
  var cart = {};
  var memoryCartFallback = {};

  function getStoredCart() {
    try {
      var saved = localStorage.getItem('rangoutlet_cart');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return memoryCartFallback;
    }
  }

  function saveCart() {
    memoryCartFallback = Object.assign({}, cart);
    try { localStorage.setItem('rangoutlet_cart', JSON.stringify(cart)); } catch (e) {}
  }

  cart = getStoredCart();

  function addToCart(id, qty) {
    qty = qty || 1;
    cart[id] = (cart[id] || 0) + qty;
    saveCart();
    renderCart();
    if (window.loadPayPalSDK) window.loadPayPalSDK();
    var p = window.state.byId[id];
    if (p) { try { trackEvent('add_to_cart', { item_id: id, item_name: p.name, price: p.price, quantity: qty }); } catch(e){} }
  }

  function changeQty(id, delta) {
    if (!cart[id]) return;
    cart[id] += delta;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
    renderCart();
  }

  function removeItem(id) {
    delete cart[id];
    saveCart();
    renderCart();
  }

  function cartSubtotalCents() {
    return Object.keys(cart).reduce(function(sum, id) {
      var p = window.state.byId[id];
      if (!p) return sum;
      return sum + (Math.round(parseFloat(p.price || 0) * 100) * cart[id]);
    }, 0);
  }

  function cartSubtotal() { return cartSubtotalCents() / 100; }

  function computeShipping(subtotal) {
    if (subtotal <= 0) return 0;
    if (window.state.promo && window.state.promo.type === 'freeship') return 0;
    return subtotal >= FREE_SHIP_THRESHOLD ? 0 : FLAT_SHIPPING;
  }

  function computeDiscount(subtotal) {
    if (!window.state.promo) return 0;
    if (window.state.promo.type === 'percent') return +(subtotal * (window.state.promo.value / 100)).toFixed(2);
    if (window.state.promo.type === 'flat') return subtotal >= (window.state.promo.minOrder || 0) ? window.state.promo.value : 0;
    return 0;
  }

  function renderShipProgress(subtotal) {
    var el = document.getElementById('shipProgressWrap');
    if (!el) {
      var drawerFoot = document.querySelector('.drawer-foot');
      if (!drawerFoot) return;
      el = document.createElement('div');
      el.id = 'shipProgressWrap';
      el.style.cssText = 'padding:14px 16px;margin:0 0 10px;background:#faf6ee;border-radius:10px;';
      drawerFoot.parentNode.insertBefore(el, drawerFoot);
    }
    if (subtotal <= 0) { el.style.display = 'none'; return; }
    el.style.display = 'block';
    var remaining = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);
    var pct = Math.min(100, (subtotal / FREE_SHIP_THRESHOLD) * 100);
    if (remaining <= 0) {
      el.innerHTML = '<div style="font-size:13px;color:#1b7f3a;font-weight:700;margin-bottom:6px;">🎉 You qualify for FREE Shipping!</div><div style="background:#e3e3e8;height:8px;border-radius:999px;overflow:hidden;"><div style="width:100%;height:100%;background:linear-gradient(90deg,#b8935a,#1b7f3a);"></div></div>';
    } else {
      el.innerHTML = '<div style="font-size:13px;color:#333;margin-bottom:6px;">You\'re <strong style="color:#b8935a;">' + window.fmt(remaining) + '</strong> away from <strong>FREE Shipping 🚚</strong></div><div style="background:#e3e3e8;height:8px;border-radius:999px;overflow:hidden;"><div style="width:' + pct.toFixed(0) + '%;height:100%;background:#b8935a;"></div></div>';
    }
  }

  function renderCart(){
    var ids = Object.keys(cart);
    var countBadge = document.getElementById('cartCount');
    var totalQty = ids.reduce(function(s,id){ return s+cart[id]; },0);
    if(countBadge){ countBadge.hidden = totalQty === 0; countBadge.textContent = totalQty; }
    var mcartBadge = document.getElementById('mnavCartBadge');
    if (mcartBadge) { mcartBadge.hidden = totalQty === 0; mcartBadge.textContent = totalQty; }

    var itemsEl = document.getElementById('drawerItems');
    if(itemsEl){
      if (ids.length === 0){ itemsEl.innerHTML = '<div class="empty-msg" style="text-align:center;padding:30px 10px;color:#888;">Your bag is empty.<br>Add a fragrance to get started.</div>'; }
      else {
        itemsEl.innerHTML = ids.map(function(id) {
          var p = window.state.byId[id]; if (!p) return '';
          var qty = cart[id];
          return '<div class="line-item" style="display:flex;gap:12px;margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid #f0f0f2;"><div class="thumb" style="width:60px;height:60px;flex-shrink:0;background:#faf6ee;border-radius:6px;display:flex;align-items:center;justify-content:center;overflow:hidden;"><img src="' + p.image + '" alt="" style="max-width:100%;max-height:100%;object-fit:contain;" onerror="this.style.display=\'none\'"></div><div style="flex-grow:1;"><h4 style="margin:0 0 2px;font-size:13px;color:#1d1d1f;line-height:1.3;">' + p.name + '</h4><div class="lb" style="font-size:11px;color:#888;margin-bottom:6px;">' + p.brand + '</div><div class="qty-row" style="display:flex;align-items:center;gap:8px;"><button class="qty-btn" data-act="minus" data-id="' + id + '" style="width:24px;height:24px;border:1px solid #d2d2d7;background:#fff;border-radius:4px;cursor:pointer;">–</button><span style="font-size:13px;font-weight:600;">' + qty + '</span><button class="qty-btn" data-act="plus" data-id="' + id + '" style="width:24px;height:24px;border:1px solid #d2d2d7;background:#fff;border-radius:4px;cursor:pointer;">+</button><button class="remove-link" data-id="' + id + '" style="margin-left:8px;background:none;border:none;color:#999;font-size:11px;text-decoration:underline;cursor:pointer;">Remove</button></div></div><div class="line-price" style="font-weight:700;font-size:14px;color:#1d1d1f;">' + window.fmt(p.price*qty) + '</div></div>';
        }).join('');
        itemsEl.querySelectorAll('.qty-btn').forEach(function(btn) { btn.addEventListener('click', function() { changeQty(btn.getAttribute('data-id'), btn.getAttribute('data-act')==='plus'?1:-1); }); });
        itemsEl.querySelectorAll('.remove-link').forEach(function(btn) { btn.addEventListener('click', function() { removeItem(btn.getAttribute('data-id')); }); });
      }
    }
    var subtotal = cartSubtotal();
    var shipping = computeShipping(subtotal);
    var discount = computeDiscount(subtotal);
    var total = Math.max(0, +(subtotal + shipping - discount).toFixed(2));
    renderShipProgress(subtotal);

    if(document.getElementById('sumSubtotal')) document.getElementById('sumSubtotal').textContent = window.fmt(subtotal);
    if(document.getElementById('sumShipping')) document.getElementById('sumShipping').textContent = shipping === 0 ? 'Free' : window.fmt(shipping);
    if(document.getElementById('sumDiscountRow')) document.getElementById('sumDiscountRow').style.display = discount > 0 ? 'flex' : 'none';
    if(document.getElementById('sumDiscount')) document.getElementById('sumDiscount').textContent = '-' + window.fmt(discount);
    if(document.getElementById('sumTotal')) document.getElementById('sumTotal').textContent = window.fmt(total);

    window.dispatchEvent(new CustomEvent('rang:cart-updated', {
      detail: { cart: cart, subtotal: subtotal, shipping: shipping, discount: discount, total: total, totalCents: Math.round(total * 100) }
    }));
  }

  var drawer = document.getElementById('drawer');
  var overlay = document.getElementById('overlay');

  function openDrawer(){ 
    if(drawer) drawer.classList.add('open'); 
    if(overlay) overlay.classList.add('open'); 
    try { trackEvent('view_cart', {}); } catch(e){}
    if (window.loadPayPalSDK) {
      window.loadPayPalSDK(function() {
        try { if (window.renderPayPalButtons) window.renderPayPalButtons(); } catch(e){}
      });
    }
    window.dispatchEvent(new CustomEvent('rang:drawer-opened'));
  }

  function closeDrawer(){ 
    if(drawer) drawer.classList.remove('open'); 
    if(overlay) overlay.classList.remove('open'); 
    window.dispatchEvent(new CustomEvent('rang:drawer-closed'));
  }

  var cTog = document.getElementById('cartToggle');
  if(cTog) cTog.addEventListener('click', openDrawer);
  var cDraw = document.getElementById('closeDrawer');
  if(cDraw) cDraw.addEventListener('click', closeDrawer);
  if(overlay) overlay.addEventListener('click', closeDrawer);

  function applyPromoCode(code) {
    var promo = PROMO_CODES[String(code || '').toUpperCase().trim()];
    if (!promo) return false;
    window.state.promo = Object.assign({}, promo, { code: String(code).toUpperCase() });
    renderCart();
    return true;
  }
  var promoInput = document.getElementById('promoInput');
  var promoApplyBtn = document.getElementById('promoApply');
  if (promoApplyBtn && promoInput) {
    promoApplyBtn.addEventListener('click', function() {
      var code = promoInput.value;
      var msg = document.getElementById('promoMsg');
      if (applyPromoCode(code)) { if (msg) { msg.style.color = '#1b7f3a'; msg.textContent = '✓ ' + window.state.promo.label + ' applied'; } }
      else { if (msg) { msg.style.color = '#b00020'; msg.textContent = 'Invalid promo code'; } }
    });
  }

  function generateOrderId(){
    var d = new Date();
    var dateStr = d.getFullYear().toString() + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0');
    var orders = [];
    try { orders = JSON.parse(localStorage.getItem('rangoutlet_orders') || '[]'); } catch(e){}
    var todayCount = orders.filter(function(o) { return o.orderId && o.orderId.includes(dateStr); }).length;
    return 'RO-' + dateStr + '-' + String(todayCount+1).padStart(3,'0');
  }

  function saveOrder(orderData){
    try { var orders = JSON.parse(localStorage.getItem('rangoutlet_orders') || '[]'); orders.unshift(orderData); localStorage.setItem('rangoutlet_orders', JSON.stringify(orders)); } catch(e){}
    if (ORDER_WEBHOOK_URL){
      fetch(ORDER_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(orderData) })
      .then(function(res) { return res.json(); }).then(function(data) { console.log('✓ Order logged:', data); }).catch(function(e) { console.warn('Order save failed:', e); });
    }
  }

  // ---------------- GROWTH & UX ENGINES ----------------
  function submitNewsletterEmail(email, source) {
    return fetch(NEWSLETTER_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, source: source || window.location.pathname || '/', subscribedAt: new Date().toISOString() }) })
      .then(function(res) { return res.json().catch(function() { return {}; }).then(function(data) { return { ok: res.ok, status: res.status, data: data }; }); });
  }

  function initNewsletterForm() {
    var form = document.getElementById('newsletterForm');
    if (!form) return;
    var input = form.querySelector('input[type="email"]');
    var btn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      var email = (input.value || '').trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast('Please enter a valid email address'); return; }
      var originalText = btn.textContent;
      btn.disabled = true; btn.textContent = 'Saving...';
      submitNewsletterEmail(email, window.location.pathname || '/')
        .then(function(r) {
          if (r.ok) { toast('You\'re on the list! ✓'); input.value = ''; localStorage.setItem('rangoutlet_known_email', email); }
          else if (r.status === 409) { toast('You\'re already subscribed!'); input.value = ''; }
          else { toast('Something went wrong — try again'); }
        })
        .catch(function() { toast('Network error — please try again'); })
        .finally(function() { btn.disabled = false; btn.textContent = originalText; });
    });
  }

  function initExitIntentPopup() {
    var SEEN_KEY = 'rangoutlet_exit_popup_seen';
    if (localStorage.getItem(SEEN_KEY)) return;
    var overlayEl = document.getElementById('exitIntentOverlay');
    if (!overlayEl) return;
    function show() {
      if (overlayEl.dataset.shown === '1') return;
      overlayEl.dataset.shown = '1';
      overlayEl.style.display = 'flex';
      overlayEl.innerHTML = '<div style="background:#fff;border-radius:16px;max-width:460px;width:100%;padding:34px 28px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.3);text-align:center;"><button id="eiClose" style="position:absolute;top:12px;right:14px;background:none;border:0;font-size:22px;cursor:pointer;color:#999;">✕</button><div style="font-size:40px;margin-bottom:8px;">🎁</div><h2 style="margin:0 0 8px;font-size:1.6em;color:#1d1d1f;">Wait! Get 10% OFF</h2><p style="margin:0 0 18px;color:#666;font-size:15px;">Join our outlet alerts and we\'ll send a one-time <strong>10% off</strong> code to your inbox.</p><form id="eiForm" style="display:flex;gap:8px;flex-direction:column;"><input id="eiEmail" type="email" placeholder="you@email.com" required style="padding:12px 14px;border:1px solid #d2d2d7;border-radius:10px;font-size:15px;"><button type="submit" style="padding:13px;background:#b8935a;color:#fff;border:0;border-radius:10px;font-weight:700;cursor:pointer;font-size:15px;">Claim 10% Off</button></form><div id="eiMsg" style="margin-top:10px;font-size:13px;min-height:18px;"></div></div>';
      var closeFn = function() { overlayEl.style.display = 'none'; localStorage.setItem(SEEN_KEY, '1'); };
      document.getElementById('eiClose').addEventListener('click', closeFn);
      overlayEl.addEventListener('click', function(e) { if (e.target === overlayEl) closeFn(); });
      document.getElementById('eiForm').addEventListener('submit', function(e) {
        e.preventDefault();
        var email = document.getElementById('eiEmail').value.trim().toLowerCase();
        var msgEl = document.getElementById('eiMsg');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msgEl.style.color = '#b00020'; msgEl.textContent = 'Please enter a valid email.'; return; }
        msgEl.style.color = '#666'; msgEl.textContent = 'Saving...';
        submitNewsletterEmail(email, 'exit-intent')
          .then(function(r) {
            if (r.ok || r.status === 409) {
              applyPromoCode('WELCOME10');
              msgEl.style.color = '#1b7f3a';
              msgEl.innerHTML = '✓ Code <strong>WELCOME10</strong> applied!';
              localStorage.setItem('rangoutlet_known_email', email);
              setTimeout(function() { closeFn(); toast('WELCOME10 applied — enjoy 10% off! 🎉'); }, 1400);
            } else { msgEl.style.color = '#b00020'; msgEl.textContent = 'Try again'; }
          })
          .catch(function() { msgEl.style.color = '#b00020'; msgEl.textContent = 'Network error'; });
      });
    }
    document.addEventListener('mouseout', function(e) { if (!e.toElement && !e.relatedTarget && e.clientY <= 10) show(); });
    setTimeout(function() { if (document.visibilityState === 'visible') show(); }, 60000);
  }

  var deferredInstallPrompt = null;
  function initPWA() {
    if ('serviceWorker' in navigator) { navigator.serviceWorker.register('/sw.js').catch(function() {}); }
    var promptEl = document.getElementById('pwaPrompt');
    if (!promptEl) return;
    var SEEN_KEY = 'rangoutlet_pwa_prompt_seen';
    if (localStorage.getItem(SEEN_KEY)) return;
    window.addEventListener('beforeinstallprompt', function(e) {
      e.preventDefault(); deferredInstallPrompt = e;
      setTimeout(function() { promptEl.style.display = 'flex'; }, 15000);
    });
    var installBtn = document.getElementById('pwaInstallBtn');
    var closeBtn = document.getElementById('pwaCloseBtn');
    if (installBtn) installBtn.addEventListener('click', function() {
      if (!deferredInstallPrompt) { promptEl.style.display = 'none'; return; }
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then(function() {
        promptEl.style.display = 'none';
        localStorage.setItem(SEEN_KEY, '1');
        deferredInstallPrompt = null;
      });
    });
    if (closeBtn) closeBtn.addEventListener('click', function() { promptEl.style.display = 'none'; localStorage.setItem(SEEN_KEY, '1'); });
  }

  function initMobileNav() {
    var mnavSearch = document.getElementById('mnavSearch');
    var mnavCart = document.getElementById('mnavCart');
    if (mnavSearch) mnavSearch.addEventListener('click', function() {
      var searchPanel = document.getElementById('searchPanel');
      var searchToggle = document.getElementById('searchToggle');
      if (searchPanel) {
        searchPanel.classList.toggle('open');
        if (searchToggle) searchToggle.setAttribute('aria-expanded', searchPanel.classList.contains('open'));
        var input = document.getElementById('navSearchInput');
        if (input) input.focus();
      }
    });
    if (mnavCart) mnavCart.addEventListener('click', openDrawer);
    updateMobileNavActive();
  }

  function updateMobileNavActive() {
    var path = window.location.pathname;
    document.querySelectorAll('.mnav-item').forEach(function(item) {
      item.classList.remove('active');
      var nav = item.getAttribute('data-nav');
      if (nav === 'home' && path === '/') item.classList.add('active');
      else if (nav === 'shop' && path.startsWith('/shop')) item.classList.add('active');
      else if (nav === 'wishlist' && path === '/wishlist') item.classList.add('active');
    });
  }

  // ---------------- SEARCH ENGINE ----------------
  var searchToggle = document.getElementById('searchToggle');
  var searchPanel = document.getElementById('searchPanel');
  var navSearchInput = document.getElementById('navSearchInput');

  if (searchToggle && searchPanel) {
    searchToggle.addEventListener('click', function(e) { e.stopPropagation(); var isOpen = searchPanel.classList.toggle('open'); searchToggle.setAttribute('aria-expanded', isOpen); if (isOpen && navSearchInput) navSearchInput.focus(); });
    document.addEventListener('click', function(e) { if (!searchPanel.contains(e.target) && !searchToggle.contains(e.target)) { searchPanel.classList.remove('open'); if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false'); } });
  }

  if (navSearchInput) {
    navSearchInput.addEventListener('focus', function() { if (!window.catalogLoaded) window.loadCatalog(); });
    navSearchInput.addEventListener('input', function(e) {
      if (!window.catalogLoaded) window.loadCatalog();
      var query = e.target.value.trim().toLowerCase();
      var resultsBox = document.getElementById('navSearchResults');
      if (!resultsBox && searchPanel) { resultsBox = document.createElement('div'); resultsBox.id = 'navSearchResults'; resultsBox.className = 'search-results-dropdown'; searchPanel.appendChild(resultsBox); }
      if (!query || query.length < 2) { if (resultsBox) resultsBox.style.display = 'none'; return; }
      var matches = (window.state.all || []).filter(function(p) { return p.name.toLowerCase().includes(query) || p.brand.toLowerCase().includes(query); }).slice(0, 6);
      if (matches.length === 0) resultsBox.innerHTML = '<div class="search-no-res">No fragrances found for "' + query + '"</div>';
      else resultsBox.innerHTML = matches.map(function(p) { return '<div class="search-res-item" onclick="window.__goProduct(\'' + (p.slug || p.id) + '\')"><img src="' + p.image + '" alt="' + p.name + '" onerror="this.style.display=\'none\'"><div style="flex-grow:1;"><div class="s-brand">' + p.brand + '</div><div class="s-name">' + p.name + ' ' + (p.size || '') + '</div></div><div class="s-price">$' + p.price.toFixed(2) + '</div></div>'; }).join('');
      resultsBox.style.display = 'block';
    });
    navSearchInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        var q = navSearchInput.value.trim();
        if (q) {
          if (!window.catalogLoaded) window.loadCatalog();
          window.state.shop.query = q; window.state.shop.visibleCount = PAGE_SIZE;
          if (searchPanel) searchPanel.classList.remove('open');
          var resBox = document.getElementById('navSearchResults'); if (resBox) resBox.style.display = 'none';
          go('/shop'); populateShopFilters(); renderShop();
        }
      }
    });
  }

  window.__goProduct = function(slug) {
    if (searchPanel) searchPanel.classList.remove('open');
    var resBox = document.getElementById('navSearchResults'); if (resBox) resBox.style.display = 'none';
    go('/products/' + slug);
  };

  // ---------------- ROUTER ----------------
  function showView(name){
    if (name !== 'product' && window.clearProductSchema) window.clearProductSchema();
    if (name !== 'guides' && name !== 'guide-detail' && window.clearGuideSchema) window.clearGuideSchema();
    if (name !== 'brand' && window.clearBrandSchema) window.clearBrandSchema();
    VIEWS.forEach(function(v) { var el = document.getElementById('view-'+v); if(el) el.hidden = (v !== name); });
    window.scrollTo(0,0);
    updateMobileNavActive();
  }

  function show404(){ showView('notfound'); }

  async function route() {
    var path = window.location.pathname;
    var parts = path.split('/').filter(Boolean);
    try { trackEvent('page_view', { page_path: path }); } catch(e){}

    if (parts.length === 0) { 
      showView('home'); 
      renderHome(); 
    }
    else if (parts[0] === 'shop') { 
      var catPath = parts[1] || '';
      window.state.shop.category = PATH_CATEGORY[catPath] || ''; 
      window.state.shop.visibleCount = PAGE_SIZE;
      showView('shop'); 
      populateShopFilters(); 
      renderShop(); 
      observeFades();
    }
    else if (parts[0] === 'brand' && parts[1]) {
      window.state.brand = { slug: parts[1], notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', visibleCount: PAGE_SIZE };
      showView('brand'); 
      renderBrandHub(parts[1]); 
      observeFades();
    }
    else if (parts[0] === 'products' && parts[1]) {
      showView('product');
      if ((!window.ALL_PRODUCTS || window.ALL_PRODUCTS.length < 50) && typeof window.loadCatalog === 'function') {
        await window.loadCatalog();
      }
      renderProductDetail(parts[1]);
    }
    else if (parts[0] === 'guides') { 
      if (parts[1]) { renderGuideDetail(parts[1]); showView('guide-detail'); } 
      else { renderGuidesIndex(); showView('guides'); } 
    }
    else if (parts[0] === 'about-us') { showView('about'); }
    else if (parts[0] === 'faq') { showView('faq'); }
    else if (parts[0] === 'wishlist') { showView('wishlist'); renderWishlistPage(); }
    else if (parts[0] === 'track-order') { showView('track'); }
    else if (parts[0] === 'privacy') { showView('privacy'); }
    else if (parts[0] === 'terms') { showView('terms'); }
    else if (parts[0] === 'shipping-and-returns') { showView('shipping-returns'); }
    else { show404(); }

    if (window.initCollectionSEO) window.initCollectionSEO();
  }

  function go(path){
    if (window.location.pathname !== path){ window.history.pushState({}, '', path); }
    route();
  }

  document.addEventListener('click', function(e) {
    var a = e.target.closest('a[href]'); if (!a) return;
    var href = a.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//')) return;
    if (a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); go(href);
  });

  window.addEventListener('popstate', route);

  // Attach API Bridge for Checkout Gateways & External Scripts
  window.go = go;
  window.route = route;
  window.handleRoute = route;
  window.openDrawer = openDrawer;
  window.closeDrawer = closeDrawer;
  window.addToCart = addToCart;
  window.renderCart = renderCart;

  window.RangOutlet = {
    getCart: function() { return cart; },
    getCartTotals: function() {
      var subtotal = cartSubtotal();
      var shipping = computeShipping(subtotal);
      var discount = computeDiscount(subtotal);
      var total = Math.max(0, +(subtotal + shipping - discount).toFixed(2));
      return { subtotal: subtotal, shipping: shipping, discount: discount, total: total, totalCents: Math.round(total * 100), promo: window.state.promo };
    },
    getCartItemsList: function() {
      return Object.keys(cart).map(function(id) {
        var p = window.state.byId[id] || {};
        return { id: id, name: p.name || 'Fragrance', brand: p.brand || 'RangOutlet', size: p.size || '', quantity: cart[id], price: p.price || 0, cost: p.cost || 0, lineTotal: +((p.price || 0) * cart[id]).toFixed(2) };
      });
    },
    clearCart: function() { cart = {}; saveCart(); renderCart(); },
    saveOrder: saveOrder,
    generateOrderId: generateOrderId,
    trackEvent: trackEvent,
    applyPromoCode: applyPromoCode,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    toast: toast
  };

  // Immediate Boot Sequence
  try { route(); } catch(e){}
  try { renderCart(); } catch(e){}
  if (window.renderWishBadge) window.renderWishBadge();
  try { initMobileNav(); } catch(e){}
  try { initNewsletterForm(); } catch(e){}

  // Scheduled Catalog Load
  function scheduleCatalogLoad() {
    if (window.location.pathname.startsWith('/products/') || window.location.search.includes('p=')) {
      if (window.loadCatalog) window.loadCatalog();
    } else {
      setTimeout(function() { if (window.loadCatalog) window.loadCatalog(); }, 5000);
    }
  }

  ['touchstart', 'scroll', 'click'].forEach(function(evt) {
    window.addEventListener(evt, function() { if (window.loadCatalog) window.loadCatalog(); }, { once: true, passive: true });
  });

  if (document.readyState === 'complete') scheduleCatalogLoad();
  else window.addEventListener('load', scheduleCatalogLoad);

  window.addEventListener('load', function() {
    setTimeout(function() {
      try { initExitIntentPopup(); } catch(e){}
      try { initPWA(); } catch(e){}
    }, 5000);
  });

})();
