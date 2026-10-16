/* ===== GUIDES (merged: prior generated + expanded set) ===== */
window.GUIDES_DATA = [
  {
    slug: "how-to-choose-signature-scent",
    title: "How to Choose Your Signature Scent",
    excerpt: "A step-by-step method to find a fragrance that defines you.",
    image: "/assets/guides/signature-scent.webp"
  },
  {
    slug: "fragrance-notes-explained",
    title: "Fragrance Notes Explained: Top, Heart & Base",
    excerpt: "Understand how perfumes evolve on your skin over time.",
    image: "/assets/guides/notes-pyramid.webp"
  },
  {
    slug: "best-everyday-colognes",
    title: "The 10 Best Everyday Colognes for Men",
    excerpt: "Office-safe, versatile scents suited for daily rotation.",
    image: "/assets/guides/mens-everyday.webp"
  },
  {
    slug: "womens-date-night-perfumes",
    title: "Date Night Perfumes Women Love",
    excerpt: "Seductive, memorable scents for unforgettable evenings.",
    image: "/assets/guides/womens-date.webp"
  },
  {
    slug: "how-to-make-perfume-last-longer",
    title: "How to Make Your Perfume Last Longer",
    excerpt: "Pro layering and application tips so your scent stays all day.",
    image: "/assets/guides/longevity.webp"
  },
  {
    slug: "summer-vs-winter-fragrances",
    title: "Summer vs Winter Fragrances",
    excerpt: "Which notes shine in heat versus cold weather.",
    image: "/assets/guides/seasonal.webp"
  },
  {
    slug: "gift-guide-perfumes",
    title: "Perfume Gift Guide",
    excerpt: "Crowd-pleasing picks for every budget and personality.",
    image: "/assets/guides/gift-guide.webp"
  },
  {
    slug: "decants-vs-full-bottles",
    title: "Decants vs Full Bottles: What to Buy",
    excerpt: "When to sample, when to commit to a full bottle.",
    image: "/assets/guides/decants.webp"
  }
];

function renderHomeGuides() {
  const grid =
    document.getElementById('homeGuidesGrid') ||
    document.getElementById('homeGuidesSection');
  if (!grid) return;

  const guides = window.GUIDES_DATA || [];
  if (!guides.length) return;

  // If the grid already has real guide cards from HTML, don't wipe them
  if (grid.querySelector('.guide-card, .guide-item, [data-guide]')) return;

  grid.innerHTML = guides.map(g => `
    <a href="#guide/${escapeHtml(g.slug)}" class="guide-card" data-guide="${escapeHtml(g.slug)}">
      <div class="guide-card-img-wrap">
        <img src="${escapeHtml(g.image || '')}" alt="${escapeHtml(g.title || '')}" loading="lazy" class="guide-card-img" onerror="this.style.display='none'">
      </div>
      <div class="guide-card-info">
        <h3 class="guide-card-title">${escapeHtml(g.title || '')}</h3>
        <p class="guide-card-excerpt">${escapeHtml(g.excerpt || '')}</p>
        <span class="guide-card-link">Read Guide →</span>
      </div>
    </a>
  `).join('');
}
window.renderHomeGuides = renderHomeGuides;

/* ===== TOAST / TRACK ===== */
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
  if (window.gtag) window.gtag('event', name, data || {});
}

/* ===== CART CORE ===== */
function addToCart(productId, qty = 1) {
  let cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const existing = cart.find(item => String(item.id) === String(productId));
  if (existing) existing.qty += qty;
  else cart.push({ id: String(productId), qty: qty });
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
  renderCart();
  openDrawer();
  showToast('Item added to shopping bag');
}

function changeQty(productId, delta) {
  let cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const item = cart.find(x => String(x.id) === String(productId));
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(x => String(x.id) !== String(productId));
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
  renderCart();
}

function removeItem(productId) {
  let cart = JSON.parse(localStorage.getItem('cart') || '[]');
  cart = cart.filter(x => String(x.id) !== String(productId));
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
  renderCart();
}

function computeDiscount(subtotal) {
  const activeCode = localStorage.getItem('appliedPromoCode');
  if (!activeCode) return 0;
  if (activeCode.startsWith('CREATOR25-')) return subtotal >= 35.00 ? 25.00 : 0;
  if (activeCode === 'WELCOME10') return subtotal * 0.10;
  return 0;
}

function renderShipProgress(subtotal) {
  const threshold = 50.00; // matches site banner
  const progressEl =
    document.getElementById('shipProgress') ||
    document.getElementById('shippingProgress') ||
    document.querySelector('.ship-progress, .free-ship-msg');
  if (!progressEl) return;
  if (subtotal >= threshold) {
    progressEl.textContent = "🎉 You qualify for FREE Shipping!";
  } else {
    progressEl.textContent = `Add $${(threshold - subtotal).toFixed(2)} more for FREE Shipping`;
  }
}

function updateCartTotals(subtotal) {
  const discount = computeDiscount(subtotal);
  const shipping = subtotal >= 50 ? 0 : 0; // display only; gateways may recalculate
  const total = Math.max(0, subtotal - discount + shipping);

  const subEl = document.getElementById('sumSubtotal');
  if (subEl) subEl.textContent = `$${subtotal.toFixed(2)}`;

  const shipEl = document.getElementById('sumShipping');
  if (shipEl) shipEl.textContent = subtotal >= 50 ? 'Free' : '$0.00';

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
  return total;
}

