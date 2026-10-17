/* catalog-v2.js - Global Catalog State, Card Generation, & Grid Renderers */

(function() {
  window.state = window.state || {
    all: [],
    category: 'all',
    search: '',
    sort: 'featured',
    brand: '',
    priceRange: 'all'
  };

  window.FREE_SHIP_THRESHOLD = 50;
  window.FLAT_SHIPPING = 5.99;

  window.getScaledPrice = function(price) {
    var p = parseFloat(price) || 0;
    if (p <= 0) return 0;
    if (p < 30) {
      return Math.round(p * 1.5 * 100) / 100;
    } else {
      return Math.round(p * 1.35 * 100) / 100;
    }
  };

  window.escapeHtml = function(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  window.handleImgError = function(img) {
    if (!img) return;
    img.onerror = null;
    img.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect width='100%25' height='100%25' fill='%23f5f5f7'/%3E%3Ctext x='50%25' y='50%25' fill='%2386868b' font-family='sans-serif' font-size='14' text-anchor='middle' dy='.3em'%3ENo Image%3C/text%3E%3C/svg%3E";
  };

  window.addToCartById = function(id) {
    if (!id || !window.state || !window.state.all) return;
    var prod = window.state.all.find(function(item) { return String(item.id) === String(id); });
    if (prod && typeof window.addToCart === 'function') {
      window.addToCart(prod);
    }
  };

  window.productCard = function(p) {
    if (!p) return '';
    var rawImg = (p.images && p.images[0]) ? p.images[0] : (p.image || '');
    var img = window.escapeHtml(rawImg);
    var ratingInfo = typeof window.getRatingAndReviews === 'function' ? window.getRatingAndReviews(p) : { rating: 4.5, count: 247 };
    var stars = typeof window.renderStars === 'function' ? window.renderStars(ratingInfo.rating) : '★★★★★';
    var originalPrice = parseFloat(p.price) || 0;
    var price = typeof window.getScaledPrice === 'function' ? window.getScaledPrice(originalPrice) : originalPrice;
    var formattedPrice = price ? '$' + price.toFixed(2) : '$0.00';
    var brandName = window.escapeHtml(p.brand || 'Designer');
    var prodName = window.escapeHtml(p.name || 'Fragrance Product');
    var prodId = window.escapeHtml(String(p.id || ''));

    return '<div class="product-card" data-id="' + prodId + '">' +
      '<div class="p-img-wrap">' +
        '<a href="/product/' + prodId + '" onclick="event.preventDefault(); go(\'/product/' + prodId + '\');">' +
          '<img src="' + img + '" alt="' + prodName + '" loading="lazy" onerror="handleImgError(this)">' +
        '</a>' +
        '<button class="p-wish-btn" onclick="event.stopPropagation(); window.toggleWishlist && window.toggleWishlist(\'' + prodId + '\');" aria-label="Add to Wishlist">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>' +
        '</button>' +
      '</div>' +
      '<div class="p-details">' +
        '<div class="p-brand">' + brandName + '</div>' +
        '<h3 class="p-title"><a href="/product/' + prodId + '" onclick="event.preventDefault(); go(\'/product/' + prodId + '\');">' + prodName + '</a></h3>' +
        '<div class="p-rating">' +
          '<span class="stars">' + stars + '</span>' +
          '<span class="rating-val">' + ratingInfo.rating.toFixed(1) + '</span>' +
          '<span class="rating-count">(' + ratingInfo.count + ')</span>' +
        '</div>' +
        '<div class="p-price-row">' +
          '<span class="p-price">' + formattedPrice + '</span>' +
        '</div>' +
        '<button class="p-add-btn" data-id="' + prodId + '" onclick="event.preventDefault(); event.stopPropagation(); window.addToCartById(\'' + prodId + '\');">Add</button>' +
      '</div>' +
    '</div>';
  };

  window.wireCardEvents = function() {
    document.querySelectorAll('.p-add-btn').forEach(function(btn) {
      btn.onclick = function(e) {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        var id = this.getAttribute('data-id');
        window.addToCartById(id);
      };
    });
  };

  window.loadCatalog = async function() {
    try {
      var primaryRes = await fetch('/assets/catalog.json');
      if (primaryRes.ok) {
        var contentType = primaryRes.headers.get('content-type') || '';
        if (contentType.indexOf('application/json') !== -1 || contentType === '') {
          var data = await primaryRes.json();
          window.state.all = Array.isArray(data) ? data : (data.products || data.items || []);
        }
      }

      if (!window.state.all || window.state.all.length === 0) {
        var fallbackPaths = ['./assets/catalog.json', 'catalog.json', '/catalog.json'];
        for (var i = 0; i < fallbackPaths.length; i++) {
          try {
            var fRes = await fetch(fallbackPaths[i]);
            if (fRes.ok) {
              var text = await fRes.text();
              var trimmed = text.trim();
              if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
                var parsed = JSON.parse(trimmed);
                window.state.all = Array.isArray(parsed) ? parsed : (parsed.products || parsed.items || []);
                if (window.state.all.length > 0) break;
              }
            }
          } catch (e) {}
        }
      }

      window.renderHomeGrids();
      window.renderShop();
      window.renderWishlist();
      if (typeof window.route === 'function') window.route();
    } catch (err) {
      console.error('Error loading catalog:', err);
    }
  };

  window.renderHomeGrids = function() {
    if (!window.state || !window.state.all || window.state.all.length === 0) return;

    var featContainer = document.getElementById('featuredGrid') ||
                        document.getElementById('featuredPicks') ||
                        document.getElementById('featuredProducts') ||
                        document.querySelector('.featured-grid');

    if (featContainer) {
      var featured = window.state.all.filter(function(p) { return p.featured || p.is_featured || (parseFloat(p.rating) >= 4.7); }).slice(0, 8);
      if (featured.length === 0) featured = window.state.all.slice(0, 8);
      featContainer.innerHTML = featured.map(window.productCard).join('');
    }

    var moreContainer = document.getElementById('moreGrid') ||
                        document.getElementById('moreExploreGrid') ||
                        document.getElementById('moreToExplore') ||
                        document.querySelector('.more-grid');

    if (moreContainer) {
      var more = window.state.all.slice(8, 24);
      if (more.length === 0) more = window.state.all.slice(0, 16);
      moreContainer.innerHTML = more.map(window.productCard).join('');
    }

    window.wireCardEvents();
  };

  window.renderShop = function() {
    var container = document.getElementById('shopGrid') || document.querySelector('.shop-grid');
    if (!container) return;

    var items = (window.state.all || []).slice();

    if (window.state.category && window.state.category !== 'all') {
      var cat = window.state.category.toLowerCase();
      items = items.filter(function(p) {
        var pCat = (p.category || '').toLowerCase();
        var pTags = Array.isArray(p.tags) ? p.tags.join(' ').toLowerCase() : '';
        var pName = (p.name || '').toLowerCase();
        return pCat.indexOf(cat) !== -1 || pTags.indexOf(cat) !== -1 || pName.indexOf(cat) !== -1;
      });
    }

    if (window.state.search) {
      var q = window.state.search.toLowerCase();
      items = items.filter(function(p) {
        return (p.name || '').toLowerCase().indexOf(q) !== -1 ||
               (p.brand || '').toLowerCase().indexOf(q) !== -1 ||
               (p.description || '').toLowerCase().indexOf(q) !== -1;
      });
    }

    if (window.state.brand) {
      var b = window.state.brand.toLowerCase();
      items = items.filter(function(p) {
        return (p.brand || '').toLowerCase() === b;
      });
    }

    if (window.state.priceRange && window.state.priceRange !== 'all') {
      items = items.filter(function(p) {
        var price = typeof window.getScaledPrice === 'function' ? window.getScaledPrice(p.price) : (p.price || 0);
        if (window.state.priceRange === 'under25') return price < 25;
        if (window.state.priceRange === '25to50') return price >= 25 && price <= 50;
        if (window.state.priceRange === '50to100') return price > 50 && price <= 100;
        if (window.state.priceRange === 'over100') return price > 100;
        return true;
      });
    }

    if (window.state.sort === 'price-low') {
      items.sort(function(a, b) {
        var pa = typeof window.getScaledPrice === 'function' ? window.getScaledPrice(a.price) : a.price;
        var pb = typeof window.getScaledPrice === 'function' ? window.getScaledPrice(b.price) : b.price;
        return pa - pb;
      });
    } else if (window.state.sort === 'price-high') {
      items.sort(function(a, b) {
        var pa = typeof window.getScaledPrice === 'function' ? window.getScaledPrice(a.price) : a.price;
        var pb = typeof window.getScaledPrice === 'function' ? window.getScaledPrice(b.price) : b.price;
        return pb - pa;
      });
    } else if (window.state.sort === 'rating') {
      items.sort(function(a, b) {
        var ra = typeof window.getRatingAndReviews === 'function' ? window.getRatingAndReviews(a).rating : 0;
        var rb = typeof window.getRatingAndReviews === 'function' ? window.getRatingAndReviews(b).rating : 0;
        return rb - ra;
      });
    }

    var countEl = document.getElementById('shopCount');
    if (countEl) countEl.textContent = items.length + ' products';

    if (items.length === 0) {
      container.innerHTML = '<div class="no-results"><h3>No products found</h3><p>Try adjusting your search or filter options.</p></div>';
    } else {
      container.innerHTML = items.map(window.productCard).join('');
    }

    window.wireCardEvents();
  };

  window.renderWishlist = function() {
    var container = document.getElementById('wishlistGrid') || document.querySelector('.wishlist-grid');
    if (!container) return;

    var wishlistIds = [];
    try {
      wishlistIds = JSON.parse(localStorage.getItem('rangoutlet_wishlist') || '[]');
    } catch (e) {
      wishlistIds = [];
    }

    if (wishlistIds.length === 0) {
      container.innerHTML = '<div class="empty-wishlist"><p>Your wishlist is currently empty.</p><a href="/shop" onclick="event.preventDefault(); go(\'/shop\');" class="btn btn-primary">Browse Catalog</a></div>';
      return;
    }

    var items = (window.state.all || []).filter(function(p) {
      return wishlistIds.indexOf(String(p.id)) > -1;
    });

    if (items.length === 0) {
      container.innerHTML = '<div class="empty-wishlist"><p>No matching wishlist items found.</p></div>';
    } else {
      container.innerHTML = items.map(window.productCard).join('');
      window.wireCardEvents();
    }
  };

  window.toggleWishlist = function(id) {
    if (!id) return;
    var wishlistIds = [];
    try {
      wishlistIds = JSON.parse(localStorage.getItem('rangoutlet_wishlist') || '[]');
    } catch (e) {
      wishlistIds = [];
    }

    var idx = wishlistIds.indexOf(String(id));
    if (idx > -1) {
      wishlistIds.splice(idx, 1);
    } else {
      wishlistIds.push(String(id));
    }

    try {
      localStorage.setItem('rangoutlet_wishlist', JSON.stringify(wishlistIds));
    } catch (e) {}

    var countEl = document.getElementById('wishlistCount') || document.querySelector('.wishlist-count');
    if (countEl) countEl.textContent = wishlistIds.length;

    window.renderWishlist();
  };
})();
