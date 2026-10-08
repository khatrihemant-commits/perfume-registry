// ================================================================
// RangOutlet — Image repair + Stripe (survives renderCart wipes)
// ================================================================
(function () {
  "use strict";

  const STRIPE_PK =
    "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER = "https://orders-api.khatrihemant.workers.dev";

  let stripe = null;
  let elements = null;
  let busy = false;
  let lastKey = "";

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function parsePrice(v) {
    if (typeof v === "number" && !isNaN(v)) return v;
    return parseFloat(String(v || "0").replace(/[^0-9.]/g, "")) || 0;
  }

  function getCart() {
    if (Array.isArray(window.cart) && window.cart.length) return window.cart.slice();
    try {
      if (typeof getCart === "function") {
        const c = getCart();
        if (Array.isArray(c) && c.length) return c.slice();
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
    // DOM scrape
    const out = [];
    document
      .querySelectorAll("#drawerItems .drawer-item, .drawer-items .drawer-item")
      .forEach(function (el, i) {
        const t = el.querySelector(".title, .drawer-item-title, strong, h4");
        const p = el.querySelector(".price, .drawer-item-price");
        const q = el.querySelector("input, .qty");
        if (!t || !p) return;
        const price = parsePrice(p.textContent);
        if (price <= 0) return;
        out.push({
          id: "dom_" + i,
          name: t.textContent.trim(),
          title: t.textContent.trim(),
          price: price,
          quantity: q ? parseInt(q.value || q.textContent, 10) || 1 : 1,
        });
      });
    return out;
  }

  // -------------------- PDP IMAGE --------------------
  function catalogList() {
    return (
      window.CATALOG ||
      window.catalog ||
      window.PRODUCTS ||
      window.products ||
      window.ALL_PRODUCTS ||
      []
    );
  }

  function findProductBySlug(slug) {
    const list = catalogList();
    if (!Array.isArray(list) || !list.length || !slug) return null;
    const s = slug.toLowerCase();
    return (
      list.find(function (p) {
        return (
          p.slug === slug ||
          p.slug === s ||
          String(p.id) === slug ||
          String(p.sku) === slug ||
          String(p.handle || "") === slug
        );
      }) ||
      list.find(function (p) {
        const t = String(p.title || p.name || "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        return t && (s.indexOf(t) !== -1 || t.indexOf(s.slice(0, 20)) !== -1);
      }) ||
      null
    );
  }

  function productImageUrl(prod, slug) {
    if (prod) {
      var u =
        prod.image ||
        prod.img ||
        prod.imageUrl ||
        prod.Image ||
        prod.picture ||
        (prod.images && prod.images[0]) ||
        "";
      if (u) {
        if (String(u).indexOf("//") === 0) u = "https:" + u;
        return u;
      }
      if (prod.id || prod.sku) {
        var id = String(prod.id || prod.sku)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        if (id)
          return (
            "https://img.fragrancex.com/images/products/parent/medium/" +
            id +
            ".jpg"
          );
      }
    }
    if (slug) {
      // try first segment before -by-
      var part = slug.split("-by-")[0].replace(/[^a-z0-9]/gi, "").toLowerCase();
      if (part.length > 3)
        return (
          "https://img.fragrancex.com/images/products/parent/medium/" +
          part +
          ".jpg"
        );
    }
    return "";
  }

  function fixPdImage() {
    var img =
      document.getElementById("pdImage") ||
      document.querySelector("#pdImageWrap img, .pd-image img");
    if (!img) return;

    var path = location.pathname || "";
    if (path.indexOf("/products/") === -1) return;
    var slug = path.split("/products/")[1] || "";
    slug = slug.replace(/\/$/, "").split("?")[0];

    var prod = findProductBySlug(slug);
    var src = productImageUrl(prod, slug);
    if (!src) return;

    // Always wire onerror once
    if (!img._roErrBound) {
      img._roErrBound = true;
      img.addEventListener("error", function () {
        var alt =
          "https://img.fragrancex.com/images/products/parent/large/" +
          (slug.split("-by-")[0] || slug)
            .replace(/[^a-z0-9]/gi, "")
            .toLowerCase() +
          ".jpg";
        if (img.src !== alt) img.src = alt;
      });
    }

    var broken =
      !img.getAttribute("src") ||
      img.getAttribute("src").indexOf("undefined") !== -1 ||
      img.naturalWidth === 0;

    if (broken || img.getAttribute("src") !== src) {
      img.setAttribute("src", src);
      img.style.display = "block";
      img.style.opacity = "1";
      img.style.visibility = "visible";
      img.style.maxWidth = "100%";
      img.style.objectFit = "contain";
    }
  }

  // -------------------- STRIPE UI (re-inject always) --------------------
  function ensureStripeBox() {
    var foot = document.querySelector(".drawer-foot");
    if (!foot) return null;

    var box = document.getElementById("stripe-checkout-box");
    if (box && document.body.contains(box)) {
      box.style.display = "block";
      return box;
    }

    box = document.createElement("div");
    box.id = "stripe-checkout-box";
    box.style.cssText =
      "margin:12px 0;padding:14px;background:#fff;border:1px solid #e8e8ed;border-radius:12px;display:block!important;";
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
      '<span style="font-size:13px;font-weight:700;color:#1d1d1f">Credit / Debit Card &amp; Apple Pay</span>' +
      '<span style="font-size:10px;color:#86868b;background:#f5f5f7;padding:2px 6px;border-radius:4px">256-Bit SSL</span></div>' +
      '<div id="payment-element" style="min-height:48px"></div>' +
      '<button type="button" id="stripe-submit-btn" style="width:100%;margin-top:10px;padding:13px;background:#1d1d1f;color:#fff;border:0;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer">Complete Order</button>' +
      '<div id="stripe-error-message" style="display:none;margin-top:8px;padding:8px;background:#fdf2f2;color:#b00020;font-size:12px;border-radius:6px;text-align:center"></div>';

    var paypal = document.getElementById("paypal-button-container");
    if (paypal && paypal.parentNode === foot) {
      foot.insertBefore(box, paypal);
    } else {
      // insert before last child / note
      var note = foot.querySelector(".paypal-note");
      if (note) foot.insertBefore(box, note);
      else foot.appendChild(box);
    }
    return box;
  }

  function showStripeError(msg) {
    var el = document.getElementById("stripe-error-message");
    if (!el) return;
    el.style.display = "block";
    el.textContent = msg || "Payment error";
  }

  async function mountStripe() {
    var items = getCart();
    if (!items.length) return;

    ensureStripeBox();

    var mount = document.getElementById("payment-element");
    var btn = document.getElementById("stripe-submit-btn");
    if (!mount) return;

    var key =
      items
        .map(function (i) {
          return (i.id || "") + ":" + (i.qty || i.quantity || 1) + ":" + parsePrice(i.price);
        })
        .join("|") +
      "|" +
      items.length;

    // already have live iframe for same cart
    if (mount.querySelector("iframe") && lastKey === key && !busy) return;
    if (busy) return;
    busy = true;

    try {
      if (!window.Stripe) {
        await new Promise(function (resolve) {
          var s = document.createElement("script");
          s.src = "https://js.stripe.com/v3/";
          s.onload = function () {
            resolve(true);
          };
          s.onerror = function () {
            resolve(false);
          };
          document.head.appendChild(s);
        });
      }
      if (!window.Stripe) {
        showStripeError("Stripe.js blocked — use PayPal below.");
        return;
      }
      if (!stripe) stripe = Stripe(STRIPE_PK);

      var sub = 0;
      var payloadItems = items.map(function (i) {
        var price = parsePrice(i.price);
        var qty = Number(i.qty || i.quantity || 1) || 1;
        sub += price * qty;
        return {
          id: String(i.id || i.sku || "sku"),
          name: String(i.title || i.name || "Fragrance"),
          brand: String(i.brand || ""),
          price: price,
          quantity: qty,
        };
      });
      var ship = sub >= 50 ? 0 : 5.99;

      if (btn) {
        btn.disabled = true;
        btn.textContent = "Securing checkout...";
      }

      var res = await fetch(WORKER + "/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: payloadItems,
          discount: 0,
          shipping: ship,
          customer: { email: "", name: "" },
        }),
      });

      var data = {};
      try {
        data = await res.json();
      } catch (e) {
        showStripeError("Bad response from payment server (" + res.status + ")");
        if (btn) btn.textContent = "Use PayPal below";
        return;
      }

      if (!res.ok || !data.clientSecret) {
        showStripeError(
          data.error ||
            "Stripe error HTTP " + res.status + " — check Worker STRIPE_SECRET_KEY"
        );
        if (btn) {
          btn.disabled = true;
          btn.textContent = "Use PayPal below";
        }
        console.warn("[RangOutlet Stripe]", res.status, data);
        return;
      }

      lastKey = key;
      mount.innerHTML = "";
      var errEl = document.getElementById("stripe-error-message");
      if (errEl) errEl.style.display = "none";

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
        var total =
          data.total != null ? Number(data.total) : sub + ship;
        btn.textContent = "Pay $" + total.toFixed(2);
        btn.onclick = async function (ev) {
          ev.preventDefault();
          btn.disabled = true;
          btn.textContent = "Processing...";
          if (errEl) errEl.style.display = "none";
          var result = await stripe.confirmPayment({
            elements: elements,
            confirmParams: {
              return_url:
                location.origin +
                "/#order-confirmed?id=" +
                encodeURIComponent(data.orderId || ""),
            },
            redirect: "if_required",
          });
          if (result.error) {
            showStripeError(result.error.message);
            btn.disabled = false;
            btn.textContent = "Try Again";
          } else if (
            result.paymentIntent &&
            result.paymentIntent.status === "succeeded"
          ) {
            try {
              if (window.gtag)
                gtag("event", "purchase", {
                  transaction_id: data.orderId,
                  value: total,
                  currency: "USD",
                });
              if (window.fbq)
                fbq("track", "Purchase", { value: total, currency: "USD" });
              if (window.pintrk)
                pintrk("track", "checkout", { value: total, currency: "USD" });
            } catch (e) {}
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
            lastKey = "";
          }
        };
      }
    } catch (err) {
      console.warn("[RangOutlet Stripe]", err);
      showStripeError(String(err.message || err));
    } finally {
      busy = false;
    }
  }

  function onDrawerLikelyOpen() {
    ensureStripeBox();
    mountStripe();
  }

  function drawerIsOpen() {
    var d = document.getElementById("drawer");
    if (!d) return false;
    return (
      d.classList.contains("open") ||
      d.classList.contains("active") ||
      d.classList.contains("show") ||
      (window.getComputedStyle(d).transform &&
        window.getComputedStyle(d).transform !== "none" &&
        window.getComputedStyle(d).transform.indexOf("0px") !== -1)
    );
  }

  // Observe drawer class
  var drawer = document.getElementById("drawer");
  if (drawer && window.MutationObserver) {
    new MutationObserver(function () {
      if (drawerIsOpen()) setTimeout(onDrawerLikelyOpen, 80);
    }).observe(drawer, { attributes: true, attributeFilter: ["class", "style"] });
  }

  // Observe foot wipes (renderCart)
  function watchFoot() {
    var foot = document.querySelector(".drawer-foot");
    if (!foot || foot._roWatched) return;
    foot._roWatched = true;
    new MutationObserver(function () {
      if (drawerIsOpen() && !document.getElementById("stripe-checkout-box")) {
        setTimeout(onDrawerLikelyOpen, 50);
      }
    }).observe(foot, { childList: true, subtree: true });
  }
  watchFoot();
  setInterval(watchFoot, 2000);

  // Cart button clicks
  document.addEventListener(
    "click",
    function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (
        t.closest(
          "#cartToggle, #mnavCart, #pdAddBtn, #pdBuyNowBtn, #stickyCtaBtn, [aria-label='Open bag']"
        )
      ) {
        setTimeout(onDrawerLikelyOpen, 200);
        setTimeout(onDrawerLikelyOpen, 600);
      }
    },
    true
  );

  // Images
  document.addEventListener("DOMContentLoaded", fixPdImage);
  window.addEventListener("popstate", function () {
    setTimeout(fixPdImage, 100);
  });
  setInterval(fixPdImage, 700);

  // When drawer open, keep stripe alive
  setInterval(function () {
    if (drawerIsOpen()) {
      if (!document.getElementById("stripe-checkout-box")) ensureStripeBox();
      mountStripe();
    }
  }, 1500);

  // boot
  setTimeout(fixPdImage, 500);
  setTimeout(fixPdImage, 1500);
})();
