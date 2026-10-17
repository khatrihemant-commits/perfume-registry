/* cart-checkout-v2.js - Auto-Sanitized Cart Storage, PDP, Promos & Checkout Summary */

(function() {
  window.appliedPromo = null;

  window.PROMO_CODES = {
    'CREATOR25': { type: 'voucher', discount: 25, minSubtotal: 35.00 },
    'WELCOME10': { type: 'percent', discount: 0.10 }
  };

  // Auto-Sanitizer: Purges null or invalid items from localStorage on startup
  window.cleanAndGetCartStorage = function() {
    try {
      var raw = localStorage.getItem('rangoutlet_cart');
      if (!raw) {
        localStorage.setItem('rangoutlet_cart', '[]');
        window.cart = [];
        return [];
      }
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        localStorage.setItem('rangoutlet_cart', '[]');
        window.cart = [];
        return [];
      }
      var cleaned = parsed.filter(function(item) {
        return item !== null && typeof item === 'object' && (item.id !== undefined && item.id !== null);
      }).map(function(item) {
        return {
          id: String(item.id),
          name: item.name || item.title || 'Product',
          brand: item.brand || '',
          price: parseFloat(item.price) || 0,
          originalPrice: parseFloat(item.originalPrice || item.price) || 0,
          image: item.image || '',
          qty: parseInt(item.qty, 10) || 1
        };
      });
      localStorage.setItem('rangoutlet_cart', JSON.stringify(cleaned));
      window.cart = cleaned;
      return cleaned;
    } catch (e) {
      localStorage.setItem('rangoutlet_cart', '[]');
      window.cart = [];
      return [];
    }
  };

  // Synchronize window.cart immediately
  window.cart = window.cleanAndGetCartStorage();

  window.getCart = function() {
    return window.cleanAndGetCartStorage();
  };

  window.saveCart = function(cartArray) {
    if (!Array.isArray(cartArray)) cartArray = [];
    var clean = cartArray.filter(function(item) {
      return item !== null && typeof item === 'object' && (item.id !== undefined && item.id !== null);
    });
    window.cart = clean;
    try {
      localStorage.setItem('rangoutlet_cart', JSON.stringify(clean));
    } catch (e) {
      console.error('Failed to save cart:', e);
    }
  };

  window.addToCart = function(prod, qty) {
    if (!prod || (prod.id === undefined || prod.id === null)) return;
    qty = parseInt(qty, 10) || 1;
    
    var cart = window.getCart();
    var existingIndex = cart.findIndex(function(item) { return String(item.id) === String(prod.id); });
    var rawPrice = parseFloat(prod.price) || 0;
    var price = typeof window.getScaledPrice === 'function' ? window.getScaledPrice(rawPrice) : rawPrice;
    
    if (existingIndex > -1) {
      cart[existingIndex].qty += qty;
    } else {
      cart.push({
        id: String(prod.id),
        name: prod.name || prod.title || 'Product',
        brand: prod.brand || '',
        price: price,
        originalPrice: rawPrice,
        image: (prod.images && prod.images[0]) ? prod.images[0] : (prod.image || ''),
        qty: qty
      });
    }
    
    window.saveCart(cart);
    window.updateCartUI();
    window.openCartDrawer();
  };

  window.changeQty = function(id, delta) {
    var cart = window.getCart();
    var idx = cart.findIndex(function(item) { return String(item.id) === String(id); });
    if (idx > -1) {
      cart[idx].qty += delta;
      if (cart[idx].qty <= 0) {
        cart.splice(idx, 1);
      }
      window.saveCart(cart);
      window.updateCartUI();
    }
  };

  window.removeCartItem = function(id) {
    var cart = window.getCart();
    cart = cart.filter(function(item) { return String(item.id) !== String(id); });
    window.saveCart(cart);
    window.updateCartUI();
  };

  window.updateCartUI = function() {
    var cart = window.getCart();
    var totalItems = cart.reduce(function(sum, item) {
      return sum + (parseInt(item.qty, 10) || 1);
    }, 0);
    
    document.querySelectorAll('.cart-count, #cartCount, .cart-badge').forEach(function(el) {
      el.textContent = totalItems;
    });
    
    var itemsContainer = document.getElementById('cartItems') || document.querySelector('.cart-items');
    var subtotalEl = document.getElementById('cartSubtotal') || document.querySelector('.cart-subtotal');
    var totalEl = document.getElementById('cartTotal') || document.querySelector('.cart-total');
    var shippingEl = document.getElementById('cartShipping') || document.querySelector('.cart-shipping');
    
    if (itemsContainer) {
      if (cart.length === 0) {
        itemsContainer.innerHTML = '<div class="empty-cart"><p>Your cart is empty.</p><a href="/shop" onclick="event.preventDefault(); window.closeCartDrawer(); go(\'/shop\');" class="btn btn-primary">Start Shopping</a></div>';
      } else {
        itemsContainer.innerHTML = cart.map(function(item) {
          var img = item.image || '';
          var name = window.escapeHtml ? window.escapeHtml(item.name) : item.name;
          var id = window.escapeHtml ? window.escapeHtml(item.id) : item.id;
          var itemPrice = parseFloat(item.price) || 0;
          return '<div class="cart-item" data-id="' + id + '">' +
            '<img src="' + img + '" alt="' + name + '" onerror="handleImgError(this)" class="cart-item-img">' +
            '<div class="cart-item-info">' +
              '<div class="cart-item-title">' + name + '</div>' +
              '<div class="cart-item-price">$' + itemPrice.toFixed(2) + '</div>' +
              '<div class="cart-item-qty-row">' +
                '<button class="qty-btn minus" onclick="window.changeQty(\'' + id + '\', -1)">-</button>' +
                '<span class="cart-item-qty">' + item.qty + '</span>' +
                '<button class="qty-btn plus" onclick="window.changeQty(\'' + id + '\', 1)">+</button>' +
              '</div>' +
            '</div>' +
            '<button class="cart-item-remove" onclick="window.removeCartItem(\'' + id + '\')" aria-label="Remove item">&times;</button>' +
          '</div>';
        }).join('');
      }
    }
    
    var subtotal = cart.reduce(function(sum, item) { return sum + ((parseFloat(item.price) || 0) * (parseInt(item.qty, 10) || 1)); }, 0);
    var discount = 0;
    if (window.appliedPromo) {
      if (window.appliedPromo.type === 'voucher') {
        if (subtotal >= (window.appliedPromo.minSubtotal || 0)) {
          discount = window.appliedPromo.discount;
        }
      } else if (window.appliedPromo.type === 'percent') {
        discount = subtotal * window.appliedPromo.discount;
      }
    }
    
    var freeShipThresh = window.FREE_SHIP_THRESHOLD || 50;
    var flatShip = window.FLAT_SHIPPING || 5.99;
    var shipping = (subtotal >= freeShipThresh || subtotal === 0) ? 0 : flatShip;
    var grandTotal = Math.max(0, subtotal - discount + shipping);
    
    if (subtotalEl) subtotalEl.textContent = '$' + subtotal.toFixed(2);
    if (shippingEl) shippingEl.textContent = shipping === 0 ? (subtotal > 0 ? 'FREE' : '$0.00') : '$' + shipping.toFixed(2);
    if (totalEl) totalEl.textContent = '$' + grandTotal.toFixed(2);
    
    if (typeof window.renderCheckoutSummary === 'function') {
      window.renderCheckoutSummary();
    }
  };

  window.renderCheckoutSummary = function() {
    var cart = window.getCart();
    var itemsContainer = document.getElementById('checkoutItems') || document.querySelector('.checkout-items-summary');
    var subtotalEl = document.getElementById('checkoutSubtotal') || document.querySelector('.checkout-subtotal');
    var totalEl = document.getElementById('checkoutTotal') || document.querySelector('.checkout-total');
    var shippingEl = document.getElementById('checkoutShipping') || document.querySelector('.checkout-shipping');
    var discountEl = document.getElementById('checkoutDiscount') || document.querySelector('.checkout-discount');

    var subtotal = cart.reduce(function(sum, item) { return sum + ((parseFloat(item.price) || 0) * (parseInt(item.qty, 10) || 1)); }, 0);
    var discount = 0;
    if (window.appliedPromo) {
      if (window.appliedPromo.type === 'voucher') {
        if (subtotal >= (window.appliedPromo.minSubtotal || 0)) {
          discount = window.appliedPromo.discount;
        }
      } else if (window.appliedPromo.type === 'percent') {
        discount = subtotal * window.appliedPromo.discount;
      }
    }

    var freeShipThresh = window.FREE_SHIP_THRESHOLD || 50;
    var flatShip = window.FLAT_SHIPPING || 5.99;
    var shipping = (subtotal >= freeShipThresh || subtotal === 0) ? 0 : flatShip;
    var grandTotal = Math.max(0, subtotal - discount + shipping);

    if (itemsContainer) {
      if (cart.length === 0) {
        itemsContainer.innerHTML = '<p>Your cart is empty.</p>';
      } else {
        itemsContainer.innerHTML = cart.map(function(item) {
          var name = window.escapeHtml ? window.escapeHtml(item.name) : item.name;
          return '<div class="checkout-summary-item" style="display:flex; justify-content:space-between; margin-bottom:8px;">' +
            '<span>' + name + ' &times; ' + item.qty + '</span>' +
            '<span>$' + ((parseFloat(item.price) || 0) * item.qty).toFixed(2) + '</span>' +
          '</div>';
        }).join('');
      }
    }

    if (subtotalEl) subtotalEl.textContent = '$' + subtotal.toFixed(2);
    if (shippingEl) shippingEl.textContent = shipping === 0 ? (subtotal > 0 ? 'FREE' : '$0.00') : '$' + shipping.toFixed(2);
    if (discountEl) discountEl.textContent = '-$' + discount.toFixed(2);
    if (totalEl) totalEl.textContent = '$' + grandTotal.toFixed(2);
  };

  window.openCartDrawer = function() {
    var drawer = document.getElementById('cartDrawer') || document.querySelector('.cart-drawer');
    var overlay = document.getElementById('cartOverlay') || document.querySelector('.cart-overlay');
    if (drawer) {
      drawer.classList.add('active');
      drawer.classList.add('open');
    }
    if (overlay) {
      overlay.classList.add('active');
      overlay.classList.add('open');
    }
    document.body.classList.add('cart-open');
  };

  window.closeCartDrawer = function() {
    var drawer = document.getElementById('cartDrawer') || document.querySelector('.cart-drawer');
    var overlay = document.getElementById('cartOverlay') || document.querySelector('.cart-overlay');
    if (drawer) {
      drawer.classList.remove('active');
      drawer.classList.remove('open');
    }
    if (overlay) {
      overlay.classList.remove('active');
      overlay.classList.remove('open');
    }
    document.body.classList.remove('cart-open');
  };

  window.applyPromoCode = function(code) {
    if (!code) return { success: false, message: 'Please enter a promo code.' };
    var cleanCode = String(code).trim().toUpperCase();
    
    var cart = window.getCart();
    var subtotal = cart.reduce(function(sum, item) { return sum + (item.price * item.qty); }, 0);

    if (cleanCode.indexOf('CREATOR25') === 0) {
      if (subtotal < 35.00) {
        return { success: false, message: 'Creator Voucher requires a minimum subtotal of $35.00' };
      }
      window.appliedPromo = { code: cleanCode, type: 'voucher', discount: 25, minSubtotal: 35.00 };
      window.updateCartUI();
      return { success: true, message: '$25.00 Creator Voucher applied!' };
    }

    var promo = window.PROMO_CODES[cleanCode];
    if (promo) {
      if (promo.minSubtotal && subtotal < promo.minSubtotal) {
        return { success: false, message: 'Minimum order amount of $' + promo.minSubtotal.toFixed(2) + ' required.' };
      }
      window.appliedPromo = promo;
      window.updateCartUI();
      return { success: true, message: 'Promo code applied successfully!' };
    }

    return { success: false, message: 'Invalid promo code.' };
  };

  window.renderPDP = function(productId) {
    var container = document.getElementById('pdpContainer') || document.getElementById('mainContent') || document.querySelector('main');
    if (!container) return;

    if (!window.state || !window.state.all || window.state.all.length === 0) return;

    var prod = window.state.all.find(function(p) { return String(p.id) === String(productId); });
    if (!prod) {
      if (typeof window.show404 === 'function') window.show404();
      return;
    }

    if (typeof window.injectProductSchema === 'function') window.injectProductSchema(prod);

    var ratingInfo = typeof window.getRatingAndReviews === 'function' ? window.getRatingAndReviews(prod) : { rating: 4.5, count: 247 };
    var stars = typeof window.renderStars === 'function' ? window.renderStars(ratingInfo.rating) : '★★★★★';
    var originalPrice = parseFloat(prod.price) || 0;
    var price = typeof window.getScaledPrice === 'function' ? window.getScaledPrice(originalPrice) : originalPrice;
    var formattedPrice = price ? '$' + price.toFixed(2) : '$0.00';
    var brandName = window.escapeHtml(prod.brand || 'Designer');
    var prodName = window.escapeHtml(prod.name || 'Fragrance Product');
    var description = window.escapeHtml(prod.description || 'Authentic fragrance product supplied direct from authorized distributor.');
    var images = (prod.images && prod.images.length > 0) ? prod.images : [prod.image || ''];
    var mainImg = images[0] || '';

    var html = '<div class="pdp-wrapper container" style="padding: 40px 20px;">' +
      '<div class="pdp-grid">' +
        '<div class="pdp-gallery">' +
          '<div class="pdp-main-img-wrap">' +
            '<img id="pdpMainImg" src="' + mainImg + '" alt="' + prodName + '" onerror="handleImgError(this)">' +
          '</div>' +
          (images.length > 1 ? '<div class="pdp-thumbs">' +
            images.map(function(img, idx) {
              return '<img src="' + img + '" class="pdp-thumb ' + (idx === 0 ? 'active' : '') + '" onclick="document.getElementById(\'pdpMainImg\').src=\'' + img + '\'; document.querySelectorAll(\'.pdp-thumb\').forEach(function(t){t.classList.remove(\'active\');}); this.classList.add(\'active\');" onerror="handleImgError(this)">';
            }).join('') +
          '</div>' : '') +
        '</div>' +
        '<div class="pdp-info">' +
          '<div class="pdp-brand">' + brandName + '</div>' +
          '<h1 class="pdp-title">' + prodName + '</h1>' +
          '<div class="pdp-rating">' +
            '<span class="stars">' + stars + '</span>' +
            '<span class="rating-val">' + ratingInfo.rating.toFixed(1) + '</span>' +
            '<span class="rating-count">(' + ratingInfo.count + ' reviews)</span>' +
          '</div>' +
          '<div class="pdp-price-row">' +
            '<span class="pdp-price">' + formattedPrice + '</span>' +
          '</div>' +
          '<div class="pdp-actions">' +
            '<div class="qty-selector">' +
              '<button onclick="var q = document.getElementById(\'pdpQty\'); q.value = Math.max(1, parseInt(q.value,10)-1);">-</button>' +
              '<input type="number" id="pdpQty" value="1" min="1" readonly>' +
              '<button onclick="var q = document.getElementById(\'pdpQty\'); q.value = parseInt(q.value,10)+1;">+</button>' +
            '</div>' +
            '<button class="btn btn-primary pdp-add-cart-btn" onclick="window.addToCart(window.state.all.find(function(p){return String(p.id)===\'' + prod.id + '\';}), parseInt(document.getElementById(\'pdpQty\').value,10)||1);">Add to Cart</button>' +
          '</div>' +
          '<div class="pdp-description">' +
            '<h3>Description</h3>' +
            '<p>' + description + '</p>' +
          '</div>' +
          '<div class="pdp-trust-badges">' +
            '<div class="badge-item"><span>🚚 Free Shipping over $50</span></div>' +
            '<div class="badge-item"><span>🔒 100% Authentic Guaranteed</span></div>' +
            '<div class="badge-item"><span>🔄 Easy 30-Day Returns</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';

    container.innerHTML = html;
    window.scrollTo(0, 0);
  };
})();
