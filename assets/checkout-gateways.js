// ================================================================
// RANGOUTLET: PDP IMAGE REPAIR & DUAL STRIPE/PAYPAL GATEWAY
// ================================================================
(function () {
  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER_URL = "https://orders-api.khatrihemant.workers.dev";

  let stripeInstance = null;
  let stripeElementsInstance = null;
  let isStripeBusy = false;

  // 1. UNIVERSAL CART READER (Memory + DOM Fallback)
  function getCartItems() {
    let cart = [];
    if (Array.isArray(window.cart) && window.cart.length) cart = window.cart;
    else if (typeof getCart === 'function') {
      try { const c = getCart(); if (Array.isArray(c) && c.length) cart = c; } catch(e){}
    }
    
    if (!cart.length) {
      try {
        const raw = localStorage.getItem('ro_cart') || localStorage.getItem('rangoutlet_cart') || localStorage.getItem('cart');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length) cart = parsed;
        }
      } catch(e){}
    }

    // Scrape drawer items if JS memory cart is empty
    if (!cart.length) {
      const itemEls = document.querySelectorAll(".drawer-items .drawer-item, .drawer-item");
      itemEls.forEach((el, idx) => {
        const titleEl = el.querySelector(".drawer-item-title, .title, h4, strong");
        const priceEl = el.querySelector(".drawer-item-price, .price");
        const qtyEl = el.querySelector("input, .qty, .quantity");

        const name = titleEl ? titleEl.innerText.trim() : `Fragrance ${idx + 1}`;
        const priceText = priceEl ? priceEl.innerText.replace(/[^0-9.]/g, "") : "0";
        const price = parseFloat(priceText) || 0;
        const qty = qtyEl ? (parseInt(qtyEl.value || qtyEl.innerText, 10) || 1) : 1;

        if (price > 0) cart.push({ id: `sku_${idx}`, name, title: name, price, qty, quantity: qty });
      });
    }

    return cart;
  }

  // 2. PDP PRODUCT IMAGE RECOVERY ENGINE (Fixes grey box placeholder)
  function fixPDPImages() {
    const pdImg = document.getElementById("pdImage") || document.querySelector(".pd-image img, #pdImageWrap img");
    if (!pdImg) return;

    const path = window.location.pathname;
    if (!path.includes("/products/")) return;

    const slug = path.split("/products/")[1]?.replace(/\/$/, "").trim();
    if (!slug) return;

    const catalog = window.CATALOG || window.catalog || window.PRODUCTS || [];
    if (!Array.isArray(catalog) || !catalog.length) return;

    const prod = catalog.find(p => 
      p.slug === slug || 
      p.id === slug || 
      p.sku === slug || 
      (p.title && p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug)
    );

    if (!prod) return;

    let src = prod.image || prod.img || prod.imageUrl || prod.picture || (Array.isArray(prod.images) ? prod.images[0] : null);

    // Fallback construct if missing image string
    if (!src && prod.id) {
      const cleanId = String(prod.id).toLowerCase().replace(/[^a-z0-9]/g, '');
      src = `https://img.fragrancex.com/images/products/parent/medium/${cleanId}.jpg`;
    }

    if (src) {
      if (src.startsWith("//")) src = "https:" + src;
      if (pdImg.src !== src) {
        pdImg.src = src;
        pdImg.style.display = "block";
        pdImg.style.opacity = "1";
      }
    }
  }

  // 3. GUARANTEED STRIPE UI INJECTOR (Prevents renderCart from wiping container)
  function ensureStripeUI() {
    const foot = document.querySelector(".drawer-foot");
    if (!foot) return null;

    let stripeBox = document.getElementById("stripe-checkout-box");
    if (!stripeBox) {
      stripeBox = document.createElement("div");
      stripeBox.id = "stripe-checkout-box";
      stripeBox.style.cssText = "margin-top:12px; margin-bottom:12px; padding:14px; background:#ffffff; border:1px solid #e8e8ed; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,0.04);";
      stripeBox.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <span style="font-size:13px; font-weight:700; color:#1d1d1f;">💳 Credit / Debit Card & Apple Pay</span>
          <span style="font-size:10px; color:#86868b; font-weight:600; background:#f5f5f7; padding:2px 6px; border-radius:4px;">🔒 256-Bit SSL</span>
        </div>
        <div id="payment-element" style="min-height:45px;">
          <div id="stripe-loading-text" style="color:#86868b; font-size:12px; text-align:center; padding:10px;">
            ⏳ Securing card checkout...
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
      if (paypalContainer) {
        foot.insertBefore(stripeBox, paypalContainer);
      } else {
        foot.appendChild(stripeBox);
      }
    }
    return stripeBox;
  }

  // 4. MOUNT STRIPE ELEMENTS
  async function mountStripeElements() {
    const cart = getCartItems();
    if (!cart.length) return;

    ensureStripeUI();

    const mountPoint = document.getElementById("payment-element");
    const loadingText = document.getElementById("stripe-loading-text");
    const submitBtn = document.getElementById("stripe-submit-btn");
    const errorDiv = document.getElementById("stripe-error-message");

    if (isStripeBusy || (mountPoint && mountPoint.children.length > 1 && !loadingText)) return;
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
        if (loadingText) loadingText.innerText = "⚠️ Stripe SDK unavailable.";
        return;
      }

      if (!stripeInstance) {
        stripeInstance = Stripe(STRIPE_PK);
      }

      let subtotal = 0;
      cart.forEach(i => subtotal += (Number(i.price || 0) * Number(i.qty || i.quantity || 1)));
      const shipping = subtotal >= 50 ? 0 : 5.99;

      const res = await fetch(`${WORKER_URL}/api/create-payment-intent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map(i => ({
            id: i.id || i.sku || "sku",
            name: i.title || i.name || "Fragrance",
            brand: i.brand || "",
            price: Number(i.price || 0),
            quantity: Number(i.qty || i.quantity || 1)
          })),
          discount: 0,
          shipping: shipping
        })
      });

      const data = await res.json();

      if (!res.ok || !data.clientSecret) {
        if (loadingText) loadingText.style.display = "none";
        if (errorDiv) {
          errorDiv.style.display = "block";
          errorDiv.innerText = `Note: ${data.error || "Card payments initializing."}`;
        }
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerText = "Pay via PayPal below";
        }
        return;
      }

      if (loadingText) loadingText.remove();
      mountPoint.innerHTML = "";

      stripeElementsInstance = stripeInstance.elements({
        clientSecret: data.clientSecret,
        appearance: { theme: 'stripe', variables: { colorPrimary: '#1d1d1f', borderRadius: '8px' } }
      });

      const paymentElement = stripeElementsInstance.create("payment");
      paymentElement.mount("#payment-element");

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = `Pay $${data.total ? Number(data.total).toFixed(2) : (subtotal + shipping).toFixed(2)}`;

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
            alert(`🎉 Order #${data.orderId} placed successfully!`);
            if (typeof clearCart === 'function') clearCart();
            else window.cart = [];
            if (typeof renderCart === 'function') renderCart();
            if (typeof closeDrawer === 'function') closeDrawer();
          }
        };
      }

    } catch (err) {
      console.warn("Stripe init notice:", err.message);
    } finally {
      isStripeBusy = false;
    }
  }

  // 5. AUTOMATIC OBSERVERS & EVENT LISTENERS
  document.addEventListener("DOMContentLoaded", () => {
    fixPDPImages();
  });

  window.addEventListener("popstate", () => {
    setTimeout(fixPDPImages, 100);
  });

  // Observe Drawer Opening
  const drawer = document.getElementById("drawer");
  if (drawer && window.MutationObserver) {
    new MutationObserver(() => {
      if (drawer.classList.contains("open") || drawer.classList.contains("active")) {
        setTimeout(mountStripeElements, 100);
      }
    }).observe(drawer, { attributes: true, attributeFilter: ["class"] });
  }

  // Observe .drawer-foot Changes (Auto re-inject Stripe if renderCart wipes it)
  const foot = document.querySelector(".drawer-foot");
  if (foot && window.MutationObserver) {
    new MutationObserver(() => {
      if (!document.getElementById("stripe-checkout-box") && getCartItems().length) {
        ensureStripeUI();
        setTimeout(mountStripeElements, 100);
      }
    }).observe(foot, { childList: true });
  }

  // Polling Repair Watcher
  setInterval(fixPDPImages, 800);
  setInterval(() => {
    if (drawer && (drawer.classList.contains("open") || drawer.classList.contains("active"))) {
      if (!document.getElementById("stripe-checkout-box")) {
        ensureStripeUI();
      }
      mountStripeElements();
    }
  }, 1200);
})();
