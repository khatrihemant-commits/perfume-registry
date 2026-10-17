// ---------------- Product Detail ----------------
let pdQty = 1;

function renderProductDetail(p) {
  pdQty = 1;
  const main = document.getElementById('main-content');
  const { rating, reviews } = getRatingAndReviews(p.id);
  const starsHtml = renderVisualStarRatingUI(rating);

  // Layout with standard style.css classes
  main.innerHTML = `
    <div class="product-detail-container fade-in">
      <div class="product-detail-top">
        <div class="product-detail-image">
          <img src="${p.image}" alt="${p.name}" loading="lazy">
        </div>
        <div class="product-detail-info">
          <nav class="breadcrumb">
            <a href="/" onclick="go(event, '/')">Home</a> / 
            <a href="/shop" onclick="go(event, '/shop')">Shop</a> / ${p.name}
          </nav>
          <h1>${p.name}</h1>
          <div class="pd-rating">
            ${starsHtml}
            <span class="pd-review-count">(${reviews} reviews)</span>
          </div>
          <div class="pd-price-row">
            <span class="pd-price">${fmt(p.price)}</span>
            <span class="pd-tag">In Stock</span>
          </div>
          <p class="pd-description">${p.description || 'Premium quality product, authentic and guaranteed.'}</p>
          
          <div class="pd-actions">
            <div class="qty-selector">
              <button onclick="pdQty=Math.max(1, pdQty-1); document.getElementById('pd-qty-val').innerText=pdQty">-</button>
              <span id="pd-qty-val">1</span>
              <button onclick="pdQty++; document.getElementById('pd-qty-val').innerText=pdQty">+</button>
            </div>
            <button class="btn btn-primary" onclick="addToCart('${p.id}', pdQty)">Add to Cart</button>
          </div>

          <div class="pd-trust-signals">
            <div class="trust-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span>100% Authentic</span>
            </div>
            <div class="trust-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
              <span>Fast Shipping</span>
            </div>
          </div>
        </div>
      </div>

      <div class="pd-extra-info">
        <div class="pd-tabs">
          <button class="pd-tab active">Description</button>
          <button class="pd-tab">Specifications</button>
        </div>
        <div class="pd-tab-content">
          <p>${p.description || 'This premium fragrance offers a long-lasting scent profile with top notes curated for sophistication.'}</p>
          <div class="pd-faq-accordion" id="pdFaqAccordion">
             <div class="faq-item">
               <div class="faq-q">Is this product authentic?</div>
               <div class="faq-a">Yes, we only source 100% original products directly from authorized distributors.</div>
             </div>
             <div class="faq-item">
               <div class="faq-q">What is the return policy?</div>
               <div class="faq-a">We offer a 30-day return policy for unopened and unused items.</div>
             </div>
          </div>
        </div>
      </div>

      <div class="fbt-container" id="fbt-container"></div>

      <div class="related-products">
        <h2>You May Also Like</h2>
        <div class="product-grid" id="related-grid"></div>
      </div>
    </div>
  `;

  // Inject PDP Schema
  updateProductSchema(p);

  // PDP FAQ Accordion
  setTimeout(() => {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
      item.querySelector('.faq-q').addEventListener('click', () => {
        item.classList.toggle('active');
      });
    });
    
    // Add FAQ JSON-LD
    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [{
        "@type": "Question",
        "name": "Is this product authentic?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, we only source 100% original products directly from authorized distributors."
        }
      }, {
        "@type": "Question",
        "name": "What is the return policy?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We offer a 30-day return policy for unopened and unused items."
        }
      }]
    };
    let script = document.getElementById('json-ld-faq-schema');
    if (!script) {
      script = document.createElement('script');
      script.id = 'json-ld-faq-schema';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(faqSchema);
  }, 100);

  // Related Products
  const relatedGrid = document.getElementById('related-grid');
  const related = state.all.filter(x => x.id !== p.id && x.category === p.category).slice(0, 4);
  related.forEach(rp => {
    const card = productCard(rp);
    relatedGrid.appendChild(card);
    wireCardEvents(card, rp);
  });

  // Frequently Bought Together (FBT) logic
  const fbtContainer = document.getElementById('fbt-container');
  const fbtItem = state.all.find(x => x.id !== p.id && x.category === p.category && x.price < 50) || state.all[0];
  if (fbtItem && fbtContainer) {
    const totalVal = p.price + fbtItem.price;
    fbtContainer.innerHTML = `
      <h3>Frequently Bought Together</h3>
      <div class="fbt-flex">
        <div class="fbt-product">
          <img src="${p.image}" alt="${p.name}">
          <span>${p.name}</span>
        </div>
        <div class="fbt-plus">+</div>
        <div class="fbt-product">
          <img src="${fbtItem.image}" alt="${fbtItem.name}">
          <span>${fbtItem.name}</span>
        </div>
        <div class="fbt-summary">
          <p class="fbt-total">Total: <span>${fmt(totalVal)}</span></p>
          <button class="btn btn-primary" id="addBundleBtn">Add Both to Cart</button>
        </div>
      </div>
    `;
    document.getElementById('addBundleBtn')?.addEventListener('click', () => {
      addToCart(p.id, 1);
      addToCart(fbtItem.id, 1);
      applyPromoCode('BUNDLE5');
      toast("Bundle added! BUNDLE5 discount applied.");
    });
  }

  window.scrollTo(0,0);
}

