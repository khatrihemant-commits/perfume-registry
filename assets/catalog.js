/**
 * RangOutlet - Catalog & Product Engine (assets/catalog.js)
 * Multi-path JSON loader, 35%+ margin enforcement, product cards & search lookup.
 */
(function (window) {
  'use strict';

  // Global State Initializer
  window.state = window.state || {
    all: [],
    byId: {},
    bySlug: {},
    shop: { category: '', search: '', query: '', notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', visibleCount: 24 },
    brand: { slug: '', notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', visibleCount: 24 },
    promo: null
  };

  window.ALL_PRODUCTS = window.ALL_PRODUCTS || [];
  window.catalogLoaded = false;
  var catalogLoadingPromise = null;

  // Currency Formatter Helper
  function fmt(val) {
    var n = parseFloat(val) || 0;
    return '$' + n.toFixed(2);
  }
  window.fmt = fmt;

  // Minimum Profit Margin Enforcement (35%+ minimum)
  function enforceProfitMargin(p) {
    var cost = parseFloat(p.cost != null ? p.cost : p.price_cost);
    var price = parseFloat(p.price);

    if (!isNaN(cost) && cost > 0) {
      var minMargin = 0.35;
      if (cost < 20) minMargin = 0.50;
      else if (cost < 30) minMargin = 0.42;

      var minPrice = cost / (1 - minMargin);
      if (isNaN(price) || price < minPrice) {
        price = minPrice;
      }
    }

    p.price = Math.ceil(price) - 0.01;
    if (isNaN(p.price) || p.price <= 0) p.price = 29.99;
    return p;
  }
  window.enforceProfitMargin = enforceProfitMargin;

  // Multi-Path Catalog Loader
  function loadCatalog() {
    if (window.catalogLoaded && window.ALL_PRODUCTS.length > 0) {
      return Promise.resolve(window.ALL_PRODUCTS);
    }
    if (catalogLoadingPromise) return catalogLoadingPromise;

    var paths = ['/products.json', '/catalog.json', '/assets/products.json'];

    catalogLoadingPromise = new Promise(function(resolve) {
      function tryPath(index) {
        if (index >= paths.length) {
          console.warn('Unable to load catalog from JSON paths.');
          window.catalogLoaded = true;
          resolve([]);
          return;
        }

        fetch(paths[index])
          .then(function(res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
          })
          .then(function(data) {
            var list = Array.isArray(data) ? data : (data.products || data.items || []);
            if (!list || list.length === 0) {
              tryPath(index + 1);
              return;
            }

            list = list.map(function(raw) {
              var p = Object.assign({}, raw);
              p.id = String(p.id || p.sku || '');
              p.slug = p.slug || (p.name ? p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : p.id);
              enforceProfitMargin(p);

              if (window.getRatingAndReviews) {
                window.getRatingAndReviews(p);
              }
              return p;
            });

            window.ALL_PRODUCTS = list;
            window.state.all = list;
            window.state.byId = {};
            window.state.bySlug = {};

            list.forEach(function(p) {
              window.state.byId[p.id] = p;
              window.state.bySlug[p.slug] = p;
            });

            window.catalogLoaded = true;
            console.log('✓ Catalog loaded:', list.length, 'products.');

            window.dispatchEvent(new CustomEvent('rang:catalog-loaded', { detail: { products: list } }));
            resolve(list);
          })
          .catch(function() { tryPath(index + 1); });
      }

      tryPath(0);
    });

    return catalogLoadingPromise;
  }

  // Smart Multi-Pass Product Lookup Engine
  function findProductBySlugOrId(targetSlug) {
    if (!targetSlug) return null;
    var clean = String(targetSlug).toLowerCase().trim().replace(/\/+$/, '').replace(/^.*\/products\//, '');
    var catalog = (window.state && window.state.all && window.state.all.length) ? window.state.all : window.ALL_PRODUCTS;

    if (!catalog || !catalog.length) return null;

    // Pass 1: Direct Match
    var found = catalog.find(function(p) {
      return String(p.slug || '').toLowerCase() === clean || String(p.id || '').toLowerCase() === clean;
    });
    if (found) return found;

    // Pass 2: Deduplicated Brand Slug Match
    var deduped = clean.split('-').filter(function(w, i, a) { return i === 0 || w !== a[i - 1]; }).join('-');
    found = catalog.find(function(p) {
      return p.slug && (p.slug.toLowerCase() === deduped || deduped.includes(p.slug.toLowerCase()));
    });
    if (found) return found;

    // Pass 3: ID Suffix Match
    var parts = clean.split('-');
    var possibleId = parts[parts.length - 1];
    if (possibleId && !isNaN(possibleId)) {
      found = catalog.find(function(p) { return String(p.id) === possibleId; });
      if (found) return found;
    }

    // Pass 4: Token Keyword & Size Matching
    var stopWords = ['products', 'by', 'for', 'men', 'women', 'cologne', 'perfume', 'eau', 'de', 'toilette', 'parfum', 'spray', 'oz', 'ml'];
    var tokens = clean.split(/[-_\s]+/).filter(function(t) { return t.length > 1 && !stopWords.includes(t); });
    if (tokens.length >= 2) {
      var bestScore = 0;
      var bestP = null;
      catalog.forEach(function(p) {
        var targetStr = (p.brand || '' + ' ' + p.name || '' + ' ' + p.size || '' + ' ' + p.slug || '').toLowerCase();
        var score = tokens.filter(function(tok) { return targetStr.includes(tok); }).length;
        if (score > bestScore) { bestScore = score; bestP = p; }
      });
      if (bestScore >= Math.min(2, tokens.length)) return bestP;
    }

    // Pass 5: Fuzzy Clean Match
    var cleanTarget = clean.replace(/[^a-z0-9]/g, '');
    return catalog.find(function(p) {
      var pBrand = String(p.brand || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      var pName = String(p.name || p.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      var combined = pBrand + pName;
      return combined.includes(cleanTarget) || cleanTarget.includes(combined) || cleanTarget.includes(pName);
    });
  }

  // Fallback Product Card Image Generator
  window.__svgPh = function() {
    return '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#faf6ee;color:#b8935a;font-weight:700;font-size:12px;">RangOutlet</div>';
  };

  // Wishlist Helpers
  var wishlist = [];
  try { wishlist = JSON.parse(localStorage.getItem('rangoutlet_wishlist') || '[]'); } catch(e){}

  function isWished(id) { return wishlist.includes(String(id)); }
  function toggleWish(id) {
    var sId = String(id);
    if (isWished(sId)) { wishlist = wishlist.filter(function(x) { return x !== sId; }); }
    else { wishlist.push(sId); }
    try { localStorage.setItem('rangoutlet_wishlist', JSON.stringify(wishlist)); } catch(e){}
    renderWishBadge();
  }
  function renderWishBadge() {
    var b = document.getElementById('wishlistCount');
    if (b) { b.hidden = wishlist.length === 0; b.textContent = wishlist.length; }
  }

  // Product Card UI Component
  function productCard(p, isPriority) {
    if (!p) return '';
    var rr = window.getRatingAndReviews ? window.getRatingAndReviews(p) : { rating: "4.8", reviews: "127" };
    var starsHtml = window.renderStarsHtml ? window.renderStarsHtml(rr.rating) : '★★★★★';

    var imgSrc = p.image || '';
    if (imgSrc.startsWith('//')) imgSrc = 'https:' + imgSrc;

    var activeWished = isWished(p.id);

    return [
      '<article class="card product-card fade-in" data-id="', p.id, '" data-slug="', p.slug, '">',
        '<div class="card-thumb" onclick="window.go(\'/products/', p.slug || p.id, '\')">',
          '<img src="', imgSrc, '" alt="', p.brand || '', ' ', p.name || '', '" loading="', isPriority ? 'eager' : 'lazy', '" onerror="this.onerror=null; this.src=\'https://img.fragrancex.com/images/products/sku/large/', p.id, '.jpg\'; this.onerror=function(){this.parentElement.innerHTML=window.__svgPh();};">',
          '<button class="wish-btn ', activeWished ? 'active' : '', '" data-wish-id="', p.id, '" onclick="event.stopPropagation(); window.toggleWish(\'', p.id, '\'); this.classList.toggle(\'active\');" aria-label="Add to Wishlist">',
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="', activeWished ? '#b8935a' : 'none', '" stroke="', activeWished ? '#b8935a' : '#222', '" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
          '</button>',
        '</div>',
        '<div class="card-body">',
          '<div class="card-brand">', p.brand || 'Designer', '</div>',
          '<h3 class="card-title" onclick="window.go(\'/products/', p.slug || p.id, '\')">', p.name || '', '</h3>',
          '<div class="card-meta">', [p.size, p.type].filter(Boolean).join(' · '), '</div>',
          '<div class="card-rating" style="display:flex; align-items:center; gap:4px; margin:4px 0 8px; font-size:12px;">',
            starsHtml,
            '<span style="font-weight:600; color:#333;">', rr.rating, '</span>',
            '<span style="color:#888;">(', rr.reviews, ')</span>',
          '</div>',
          '<div class="card-foot">',
            '<div class="card-price">', fmt(p.price), '</div>',
            '<button class="add-btn" onclick="event.stopPropagation(); window.addToCart(\'', p.id, '\', 1); window.toast(\'Added to bag ✓\');">Add</button>',
          '</div>',
        '</div>',
      '</article>'
    ].join('');
  }

  // Attach Public API to Window
  window.loadCatalog = loadCatalog;
  window.findProductBySlugOrId = findProductBySlugOrId;
  window.productCard = productCard;
  window.wishlist = wishlist;
  window.isWished = isWished;
  window.toggleWish = toggleWish;
  window.renderWishBadge = renderWishBadge;

})(window);
