// ================================================================
// RANGOUTLET: ISOLATED STRIPE & APPLE PAY GATEWAY MOUNTER
// ================================================================
(function () {
  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER_URL = "https://orders-api.khatrihemant.workers.dev";

  let stripe = null;
  let elements = null;
  let isBusy = false;

  function getCart() {
    if (Array.isArray(window.cart) && window.cart.length) return window.cart;
    try {
      const raw = localStorage.getItem('ro_cart') || localStorage.getItem('rangoutlet_cart') || localStorage.getItem('cart');
      if (raw) return JSON.parse(raw);
    } catch(e){}
    return [];
  }

  async function mountStripe() {
    const mount = document.getElementById("payment-element");
    const box = document.getElementById("stripe-checkout-box");
    const btn = document.getElementById("stripe-submit-btn");
    const err = document.getElementById("stripe-error-message");

    const cart = getCart();
    if (!cart.length) {
      if (box) box.style.display = "none";
      return;
    }
    if (box) box.style.display = "block";

    if (!mount || isBusy || mount.children.length > 0) return;
    isBusy = true;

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
        if (err) { err.style.display = "block"; err.innerText = data.error || "Gateway initializing..."; }
        return;
      }

      mount.innerHTML = "";
      elements = stripe.elements({ clientSecret: data.clientSecret, appearance: { theme: "stripe" } });
      const paymentElement = elements.create("payment");
      paymentElement.mount("#payment-element");

      if (btn) {
        btn.innerText = `Pay $${Number(data.total || (subtotal + shipping)).toFixed(2)}`;
        btn.onclick = async (e) => {
          e.preventDefault();
          btn.disabled = true;
          btn.innerText = "Processing...";
          if (err) err.style.display = "none";

          const { error, paymentIntent } = await stripe.confirmPayment({
            elements,
            confirmParams: { return_url: `${window.location.origin}/#order-confirmed?id=${data.orderId}` },
            redirect: "if_required"
          });

          if (error) {
            if (err) { err.innerText = error.message; err.style.display = "block"; }
            btn.disabled = false;
            btn.innerText = "Try Again";
          } else if (paymentIntent && paymentIntent.status === "succeeded") {
            alert(`🎉 Order #${data.orderId} placed successfully!`);
            if (typeof clearCart === 'function') clearCart();
            else window.cart = [];
            if (typeof renderCart === 'function') renderCart();
            if (typeof closeDrawer === 'function') closeDrawer();
          }
        };
      }
    } catch(e) {
      console.warn("Stripe init notice:", e);
    } finally {
      isBusy = false;
    }
  }

  // Watch for Drawer Opening
  const drawer = document.getElementById("drawer");
  if (drawer && window.MutationObserver) {
    new MutationObserver(() => {
      if (drawer.classList.contains("open") || drawer.classList.contains("active")) {
        setTimeout(mountStripe, 100);
      }
    }).observe(drawer, { attributes: true, attributeFilter: ["class"] });
  }
})();
