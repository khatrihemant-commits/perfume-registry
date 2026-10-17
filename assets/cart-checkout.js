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
    <div class="product-detail-container fade-in" style="padding:40px 20px;max-width:1200px;margin:0 auto;">
      <nav class="breadcrumb" style="margin-bottom:20px;color:#666;">
        <a href="/" onclick="window.go(event, '/')">Home</a> / 
        <a href="/shop" onclick="window.go(event, '/shop')">Shop</a> / ${escapeHtml(p.name)}
      </nav>
      <div class="product-detail-top" style="display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start;">
        <div class="product-detail-image">
          <img src="${p.image}" alt="${escapeHtml(p.name)}" style="width:100%;border-radius:8px;" onerror="this.src='${window.__svgPh || ''}'">
        </div>
        <div class="product-detail-info">
          <div style="color:#999;text-transform:uppercase;font-size:12px;letter-spacing:1px;">${escapeHtml(p.brand || '')}</div>
          <h1 style="margin:10px 0;">${escapeHtml(p.name)}</h1>
          <div style="margin:15px 0;">${starsStr} <span style="color:#666;">(${r.reviews} reviews)</span></div>
          <div style="font-size:28px;font-weight:bold;margin:20px 0;">${fmt(p.price)}</div>
          <p style="color:#555;line-height:1.6;">${escapeHtml(p.description || 'Premium quality product, authentic and guaranteed.')}</p>
          <div style="display:flex;gap:15px;align-items:center;margin:30px 0;">
            <div style="display:flex;align-items:center;border:1px solid #ddd;border-radius:4px;">
              <button onclick="pdQty=Math.max(1, pdQty-1); document.getElementById('pd-qty-val').innerText=pdQty" style="padding:8px 14px;background:none;border:none;cursor:pointer;">-</button>
              <span id="pd-qty-val" style="padding:8px 14px;">1</span>
              <button onclick="pdQty++; document.getElementById('pd-qty-val').innerText=pdQty" style="padding:8px 14px;background:none;border:none;cursor:pointer;">+</button>
            </div>
            <button class="btn btn-primary" onclick="window.addToCart('${p.id}', pdQty)" style="padding:12px 30px;background:#000;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:600;">Add to Cart</button>
          </div>
          <div style="display:flex;gap:20px;padding:20px 0;border-top:1px solid #eee;color:#666;font-size:14px;">
            <div>🛡 100% Authentic</div>
            <div>🚚 Fast Shipping</div>
            <div>↩ 30-Day Returns</div>
          </div>
        </div>
      </div>
      <div style="margin-top:60px;">
        <h2>You May Also Like</h2>
        <div class="product-grid" id="related-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:20px;margin-top:20px;"></div>
      </div>
    </div>`;

  if (window.injectProductSchema) window.injectProductSchema(p);

  const relGrid = document.getElementById('related-grid');
  if (relGrid) {
    const related = state.all.filter(x => x.id !== p.id && x.category === p.category).slice(0, 4);
    related.forEach(rp => { const c = productCard(rp); relGrid.appendChild(c); wireCardEvents(c, rp); });
  }
  window.scrollTo(0, 0);
}

// ============ CART ============
const cart = { items: [], promoCode: null, discount: 0 };

function getStoredCart() { try { return JSON.parse(localStorage.getItem('rangoutlet_cart') || '{"items":[]}'); } catch(e) { return { items: [] }; } }
function saveCart() {
  try { localStorage.setItem('rangoutlet_cart', JSON.stringify({ items: cart.items })); } catch(e) {}
  renderCart();
  window.dispatchEvent(new CustomEvent('rang:cart-updated', { detail: { cart: cart.items, subtotal: cartSubtotal(), shipping: computeShipping(), discount: cart.discount, total: cartSubtotal() + computeShipping() - cart.discount, totalCents: cartSubtotalCents() } }));
}

function addToCart(id, qty = 1) {
  const p = state.all.find(x => x.id === id);
  if (!p) { console.warn('Product not found:', id); return; }
  const ex = cart.items.find(x => x.id === id);
  if (ex) ex.qty += qty;
  else cart.items.push({ ...p, qty });
  saveCart();
  openDrawer();
  if (window.trackEvent) window.trackEvent('add_to_cart', { id: p.id, name: p.name, price: p.price });
}

function changeQty(id, delta) {
  const item = cart.items.find(x => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart.items = cart.items.filter(x => x.id !== id);
  saveCart();
}

function removeItem(id) { cart.items = cart.items.filter(x => x.id !== id); saveCart(); }
function cartSubtotal() { return cart.items.reduce((a, i) => a + (i.price * i.qty), 0); }
function cartSubtotalCents() { return Math.round((cartSubtotal() - cart.discount) * 100); }
function computeShipping() { const s = cartSubtotal(); return s === 0 ? 0 : (s >= FREE_SHIP_THRESHOLD ? 0 : FLAT_SHIPPING); }
function computeDiscount() { return cart.discount; }

function renderShipProgress() {
  const s = cartSubtotal();
  const bar = document.getElementById('ship-progress-bar');
  const text = document.getElementById('ship-progress-text');
  if (!bar || !text) return;
  const prog = Math.min(100, (s / FREE_SHIP_THRESHOLD) * 100);
  bar.style.width = prog + '%';
  text.innerText = s >= FREE_SHIP_THRESHOLD ? "You've unlocked FREE Shipping!" : `Add ${fmt(FREE_SHIP_THRESHOLD - s)} more for FREE Shipping`;
}

function renderCart() {
  const container = document.getElementById('cart-items-container');
  const badge = document.querySelector('.cart-count');
  const totalEl = document.getElementById('cart-total-amt');
  const drawerSub = document.getElementById('drawer-subtotal-amt');
  const drawerShip = document.getElementById('drawer-shipping-amt');
  const drawerDisc = document.getElementById('drawer-discount-amt');

  const count = cart.items.reduce((a, i) => a + i.qty, 0);
  if (badge) badge.innerText = count;
  if (!container) return;

  if (cart.items.length === 0) {
    container.innerHTML = '<div class="empty-cart" style="padding:40px;text-align:center;"><p>Your cart is empty</p><button class="btn btn-outline" onclick="window.closeDrawer(); window.go(null, \'/shop\')" style="padding:10px 20px;margin-top:10px;cursor:pointer;">Start Shopping</button></div>';
  } else {
    container.innerHTML = cart.items.map(i => `
      <div class="cart-item" style="display:flex;gap:12px;padding:15px 0;border-bottom:1px solid #eee;">
        <img src="${i.image}" alt="${escapeHtml(i.name)}" style="width:70px;height:70px;object-fit:cover;border-radius:4px;">
        <div class="cart-item-info" style="flex:1;">
          <div class="cart-item-title" style="font-weight:600;font-size:14px;">${escapeHtml(i.name)}</div>
          <div class="cart-item-price" style="color:#666;margin:4px 0;">${fmt(i.price)}</div>
          <div class="cart-item-qty" style="display:inline-flex;align-items:center;border:1px solid #ddd;border-radius:4px;">
            <button onclick="window.changeQty('${i.id}', -1)" style="padding:4px 10px;background:none;border:none;cursor:pointer;">-</button>
            <span style="padding:4px 10px;">${i.qty}</span>
            <button onclick="window.changeQty('${i.id}', 1)" style="padding:4px 10px;background:none;border:none;cursor:pointer;">+</button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="window.removeItem('${i.id}')" style="background:none;border:none;font-size:20px;cursor:pointer;color:#999;">&times;</button>
      </div>`).join('');
  }

  const sub = cartSubtotal(), ship = computeShipping(), disc = computeDiscount();
  const total = sub + ship - disc;
  if (drawerSub) drawerSub.innerText = fmt(sub);
  if (drawerShip) drawerShip.innerText = ship === 0 ? 'FREE' : fmt(ship);
  if (drawerDisc) { drawerDisc.innerText = `-${fmt(disc)}`; if (drawerDisc.parentElement) drawerDisc.parentElement.style.display = disc > 0 ? 'flex' : 'none'; }
  if (totalEl) totalEl.innerText = fmt(Math.max(0, total));
  renderShipProgress();
}

// DRAWER
function openDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('drawer-overlay');
  if (drawer) { drawer.classList.add('active'); drawer.classList.add('open'); }
  if (overlay) overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  window.dispatchEvent(new CustomEvent('rang:drawer-opened'));
  if (typeof loadPayPalSDK === 'function') loadPayPalSDK().then(renderPayPalButtons);
}

function closeDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('drawer-overlay');
  if (drawer) { drawer.classList.remove('active'); drawer.classList.remove('open'); }
  if (overlay) overlay.classList.remove('active');
  document.body.style.overflow = '';
  window.dispatchEvent(new CustomEvent('rang:drawer-closed'));
}

// PROMO
function applyPromoCode(code) {
  const c = code.toUpperCase().trim();
  const sub = cartSubtotal();
  if (c.startsWith('CREATOR25-')) {
    if (sub < 35.00) { toast('Creator vouchers require a $35 minimum.'); return; }
    cart.promoCode = c; cart.discount = 25.00;
    toast(`Voucher ${c} applied! $25 OFF.`); saveCart(); return;
  }
  const promo = PROMO_CODES[c];
  if (promo) {
    cart.promoCode = c;
    cart.discount = promo.type === 'percent' ? sub * promo.value : promo.value;
    toast(`Promo ${c} applied!`); saveCart();
  } else { toast('Invalid promo code.'); }
}

function generateOrderId() {
  const d = new Date().toISOString().slice(0,10).replace(/-/g, '');
  return `RO-${d}-${Math.floor(1000 + Math.random() * 9000)}`;
}

async function saveOrder(data) {
  try { await fetch(ORDER_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); }
  catch(e) { console.error('Order log failed', e); }
}

// PAYPAL
let paypalSdkLoading = false;
async function loadPayPalSDK() {
  if (window.paypal) return window.paypal;
  if (paypalSdkLoading) return new Promise(res => { const chk = setInterval(() => { if (window.paypal) { clearInterval(chk); res(window.paypal); } }, 100); });
  paypalSdkLoading = true;
  return new Promise(resolve => {
    const s = document.createElement('script');
    s.src = 'https://www.paypal.com/sdk/js?client-id=AV6-76SIh24JwdKqUmEaQTkTPJY6tJpNq_l0CKkNVNNQKZKVrS2EMhW6p9vqlYKTFVlvn_je00t6A962&currency=USD&intent=capture';
    s.onload = () => resolve(window.paypal);
    document.head.appendChild(s);
  });
}

function renderPayPalButtons() {
  const c = document.getElementById('paypal-button-container');
  if (!c || !window.paypal || c.innerHTML !== '') return;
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
      main.innerHTML = `<div style="padding:60px 20px;text-align:center;"><h1>✓ Order Confirmed!</h1><p>Thank you, ${details.payer.name.given_name}! Order ID: <strong>${orderId}</strong></p><button class="btn btn-primary" onclick="window.go(null, '/')" style="padding:12px 30px;margin-top:20px;background:#000;color:#fff;border:none;cursor:pointer;">Continue Shopping</button></div>`;
    }),
    onError: err => { console.error('PayPal Error', err); toast('Payment failed.'); }
  }).render('#paypal-button-container');
}

// NEWSLETTER
async function submitNewsletterEmail(email) {
  try { const r = await fetch(NEWSLETTER_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }); return r.ok; }
  catch(e) { return false; }
}

function initNewsletterForm() {
  document.querySelectorAll('.newsletter-form').forEach(f => {
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const input = f.querySelector('input');
      if (!input || !input.value) return;
      const ok = await submitNewsletterEmail(input.value);
      toast(ok ? 'Thanks for subscribing!' : 'Something went wrong.');
      if (ok) input.value = '';
    });
  });
}

// EXIT INTENT, PWA, MOBILE NAV
function initExitIntentPopup() {
  if (localStorage.getItem('rangoutlet_exit_popup_seen')) return;
  let shown = false;
  document.addEventListener('mouseleave', e => {
    if (e.clientY < 0 && !shown) {
      shown = true;
      localStorage.setItem('rangoutlet_exit_popup_seen', 'true');
      const m = document.createElement('div');
      m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:9999;';
      m.innerHTML = `<div style="background:#fff;padding:40px;border-radius:8px;text-align:center;max-width:400px;position:relative;"><button style="position:absolute;top:10px;right:15px;background:none;border:none;font-size:24px;cursor:pointer;">&times;</button><h2>Wait! Don't Miss Out</h2><p>Get 10% OFF with code:</p><div style="font-size:24px;font-weight:bold;padding:15px;background:#f5f5f5;margin:15px 0;">WELCOME10</div><button style="padding:12px 30px;background:#000;color:#fff;border:none;border-radius:4px;cursor:pointer;">Claim Now</button></div>`;
      document.body.appendChild(m);
      m.querySelector('button').onclick = () => m.remove();
      m.querySelectorAll('button')[1].onclick = () => m.remove();
    }
  });
}

function initPWA() {
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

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

// Boot cart from storage
(function initCartFromStorage(){ const s = getStoredCart(); cart.items = s.items || []; })();

// Attach drawer buttons after DOM ready
function wireDrawerButtons() {
  const toggle = document.getElementById('cart-toggle') || document.querySelector('[data-cart-toggle]');
  const close = document.getElementById('close-drawer') || document.querySelector('[data-close-drawer]');
  const overlay = document.getElementById('drawer-overlay');
  if (toggle && !toggle._wired) { toggle._wired = true; toggle.addEventListener('click', e => { e.preventDefault(); openDrawer(); }); }
  if (close && !close._wired) { close._wired = true; close.addEventListener('click', closeDrawer); }
  if (overlay && !overlay._wired) { overlay._wired = true; overlay.addEventListener('click', closeDrawer); }
  const promoBtn = document.getElementById('apply-promo');
  if (promoBtn && !promoBtn._wired) {
    promoBtn._wired = true;
    promoBtn.addEventListener('click', () => { const i = document.getElementById('promo-input'); if (i && i.value) applyPromoCode(i.value); });
  }
}

// Exports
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
window.wireDrawerButtons = wireDrawerButtons;
window.__svgPh = __svgPh;
