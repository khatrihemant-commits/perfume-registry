/* ==========================================================================
   RANGOUTLET - CART, DRAWER & CHECKOUT ENGINE
   ========================================================================== */

// --- TOAST NOTIFICATIONS & ANALYTICS ---
function showToast(message, type = 'info') {
  const host = document.getElementById('toastHost') || document.body;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.style.cssText = `
    position: fixed; bottom: 20px; right: 20px; z-index: 99999;
    background: #111; color: #fff; padding: 12px 20px; border-radius: 6px;
    font-size: 14px; box-shadow: 0 10px 25px rgba(0,0,0,0.2);
    transition: opacity 0.3s ease, transform 0.3s ease; opacity: 0; transform: translateY(10px);
  `;
  if (type === 'error') toast.style.background = '#e53e3e';
  if (type === 'success') toast.style.background = '#2f855a';
  toast.textContent = message;
  host.appendChild(toast);
  
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function trackEvent(eventName, params = {}) {
  if (window.gtag) {
    window.gtag('event', eventName, params);
  }
}

// --- GUIDES & ARTICLE DATA ---
const GUIDES_DATA = {
  'how-to-choose-signature-scent': {
    title: 'How to Choose Your Signature Scent (2025 Guide)',
    category: 'Guide',
    readTime: '4 min read',
    date: 'Jan 2025',
    image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80',
    content: `
      <h2>Finding the Fragrance That Defines You</h2>
      <p>Your signature scent is an extension of your personality. Whether you lean toward fresh citrus notes or warm woody ambers, selecting the right fragrance requires understanding key families and concentration levels.</p>
      <h3>1. Understand Fragrance Families</h3>
      <p>Fragrances are grouped into major families: Fresh, Floral, Woody, and Oriental. Fresh fragrances feature citrus and aquatic notes, ideal for warm weather or daily office wear. Woody scents offer depth with cedar, sandalwood, and vetiver.</p>
      <h3>2. Test on Skin, Not Paper</h3>
      <p>Perfume interacts with your skin's unique pH, moisture levels, and warmth. Always spray onto your wrist and allow it to dry down for at least 30 minutes to experience the true heart and base notes.</p>
    `
  },
  'perfume-vs-cologne-concentration-guide': {
    title: 'Perfume Concentrations Explained: EDP vs EDT vs Parfum',
    category: 'Education',
    readTime: '5 min read',
    date: 'Feb 2025',
    image: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=800&q=80',
    content: `
      <h2>Demystifying Fragrance Strength</h2>
      <p>The main difference between Eau de Toilette (EDT) and Eau de Parfum (EDP) lies in the concentration of pure perfume oils mixed into the alcohol base.</p>
      <ul>
        <li><strong>Eau de Toilette (EDT):</strong> 5% – 15% oil concentration. Lasts 4–6 hours. Perfect for summer and light wear.</li>
        <li><strong>Eau de Parfum (EDP):</strong> 15% – 20% oil concentration. Lasts 6–9 hours. Deeper projection and longevity.</li>
        <li><strong>Parfum / Extrait:</strong> 20% – 40% concentration. Can last 12+ hours with rich, intimate sillage.</li>
      </ul>
    `
  }
};

function renderSocialShareBar(url, title) {
  const encUrl = encodeURIComponent(url);
  const encTitle = encodeURIComponent(title);
  return `
    <div class="share-bar" style="display:flex; gap:10px; margin-top:24px; padding-top:16px; border-top:1px solid #eee;">
      <span style="font-size:13px; font-weight:600; color:#666;">Share:</span>
      <a href="https://twitter.com/intent/tweet?url=${encUrl}&text=${encTitle}" target="_blank" rel="noopener" style="color:#1da1f2; text-decoration:none; font-size:13px;">Twitter</a>
      <a href="https://www.facebook.com/sharer/sharer.php?u=${encUrl}" target="_blank" rel="noopener" style="color:#4267b2; text-decoration:none; font-size:13px;">Facebook</a>
      <a href="https://api.whatsapp.com/send?text=${encTitle}%20${encUrl}" target="_blank" rel="noopener" style="color:#25d366; text-decoration:none; font-size:13px;">WhatsApp</a>
    </div>
  `;
}

// --- POPUPS & INTERACTIONS (DISABLED / OPTIONAL ROTATORS) ---
function initAnnounceRotator() {}
function initSocialProofToaster() {}
function initExitIntentPopup() {}
function initQuiz() {}

// --- CART & DRAWER ENGINE ---
function getStoredCart() {
  try {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem('cart', JSON.stringify(cart));
  } catch (e) {}
  renderCartBadge();
}

function renderCartBadge() {
  const cart = getStoredCart();
  const count = cart.reduce((acc, item) => acc + Number(item.qty || 1), 0);
  const el = document.getElementById('cartCount');
  if (el) el.textContent = count;
}

function addToCart(productId, qty = 1) {
  let cart = getStoredCart();
  const targetId = String(productId);
  const item = cart.find(i => String(i.id) === targetId);
  if (item) {
    item.qty = (Number(item.qty) || 1) + Number(qty);
  } else {
    cart.push({ id: productId, qty: Number(qty) });
  }
  saveCart(cart);
  openDrawer();
}

function changeQty(productId, delta) {
  let cart = getStoredCart();
  const targetId = String(productId);
  const item = cart.find(i => String(i.id) === targetId);
  if (item) {
    item.qty = (Number(item.qty) || 1) + delta;
    if (item.qty <= 0) {
      cart = cart.filter(i => String(i.id) !== targetId);
    }
    saveCart(cart);
    renderCart();
  }
}

function removeItem(productId) {
  let cart = getStoredCart();
  const targetId = String(productId);
  cart = cart.filter(i => String(i.id) !== targetId);
  saveCart(cart);
  renderCart();
}

function cartSubtotal() {
  const cart = getStoredCart();
  let subtotal = 0;
  cart.forEach(item => {
    const p = typeof findProductBySlugOrId === 'function' ? findProductBySlugOrId(item.id) : null;
    if (p) {
      subtotal += Number(p.price || 0) * Number(item.qty || 1);
    }
  });
  return subtotal;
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

function renderShipProgress(subtotal) {
  const bar = document.getElementById('shipProgressBar');
  const txt = document.getElementById('shipProgressTxt');
  if (!bar || !txt) return;
  const threshold = 50.00;
  if (subtotal >= threshold) {
    bar.style.width = '100%';
    txt.textContent = ' You unlocked FREE Express Shipping!';
  } else {
    const diff = (threshold - subtotal).toFixed(2);
    const pct = Math.min(100, (subtotal / threshold) * 100);
    bar.style.width = `${pct}%`;
    txt.textContent = `Add $${diff} more to claim FREE Express Shipping`;
  }
}

async function renderCart() {
  const container = document.getElementById('drawerItems');
  if (!container) return;

  if ((!window.state || !window.state.products || window.state.products.length === 0) && typeof loadCatalog === 'function') {
    await loadCatalog();
  }

  const cart = getStoredCart();
  if (cart.length === 0) {
    container.innerHTML = '<div style="padding: 32px 16px; text-align: center; color: #71717a; font-size:14px;">Your bag is empty.</div>';
    updateCartTotals();
    return;
  }

  let html = '';
  cart.forEach(item => {
    const p = typeof findProductBySlugOrId === 'function' ? findProductBySlugOrId(item.id) : null;
    if (!p) return;
    const safeTitle = typeof escapeHtml === 'function' ? escapeHtml(p.title) : p.title;
    const priceFormatted = typeof fmt === 'function' ? fmt(p.price) : `$${Number(p.price).toFixed(2)}`;

    html += `
      <div class="cart-item">
        <img src="${p.image}" alt="${safeTitle}">
        <div class="cart-item-info">
          <div class="cart-item-title">${safeTitle}</div>
          <div class="cart-item-price">${priceFormatted}</div>
          <div class="cart-item-qty">
            <button onclick="changeQty('${p.id}', -1)">-</button>
            <span>${item.qty}</span>
            <button onclick="changeQty('${p.id}', 1)">+</button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="removeItem('${p.id}')">&times;</button>
      </div>
    `;
  });

  container.innerHTML = html;
  updateCartTotals();
}

function updateCartTotals() {
  const subtotal = cartSubtotal();
  const discount = computeDiscount(subtotal);
  const total = Math.max(0, subtotal - discount);

  const subtotalEl = document.getElementById('sumSubtotal');
  const totalEl = document.getElementById('sumTotal');
  const discountEl = document.getElementById('sumDiscount');
  const discountRow = document.getElementById('sumDiscountRow');

  const priceFmt = typeof fmt === 'function' ? fmt : (n => `$${Number(n).toFixed(2)}`);

  if (subtotalEl) subtotalEl.textContent = priceFmt(subtotal);
  if (totalEl) totalEl.textContent = priceFmt(total);

  if (discount > 0) {
    if (discountEl) discountEl.textContent = `-${priceFmt(discount)}`;
    if (discountRow) discountRow.style.display = 'flex';
  } else {
    if (discountRow) discountRow.style.display = 'none';
  }

  renderShipProgress(subtotal);
}

async function openDrawer() {
  await renderCart();
  const d = document.getElementById('drawer');
  const o = document.getElementById('overlay');
  if (d) d.classList.add('active');
  if (o) o.classList.add('active');
}

function closeDrawer() {
  const d = document.getElementById('drawer');
  const o = document.getElementById('overlay');
  if (d) d.classList.remove('active');
  if (o) o.classList.remove('active');
}

function applyPromoCode() {
  const input = document.getElementById('promoInput');
  const msg = document.getElementById('promoMsg');
  if (!input || !msg) return;
  const code = input.value.trim().toUpperCase();

  if (!code) {
    msg.style.color = '#e53e3e';
    msg.textContent = 'Please enter a promo code.';
    return;
  }

  const subtotal = cartSubtotal();

  if (code.startsWith('CREATOR25-')) {
    if (subtotal < 35.00) {
      msg.style.color = '#e53e3e';
      msg.textContent = 'Creator vouchers require a minimum cart subtotal of $35.00.';
      return;
    }
    localStorage.setItem('appliedPromoCode', code);
    msg.style.color = '#2f855a';
    msg.textContent = 'Creator $25.00 discount applied!';
    updateCartTotals();
    return;
  }

  if (code === 'WELCOME10') {
    localStorage.setItem('appliedPromoCode', code);
    msg.style.color = '#2f855a';
    msg.textContent = '10% discount applied!';
    updateCartTotals();
    return;
  }

  msg.style.color = '#e53e3e';
  msg.textContent = 'Invalid promo code.';
}

// --- ORDER GENERATION & PAYPAL ---
function generateOrderId() {
  return 'RO-' + Math.floor(100000 + Math.random() * 900000);
}

function saveOrder(details) {
  try {
    const history = JSON.parse(localStorage.getItem('orderHistory') || '[]');
    history.unshift(details);
    localStorage.setItem('orderHistory', JSON.stringify(history));
  } catch(e){}
}

function loadPayPalSDK() {
  if (window.paypal) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = "https://www.paypal.com/sdk/js?client-id=AV6-76SIh24JwdKqUmEaQTkTPJY6tJpNq_l0CKkNVNNQKZKVrS2EMhW6p9vqlYKTFVlvn_je00t6A962&currency=USD&intent=capture";
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function renderPayPalButtons() {
  const container = document.getElementById('paypal-button-container');
  if (!container || !window.paypal) return;
  container.innerHTML = '';

  window.paypal.Buttons({
    createOrder: (data, actions) => {
      const sub = cartSubtotal();
      const disc = computeDiscount(sub);
      const finalAmt = Math.max(0.50, sub - disc).toFixed(2);
      return actions.order.create({
        purchase_units: [{
          amount: { value: finalAmt }
        }]
      });
    },
    onApprove: (data, actions) => {
      return actions.order.capture().then(details => {
        const orderId = generateOrderId();
        saveOrder({
          id: orderId,
          paypalId: details.id,
          date: new Date().toISOString(),
          amount: details.purchase_units[0].amount.value,
          items: getStoredCart()
        });
        localStorage.removeItem('cart');
        localStorage.removeItem('appliedPromoCode');
        renderCartBadge();
        closeDrawer();
        showToast(`Order ${orderId} placed successfully! Thank you.`, 'success');
      });
    },
    onError: (err) => {
      console.error('PayPal Error:', err);
      showToast('Payment could not be processed. Please try again.', 'error');
    }
  }).render('#paypal-button-container');
}

// --- FORMS & INITIALIZERS ---
function submitNewsletterEmail(email) {
  showToast('Thank you for subscribing to RangOutlet!', 'success');
  trackEvent('generate_lead', { category: 'newsletter', label: email });
}

function initNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    if (input && input.value) {
      submitNewsletterEmail(input.value);
      input.value = '';
    }
  });
}

