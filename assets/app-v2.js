/* app-v2.js - Robust View Switcher, Router, & DOM Event Bindings */

(function() {
  window.showView = function(viewId) {
    if (!viewId) return;
    var cleanId = String(viewId).replace(/View$/i, '').toLowerCase();

    // Hide all view panels across all DOM variations
    var allViews = document.querySelectorAll('.view, .view-panel, .page-view, [id$="View"], [id^="view-"]');
    allViews.forEach(function(el) {
      el.style.display = 'none';
      el.classList.remove('active');
    });

    // Match exact view section by standard ID combinations
    var target = document.getElementById(cleanId + 'View') ||
                 document.getElementById('view-' + cleanId) ||
                 document.getElementById(cleanId) ||
                 document.getElementById(viewId);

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
    window.scrollTo(0, 0);
  };

  window.route = function() {
    var path = window.location.pathname || '/';
    var search = window.location.search || '';

    if (search && search.indexOf('cat') !== -1 && window.state) {
      try {
        var params = new URLSearchParams(search);
        var catParam = params.get('category') || params.get('cat');
        if (catParam) {
          window.state.category = catParam;
        }
      } catch (e) {}
    }
    
    if (path === '/' || path === '' || path.indexOf('index.html') !== -1 || path.indexOf('test-index') !== -1) {
      window.showView('home');
      if (typeof window.renderHomeGrids === 'function') window.renderHomeGrids();
    } else if (path.indexOf('/shop') === 0) {
      window.showView('shop');
      if (typeof window.renderShop === 'function') window.renderShop();
    } else if (path.indexOf('/product/') === 0) {
      window.showView('pdp');
      var parts = path.split('/product/');
      var prodId = parts[1] ? parts[1].split('/')[0].split('?')[0] : '';
      if (typeof window.renderPDP === 'function') window.renderPDP(prodId);
    } else if (path.indexOf('/wishlist') === 0) {
      window.showView('wishlist');
      if (typeof window.renderWishlist === 'function') window.renderWishlist();
    } else if (path.indexOf('/guides') === 0) {
      window.showView('guides');
    } else if (path.indexOf('/about') === 0) {
      window.showView('about');
    } else if (path.indexOf('/checkout') === 0) {
      window.showView('checkout');
      if (typeof window.renderCheckoutSummary === 'function') {
        window.renderCheckoutSummary();
      }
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
    // Delegated SPA navigation link handling
    document.addEventListener('click', function(e) {
      var anchor = e.target.closest ? e.target.closest('a') : null;
      if (anchor) {
        var href = anchor.getAttribute('href');
        if (href && href.indexOf('/') === 0 && href.indexOf('//') !== 0 && !anchor.hasAttribute('download') && anchor.getAttribute('target') !== '_blank') {
          e.preventDefault();
          window.go(href, e);
        }
      }
    });

    // Cart drawer toggles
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

    // Search input handler
    var searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', function(e) {
        if (window.state) {
          window.state.search = e.target.value;
          if (window.location.pathname.indexOf('/shop') === 0) {
            window.renderShop();
          }
        }
      });
    }

    // Promo code handler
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

    // Catalog load and route boot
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