function updateProductSchema(product) {
  injectProductSchema(product);
}

function clearProductSchema() {
  const s = document.getElementById('json-ld-product');
  if (s) s.remove();
}

// 🛒 CART & STATE PERSISTENCE
const cart = {
  items: [],
  promoCode: null,
  discount: 0
};

const memoryCartFallback = { items: [] };

function getStoredCart() {
  try {
    const saved = localStorage.getItem('rangoutlet_cart');
    return saved ? JSON.parse(saved) : { items: [] };
  } catch(e) { 
    return memoryCartFallback; 
  }
}

function saveCart() {
  try {
    localStorage.setItem('rangoutlet_cart', JSON.stringify({ items: cart.items }));
  } catch(e) {}
  renderCart();
  
  // Custom event for cross-file sync
  window.dispatchEvent(new CustomEvent('rang:cart-updated', { 
    detail: { 
      cart: cart.items, 
      subtotal: cartSubtotal(),
      shipping: computeShipping(),
      discount: cart.discount,
      total: cartSubtotal() + computeShipping() - cart.discount,
      totalCents: cartSubtotalCents() 
    } 
  }));
}

function addToCart(id, qty = 1) {
  const p = state.all.find(x => x.id === id);
  if (!p) return;
  const existing = cart.items.find(x => x.id === id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.items.push({ ...p, qty });
  }
  saveCart();
  openDrawer();
  trackEvent('add_to_cart', { id: p.id, name: p.name, price: p.price });
}

function changeQty(id, delta) {
  const item = cart.items.find(x => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart.items = cart.items.filter(x => x.id !== id);
  }
  saveCart();
}

function removeItem(id) {
  cart.items = cart.items.filter(x => x.id !== id);
  saveCart();
}

function cartSubtotalCents() {
  const sub = cart.items.reduce((acc, item) => acc + (item.price * item.qty), 0);
  return Math.round((sub - cart.discount) * 100);
}

function cartSubtotal() {
  return cart.items.reduce((acc, item) => acc + (item.price * item.qty), 0);
}

function computeShipping() {
  const sub = cartSubtotal();
  if (sub === 0) return 0;
  return sub >= FREE_SHIP_THRESHOLD ? 0 : FLAT_SHIPPING;
}

function computeDiscount() {
  return cart.discount;
}

