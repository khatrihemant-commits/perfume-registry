// =================================================================
// FILE 3: cart-checkout-v2.js
// Product Detail, Cart, Drawer, PayPal, Newsletter, PWA
// =================================================================

let pdQty = 1;

function renderProductDetail(p) {
  pdQty = 1;
  const view = document.getElementById('product-view');
  if (!view) return;
  const r = window.getRatingAndReviews ? window.getRatingAndReviews(p.id) : { rating: 4.5, reviews: 247 };
  const starsStr = window.renderStarsHtml ? window.renderStarsHtml(r.rating) : '★★★★★';

  view.innerHTML = `
    <div class="product-detail-container fade-in">
      <div class="product-detail-top">
        <div class="product-detail-image">
          <img src="${p.image}" alt="${window.escapeHtml(p.name)}" loading="lazy">
        </div>
        <div class="product-detail-info">
          <nav class="breadcrumb">
            <a href="/" onclick="window.go(event, '/')">Home</a> / 
            <a href="/shop" onclick="window.go(event, '/shop')">Shop</a> / ${window.escapeHtml(p.name)}
          </nav>
          <h1>${window.escapeHtml(p.name)}</h1>
          <div class="pd-rating">${starsStr} <span class="pd-review-count">(${r.reviews} reviews)</span></div>
          <div class="pd-price-row">
            <span class="pd-price">${window.fmt(p.price)}</span>
            <span class="pd-tag">In Stock</span>
          </div>
          <p class="pd-description">${window.escapeHtml(p.description || 'Premium quality product, authentic and guaranteed.')}</p>
          <div class="pd-actions">
            <div class="qty-selector">
              <button onclick="pdQty=Math.max(1, pdQty-1); document.getElementById('pd-qty-val').innerText=pdQty">-</button>
              <span id="pd-qty-val">1</span>
              <button onclick="pdQty++; document.getElementById('pd-qty-val').innerText=pdQty">+</button>
            </div>
            <button class="btn btn-primary" onclick="window.addToCart('${p.id}', pdQty)">Add to Cart</button>
          </div>
          <div class="pd-trust-signals">
            <div class="trust-item"><span>100% Authentic</span></div>
            <div class="trust-item"><span>Fast Shipping</span></div>
          </div>
        </div>
      </div>
      <div class="related-products">
        <h2>You May Also Like</h2>
        <div class="product-grid" id="related-grid"></div>
      </div>
    </div>`;

  if (window.injectProductSchema) window.injectProductSchema(p);

  const relGrid = document.getElementById('related-grid');
  if (relGrid && window.state && window.state.all) {
    const related = window.state.all.filter(x => x.id !== p.id && x.category === p.category).slice(0, 4);
    related.forEach(rp => { const c = window.productCard(rp); relGrid.appendChild(c); window.wireCardEvents(c, rp); });
  }
  window.scrollTo(0, 0);
}

// CART STATE
var cart = window.cart = window.cart || { items: [], promoCode: null, discount: 0 };

function getStoredCart() { try { return JSON.parse(localStorage.getItem('rangoutlet_cart') || '{"items":[]}'); } catch(e) { return { items: [] }; } }

function saveCart() {
  try { localStorage.setItem('rangoutlet_cart', JSON.stringify({ items: cart.items })); } catch(e) {}
  renderCart();
  window.dispatchEvent(new CustomEvent('rang:cart-updated', { detail: { cart: cart.items, subtotal: cartSubtotal(), shipping: computeShipping(), discount: cart.discount, total: cartSubtotal() + computeShipping() - cart.discount, totalCents: cartSubtotalCents() } }));
}

function addToCart(id, qty = 1) {
  const allProds = (window.state && window.state.all) ? window.state.all : [];
  const p = allProds.find(x => String(x.id) === String(id));
  if (!p) return;
  
  const ex = cart.items.find(x => String(x.id) === String(id));
  if (ex) ex.qty += qty;
  else cart.items.push({ ...p, qty });
  
  saveCart();
  openDrawer();
  if (window.trackEvent) window.trackEvent('add_to_cart', { id: p.id, name: p.name, price: p.price });
}

function changeQty(id, delta) {
  const item = cart.items.find(x => String(x.id) === String(id));
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart.items = cart.items.filter(x => String(x.id) !== String(id));
  saveCart();
}

function removeItem(id) { cart.items = cart.items.filter(x => String(x.id) !== String(id)); saveCart(); }

function cartSubtotal() { return cart.items.reduce((a, i) => a + (i.price * i.qty), 0); }
function cartSubtotalCents() { return Math.round((cartSubtotal() - cart.discount) * 100); }
function computeShipping() {
  const threshold = window.FREE_SHIP_THRESHOLD || 50;
  const flat = window.FLAT_SHIPPING || 7.95;
  const s = cartSubtotal();
  return s === 0 ? 0 : (s >= threshold ? 0 : flat);
}
function computeDiscount() { return cart.discount; }

