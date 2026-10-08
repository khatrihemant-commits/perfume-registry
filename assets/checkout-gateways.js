// ================================================================
// RANGOUTLET: PDP IMAGE REPAIR & STRIPE / APPLE PAY GATEWAY
// ================================================================
(function () {
  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER_URL = "https://orders-api.khatrihemant.workers.dev";

  let stripeInstance = null;
  let stripeElementsInstance = null;
  let isStripeBusy = false;

  // 1. PRICE SANITIZER (Converts "$17.99" -> 17.99)
  function parsePrice(val) {
    if (typeof val === "number" && !isNaN(val)) return val;
    if (!val) return 0;
    const cleaned = String(val).replace(/[^0-9.]/g, "");
    return parseFloat(cleaned) || 0;
  }

  // 2. UNIVERSAL CART INSPECTOR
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

    // Scrape DOM items if JS memory cart is empty
    if (!cart.length) {
      const itemEls = document.querySelectorAll("#drawerItems .drawer-item, .drawer-items .drawer-item, .drawer-item");
      itemEls.forEach((el, idx) => {
        const titleEl = el.querySelector(".drawer-item-title, .title, strong, h4");
        const priceEl = el.querySelector(".drawer-item-price, .price");
        const qtyEl = el.querySelector("input, .qty, .quantity");

        const name = titleEl ? titleEl.innerText.trim() : `Fragrance ${idx + 1}`;
        const price = priceEl ? parsePrice(priceEl.innerText) : 0;
        const qty = qtyEl ? (parseInt(qtyEl.value || qtyEl.innerText, 10) || 1) : 1;

        if (price > 0) cart.push({ id: `sku_${idx}`, name, title: name, price, qty, quantity: qty });
      });
    }

    return cart;
  }

  // 3. PDP PRODUCT IMAGE REPAIR ENGINE
  function repairPDPImage() {
    const pdImg = document.getElementById("pdImage") || document.querySelector("#pdImageWrap img, .pd-image img");
    if (!pdImg) return;

    // Attach onerror fallback to handle broken image links automatically
    pdImg.onerror = function () {
      const path = window.location.pathname;
      if (!path.includes("/products/")) return;
      const slug = path.split("/products/")[1]?.replace(/\/$/, "").trim();
      if (slug) {
        const cleanSlug = slug.split("-by-")[0].replace(/[^a-z0-9]/gi, "").toLowerCase();
        const fallbackSrc = `https://img.fragrancex.com/images/products/parent/medium/${cleanSlug}.jpg`;
        if (this.src !== fallbackSrc) {
          this.src = fallbackSrc;
          this.style.display = "block";
          this.style.opacity = "1";
        }
      }
    };

    const path = window.location.pathname;
    if (!path.includes("/products/")) return;

    const slug = path.split("/products/")[1]?.replace(/\/$/, "").trim();
    if (!slug) return;

    const catalog = window.CATALOG || window.catalog || window.PRODUCTS || [];
    let prod = null;

    if (Array.isArray(catalog) && catalog.length) {
      prod = catalog.find(p => 
        p.slug === slug || 
        p.id === slug || 
        p.sku === slug || 
        (p.title && p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug)
      );
    }

    let src = prod ? (prod.image || prod.img || prod.imageUrl || prod.picture || (Array.isArray(prod.images) ? prod.images[0] : null)) : null;

    if (!src && slug) {
      const cleanSlug = slug.split("-by-")[0].replace(/[^a-z0-9]/gi, "").toLowerCase();
      src = `https://img.fragrancex.com/images/products/parent/medium/${cleanSlug}.jpg`;
    }

    if (src) {
      if (src.startsWith("//")) src = "https:" + src;
      if (pdImg.getAttribute("src") !== src) {
        pdImg.src = src;
        pdImg.style.display = "block";
        pdImg.style.opacity = "1";
        pdImg.style.visibility = "visible";
      }
    }
  }

  // 4. STRIPE MOUNTING ENGINE
  async function mountStripeElements() {
    const mountPoint = document.getElementById("payment-element");
    const statusMsg = document.getElementById("stripe-status-msg");
    const submitBtn = document.getElementById("stripe-submit-btn");
    const errorDiv = document.getElementById("stripe-error-message");
    const checkoutBox = document.getElementById("stripe-checkout-box");

    const cart = getCartItems();

    if (!cart || cart.length === 0) {
      if (checkoutBox) checkoutBox.style.display = "none";
      return;
    } else {
      if (checkoutBox) checkoutBox.style.display = "block";
    }

    if (isStripeBusy || (mountPoint && mountPoint.children.length > 1 && !statusMsg)) return;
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
        if (statusMsg) statusMsg.innerText = "⚠️ Stripe SDK unavailable.";
        return;
      }

      if (!stripeInstance) {
        stripeInstance = Stripe(STRIPE_PK);
      }

      let subtotal = 0;
      const sanitizedItems = cart.map(i => {
        const itemPrice = parsePrice(i.price);
        const itemQty = Number(i.qty || i.quantity || 1);
        subtotal += (itemPrice * itemQty);
        return {
          id: i.id || i.sku || "sku",
          name: i.title || i.name || "Fragrance",
          brand: i.brand || "",
          price: itemPrice,
          quantity: itemQty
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
      isStripeBusy = false;
    }
  }

  // 5. OBSERVERS
  document.addEventListener("DOMContentLoaded", repairPDPImage);
  window.addEventListener("popstate", () => setTimeout(repairPDPImage, 100));

  const drawer = document.getElementById("drawer");
  if (drawer && window.MutationObserver) {
    new MutationObserver(() => {
      if (drawer.classList.contains("open") || drawer.classList.contains("active")) {
        setTimeout(mountStripeElements, 100);
      }
    }).observe(drawer, { attributes: true, attributeFilter: ["class"] });
  }

  setInterval(repairPDPImage, 800);
  setInterval(() => {
    if (drawer && (drawer.classList.contains("open") || drawer.classList.contains("active"))) {
      mountStripeElements();
    }
  }, 1500);
})();