function renderShipProgress() {
  const sub = cartSubtotal();
  const progress = Math.min(100, (sub / FREE_SHIP_THRESHOLD) * 100);
  const remaining = FREE_SHIP_THRESHOLD - sub;
  const bar = document.getElementById('ship-progress-bar');
  const text = document.getElementById('ship-progress-text');
  if (!bar || !text) return;

  bar.style.width = progress + '%';
  if (sub >= FREE_SHIP_THRESHOLD) {
    text.innerText = "You've unlocked FREE Shipping!";
    text.style.color = "var(--primary-color)";
  } else {
    text.innerText = `Add ${fmt(remaining)} more for FREE Shipping`;
    text.style.color = "var(--text-muted)";
  }
}

function renderCart() {
  const container = document.getElementById('cart-items-container');
  const badge = document.querySelector('.cart-count');
  const totalEl = document.getElementById('cart-total-amt');
  const drawerSub = document.getElementById('drawer-subtotal-amt');
  const drawerShip = document.getElementById('drawer-shipping-amt');
  const drawerDisc = document.getElementById('drawer-discount-amt');

  const count = cart.items.reduce((acc, i) => acc + i.qty, 0);
  if (badge) badge.innerText = count;

  if (!container) return;

  if (cart.items.length === 0) {
    container.innerHTML = '<div class="empty-cart"><p>Your cart is empty</p><button class="btn btn-outline" onclick="closeDrawer(); go(event, \'/shop\')">Start Shopping</button></div>';
  } else {
    container.innerHTML = cart.items.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-info">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">${fmt(item.price)}</div>
          <div class="cart-item-qty">
            <button onclick="changeQty('${item.id}', -1)">-</button>
            <span>${item.qty}</span>
            <button onclick="changeQty('${item.id}', 1)">+</button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="removeItem('${item.id}')">&times;</button>
      </div>
    `).join('');
  }

  const sub = cartSubtotal();
  const ship = computeShipping();
  const disc = computeDiscount();
  const total = sub + ship - disc;

  if (drawerSub) drawerSub.innerText = fmt(sub);
  if (drawerShip) drawerShip.innerText = ship === 0 ? 'FREE' : fmt(ship);
  if (drawerDisc) {
    drawerDisc.innerText = `-${fmt(disc)}`;
    drawerDisc.parentElement.style.display = disc > 0 ? 'flex' : 'none';
  }
  if (totalEl) totalEl.innerText = fmt(Math.max(0, total));

  renderShipProgress();
}

// DRAWER
const drawer = document.getElementById('cart-drawer');
const overlay = document.getElementById('drawer-overlay');

function openDrawer() {
  if (drawer) drawer.classList.add('active');
  if (overlay) overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  window.dispatchEvent(new CustomEvent('rang:drawer-opened'));
  
  // Re-init PayPal when drawer opens to ensure total is fresh
  if (typeof loadPayPalSDK === 'function') {
    loadPayPalSDK().then(renderPayPalButtons);
  }
}

function closeDrawer() {
  if (drawer) drawer.classList.remove('active');
  if (overlay) overlay.classList.remove('active');
  document.body.style.overflow = '';
  window.dispatchEvent(new CustomEvent('rang:drawer-closed'));
}

document.getElementById('cart-toggle')?.addEventListener('click', (e) => {
  e.preventDefault();
  openDrawer();
});
document.getElementById('close-drawer')?.addEventListener('click', closeDrawer);
overlay?.addEventListener('click', closeDrawer);

// PROMO CODES
function applyPromoCode(code) {
  const c = code.toUpperCase().trim();
  const sub = cartSubtotal();

  // Creator Voucher Logic: $25 OFF, requires $35 min
  if (c.startsWith("CREATOR25-")) {
    if (sub < 35.00) {
      toast("Creator vouchers require a $35 minimum subtotal.");
      return;
    }
    cart.promoCode = c;
    cart.discount = 25.00;
    toast(`Voucher ${c} applied! $25 OFF.`);
    saveCart();
    return;
  }

  const promo = PROMO_CODES[c];
  if (promo) {
    cart.promoCode = c;
    if (promo.type === 'percent') {
      cart.discount = sub * promo.value;
    } else {
      cart.discount = promo.value;
    }
    toast(`Promo ${c} applied!`);
    saveCart();
  } else {
    toast("Invalid promo code.");
  }
}

document.getElementById('apply-promo')?.addEventListener('click', () => {
  const input = document.getElementById('promo-input');
  if (input && input.value) applyPromoCode(input.value);
});

// CHECKOUT HELPERS
function generateOrderId() {
  const date = new Date().toISOString().slice(0,10).replace(/-/g,'');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `RO-${date}-${rand}`;
}

async function saveOrder(orderData) {
  try {
    await fetch(ORDER_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
  } catch(e) { console.error("Order logging failed", e); }
}

// 💳 PAYPAL SDK HANDSHAKE
let paypalSdkLoading = false;
async function loadPayPalSDK() {
  if (window.paypal) return window.paypal;
  if (paypalSdkLoading) return new Promise(res => {
     const check = setInterval(() => {
       if (window.paypal) { clearInterval(check); res(window.paypal); }
     }, 100);
  });
  
  paypalSdkLoading = true;
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=AV6-76SIh24JwdKqUmEaQTkTPJY6tJpNq_l0CKkNVNNQKZKVrS2EMhW6p9vqlYKTFVlvn_je00t6A962&currency=USD&intent=capture`;
    script.onload = () => resolve(window.paypal);
    document.head.appendChild(script);
  });
}

