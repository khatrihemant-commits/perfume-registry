// ================================================================
// RANGOUTLET: PDP IMAGE FIX & STRIPE / APPLE PAY INTEGRATION
// ================================================================
(function () {
  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER_URL = "https://orders-api.khatrihemant.workers.dev";

  let stripe = null;
  let elements = null;
  let isStripeBusy = false;

  // 1. PDP IMAGE RECOVERY FIX (Ensures product images never show grey boxes)
  function fixProductImage() {
    const pdpImage = document.querySelector("#pdpImage, .pdp-image, .product-main-img, [data-pdp-img]");
    if (!pdpImage) return;

    // If image is missing or broken, recover image URL from catalog or URL slug
    if (!pdpImage.getAttribute("src") || pdpImage.src.includes("undefined") || pdpImage.naturalWidth === 0) {
      const pathParts = window.location.pathname.split("/").filter(Boolean);
      const slug = pathParts[pathParts.length - 1];

      if (window.CATALOG && Array.isArray(window.CATALOG)) {
        const item = window.CATALOG.find(p => p.slug === slug || p.id === slug);
        if (item && (item.image || item.img)) {
          pdpImage.src = item.image || item.img;
          pdpImage.style.display = "block";
          return;
        }
      }
    }
  }

  // 2. STRIPE & APPLE PAY DRAWER MOUNT
  async function mountStripeCard() {
    const foot = document.querySelector(".drawer-foot");
    if (!foot || isStripeBusy) return;

    // Read cart items safely
    let cart = window.cart || [];
    if (!cart.length && typeof getCart === "function") {
      try { cart = getCart(); } catch (e) {}
    }
    if (!cart.length) return;

    // Insert Stripe Container above PayPal if missing
    let stripeBox = document.getElementById("stripe-checkout-box");
    if (!stripeBox) {
      stripeBox = document.createElement("div");
      stripeBox.id = "stripe-checkout-box";
      stripeBox.style.cssText = "margin-bottom:12px; padding:12px; background:#ffffff; border:1px solid #e8e8ed; border-radius:12px;";
      stripeBox.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
          <span style="font-size:13px; font-weight:700; color:#1d1d1f;">💳 Pay with Card or Apple Pay</span>
          <span style="font-size:10px; color:#86868b; font-weight:600; background:#f5f5f7; padding:2px 6px; border-radius:4px;">🔒 256-Bit SSL</span>
        </div>
        <div id="payment-element" style="min-height:40px;"></div>
        <button id="stripe-submit-btn" type="button" style="width:100%; margin-top:10px; padding:12px; background-color:#1d1d1f; color:#ffffff; border:none; border-radius:8px; font-size:14px; font-weight:700; cursor:pointer;">
          Complete Order
        </button>
        <div id="stripe-error-message" style="color:#de350b; font-size:12px; margin-top:6px; display:none; text-align:center;"></div>
      `;

      const paypalContainer = document.getElementById("paypal-button-container");
      if (paypalContainer) {
        foot.insertBefore(stripeBox, paypalContainer);
      } else {
        foot.appendChild(stripeBox);
      }
    }

    const mountPoint = document.getElementById("payment-element");
    if (!mountPoint || mountPoint.children.length > 0) return;

    isStripeBusy = true;

    try {
      // Load Stripe SDK
      if (!window.Stripe) {
        await new Promise((resolve) => {
          const s = document.createElement("script");
          s.src = "https://js.stripe.com/v3/";
          s.onload = () => resolve(true);
          s.onerror = () => resolve(false);
          document.head.appendChild(s);
        });
      }

      if (!window.Stripe) return;
      if (!stripe) stripe = Stripe(STRIPE_PK);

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
            price: Number(i.price || 0),
            quantity: Number(i.qty || i.quantity || 1)
          })),
          discount: 0,
          shipping: shipping
        })
      });

      const data = await res.json();
      if (!res.ok || !data.clientSecret) {
        console.warn("Stripe backend status:", data.error || "Pending setup");
        return;
      }

      mountPoint.innerHTML = "";
      elements = stripe.elements({
        clientSecret: data.clientSecret,
        appearance: { theme: 'stripe', variables: { colorPrimary: '#1d1d1f', borderRadius: '8px' } }
      });

      const paymentElement = elements.create("payment");
      paymentElement.mount("#payment-element");

      const btn = document.getElementById("stripe-submit-btn");
      const errDiv = document.getElementById("stripe-error-message");

      if (btn) {
        btn.innerText = `Pay $${data.total ? Number(data.total).toFixed(2) : (subtotal + shipping).toFixed(2)}`;
        btn.onclick = async (e) => {
          e.preventDefault();
          btn.disabled = true;
          btn.innerText = "Processing Order...";
          if (errDiv) errDiv.style.display = "none";

          const result = await stripe.confirmPayment({
            elements,
            confirmParams: { return_url: `${window.location.origin}/#order-confirmed?id=${data.orderId}` },
            redirect: "if_required"
          });

          if (result.error) {
            if (errDiv) { errDiv.innerText = result.error.message; errDiv.style.display = "block"; }
            btn.disabled = false;
            btn.innerText = "Try Again";
          } else if (result.paymentIntent && result.paymentIntent.status === "succeeded") {
            alert(`🎉 Order #${data.orderId} placed successfully!`);
            if (typeof clearCart === 'function') clearCart();
            else window.cart = [];
            if (typeof renderCart === 'function') renderCart();
            if (typeof closeDrawer === 'function') closeDrawer();
          }
        };
      }
    } catch (e) {
      console.warn("Stripe mount note:", e);
    } finally {
      isStripeBusy = false;
    }
  }

  // 3. LISTENERS
  document.addEventListener("DOMContentLoaded", () => {
    fixProductImage();
  });

  window.addEventListener("popstate", () => {
    setTimeout(fixProductImage, 100);
  });

  // Watch for Drawer opening to trigger Stripe
  const drawer = document.getElementById("drawer");
  if (drawer && window.MutationObserver) {
    new MutationObserver(() => {
      if (drawer.classList.contains("open")) {
        setTimeout(mountStripeCard, 150);
      }
    }).observe(drawer, { attributes: true, attributeFilter: ["class"] });
  }

  // Fallback timer
  setInterval(fixProductImage, 1000);
})();
