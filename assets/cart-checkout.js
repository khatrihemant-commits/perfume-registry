function showToast(msg) {
  let host = document.getElementById('toastHost');
  if (!host) {
    host = document.createElement('div');
    host.id = 'toastHost';
    document.body.appendChild(host);
  }
  const toast = document.createElement('div');
  toast.className = 'toast-msg';
  toast.textContent = msg;
  host.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

function trackEvent(name, data) {
  if (window.gtag) {
    window.gtag('event', name, data || {});
  }
}

function addToCart(productId, qty = 1) {
  let cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const existing = cart.find(item => String(item.id) === String(productId));
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: String(productId), qty: qty });
  }
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
  renderCart();
  openDrawer();
  showToast('Item added to shopping bag');
}

function changeQty(productId, delta) {
  let cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const item = cart.find(x => String(x.id) === String(productId));
  if (item) {
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter(x => String(x.id) !== String(productId));
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    renderCart();
  }
}

function removeItem(productId) {
  let cart = JSON.parse(localStorage.getItem('cart') || '[]');
  cart = cart.filter(x => String(x.id) !== String(productId));
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
  renderCart();
}

async function renderCart() {
  const itemsContainer = document.getElementById('drawerItems');
  if (!itemsContainer) return;

  if (typeof loadCatalog === 'function' && (!window.state || !window.state.all || window.state.all.length === 0)) {
    try { await loadCatalog(); } catch(e) {}
  }

  const catalog = (window.state && window.state.all) || [];
  const rawCart = JSON.parse(localStorage.getItem('cart') || '[]');
  window.cart = rawCart;

  if (rawCart.length === 0) {
    itemsContainer.innerHTML = '<div class="cart-empty-msg" style="padding:2rem;text-align:center;color:#666;">Your shopping bag is empty.</div>';
    updateCartTotals(0);
  } else {
    let subtotal = 0;
    let html = '';

    rawCart.forEach(item => {
      const p = catalog.find(x => String(x.id) === String(item.id));
      if (p) {
        const itemPrice = Number(p.price) || 0;
        const itemTotal = itemPrice * item.qty;
        subtotal += itemTotal;
        html += `
          <div class="cart-item" data-id="${p.id}">
            <img src="${escapeHtml(p.image || '')}" alt="${escapeHtml(p.name || p.title || '')}" class="cart-item-img">
            <div class="cart-item-info">
              <div class="cart-item-title">${escapeHtml(p.name || p.title || '')}</div>
              <div class="cart-item-price">$${itemPrice.toFixed(2)}</div>
              <div class="cart-item-qty">
                <button class="qty-btn" onclick="changeQty('${p.id}', -1)">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn" onclick="changeQty('${p.id}', 1)">+</button>
              </div>
            </div>
            <button class="cart-item-remove" onclick="removeItem('${p.id}')">&times;</button>
          </div>
        `;
      }
    });

    itemsContainer.innerHTML = html;
    updateCartTotals(subtotal);
  }

  // Wake up untouched checkout-gateways.js
  const cartEvent = new CustomEvent('cartUpdated', { detail: { cart: rawCart } });
  document.dispatchEvent(cartEvent);
  window.dispatchEvent(cartEvent);

  if (typeof window.initCheckoutGateways === 'function') {
    try { window.initCheckoutGateways(); } catch(e) {}
  }
  if (typeof window.renderPayPalButtons === 'function') {
    try { window.renderPayPalButtons(); } catch(e) {}
  }
  if (typeof window.initStripe === 'function') {
    try { window.initStripe(); } catch(e) {}
  }
}

function computeDiscount(subtotal) {
  const activeCode = localStorage.getItem('appliedPromoCode');
  if (!activeCode) return 0;
  if (activeCode.startsWith('CREATOR25-')) {
    return subtotal >= 35.00 ? 25.00 : 0;
  }
  if (activeCode === 'WELCOME10') {
    return subtotal * 0.10;
  }
  return 0;
}

