/* app-v2.js - Router, View Controller, Public API & DOM Initialization */

(function() {
  window.showView = function(viewId) {
    document.querySelectorAll('.view-panel').forEach(function(el) {
      el.style.display = 'none';
      el.classList.remove('active');
    });

    var target = document.getElementById('view-' + viewId) || document.getElementById(viewId);
    if (target) {
      target.style.display = 'block';
      target.classList.add('active');
    }
  };

  window.show404 = function() {
    var container = document.getElementById('mainContent') || document.querySelector('main');
    if (container) {
      container.innerHTML = '<div class="container text-center" style="padding: 80px 20px;"><h2>404 - Page Not Found</h2><p>The page or fragrance you requested does not exist.</p><a href="/shop" onclick="event.preventDefault(); go(\'/shop\');" class="btn btn-primary">Return to Shop</a></div>';
    }
  };

  window.go = function(path, e) {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    if (typeof path !== 'string') return;
    history.pushState(null, '', path);
    window.route();
  };

  window.route = function() {
    var path = window.location.pathname || '/';
    
    if (path === '/' || path === '' || path.indexOf('index.html') > -1 || path.indexOf('test-index') > -1) {
      window.showView('home');
      if (typeof window.renderHomeGrids === 'function') window.renderHomeGrids();
    } else if (path.startsWith('/shop')) {
      window.showView('shop');
      if (typeof window.renderShop === 'function') window.renderShop();
    } else if (path.startsWith('/product/')) {
      window.showView('pdp');
      var parts = path.split('/product/');
      var prodId = parts[1] ? parts[1].split('/')[0] : '';
      if (typeof window.renderPDP === 'function') window.renderPDP(prodId);
    } else if (path.startsWith('/wishlist')) {
      window.showView('wishlist');
      if (typeof window.renderWishlist === 'function') window.renderWishlist();
    } else if (path.startsWith('/guides')) {
      window.showView('guides');
    } else if (path.startsWith('/about')) {
      window.showView('about');
    } else if (path.startsWith('/checkout')) {
      window.showView('checkout');
    } else {
      window.show404();
    }
  };

  window.RangOutlet = {
    state: window.state,
    getCart: window.getCart,
    addToCart: window.addToCart,
    go: window.go,
    route: window.route
  };

  document.addEventListener('DOMContentLoaded', function() {
    // Navigation routing listeners
    document.querySelectorAll('a[href^="/"]').forEach(function(anchor) {
      anchor.addEventListener('click', function(e) {
        var href = this.getAttribute('href');
        if (href && !href.startsWith('http')) {
          e.preventDefault();
          window.go(href, e);
        }
      });
    });

    // Cart drawer toggle listeners
    document.querySelectorAll('.cart-toggle, #cartIcon, .cart-icon-btn').forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        window.openCartDrawer();
      });
    });

    var closeBtn = document.getElementById('cartClose') || document.querySelector('.cart-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function(e) {
        e.preventDefault();
        window.closeCartDrawer();
      });
    }

    var overlay = document.getElementById('cartOverlay') || document.querySelector('.cart-overlay');
    if (overlay) {
      overlay.addEventListener('click', function() {
        window.closeCartDrawer();
      });
    }

    // Search input listener
    var searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', function(e) {
        if (window.state) {
          window.state.search = e.target.value;
          if (window.location.pathname.startsWith('/shop')) {
            window.renderShop();
          }
        }
      });
    }

    // Promo code form submission
    var promoForm = document.getElementById('promoForm');
    if (promoForm) {
      promoForm.addEventListener('submit', function(e) {
        e.preventDefault();
        var input = document.getElementById('promoInput');
        var msgEl = document.getElementById('promoMessage');
        if (input && typeof window.applyPromoCode === 'function') {
          var res = window.applyPromoCode(input.value);
          if (msgEl) {
            msgEl.textContent = res.message;
            msgEl.style.color = res.success ? '#2e7d32' : '#d32f2f';
          }
        }
      });
    }

    // Start data load & initial route
    if (typeof window.loadCatalog === 'function') {
      window.loadCatalog();
    }
    if (typeof window.updateCartUI === 'function') {
      window.updateCartUI();
    }
    window.route();
  });

  window.addEventListener('popstate', function() {
    window.route();
  });
})();