function renderPayPalButtons() {
  const container = document.getElementById('paypal-button-container');
  if (!container || !window.paypal || container.innerHTML !== '') return;

  window.paypal.Buttons({
    style: { layout: 'vertical', color: 'gold', shape: 'pill', label: 'paypal', height: 45 },
    createOrder: (data, actions) => {
      const orderId = generateOrderId();
      const sub = cartSubtotal();
      const ship = computeShipping();
      const disc = computeDiscount();
      const total = Math.max(0.01, (sub + ship - disc)).toFixed(2);

      return actions.order.create({
        purchase_units: [{
          amount: { currency_code: 'USD', value: total },
          invoice_id: orderId,
          custom_id: orderId
        }]
      });
    },
    onApprove: (data, actions) => {
      return actions.order.capture().then(async (details) => {
        const orderId = data.orderID;
        const orderData = {
          order_id: orderId,
          customer: details.payer,
          shipping: details.purchase_units[0].shipping,
          items: cart.items,
          subtotal: cartSubtotal(),
          shipping_cost: computeShipping(),
          discount: computeDiscount(),
          total: cartSubtotal() + computeShipping() - computeDiscount()
        };

        await saveOrder(orderData);
        
        // Conversion tracking
        trackEvent('purchase', {
          transaction_id: orderId,
          value: orderData.total,
          currency: 'USD',
          items: cart.items.map(i => ({ id: i.id, name: i.name }))
        });

        cart.items = [];
        cart.promoCode = null;
        cart.discount = 0;
        saveCart();
        closeDrawer();
        
        document.getElementById('main-content').innerHTML = `
          <div class="thank-you-page">
            <div class="success-icon">✓</div>
            <h1>Order Confirmed!</h1>
            <p>Thank you, ${details.payer.name.given_name}! Your order has been placed.</p>
            <p>Order ID: <strong>${orderId}</strong></p>
            <button class="btn btn-primary" onclick="go(event, '/')">Continue Shopping</button>
          </div>
        `;
      });
    },
    onError: (err) => {
      console.error("PayPal Error", err);
      toast("Payment failed. Please try again.");
    }
  }).render('#paypal-button-container');
}

// 📧 NEWSLETTER
async function submitNewsletterEmail(email) {
  try {
    const res = await fetch(NEWSLETTER_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    return res.ok;
  } catch(e) { return false; }
}

function initNewsletterForm() {
  const forms = document.querySelectorAll('.newsletter-form');
  forms.forEach(f => {
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = f.querySelector('input');
      const email = input.value;
      if (!email) return;
      const ok = await submitNewsletterEmail(email);
      if (ok) {
        toast("Thanks for subscribing!");
        input.value = '';
      } else {
        toast("Something went wrong. Try again.");
      }
    });
  });
}

