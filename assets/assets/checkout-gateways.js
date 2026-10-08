(function () {
  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const PAYPAL_CLIENT_ID = "AV6-76SIh24JwdKqUmEaQTkTPJY6tJpNq_l0CKkNVNNQKZKVrS2EMhW6p9vqlYKTFVlvn_je00t6A962";
  const WORKER = "https://orders-api.khatrihemant.workers.dev";

  let stripe, elements, paypalBusy = false, stripeBusy = false;

  function cart() {
    if (Array.isArray(window.cart) && window.cart.length) return window.cart;
    try { if (typeof getCart === "function") { const c = getCart(); if (Array.isArray(c) && c.length) return c; } } catch (e) {}
    try {
      const raw = localStorage.getItem("ro_cart") || localStorage.getItem("rangoutlet_cart") || localStorage.getItem("cart");
      if (raw) { const p = JSON.parse(raw); if (Array.isArray(p)) return p; }
    } catch (e) {}
    return [];
  }

  function totals(items) {
    let sub = 0;
    items.forEach(i => sub += Number(i.price || 0) * Number(i.qty || i.quantity || 1));
    const ship = sub >= 50 ? 0 : 5.99;
    return { sub, ship, total: +(sub + ship).toFixed(2) };
  }

  function ensureBoxes() {
    const foot = document.querySelector(".drawer-foot");
    if (!foot) return null;
    let box = document.getElementById("ro-pay-box");
    if (!box) {
      box = document.createElement("div");
      box.id = "ro-pay-box";
      box.innerHTML = `
        <div id="stripe-checkout-box" style="margin-top:12px;padding:12px;border:1px solid #e8e8ed;border-radius:12px;background:#fff">
          <div style="font-size:13px;font-weight:700;margin-bottom:8px">Pay with Card or Apple Pay</div>
          <div id="payment-element"></div>
          <button type="button" id="stripe-submit-btn" style="width:100%;margin-top:10px;padding:12px;background:#1d1d1f;color:#fff;border:0;border-radius:8px;font-weight:700;cursor:pointer">Complete Order</button>
          <div id="stripe-error-message" style="display:none;color:#de350b;font-size:12px;margin-top:8px;text-align:center"></div>
        </div>
        <div style="text-align:center;margin:12px 0 8px;font-size:11px;color:#86868b;font-weight:600">OR PAY WITH PAYPAL</div>
        <div id="paypal-button-container"></div>`;
      foot.appendChild(box);
    }
    return box;
  }

  function loadScript(src, id) {
    return new Promise(resolve => {
      if (id && document.getElementById(id)) return resolve(true);
      const s = document.createElement("script");
      if (id) s.id = id;
      s.src = src;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  async function mountPayPal() {
    const items = cart();
    const el = document.getElementById("paypal-button-container");
    if (!el || paypalBusy || !items.length) return;
    if (el.querySelector("iframe, .paypal-buttons")) return;
    paypalBusy = true;
    try {
      const ok = await loadScript(
        "https://www.paypal.com/sdk/js?client-id=" + PAYPAL_CLIENT_ID + "&currency=USD",
        "paypal-sdk-ro"
      );
      if (!ok || !window.paypal) return;
      el.innerHTML = "";
      window.paypal.Buttons({
        style: { layout: "vertical", color: "gold", shape: "rect", height: 42 },
        createOrder: (_, actions) => {
          const t = totals(cart());
          return actions.order.create({ purchase_units: [{ amount: { currency_code: "USD", value: t.total.toFixed(2) } }] });
        },
        onApprove: (_, actions) => actions.order.capture().then(() => {
          alert("Thank you — PayPal order received.");
          if (typeof clearCart === "function") clearCart();
        })
      }).render("#paypal-button-container");
    } catch (e) {
      console.warn("PayPal", e);
    } finally {
      paypalBusy = false;
    }
  }

  async function mountStripe() {
    const items = cart();
    const mount = document.getElementById("payment-element");
    const btn = document.getElementById("stripe-submit-btn");
    const err = document.getElementById("stripe-error-message");
    if (!mount || stripeBusy || !items.length) return;
    if (mount.querySelector("iframe")) return;
    stripeBusy = true;
    try {
      const ok = await loadScript("https://js.stripe.com/v3/", "stripe-js-ro");
      if (!ok || !window.Stripe) return;
      if (!stripe) stripe = Stripe(STRIPE_PK);
      const t = totals(items);
      const res = await fetch(WORKER + "/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(i => ({
            id: i.id || i.sku || "sku",
            name: i.title || i.name || "Fragrance",
            brand: i.brand || "",
            price: Number(i.price || 0),
            quantity: Number(i.qty || i.quantity || 1)
          })),
          shipping: t.ship,
          discount: 0
        })
      });
      const data = await res.json();
      if (!res.ok || !data.clientSecret) {
        if (err) { err.style.display = "block"; err.textContent = data.error || "Stripe backend not ready"; }
        return;
      }
      mount.innerHTML = "";
      elements = stripe.elements({ clientSecret: data.clientSecret, appearance: { theme: "stripe" } });
      elements.create("payment").mount("#payment-element");
      if (btn) {
        btn.textContent = "Pay $" + Number(data.total || t.total).toFixed(2);
        btn.onclick = async (e) => {
          e.preventDefault();
          btn.disabled = true;
          const result = await stripe.confirmPayment({
            elements,
            confirmParams: { return_url: location.origin + "/#order-confirmed" },
            redirect: "if_required"
          });
          if (result.error) {
            if (err) { err.style.display = "block"; err.textContent = result.error.message; }
            btn.disabled = false;
          } else {
            alert("Order " + (data.orderId || "") + " placed.");
            if (typeof clearCart === "function") clearCart();
          }
        };
      }
    } catch (e) {
      console.warn("Stripe", e);
    } finally {
      stripeBusy = false;
    }
  }

  function bootPayments() {
    if (!cart().length) return;
    ensureBoxes();
    mountPayPal();
    mountStripe();
  }

  document.addEventListener("click", function (e) {
    const t = e.target;
    if (!t || !t.closest) return;
    if (t.closest("#bagBtn, #cartBtn, [data-open-cart], .icon-bag, #openCart")) {
      setTimeout(bootPayments, 200);
    }
  }, true);

  const drawer = document.getElementById("drawer");
  if (drawer && window.MutationObserver) {
    new MutationObserver(() => {
      if (drawer.classList.contains("open") || drawer.classList.contains("active") || drawer.classList.contains("show")) {
        bootPayments();
      }
    }).observe(drawer, { attributes: true, attributeFilter: ["class"] });
  }
})();