function updateCartTotals(subtotal) {
  const discount = computeDiscount(subtotal);
  const total = Math.max(0, subtotal - discount);

  const subEl = document.getElementById('sumSubtotal');
  if (subEl) subEl.textContent = `$${subtotal.toFixed(2)}`;

  const totEl = document.getElementById('sumTotal');
  if (totEl) totEl.textContent = `$${total.toFixed(2)}`;

  const discRow = document.getElementById('sumDiscountRow');
  const discEl = document.getElementById('sumDiscount');
  if (discRow && discEl) {
    if (discount > 0) {
      discRow.style.display = 'flex';
      discEl.textContent = `-$${discount.toFixed(2)}`;
    } else {
      discRow.style.display = 'none';
    }
  }

  renderShipProgress(subtotal);
}

function renderShipProgress(subtotal) {
  const threshold = 50.00;
  const progressEl = document.getElementById('shipProgress');
  if (!progressEl) return;
  if (subtotal >= threshold) {
    progressEl.textContent = "🎉 You qualify for FREE Shipping!";
  } else {
    const remaining = threshold - subtotal;
    progressEl.textContent = `Add $${remaining.toFixed(2)} more for FREE Shipping`;
  }
}

function applyPromoCode() {
  const input = document.getElementById('promoInput');
  const msg = document.getElementById('promoMsg');
  if (!input) return;

  const code = (input.value || '').trim().toUpperCase();
  if (!code) return;

  if (code.startsWith('CREATOR25-')) {
    localStorage.setItem('appliedPromoCode', code);
    if (msg) {
      msg.style.color = 'green';
      msg.textContent = '$25 Creator Voucher Applied! (Min $35 order)';
    }
  } else if (code === 'WELCOME10') {
    localStorage.setItem('appliedPromoCode', code);
    if (msg) {
      msg.style.color = 'green';
      msg.textContent = '10% Welcome Discount Applied!';
    }
  } else {
    if (msg) {
      msg.style.color = 'red';
      msg.textContent = 'Invalid promo code.';
    }
  }
  renderCart();
}

function openDrawer() {
  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('overlay');
  if (drawer) drawer.classList.add('active', 'open');
  if (overlay) overlay.classList.add('active', 'open');
  renderCart();
}

function closeDrawer() {
  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('overlay');
  if (drawer) drawer.classList.remove('active', 'open');
  if (overlay) overlay.classList.remove('active', 'open');
}

function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const count = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  const badge = document.getElementById('cartCount');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-block' : 'none';
  }
}

function updateWishBadge() {
  const wish = JSON.parse(localStorage.getItem('wishlist') || '[]');
  const badge = document.getElementById('wishCount');
  if (badge) {
    badge.textContent = wish.length;
    badge.style.display = wish.length > 0 ? 'inline-block' : 'none';
  }
}

function initSearchUI() {
  const searchInput = document.getElementById('navSearchInput');
  const searchPanel = document.getElementById('searchPanel');
  if (!searchInput || !searchPanel) return;

  searchInput.addEventListener('input', function() {
    const q = (this.value || '').trim().toLowerCase();
    if (q.length < 2) {
      searchPanel.style.display = 'none';
      return;
    }
    const catalog = (window.state && window.state.all) || [];
    const matches = catalog.filter(p => (p.name || p.title || '').toLowerCase().includes(q) || (p.brand || '').toLowerCase().includes(q)).slice(0, 5);
    if (matches.length > 0) {
      searchPanel.innerHTML = matches.map(m => `
        <div class="search-panel-item" onclick="go('/product/${m.slug || m.id}'); document.getElementById('searchPanel').style.display='none';">
          <img src="${escapeHtml(m.image || '')}" style="width:36px;height:36px;object-fit:cover;border-radius:4px;">
          <div>
            <div style="font-weight:600;font-size:13px;">${escapeHtml(m.name || m.title || '')}</div>
            <div style="font-size:11px;color:#666;">${escapeHtml(m.brand || '')}</div>
          </div>
        </div>
      `).join('');
      searchPanel.style.display = 'block';
    } else {
      searchPanel.innerHTML = '<div style="padding:12px;font-size:13px;color:#888;">No matching fragrances found.</div>';
      searchPanel.style.display = 'block';
    }
  });
}

function initNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    showToast('Thank you for subscribing!');
    this.reset();
  });
}

function initSocialProofToaster() {}
function initExitIntentPopup() {}
function initQuiz() {}
