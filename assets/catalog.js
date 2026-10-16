/**
 * assets/catalog.js
 * Catalog state, 35%+ margin lock, multi-path JSON load, productCard, lookup.
 */
(function (window) {
  'use strict';

  window.state = window.state || {
    all: [],
    byId: {},
    bySlug: {},
    shop: { category: '', query: '', notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', visibleCount: 24 },
    brand: { slug: '', notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', visibleCount: 24 },
    promo: null
  };

  window.ALL_PRODUCTS = window.ALL_PRODUCTS || [];
  window.catalogLoaded = false;
  window.catalogLoading = false;

  var _loadPromise = null;
  var PAGE_SIZE = 24;
  window.PAGE_SIZE = PAGE_SIZE;

  function fmt(val) {
    var n = parseFloat(val);
    if (isNaN(n)) n = 0;
    return '$' + n.toFixed(2);
  }
  window.fmt = fmt;

  /** Min 35% margin; higher on low-ticket (FragranceX dropship). */
  function enforceProfitMargin(p) {
    var cost = parseFloat(p.cost != null ? p.cost : p.price_cost);
    var price = parseFloat(p.price);

    if (!isNaN(cost) && cost > 0) {
      var minMargin = 0.35;
      if (cost < 20) minMargin = 0.50;
      else if (cost < 30) minMargin = 0.42;

      var minPrice = cost / (1 - minMargin);
      if (isNaN(price) || price < minPrice) price = minPrice;
    }

    if (isNaN(price) || price <= 0) price = 29.99;
    // outlet-style .99
    p.price = Math.max(1, Math.ceil(price) - 0.01);
    return p;
  }
  window.enforceProfitMargin = enforceProfitMargin;

  function isRealJsonResponse(res, textOrData) {
    var ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct.indexOf('html') !== -1) return false;
    if (typeof textOrData === 'string' && /^\s*</.test(textOrData)) return false;
    return true;
  }

  /**
   * Single-flight catalog loader.
   * Tries multiple paths; rejects HTML SPA fallbacks.
   */
  function loadCatalog() {
    if (window.catalogLoaded && window.ALL_PRODUCTS && window.ALL_PRODUCTS.length > 0) {
      return Promise.resolve(window.ALL_PRODUCTS);
    }
    if (_loadPromise) return _loadPromise;

    window.catalogLoading = true;
    var paths = ['/catalog.json', '/products.json', '/assets/catalog.json', '/assets/products.json'];

    _loadPromise = (function tryNext(i) {
      if (i >= paths.length) {
        window.catalogLoading = false;
        window.catalogLoaded = true;
        _loadPromise = null;
        console.warn('[RangOutlet] Catalog failed to load from all paths');
        return Promise.resolve([]);
      }

      return fetch(paths[i], { credentials: 'same-origin' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text().then(function (text) {
            if (!isRealJsonResponse(res, text)) throw new Error('HTML fallback');
            var data;
            try { data = JSON.parse(text); } catch (e) { throw new Error('Invalid JSON'); }
            return data;
          });
        })
        .then(function (data) {
          var list = Array.isArray(data) ? data : (data.products || data.items || data.catalog || []);
          if (!list || !list.length) throw new Error('Empty catalog');

          list = list.map(function (raw) {
            var p = Object.assign({}, raw);
            p.id = String(p.id || p.sku || '');
            if (!p.slug && p.name) {
              p.slug = String(p.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            }
            if (!p.slug) p.slug = p.id;
            enforceProfitMargin(p);
            if (typeof window.getRatingAndReviews === 'function') {
              window.getRatingAndReviews(p); // lock stars once at hydrate
            }
            return p;
          });

          window.ALL_PRODUCTS = list;
          window.state.all = list;
          window.state.byId = {};
          window.state.bySlug = {};
          list.forEach(function (p) {
            if (p.id) window.state.byId[p.id] = p;
            if (p.slug) window.state.bySlug[p.slug] = p;
          });

          window.catalogLoaded = true;
          window.catalogLoading = false;

          try {
            window.dispatchEvent(new CustomEvent('rang:catalog-loaded', { detail: { count: list.length } }));
          } catch (e) {}

          return list;
        })
        .catch(function () {
          return tryNext(i + 1);
        });
    })(0);

    // Allow retry after hard failure
    _loadPromise = _loadPromise.then(function (list) {
      if (!list || !list.length) _loadPromise = null;
      return list || [];
    });

    return _loadPromise;
  }

  function findProductBySlugOrId(targetSlug) {
    if (!targetSlug) return null;
    var clean = String(targetSlug).toLowerCase().trim()
      .replace(/\/+$/, '')
      .replace(/^.*\/products\//, '')
      .split('?')[0];

    var catalog = (window.state && window.state.all && window.state.all.length)
      ? window.state.all
      : (window.ALL_PRODUCTS || []);

    if (!catalog.length) return null;

    if (window.state.bySlug && window.state.bySlug[clean]) return window.state.bySlug[clean];
    if (window.state.byId && window.state.byId[clean]) return window.state.byId[clean];

    var found = catalog.find(function (p) {
      return String(p.slug || '').toLowerCase() === clean || String(p.id || '') === clean;
    });
    if (found) return found;

    // dedupe repeated brand tokens (Google URLs)
    var deduped = clean.split('-').filter(function (w, i, a) { return i === 0 || w !== a[i - 1]; }).join('-');
    if (deduped !== clean) {
      found = catalog.find(function (p) { return p.slug && p.slug.toLowerCase() === deduped; });
      if (found) return found;
    }

    var parts = clean.split('-');
    var possibleId = parts[parts.length - 1];
    if (possibleId && /^\d+$/.test(possibleId)) {
      found = catalog.find(function (p) { return String(p.id) === possibleId; });
      if (found) return found;
    }

    var stop = { products:1, by:1, for:1, men:1, women:1, cologne:1, perfume:1, eau:1, de:1, toilette:1, parfum:1, spray:1, oz:1, ml:1 };
    var tokens = clean.split(/[-_\s]+/).filter(function (t) { return t.length > 1 && !stop[t]; });
    if (tokens.length >= 2) {
      var best = null, bestScore = 0;
      catalog.forEach(function (p) {
        var targetStr = ((p.brand || '') + ' ' + (p.name || '') + ' ' + (p.size || '') + ' ' + (p.slug || '')).toLowerCase();
        var score = 0;
        for (var i = 0; i < tokens.length; i++) if (targetStr.indexOf(tokens[i]) !== -1) score++;
        if (score > bestScore) { bestScore = score; best = p; }
      });
      if (bestScore >= Math.min(2, tokens.length)) return best;
    }
    return null;
  }

  window.__svgPh = function () {
    return '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#faf6ee;color:#b8935a;font-weight:700;font-size:12px;">RangOutlet</div>';
  };

  function productCard(p, isPriority) {
    if (!p) return '';
    var rr = typeof window.getRatingAndReviews === 'function'
      ? window.getRatingAndReviews(p)
      : { rating: '4.8', reviews: '127' };
    var starsHtml = typeof window.renderStarsHtml === 'function'
      ? window.renderStarsHtml(rr.rating)
      : '★★★★★';

    var imgSrc = p.image || '';
    if (imgSrc.indexOf('//') === 0) imgSrc = 'https:' + imgSrc;

    var wished = typeof window.isWished === 'function' && window.isWished(p.id);
    var slug = p.slug || p.id;

    return (
      '<article class="card product-card fade-in" data-id="' + p.id + '" data-slug="' + slug + '">' +
        '<div class="card-thumb" onclick="window.go(\'/products/' + slug + '\')">' +
          '<img src="' + imgSrc + '" alt="' + (p.brand || '') + ' ' + (p.name || '') + '" ' +
            'loading="' + (isPriority ? 'eager' : 'lazy') + '" decoding="async" width="300" height="300" ' +
            'onerror="this.onerror=null;this.src=\'https://img.fragrancex.com/images/products/sku/large/' + p.id + '.jpg\';">' +
          '<button type="button" class="wish-btn' + (wished ? ' active' : '') + '" data-wish-id="' + p.id + '" ' +
            'onclick="event.stopPropagation();window.toggleWish && window.toggleWish(\'' + p.id + '\');" aria-label="Wishlist">♥</button>' +
        '</div>' +
        '<div class="card-body">' +
          '<div class="card-brand">' + (p.brand || 'Designer') + '</div>' +
          '<h3 class="card-title" onclick="window.go(\'/products/' + slug + '\')">' + (p.name || '') + '</h3>' +
          '<div class="card-meta">' + [p.size, p.type].filter(Boolean).join(' · ') + '</div>' +
          '<div class="card-rating" style="display:flex;align-items:center;gap:4px;margin:4px 0 8px;font-size:12px;">' +
            starsHtml +
            '<span style="font-weight:600;color:#333;">' + rr.rating + '</span>' +
            '<span style="color:#888;">(' + rr.reviews + ')</span>' +
          '</div>' +
          '<div class="card-foot">' +
            '<div class="card-price">' + fmt(p.price) + '</div>' +
            '<button type="button" class="add-btn" onclick="event.stopPropagation();window.addToCart(\'' + p.id + '\',1);window.toast&&window.toast(\'Added to bag ✓\');">Add</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  /** LCP-friendly schedule: instant on PDP/Google hits; delayed on home. */
  function scheduleCatalogLoad() {
    var path = window.location.pathname || '';
    if (path.indexOf('/products/') === 0 || path.indexOf('/shop') === 0 || path.indexOf('/brand/') === 0) {
      loadCatalog();
    } else {
      setTimeout(function () { loadCatalog(); }, 4000);
    }
  }

  // First interaction loads immediately (home stays fast until then)
  ['touchstart', 'scroll', 'keydown', 'click'].forEach(function (evt) {
    window.addEventListener(evt, function () { loadCatalog(); }, { once: true, passive: true });
  });

  if (document.readyState === 'complete') scheduleCatalogLoad();
  else window.addEventListener('load', scheduleCatalogLoad);

  window.loadCatalog = loadCatalog;
  window.findProductBySlugOrId = findProductBySlugOrId;
  window.productCard = productCard;
  window.scheduleCatalogLoad = scheduleCatalogLoad;

})(window);