function initSearchUI() {
  const searchInput = document.getElementById('navSearchInput');
  const searchPanel = document.getElementById('searchPanel');
  if (!searchInput || !searchPanel) return;

  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    if (q.length < 2) {
      searchPanel.style.display = 'none';
      return;
    }
    const matches = (window.state?.products || []).filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.brand.toLowerCase().includes(q)
    ).slice(0, 5);

    if (matches.length === 0) {
      searchPanel.innerHTML = '<div style="padding:12px; font-size:13px; color:#888;">No matching fragrances found.</div>';
    } else {
      searchPanel.innerHTML = matches.map(p => `
        <div class="search-item" onclick="go('/product/${p.slug}'); document.getElementById('searchPanel').style.display='none';" style="display:flex; align-items:center; gap:10px; padding:8px 12px; cursor:pointer; border-bottom:1px solid #eee;">
          <img src="${p.image}" style="width:36px; height:36px; object-fit:cover; border-radius:4px;">
          <div>
            <div style="font-size:13px; font-weight:600;">${p.title}</div>
            <div style="font-size:11px; color:#b48956;">${typeof fmt === 'function' ? fmt(p.price) : '$' + p.price}</div>
          </div>
        </div>
      `).join('');
    }
    searchPanel.style.display = 'block';
  });

  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !searchPanel.contains(e.target)) {
      searchPanel.style.display = 'none';
    }
  });
}

function initMobileNav() {}
function initPWA() {}

// Export methods globally for inline onclick attributes
window.showToast = showToast;
window.trackEvent = trackEvent;
window.getStoredCart = getStoredCart;
window.saveCart = saveCart;
window.renderCartBadge = renderCartBadge;
window.addToCart = addToCart;
window.changeQty = changeQty;
window.removeItem = removeItem;
window.cartSubtotal = cartSubtotal;
window.computeDiscount = computeDiscount;
window.renderCart = renderCart;
window.openDrawer = openDrawer;
window.closeDrawer = closeDrawer;
window.applyPromoCode = applyPromoCode;
window.renderPayPalButtons = renderPayPalButtons;
