// === PAYMENT GATEWAY BRIDGE (required by existing checkout-gateways.js) ===
window.RangOutlet = {
  getCart: function () { return cart; },
  getCartTotals: function () {
    var subtotal = cartSubtotal();
    var shipping = computeShipping(subtotal);
    var discount = computeDiscount(subtotal);
    var total = Math.max(0, +(subtotal + shipping - discount).toFixed(2));
    return {
      subtotal: subtotal,
      shipping: shipping,
      discount: discount,
      total: total,
      totalCents: Math.round(total * 100),
      promo: state.promo
    };
  },
  getCartItemsList: function () {
    return Object.keys(cart).map(function (id) {
      var p = state.byId[id] || {};
      return {
        id: id,
        name: p.name || 'Fragrance',
        brand: p.brand || 'RangOutlet',
        size: p.size || '',
        quantity: cart[id],
        price: p.price || 0,
        cost: p.cost || 0,
        unitPrice: p.price || 0,
        lineTotal: +((p.price || 0) * cart[id]).toFixed(2)
      };
    });
  },
  clearCart: function () {
    cart = {};
    saveCart();
    renderCart();
  },
  saveOrder: function (o) { if (window.saveOrder) window.saveOrder(o); },
  generateOrderId: function () { return window.generateOrderId ? window.generateOrderId() : ('RO-' + Date.now()); },
  trackEvent: function (n, p) { if (window.trackEvent) window.trackEvent(n, p); },
  applyPromoCode: applyPromoCode,
  openDrawer: openDrawer,
  closeDrawer: closeDrawer,
  toast: toast
};

// Always notify gateways after cart paint
function renderCart() {
  // ... your existing DOM math ...
  window.dispatchEvent(new CustomEvent('rang:cart-updated', {
    detail: Object.assign({ cart: cart }, window.RangOutlet.getCartTotals())
  }));
}

// === COLD-REFRESH SAFE ROUTER (PDP) ===
async function route() {
  var path = window.location.pathname;
  var parts = path.split('/').filter(Boolean);

  if (parts[0] === 'products' && parts[1]) {
    showView('product');
    if (!window.catalogLoaded || !window.ALL_PRODUCTS || window.ALL_PRODUCTS.length < 50) {
      if (typeof window.loadCatalog === 'function') await window.loadCatalog();
    }
    var p = window.findProductBySlugOrId(parts[1]);
    if (!p) { show404(); return; }
    renderProductDetail(p.slug || p.id);
    // Schema once (no interval)
    if (typeof window.injectProductSchema === 'function') window.injectProductSchema(p);
    return;
  }
  // ... other routes unchanged ...
}

window.route = route;
window.handleRoute = route;
window.openDrawer = openDrawer;
window.closeDrawer = closeDrawer;
window.addToCart = addToCart;
window.renderCart = renderCart;
window.go = go;
