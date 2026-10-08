// ================================================================
// RangOutlet — Stripe + PDP image repair (safe, isolated)
// ================================================================
(function () {
  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER = "https://orders-api.khatrihemant.workers.dev";

  let stripe = null;
  let elements = null;
  let busy = false;
  let lastSecret = "";

  function cart() {
    if (Array.isArray(window.cart) && window.cart.length) return window.cart;
    try {
      if (typeof getCart === "function") {
        const c = getCart();
        if (Array.isArray(c) && c.length) return c;
      }
    } catch (e) {}
    try {
      const raw =
        localStorage.getItem("ro_cart") ||
        localStorage.getItem("rangoutlet_cart") ||
        localStorage.getItem("cart");
      if (raw) {
        const p = JSON.parse(raw);
        if (Array.isArray(p) && p.length) return p;
      }
    } catch (e) {}
    return [];
  }

  function money(n) {
    return Number(n || 0).toFixed(2);
  }

  // ---------- PDP IMAGE FIX ----------
  function fixImage() {
    const img =
      document.getElementById("pdImage") ||
      document.querySelector("#pdImageWrap img, .pd-image img");
    if (!img) return;

    const path = location.pathname || "";
    if (!path.includes("/products/")) return;

    const slug = path.split("/products/")[1]?.replace(/\/$/, "").trim();
    if (!slug) return;

    const list =
      window.CATALOG || window.catalog || window.PRODUCTS || window.products || [];
    if (!Array.isArray(list) || !list.length) return;

    const prod = list.find(
      (p) =>
        p.slug === slug ||
        p.id === slug ||
        p.sku === slug ||
        String(p.handle || "") === slug
    );
    if (!prod) return;

    let src =
      prod.image ||
      prod.img ||
      prod.imageUrl ||
      prod.Image ||
      (Array.isArray(prod.images) ? prod.images[0] : "") ||
      "";

    if (!src && (prod.id || prod.sku)) {
      const id = String(prod.id || prod.sku)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      src = "https://img.fragrancex.com/images/products/parent/medium/" + id + ".jpg";
    }

    if (!src) return;
    if (src.startsWith("//")) src = "https:" + src;

    if (img.getAttribute("src") !== src) {
      img.setAttribute("src", src);
      img.style.display = "block";
      img.style.opacity = "1";
      img.style.visibility = "visible";
    }
  }

  // ---------- STRIPE UI ----------
  function ensureStripeBox() {
    const foot = document.querySelector(".drawer-foot");
    if (!foot) return null;

    let box = document.getElementById("stripe-checkout-box");
    if (box) return box;

    box = document.createElement("div");
    box.id = "stripe-checkout-box";
    box.style.cssText =
      "margin:12px 0;padding:14px;background:#fff;border:1px solid #e8e8ed;border-radius:12px;";
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
      '<span style="font-size:13px;font-weight:700;">Credit / Debit Card &amp; Apple Pay</span>' +
      '<span style="font-size:10px;color:#86868b;background:#f5f5f7;padding:2px 6px;border-radius:4px;">256-Bit SSL</span></div>' +
      '<div id="payment-element" style="min-height:40px;"></div>' +
      '<button type="button" id="stripe-submit-btn" style="width:100%;margin-top:10px;padding:12px;background:#1d1d1f;color:#fff;border:0;border-radius:8px;font-weight:700;cursor:pointer;">Complete Order</button>' +
      '<div id="stripe-error-message" style="display:none;margin-top:8px;padding:8px;background:#fdf2f2;color:#de350b;font-size:12px;border-radius:6px;text-align:center;"></div>';

    const paypal = document.getElementById("paypal-button-container");
    if (paypal) foot.insertBefore(box, paypal);
    else foot.appendChild(box);

    return box;
  }

  function showErr(msg) {
    const el = document.getElementById("stripe-error-message");
    if (!el) return;
    el.style.display = "block";
    el.textContent = msg || "Payment error";
  }

  async function mountStripe() {
    const items = cart();
    if (!items.length) return;

    ensureStripeBox();

    const mount = document.getElementById("payment-element");
    const btn = document.getElementById("stripe-submit-btn");
    if (!mount || busy) return;

    // Already mounted for same session
    if (mount.querySelector("iframe") && lastSecret) return;

    busy = true;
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
        showErr("Stripe.js failed to load. Use PayPal below.");
        return;
      }
      if (!stripe) stripe = Stripe(STRIPE_PK);

      let sub = 0;
      items.forEach((i) => {
        sub += Number(i.price || 0) * Number(i.qty || i.quantity || 1);
      });
      const ship = sub >= 50 ? 0 : 5.99;

      const res = await fetch(WORKER + "/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            id: i.id || i.sku || "sku",
            name: i.title || i.name || "Fragrance",
            brand: i.brand || "",
            price: Number(i.price || 0),
            quantity: Number(i.qty || i.quantity || 1),
          })),
          discount: 0,
          shipping: ship,
        }),
      });

      let data = {};
      try {
        data = await res.json();
      } catch (e) {
        showErr("Worker returned invalid JSON (status " + res.status + ")");
        return;
      }

      if (!res.ok || !data.clientSecret) {
        showErr(
          data.error ||
            "Stripe backend error HTTP " +
              res.status +
              ". Check STRIPE_SECRET_KEY on Worker."
        );
        if (btn) {
          btn.disabled = true;
          btn.textContent = "Use PayPal below";
        }
        return;
      }

      lastSecret = data.clientSecret;
      mount.innerHTML = "";

      elements = stripe.elements({
        clientSecret: data.clientSecret,
        appearance: {
          theme: "stripe",
          variables: { colorPrimary: "#1d1d1f", borderRadius: "8px" },
        },
      });
      elements.create("payment").mount("#payment-element");

      if (btn) {
        btn.disabled = false;
        btn.textContent = "Pay $" + money(data.total != null ? data.total : sub + ship);
        btn.onclick = async function (e) {
          e.preventDefault();
          btn.disabled = true;
          btn.textContent = "Processing...";
          const errEl = document.getElementById("stripe-error-message");
          if (errEl) errEl.style.display = "none";

          const result = await stripe.confirmPayment({
            elements: elements,
            confirmParams: {
              return_url:
                location.origin + "/#order-confirmed?id=" + (data.orderId || ""),
            },
            redirect: "if_required",
          });

          if (result.error) {
            showErr(result.error.message);
            btn.disabled = false;
            btn.textContent = "Try Again";
          } else if (
            result.paymentIntent &&
            result.paymentIntent.status === "succeeded"
          ) {
            alert("Order " + (data.orderId || "") + " placed successfully!");
            try {
              if (typeof clearCart === "function") clearCart();
              else window.cart = [];
            } catch (e) {}
            try {
              if (typeof renderCart === "function") renderCart();
            } catch (e) {}
            try {
              if (typeof closeDrawer === "function") closeDrawer();
            } catch (e) {}
          }
        };
      }
    } catch (err) {
      showErr(String(err.message || err));
    } finally {
      busy = false;
    }
  }

  function onDrawerOpen() {
    setTimeout(function () {
      mountStripe();
    }, 120);
  }

  // Drawer open watcher
  const drawer = document.getElementById("drawer");
  if (drawer && window.MutationObserver) {
    new MutationObserver(function () {
      if (
        drawer.classList.contains("open") ||
        drawer.classList.contains("active") ||
        drawer.classList.contains("show")
      ) {
        onDrawerOpen();
      }
    }).observe(drawer, { attributes: true, attributeFilter: ["class"] });
  }

  // If renderCart wipes stripe box, put it back
  const foot = document.querySelector(".drawer-foot");
  if (foot && window.MutationObserver) {
    new MutationObserver(function () {
      if (cart().length && !document.getElementById("stripe-checkout-box")) {
        ensureStripeBox();
        mountStripe();
      }
    }).observe(foot, { childList: true, subtree: true });
  }

  // Image repair
  document.addEventListener("DOMContentLoaded", fixImage);
  window.addEventListener("popstate", function () {
    setTimeout(fixImage, 80);
  });
  setInterval(fixImage, 1000);
})();