function renderShipProgress() {
  const threshold = window.FREE_SHIP_THRESHOLD || 50;
  const s = cartSubtotal();
  const bar = document.getElementById('ship-progress-bar');
  const text = document.getElementById('ship-progress-text');
  if (!bar || !text) return;
  const prog = Math.min(100, (s / threshold) * 100);
  bar.style.width = prog + '%';
  text.innerText = s >= threshold ? "You've unlocked FREE Shipping!" : `Add ${window.fmt(threshold - s)} more for FREE Shipping`;
}

function renderCart() {
  const container = document.getElementById('cart-items-container');
  const badge = document.querySelector('.cart-count');
  const totalEl = document.getElementById('cart-total-amt');
  const drawerSub = document.getElementById('drawer-subtotal-amt');
  const drawerShip = document.getElementById('drawer-shipping-amt');
  const drawerDisc = document.getElementById('drawer-discount-amt');

  const count = cart.items.reduce((a, i) => a + (parseInt(i.qty, 10) || 1), 0);
  if (badge) badge.innerText = count;
  if (!container) return;

  if (cart.items.length === 0) {
    container.innerHTML = '<div class="empty-cart"><p>Your cart is empty</p><button class="btn btn-outline" onclick="window.closeDrawer(); window.go(null, \'/shop\')">Start Shopping</button></div>';
  } else {
    container.innerHTML = cart.items.map(i => `
      <div class="cart-item">
        <img src="${i.image}" alt="${window.escapeHtml(i.name)}">
        <div class="cart-item-info">
          <div class="cart-item-title">${window.escapeHtml(i.name)}</div>
          <div class="cart-item-price">${window.fmt(i.price)}</div>
          <div class="cart-item-qty">
            <button onclick="window.changeQty('${i.id}', -1)">-</button>
            <span>${i.qty}</span>
            <button onclick="window.changeQty('${i.id}', 1)">+</button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="window.removeItem('${i.id}')">&times;</button>
      </div>`).join('');
  }

  const sub = cartSubtotal(), ship = computeShipping(), disc = computeDiscount();
  const total = sub + ship - disc;
  if (drawerSub) drawerSub.innerText = window.fmt(sub);
  if (drawerShip) drawerShip.innerText = ship === 0 ? 'FREE' : window.fmt(ship);
  if (drawerDisc) { drawerDisc.innerText = `-${window.fmt(disc)}`; if (drawerDisc.parentElement) drawerDisc.parentElement.style.display = disc > 0 ? 'flex' : 'none'; }
  if (totalEl) totalEl.innerText = window.fmt(Math.max(0, total));
  renderShipProgress();
}

function openDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('drawer-overlay');
  if (drawer) { drawer.classList.add('active'); drawer.classList.add('open'); }
  if (overlay) overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  window.dispatchEvent(new CustomEvent('rang:drawer-opened'));
  if (typeof loadPayPalSDK === 'function') loadPayPalSDK().then(renderPayPalButtons).catch(() => {});
}

function closeDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('drawer-overlay');
  if (drawer) { drawer.classList.remove('active'); drawer.classList.remove('open'); }
  if (overlay) overlay.classList.remove('active');
  document.body.style.overflow = '';
  window.dispatchEvent(new CustomEvent('rang:drawer-closed'));
}

// Delegated click listener for cart toggling
document.addEventListener('click', (e) => {
  if (e.target.closest('#cart-toggle, .cart-toggle, .cart-icon, [data-cart-toggle]')) {
    e.preventDefault();
    openDrawer();
  }
  if (e.target.closest('#close-drawer, .close-drawer, [data-close-drawer]')) {
    e.preventDefault();
    closeDrawer();
  }
  if (e.target.closest('#drawer-overlay')) {
    e.preventDefault();
    closeDrawer();
  }
});

function applyPromoCode(code) {
  const c = code.toUpperCase().trim();
  const sub = cartSubtotal();
  if (c.startsWith('CREATOR25-')) {
    if (sub < 35.00) { if (window.toast) window.toast('Creator vouchers require a $35 minimum.'); return; }
    cart.promoCode = c; cart.discount = 25.00;
    if (window.toast) window.toast(`Voucher ${c} applied! $25 OFF.`); saveCart(); return;
  }
  const promos = window.PROMO_CODES || {};
  const promo = promos[c];
  if (promo) {
    cart.promoCode = c;
    cart.discount = promo.type === 'percent' ? sub * promo.value : promo.value;
    if (window.toast) window.toast(`Promo ${c} applied!`); saveCart();
  } else { if (window.toast) window.toast('Invalid promo code.'); }
}

function generateOrderId() {
  const d = new Date().toISOString().slice(0,10).replace(/-/g, '');
  return `RO-${d}-${Math.floor(1000 + Math.random() * 9000)}`;
}

async function saveOrder(data) {
  const url = window.ORDER_WEBHOOK_URL || 'https://orders-api.khatrihemant.workers.dev/api/orders';
  try { await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); }
  catch(e) { console.error('Order log failed', e); }
}

