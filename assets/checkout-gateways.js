// ================================================================
// RANGOUTLET: STRIPE CHECKOUT GATEWAY & PDP IMAGE FALLBACK ENGINE
// ================================================================
(function () {
  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER_URL = "https://orders-api.khatrihemant.workers.dev";

  let stripeInstance = null;
  let stripeElementsInstance = null;
  let isStripeMounting = false;

  // --- 1. SAFE CART READ ---
  function getCartData() {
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
    // Fallback: Scrape Drawer DOM
    if (!items.length) {
      const rows = document.querySelectorAll(".drawer-items .drawer-item, #drawerItems .drawer-item");
      rows.forEach((row, idx) => {
        const t = row.querySelector(".drawer-item-title, .title, strong, h4");
        const p = row.querySelector(".drawer-item-price, .price");
        const q = row.querySelector("input, .qty, .quantity");
        if (t && p) {
          const name = t.innerText.trim();
          const price = parseFloat(p.innerText.replace(/[^0-9.]/g, "")) || 0;
          const qty = q ? (parseInt(q.value || q.innerText, 10) || 1) : 1;
          if (price > 0) items.push({ id: `item_${idx}`, name, title: name, price, qty, quantity: qty });
        }
      });
    }
    return items;
  }

  // --- 2. PDP IMAGE REPAIR & ERROR RECOVERY ---
  function setupPDPImageFallback() {
    const img = document.getElementById("pdImage") || document.querySelector("#pdImageWrap img, .pd-image img");
    if (!img) return;

    // Attach onerror handler for broken images
    img.onerror = function () {
      const path = window.location.pathname;
      if (!path.includes("/products/")) return;
      const slug = path.split("/products/")[1]?.replace(/\/$/, "").trim();
      if (slug) {
        // Clean slug into distributor SKU format
        const clean = slug.split("-by-")[0].replace(/[^a-z0-9]/gi, "").toLowerCase();
        const fallbackUrl = `https://img.fragrancex.com/images/products/parent/medium/${clean}.jpg`;
        if (this.src !== fallbackUrl) {
          this.src = fallbackUrl;
          this.style.display = "block";
          this.style.opacity = "1";
        }
      }
    };

    // Recover image if empty or broken on page navigation
    if (!img.src || img.src.includes("undefined") || img.naturalWidth === 0) {
      const path = window.location.pathname;
      if (path.includes("/products/")) {
        const slug = path.split("/products/")[1]?.replace(/\/$/, "").trim();
        const catalog = window.CATALOG || window.catalog || window.PRODUCTS || [];
        if (slug && Array.isArray(catalog) && catalog.length) {
          const prod = catalog.find(p => p.slug === slug || p.id === slug || p.sku === slug);
          if (prod && (prod.image || prod.img)) {
            img.src = prod.image || prod.img;
            img.style.display = "block";
            img.style.opacity = "1";
          }
        }
      }
    }
  }

  // --- 3. FORCE-DISPLAY STRIPE BOX IN DRAWER FOOT ---
  function ensureStripeUI() {
    const foot = document.querySelector(".drawer-foot");
    if (!foot) return null;

    let box = document.getElementById("stripe-checkout-box");
    if (!box) {
      box = document.createElement("div");
      box.id = "stripe-checkout-box";
      box.style.cssText = "margin-top:12px; margin-bottom:12px; padding:14px; background:#ffffff; border:1px solid #e8e8ed; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,0.04); display:block !important;";
      box.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <span style="font-size:13px; font-weight:700; color:#1d1d1f;">💳 Credit / Debit Card & Apple Pay</span>
          <span style="font-size:10px; color:#86868b; font-weight:600; background:#f5f5f7; padding:2px 6px; border-radius:4px;">🔒 256-Bit SSL</span>
        </div>
        <div id="payment-element" style="min-height:45px;">
          <div id="stripe-loading-txt" style="color:#86868b; font-size:12px; text-align:center; padding:10px;">
            ⏳ Loading card & Apple Pay checkout...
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
        foot.insertBefore(box, paypalContainer);
      } else {
        foot.appendChild(box);
      }
    } else {
      box.style.display = "block";
    }

    return box;
  }

  // --- 4. MOUNT STRIPE ELEMENTS ---
  async function initStripe() {
    const cart = getCartData();
    if (!cart || cart.length === 0) return;

    ensureStripeUI();

    const mountPoint = document.getElementById("payment-element");
    const loadingTxt = document.getElementById("stripe-loading-txt");
    const submitBtn = document.getElementById("stripe-submit-btn");
    const errorDiv = document.getElementById("stripe-error-message");

    if (isStripeMounting || (mountPoint && mountPoint.children.length > 1 && !loadingTxt)) return;
    isStripeMounting = true;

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
        if (loadingTxt) loadingTxt.innerText = "⚠️ Stripe SDK unavailable.";
        return;
      }

      if (!stripeInstance) {
        stripeInstance = Stripe(STRIPE_PK);
      }

      let subtotal = 0;
      const sanitizedItems = cart.map(i => {
        const rawPrice = i.price || i.unitPrice || 0;
        const price = typeof rawPrice === 'number' ? rawPrice : parseFloat(String(rawPrice).replace(/[^0-9.]/g, '')) || 0;
        const qty = Number(i.qty || i.quantity || 1);
        subtotal += (price * qty);
        return {
          id: i.id || i.sku || "sku",
          name: i.title || i.name || "Fragrance",
          brand: i.brand || "",
          price: price,
          quantity: qty
        };
      });

      const shipping = subtotal >= 50 ? 0 : 5.99;

      const res = await fetch(`${WORKER_URL}/api/create-payment-intent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: sanitizedItems,
          discount: 0,
          shipping: shipping
        })
      });

      const data = await res.json();

      if (!res.ok || !data.clientSecret) {
        if (loadingTxt) loadingTxt.style.display = "none";
        if (errorDiv) {
          errorDiv.style.display = "block";
          errorDiv.innerText = `Note: ${data.error || "Card payments initializing. Use PayPal below."}`;
        }
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerText = "Pay via PayPal Below";
        }
        return;
      }

      if (loadingTxt) loadingTxt.remove();
      if (errorDiv) errorDiv.style.display = "none";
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
            alert(`🎉 Thank you! Order #${data.orderId} placed successfully.`);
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
      isStripeMounting = false;
    }
  }

  // --- 5. INITIALIZATION & OBSERVERS ---
  document.addEventListener("DOMContentLoaded", () => {
    setupPDPImageFallback();
  });

  window.addEventListener("popstate", () => setTimeout(setupPDPImageFallback, 150));

  const drawer = document.getElementById("drawer");
  if (drawer && window.MutationObserver) {
    new MutationObserver(() => {
      if (drawer.classList.contains("open") || drawer.classList.contains("active")) {
        ensureStripeUI();
        setTimeout(initStripe, 150);
      }
    }).observe(drawer, { attributes: true, attributeFilter: ["class"] });
  }

  setInterval(() => {
    setupPDPImageFallback();
    if (drawer && (drawer.classList.contains("open") || drawer.classList.contains("active"))) {
      ensureStripeUI();
      initStripe();
    }
  }, 1000);

})();