// 🛑 EXIT INTENT
function initExitIntentPopup() {
  if (localStorage.getItem('rangoutlet_exit_popup_seen')) return;

  let shown = false;
  document.addEventListener('mouseleave', (e) => {
    if (e.clientY < 0 && !shown) {
      shown = true;
      localStorage.setItem('rangoutlet_exit_popup_seen', 'true');
      const modal = document.createElement('div');
      modal.className = 'exit-modal active';
      modal.innerHTML = `
        <div class="exit-modal-content">
          <button class="exit-close">&times;</button>
          <h2>Wait! Don't Miss Out</h2>
          <p>Get 10% OFF your first order with code:</p>
          <div class="exit-code">WELCOME10</div>
          <button class="btn btn-primary" onclick="this.parentElement.parentElement.remove()">Claim Now</button>
        </div>
      `;
      document.body.appendChild(modal);
      modal.querySelector('.exit-close').onclick = () => modal.remove();
    }
  });
}

// 📱 PWA & MOBILE
function initPWA() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }

  // Basic "Add to Home" prompt logic (simulated)
  if (!localStorage.getItem('rangoutlet_pwa_prompt_seen')) {
    setTimeout(() => {
      // Toast notification for PWA
      // toast("Install our app for a better experience!");
      localStorage.setItem('rangoutlet_pwa_prompt_seen', 'true');
    }, 15000);
  }
}

function initMobileNav() {
  const burger = document.querySelector('.mobile-burger');
  const nav = document.querySelector('.nav-links');
  burger?.addEventListener('click', () => {
    nav.classList.toggle('active');
    burger.classList.toggle('active');
  });
  
  // Close menu when link clicked
  const links = document.querySelectorAll('.nav-links a');
  links.forEach(l => l.addEventListener('click', () => {
    nav.classList.remove('active');
    burger.classList.remove('active');
  }));
}

function updateMobileNavActive(path) {
  const links = document.querySelectorAll('.nav-links a');
  links.forEach(l => {
    const href = l.getAttribute('href');
    if (href === path) l.classList.add('active');
    else l.classList.remove('active');
  });
}

// ---------------- Search ----------------
const searchToggle = document.getElementById('search-toggle');
const searchPanel = document.getElementById('search-panel');
const navSearchInput = document.getElementById('nav-search-input');
const navSearchResults = document.getElementById('nav-search-results');

searchToggle?.addEventListener('click', () => {
  searchPanel?.classList.toggle('active');
  if (searchPanel?.classList.contains('active')) {
    navSearchInput?.focus();
  }
});

navSearchInput?.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase().trim();
  if (query.length < 2) {
    navSearchResults.innerHTML = '';
    return;
  }
  const matches = state.all.filter(p => 
    p.name.toLowerCase().includes(query) || 
    p.category.toLowerCase().includes(query) ||
    (p.brand && p.brand.toLowerCase().includes(query))
  ).slice(0, 5);

  if (matches.length > 0) {
    navSearchResults.innerHTML = matches.map(p => `
      <div class="search-result-item" onclick="go(null, '/product/${p.slug || p.id}')">
        <img src="${p.image}" alt="${p.name}">
        <div class="search-result-info">
          <div class="search-result-name">${p.name}</div>
          <div class="search-result-price">${fmt(p.price)}</div>
        </div>
      </div>
    `).join('');
  } else {
    navSearchResults.innerHTML = '<div class="search-no-results">No products found</div>';
  }
});

// Shared state for product pages
window.__goProduct = (slug) => {
  const p = state.all.find(x => x.slug === slug || x.id === slug);
  if (p) renderProductDetail(p);
  else show404();
};

// Expose Cart & PDP methods globally
window.addToCart = addToCart;
window.changeQty = changeQty;
window.removeItem = removeItem;
window.openDrawer = openDrawer;
window.closeDrawer = closeDrawer;
window.applyPromoCode = applyPromoCode;
window.renderProductDetail = renderProductDetail;
window.saveCart = saveCart;
window.renderCart = renderCart;