let paypalSdkLoading = false;
async function loadPayPalSDK() {
  if (window.paypal) return window.paypal;
  if (paypalSdkLoading) {
    return new Promise(res => {
      let attempts = 0;
      const chk = setInterval(() => {
        attempts++;
        if (window.paypal || attempts > 30) {
          clearInterval(chk);
          res(window.paypal || null);
        }
      }, 100);
    });
  }
  paypalSdkLoading = true;
  return new Promise(resolve => {
    const s = document.createElement('script');
    s.src = 'https://www.paypal.com/sdk/js?client-id=AV6-76SIh24JwdKqUmEaQTkTPJY6tJpNq_l0CKkNVNNQKZKVrS2EMhW6p9vqlYKTFVlvn_je00t6A962&currency=USD&intent=capture';
    s.onload = () => { paypalSdkLoading = false; resolve(window.paypal); };
    s.onerror = () => { paypalSdkLoading = false; resolve(null); };
    document.head.appendChild(s);
  });
}

function renderPayPalButtons() {
  const c = document.getElementById('paypal-button-container');
  if (!c || !window.paypal || c.innerHTML !== '') return;
  try {
    window.paypal.Buttons({
      style: { layout: 'vertical', color: 'gold', shape: 'pill', label: 'paypal', height: 45 },
      createOrder: (data, actions) => {
        const orderId = generateOrderId();
        const total = Math.max(0.01, cartSubtotal() + computeShipping() - computeDiscount()).toFixed(2);
        return actions.order.create({ purchase_units: [{ amount: { currency_code: 'USD', value: total }, invoice_id: orderId, custom_id: orderId }] });
      },
      onApprove: (data, actions) => actions.order.capture().then(async details => {
        const orderId = data.orderID;
        await saveOrder({ order_id: orderId, customer: details.payer, shipping: details.purchase_units[0].shipping, items: cart.items, subtotal: cartSubtotal(), shipping_cost: computeShipping(), discount: computeDiscount(), total: cartSubtotal() + computeShipping() - computeDiscount() });
        if (window.trackEvent) window.trackEvent('purchase', { transaction_id: orderId, value: cartSubtotal() + computeShipping() - computeDiscount(), currency: 'USD' });
        cart.items = []; cart.promoCode = null; cart.discount = 0;
        saveCart(); closeDrawer();
        const main = document.getElementById('main-content') || document.body;
        main.innerHTML = `<div class="thank-you-page"><h1>✓ Order Confirmed!</h1><p>Thank you, ${details.payer.name.given_name}! Order ID: <strong>${orderId}</strong></p><button class="btn btn-primary" onclick="window.go(null, '/')">Continue Shopping</button></div>`;
      }),
      onError: err => { console.error('PayPal Error', err); if (window.toast) window.toast('Payment failed.'); }
    }).render('#paypal-button-container');
  } catch(e) {}
}

async function submitNewsletterEmail(email) {
  const url = window.NEWSLETTER_API || 'https://orders-api.khatrihemant.workers.dev/api/newsletter';
  try { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }); return r.ok; }
  catch(e) { return false; }
}

function initNewsletterForm() {
  document.querySelectorAll('.newsletter-form').forEach(f => {
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const input = f.querySelector('input');
      if (!input || !input.value) return;
      const ok = await submitNewsletterEmail(input.value);
      if (window.toast) window.toast(ok ? 'Thanks for subscribing!' : 'Something went wrong.');
      if (ok) input.value = '';
    });
  });
}

function initExitIntentPopup() {}
function initPWA() {}
function initMobileNav() {
  const burger = document.querySelector('.mobile-burger');
  const nav = document.querySelector('.nav-links');
  if (burger && nav) {
    burger.addEventListener('click', () => { nav.classList.toggle('active'); burger.classList.toggle('active'); });
    nav.querySelectorAll('a').forEach(l => l.addEventListener('click', () => { nav.classList.remove('active'); burger.classList.remove('active'); }));
  }
}

function updateMobileNavActive(path) {
  document.querySelectorAll('.nav-links a').forEach(l => {
    const h = l.getAttribute('href');
    l.classList.toggle('active', h === path);
  });
}

(function initCartFromStorage(){ const s = getStoredCart(); cart.items = s.items || []; })();

window.pdQty = pdQty;
window.renderProductDetail = renderProductDetail;
window.addToCart = addToCart;
window.changeQty = changeQty;
window.removeItem = removeItem;
window.openDrawer = openDrawer;
window.closeDrawer = closeDrawer;
window.applyPromoCode = applyPromoCode;
window.saveCart = saveCart;
window.renderCart = renderCart;
window.cart = cart;
window.cartSubtotal = cartSubtotal;
window.cartSubtotalCents = cartSubtotalCents;
window.computeShipping = computeShipping;
window.computeDiscount = computeDiscount;
window.generateOrderId = generateOrderId;
window.saveOrder = saveOrder;
window.loadPayPalSDK = loadPayPalSDK;
window.renderPayPalButtons = renderPayPalButtons;
window.initNewsletterForm = initNewsletterForm;
window.initExitIntentPopup = initExitIntentPopup;
window.initPWA = initPWA;
window.initMobileNav = initMobileNav;
window.updateMobileNavActive = updateMobileNavActive;
