/* app-v2.js - View Switcher, Router, & Navigation Bindings */

window.showView = function(viewId) {
  if (!viewId) return;
  var targetId = viewId.endsWith('View') ? viewId : viewId + 'View';
  
  var views = document.querySelectorAll('.view');
  views.forEach(function(v) {
    v.classList.remove('active');
  });

  var target = document.getElementById(targetId) || document.getElementById(viewId);
  if (target) {
    target.classList.add('active');
  }
};

window.show404 = function() {
  var container = document.getElementById('shopView') || document.querySelector('.view.active');
  if (container) {
    container.innerHTML = '<div class="container text-center" style="padding: 80px 20px;"><h2>404 - Page Not Found</h2><p>The page or fragrance you requested does not exist.</p><a href="/shop" onclick="event.preventDefault(); window.go(\'/shop\');" class="btn btn-primary">Return to Shop</a></div>';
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

  if (path === '/' || path === '' || path.indexOf('index.html') !== -1 || path.indexOf('test-index') !== -1) {
    window.showView('homeView');
    if (typeof window.renderHomeGrids === 'function') window.renderHomeGrids();
  } else if (path.indexOf('/shop') === 0) {
    window.showView('shopView');
    if (typeof window.renderShop === 'function') window.renderShop();
  } else if (path.indexOf('/product/') === 0) {
    window.showView('pdpView');
    var parts = path.split('/product/');
    var prodId = parts[1] ? parts[1].split('/')[0].split('?')[0] : '';
    if (typeof window.renderPDP === 'function') window.renderPDP(prodId);
  } else if (path.indexOf('/wishlist') === 0) {
    window.showView('wishlistView');
    if (typeof window.renderWishlist === 'function') window.renderWishlist();
  } else if (path.indexOf('/guides') === 0) {
    window.showView('guidesView');
  } else if (path.indexOf('/about') === 0) {
    window.showView('aboutView');
  } else if (path.indexOf('/checkout') === 0) {
    window.showView('checkoutView');
    if (typeof window.renderCheckoutSummary === 'function') window.renderCheckoutSummary();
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