async function renderCart() {
  const itemsContainer = document.getElementById('drawerItems');
  if (!itemsContainer) return;

  if (typeof loadCatalog === 'function' && (!window.state || !window.state.all || !window.state.all.length)) {
    try { await loadCatalog(); } catch (e) {}
  }

  const catalog = (window.state && window.state.all) || [];
  const rawCart = JSON.parse(localStorage.getItem('cart') || '[]');
  window.cart = rawCart;

  let subtotal = 0;

  if (!rawCart.length) {
    itemsContainer.innerHTML = '<div class="cart-empty-msg">Your shopping bag is empty.</div>';
  } else {
    let html = '';
    rawCart.forEach(item => {
      const p = catalog.find(x => String(x.id) === String(item.id));
      if (!p) return;
      const itemPrice = Number(p.price) || 0;
      subtotal += itemPrice * item.qty;
      html += `
        <div class="cart-item" data-id="${p.id}">
          <img src="${escapeHtml(p.image || '')}" alt="${escapeHtml(p.name || p.title || '')}" class="cart-item-img">
          <div class="cart-item-info">
            <div class="cart-item-title">${escapeHtml(p.name || p.title || '')}</div>
            <div class="cart-item-price">$${itemPrice.toFixed(2)}</div>
            <div class="cart-item-qty">
              <button type="button" class="qty-btn" onclick="changeQty('${p.id}', -1)">−</button>
              <span>${item.qty}</span>
              <button type="button" class="qty-btn" onclick="changeQty('${p.id}', 1)">+</button>
            </div>
          </div>
          <button type="button" class="cart-item-remove" onclick="removeItem('${p.id}')">&times;</button>
        </div>`;
    });
    itemsContainer.innerHTML = html;
  }

  const total = updateCartTotals(subtotal);

  // ---- Wake production checkout-gateways.js (untouched file) ----
  try {
    const detail = { cart: rawCart, subtotal: subtotal, total: total };
    document.dispatchEvent(new CustomEvent('cartUpdated', { detail }));
    document.dispatchEvent(new CustomEvent('cart:updated', { detail }));
    window.dispatchEvent(new CustomEvent('cartUpdated', { detail }));
    window.dispatchEvent(new CustomEvent('rang:cart', { detail }));
  } catch (e) {}

  const hooks = [
    'initCheckoutGateways',
    'renderCheckoutGateways',
    'renderPayPalButtons',
    'initPayPal',
    'initStripe',
    'mountStripe',
    'renderStripe',
    'initCheckout',
    'renderCheckout',
    'updateCheckout',
    'refreshCheckout',
    'setupPaymentButtons'
  ];
  hooks.forEach(name => {
    if (typeof window[name] === 'function') {
      try { window[name](total); } catch (e1) {
        try { window[name](); } catch (e2) {}
      }
    }
  });

  // Ensure payment containers are visible (do not rebuild their inner HTML)
  ['paypal-button-container', 'stripe-checkout-box', 'payment-element', 'stripe-submit-btn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.style.display = '';
      el.hidden = false;
    }
  });
}

function applyPromoCode() {
  const input = document.getElementById('promoInput');
  const msg = document.getElementById('promoMsg');
  if (!input) return;
  const code = (input.value || '').trim().toUpperCase();
  if (!code) return;

  if (code.startsWith('CREATOR25-')) {
    localStorage.setItem('appliedPromoCode', code);
    if (msg) { msg.style.color = 'green'; msg.textContent = '$25 Creator Voucher Applied! (Min $35 order)'; }
  } else if (code === 'WELCOME10') {
    localStorage.setItem('appliedPromoCode', code);
    if (msg) { msg.style.color = 'green'; msg.textContent = '10% Welcome Discount Applied!'; }
  } else {
    if (msg) { msg.style.color = 'red'; msg.textContent = 'Invalid promo code.'; }
  }
  renderCart();
}

function openDrawer() {
  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('overlay');
  if (drawer) drawer.classList.add('active', 'open');
  if (overlay) overlay.classList.add('active', 'open');
  document.body.classList.add('drawer-open');
  renderCart();
}

function closeDrawer() {
  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('overlay');
  if (drawer) drawer.classList.remove('active', 'open');
  if (overlay) overlay.classList.remove('active', 'open');
  document.body.classList.remove('drawer-open');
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

  searchInput.addEventListener('input', function () {
    const q = (this.value || '').trim().toLowerCase();
    if (q.length < 2) { searchPanel.style.display = 'none'; return; }
    const catalog = (window.state && window.state.all) || [];
    const matches = catalog.filter(p =>
      (p.name || p.title || '').toLowerCase().includes(q) ||
      (p.brand || '').toLowerCase().includes(q)
    ).slice(0, 5);

    if (matches.length) {
      searchPanel.innerHTML = matches.map(m => `
        <div class="search-panel-item" onclick="go('/product/${m.slug || m.id}');document.getElementById('searchPanel').style.display='none'">
          <img src="${escapeHtml(m.image || '')}" class="search-panel-img" alt="">
          <div class="search-panel-text">
            <div class="search-panel-name">${escapeHtml(m.name || m.title || '')}</div>
            <div class="search-panel-brand">${escapeHtml(m.brand || '')}</div>
          </div>
        </div>`).join('');
      searchPanel.style.display = 'block';
    } else {
      searchPanel.innerHTML = '<div class="search-panel-empty">No matching fragrances found.</div>';
      searchPanel.style.display = 'block';
    }
  });
}

function initNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    showToast('Thank you for subscribing!');
    this.reset();
  });
}

function initSocialProofToaster() {}
function initExitIntentPopup() {}
function initQuiz() {}
