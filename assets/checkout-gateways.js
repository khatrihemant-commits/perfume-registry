// ================================================================
// RANGOUTLET: PDP IMAGE REPAIR & STRIPE / APPLE PAY GATEWAY
// ================================================================
(function () {
  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER_URL = "https://orders-api.khatrihemant.workers.dev";

  let stripeInstance = null;
  let stripeElementsInstance = null;
  let isStripeBusy = false;

  // 1. UNIVERSAL CART READER
  function getCartSafe() {
    if (Array.isArray(window.cart) && window.cart.length) return window.cart;
    if (typeof getCart === 'function') {
      try { const c = getCart(); if (Array.isArray(c) && c.length) return c; } catch(e){}
    }
    try {
      const raw = localStorage.getItem('ro_cart') || localStorage.getItem('rangoutlet_cart') || localStorage.getItem('cart');
      if (raw) return JSON.parse(raw);
    } catch(e){}
    return [];
  }

  // 2. AUTOMATIC PDP PRODUCT IMAGE RECOVERY
  function repairPDPImage() {
    const imgEls = document.querySelectorAll("#pdpImage, .pdp-image, .product-main-img, [data-pdp-img]");
    if (!imgEls.length) return;

    const path = window.location.pathname;
    if (!path.includes("/products/")) return;

    const slug = path.split("/products/")[1]?.replace(/\/$/, "");
    if (!slug) return;

    // Search catalog for matching product
    if (window.CATALOG && Array.isArray(window.CATALOG)) {
      const prod = window.CATALOG.find(p => p.slug === slug || p.id === slug || p.sku === slug);
      if (prod) {
        const imgSrc = prod.image || prod.img || prod.imageUrl || prod.picture || (Array.isArray(prod.images) ? prod.images[0] : null);
        if (imgSrc) {
          imgEls.forEach(img => {
            if (!img.src || img.src.includes("undefined") || img.naturalWidth === 0) {
              img.src = imgSrc;
              img.style.display = "block";
            }
          });
        }
      }
    }
  }

  // 3. STRIPE & APPLE PAY MOUNTING ENGINE
  async function mountStripeElements() {
    const mountPoint = document.getElementById("payment-element");
    const submitBtn = document.getElementById("stripe-submit-btn");
    const errorDiv = document.getElementById("stripe-error-message");
    const statusMsg = document.getElementById("stripe-status-msg");
    const checkoutBox = document.getElementById("stripe-checkout-box");

    const cart = getCartSafe();

    if (!cart || cart.length === 0) {
      if (checkoutBox) checkoutBox.style.display = "none";
      return;
    } else {
      if (checkoutBox) checkoutBox.style.display = "block";
    }

    if (isStripeBusy || (mountPoint && mountPoint.children.length > 1)) return;
    isStripeBusy = true;

    try {
      // Load Stripe SDK dynamically if not present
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
        if (statusMsg) statusMsg.innerText = "⚠️ Stripe SDK unavailable.";
        return;
      }

      if (!stripeInstance) {
        stripeInstance = Stripe(STRIPE_PK);
      }

      let subtotal = 0;
      cart.forEach(i => subtotal += (Number(i.price || 0) * Number(i.qty || i.quantity || 1)));
      const shipping = subtotal >= 50 ? 0 : 5.99;

      // Call Cloudflare Worker to create PaymentIntent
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

      if (!res.ok || data.error) {
        if (statusMsg) statusMsg.style.display = "none";
        if (errorDiv) {
          errorDiv.style.display = "block";
          errorDiv.innerText = `Note: ${data.error || "Card payments configuring."}`;
        }
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerText = "Pay via PayPal below";
        }
        return;
      }

      if (statusMsg) statusMsg.remove();
      mountPoint.innerHTML = "";

      stripeElementsInstance = stripeInstance.elements({
        clientSecret: data.clientSecret,
        appearance: {
          theme: 'stripe',
          variables: { colorPrimary: '#1d1d1f', borderRadius: '8px' }
        }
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
      if (statusMsg) statusMsg.innerText = "Pay securely via PayPal below.";
    } finally {
      isStripeBusy = false;
    }
  }

  // 4. LISTENERS & OBSERVERS
  document.addEventListener("DOMContentLoaded", () => {
    repairPDPImage();
  });

  window.addEventListener("popstate", () => {
    setTimeout(repairPDPImage, 100);
  });

  // Watch for drawer opening to mount Stripe
  const drawer = document.getElementById("drawer");
  if (drawer && window.MutationObserver) {
    new MutationObserver(() => {
      if (drawer.classList.contains("open")) {
        setTimeout(mountStripeElements, 100);
      }
    }).observe(drawer, { attributes: true, attributeFilter: ["class"] });
  }

  // Interval image repair watcher
  setInterval(repairPDPImage, 800);
})();
