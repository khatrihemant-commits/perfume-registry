// ================================================================
// RANGOUTLET: CLEAN PDP IMAGE REPAIR & STRIPE / APPLE PAY GATEWAY
// ================================================================
(function () {
  "use strict";

  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER_URL = "https://orders-api.khatrihemant.workers.dev";

  let stripeInstance = null;
  let stripeElementsInstance = null;
  let isStripeBusy = false;
  let currentCartSig = "";

  // 1. SAFE PRICE PARSER
  function parsePrice(val) {
    if (typeof val === "number" && !isNaN(val)) return val;
    if (!val) return 0;
    const cleaned = String(val).replace(/[^0-9.]/g, "");
    return parseFloat(cleaned) || 0;
  }

  // 2. UNIVERSAL CART INSPECTOR
  function getCartItems() {
    let items = [];
    if (Array.isArray(window.cart) && window.cart.length) items = window.cart;
    else if (typeof getCart === 'function') {
      try { const c = getCart(); if (Array.isArray(c) && c.length) items = c; } catch(e){}
    }
    if (!items.length) {
      try {
        const raw = localStorage.getItem('ro_cart') || localStorage.getItem('rangoutlet_cart') || localStorage.getItem('cart');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length) items = parsed;
        }
      } catch(e){}
    }
    // Fallback: Scrape from Drawer DOM
    if (!items.length) {
      const rows = document.querySelectorAll("#drawerItems .drawer-item, .drawer-items .drawer-item");
      rows.forEach((row, idx) => {
        const t = row.querySelector(".drawer-item-title, .title, strong, h4");
        const p = row.querySelector(".drawer-item-price, .price");
        const q = row.querySelector("input, .qty, .quantity");
        if (t && p) {
          const name = t.innerText.trim();
          const price = parsePrice(p.innerText);
          const qty = q ? (parseInt(q.value || q.innerText, 10) || 1) : 1;
          if (price > 0) items.push({ id: `sku_${idx}`, name, title: name, price, qty, quantity: qty });
        }
      });
    }
    return items;
  }

  // 3. CATALOG-BASED PDP IMAGE REPAIR (NO FAKE 404 REQUESTS)
  function repairPDPImage() {
    const pdImg = document.getElementById("pdImage") || document.querySelector("#pdImageWrap img, .pd-image img");
    if (!pdImg) return;

    const path = window.location.pathname;
    if (!path.includes("/products/")) return;

    const slug = path.split("/products/")[1]?.replace(/\/$/, "").trim();
    if (!slug) return;

    const catalog = window.CATALOG || window.catalog || window.PRODUCTS || window.products || [];
    if (!Array.isArray(catalog) || !catalog.length) return;

    // Search catalog for matching product object
    const prod = catalog.find(p => 
      p.slug === slug || 
      p.id === slug || 
      p.sku === slug ||
      (p.title && p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug)
    );

    if (!prod) return;

    let imgSrc = prod.image || prod.img || prod.imageUrl || prod.picture || (Array.isArray(prod.images) ? prod.images[0] : null);

    if (imgSrc) {
      if (imgSrc.startsWith("//")) imgSrc = "https:" + imgSrc;
      if (pdImg.getAttribute("src") !== imgSrc) {
        pdImg.src = imgSrc;
        pdImg.style.display = "block";
        pdImg.style.opacity = "1";
        pdImg.style.visibility = "visible";
      }
    }
  }

  // 4. PERSISTENT STRIPE CONTAINER INJECTOR
  function ensureStripeUI() {
    const foot = document.querySelector(".drawer-foot");
    if (!foot) return null;

    let box = document.getElementById("stripe-checkout-box");
    if (!box || !foot.contains(box)) {
      box = document.createElement("div");
      box.id = "stripe-checkout-box";
      box.style.cssText = "margin-top:12px; margin-bottom:12px; padding:14px; background:#ffffff; border:1px solid #e8e8ed; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,0.04); display:block !important;";
      box.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <span style="font-size:13px; font-weight:700; color:#1d1d1f;">💳 Credit / Debit Card & Apple Pay</span>
          <span style="font-size:10px; color:#86868b; font-weight:600; background:#f5f5f7; padding:2px 6px; border-radius:4px;">🔒 256-Bit SSL</span>
        </div>
        <div id="payment-element" style="min-height:48px;">
          <div id="stripe-status-msg" style="color:#86868b; font-size:12px; text-align:center; padding:10px;">
            ⏳ Connecting to secure card gateway...
          </div>
        </div>
        <button id="stripe-submit-btn" type="button" style="width:100%; margin-top:10px; padding:13px; background-color:#1d1d1f; color:#ffffff; border:none; border-radius:8px; font-size:14px; font-weight:700; cursor:pointer;">
          Complete Order
        </button>
        <div id="stripe-error-message" style="color:#de350b; font-size:12px; margin-top:8px; display:none; text-align:center; background:#fdf2f2; padding:8px; border-radius:6px;"></div>
        
        <div style="text-align:center; margin:14px 0 6px 0; color:#86868b; font-size:11px; font-weight:600; position:relative;">
          <span style="background:#ffffff; padding:0 8px; position:relative; z-index:1;">OR PAY WITH PAYPAL</span>
          <div style="border-bottom:1px solid #e8e8ed; margin-top:-7px;"></div>
        </div>
      `;

      const paypalContainer = document.getElementById("paypal-button-container");
      if (paypalContainer && paypalContainer.parentNode === foot) {
        foot.insertBefore(box, paypalContainer);
      } else {
        const note = foot.querySelector(".paypal-note");
        if (note) foot.insertBefore(box, note);
        else foot.appendChild(box);
      }
    } else {
      box.style.display = "block";
    }

    return box;
  }

  // 5. STRIPE MOUNTING ENGINE
  async function mountStripeElements() {
    const items = getCartItems();
    if (!items || items.length === 0) return;

    ensureStripeUI();

    const mountPoint = document.getElementById("payment-element");
    const statusMsg = document.getElementById("stripe-status-msg");
    const submitBtn = document.getElementById("stripe-submit-btn");
    const errorDiv = document.getElementById("stripe-error-message");

    const cartSig = items.map(i => `${i.id || i.sku}:${i.qty || i.quantity || 1}:${parsePrice(i.price)}`).join("|");
    if (mountPoint && mountPoint.querySelector("iframe") && currentCartSig === cartSig && !isStripeBusy) {
      return;
    }

    if (isStripeBusy) return;
    isStripeBusy = true;

    try {
      if (!window.Stripe) {
        await new Promise((resolve) => {
          const s = document.createElement("script");
          s.src = "https://js.stripe.com/v3/";
          s.onload = () => resolve(true);
          s.onerror = () => resolve(false);
          document.head.appendChild(s);
        });
      }

      if (!window.Stripe) {
        if (statusMsg) statusMsg.innerText = "⚠️ Stripe SDK blocked. Use PayPal below.";
        return;
      }

      if (!stripeInstance) {
        stripeInstance = Stripe(STRIPE_PK);
      }

      let subtotal = 0;
      const sanitizedItems = items.map(i => {
        const itemPrice = parsePrice(i.price);
        const itemQty = Number(i.qty || i.quantity || 1);
        subtotal += (itemPrice * itemQty);
        return {
          id: String(i.id || i.sku || "sku"),
          name: String(i.title || i.name || "Fragrance"),
          brand: String(i.brand || ""),
          price: itemPrice,
          quantity: itemQty
        };
      });

      const shipping = subtotal >= 50 ? 0 : 5.99;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = "Securing Checkout...";
      }

      const res = await fetch(`${WORKER_URL}/api/create-payment-intent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: sanitizedItems,
          discount: 0,
          shipping: shipping
        })
      });

      let data = {};
      try {
        data = await res.json();
      } catch (e) {
        data = { error: `Server error (${res.status})` };
      }

      if (!res.ok || !data.clientSecret) {
        if (statusMsg) statusMsg.style.display = "none";
        if (errorDiv) {
          errorDiv.style.display = "block";
          errorDiv.innerText = data.error || "Card payments initializing. Use PayPal below.";
        }
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerText = "Pay via PayPal Below";
        }
        return;
      }

      currentCartSig = cartSig;
      if (statusMsg) statusMsg.remove();
      if (errorDiv) errorDiv.style.display = "none";
      mountPoint.innerHTML = "";

      stripeElementsInstance = stripeInstance.elements({
        clientSecret: data.clientSecret,
        appearance: { theme: 'stripe', variables: { colorPrimary: '#1d1d1f', borderRadius: '8px' } }
      });

      const paymentElement = stripeElementsInstance.create("payment");
      paymentElement.mount("#payment-element");

      if (submitBtn) {
        const finalTotal = data.total != null ? Number(data.total) : (subtotal + shipping);
        submitBtn.disabled = false;
        submitBtn.innerText = `Pay $${finalTotal.toFixed(2)}`;

        submitBtn.onclick = async (e) => {
          e.preventDefault();
          submitBtn.disabled = true;
          submitBtn.innerText = "Processing Order...";
          if (errorDiv) errorDiv.style.display = "none";

          const { error, paymentIntent } = await stripeInstance.confirmPayment({
            elements: stripeElementsInstance,
            confirmParams: { return_url: `${window.location.origin}/#order-confirmed?id=${data.orderId}` },
            redirect: "if_required"
          });

          if (error) {
            if (errorDiv) { errorDiv.innerText = error.message; errorDiv.style.display = "block"; }
            submitBtn.disabled = false;
            submitBtn.innerText = "Try Again";
          } else if (paymentIntent && paymentIntent.status === "succeeded") {
            alert(`🎉 Thank you! Order #${data.orderId} placed successfully.`);
            if (typeof clearCart === 'function') clearCart();
            else window.cart = [];
            if (typeof renderCart === 'function') renderCart();
            if (typeof closeDrawer === 'function') closeDrawer();
            currentCartSig = "";
          }
        };
      }

    } catch (err) {
      console.warn("Stripe init notice:", err.message);
    } finally {
      isStripeBusy = false;
    }
  }

  // 6. LISTENERS & OBSERVERS
  document.addEventListener("DOMContentLoaded", repairPDPImage);
  window.addEventListener("popstate", () => setTimeout(repairPDPImage, 100));

  const drawer = document.getElementById("drawer");
  if (drawer && window.MutationObserver) {
    new MutationObserver(() => {
      if (drawer.classList.contains("open") || drawer.classList.contains("active")) {
        ensureStripeUI();
        setTimeout(mountStripeElements, 100);
      }
    }).observe(drawer, { attributes: true, attributeFilter: ["class"] });
  }

  // Watch for renderCart() foot wipes
  const foot = document.querySelector(".drawer-foot");
  if (foot && window.MutationObserver) {
    new MutationObserver(() => {
      if (!document.getElementById("stripe-checkout-box") && getCartItems().length) {
        ensureStripeUI();
        setTimeout(mountStripeElements, 100);
      }
    }).observe(foot, { childList: true, subtree: true });
  }

  setInterval(repairPDPImage, 800);
  setInterval(() => {
    if (drawer && (drawer.classList.contains("open") || drawer.classList.contains("active"))) {
      ensureStripeUI();
      mountStripeElements();
    }
  }, 1500);

})();
