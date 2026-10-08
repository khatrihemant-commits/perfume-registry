// ================================================================
// RANGOUTLET: PRODUCTION CHECKOUT GATEWAYS & PDP IMAGE REPAIR
// ================================================================
(function () {
  "use strict";

  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER_URL = "https://orders-api.khatrihemant.workers.dev";

  let stripeInstance = null;
  let stripeElementsInstance = null;
  let isStripeBusy = false;
  let currentClientSecret = null;

  // 1. SAFE NUMERIC PRICE PARSER
  function parsePrice(val) {
    if (typeof val === "number" && !isNaN(val)) return val;
    if (!val) return 0;
    const cleaned = String(val).replace(/[^0-9.]/g, "");
    return parseFloat(cleaned) || 0;
  }

  // 2. UNIVERSAL CART READ (Memory + Storage + DOM Scrape)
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

    // Fallback: Scrape Drawer DOM items if memory cart is empty
    if (!items.length) {
      const rows = document.querySelectorAll("#drawerItems .drawer-item, .drawer-items .drawer-item, .drawer-item");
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

  // 3. PDP PRODUCT IMAGE REPAIR ENGINE (Safe, Catalog-Driven)
  function repairPDPImage() {
    const pdImg = document.getElementById("pdImage") || document.querySelector("#pdImageWrap img, .pd-image img");
    if (!pdImg) return;

    const path = window.location.pathname;
    if (!path.includes("/products/")) return;

    const rawSlug = path.split("/products/")[1]?.replace(/\/$/, "").trim();
    if (!rawSlug) return;

    const catalog = window.CATALOG || window.catalog || window.PRODUCTS || window.products || [];
    let prod = null;

    if (Array.isArray(catalog) && catalog.length) {
      prod = catalog.find(p => p.slug === rawSlug || p.id === rawSlug || p.sku === rawSlug);
      if (!prod) {
        const cleanSlug = rawSlug.toLowerCase().replace(/[^a-z0-9]/g, "");
        prod = catalog.find(p => {
          const pSlug = (p.slug || p.id || "").toLowerCase().replace(/[^a-z0-9]/g, "");
          return pSlug && (cleanSlug.includes(pSlug) || pSlug.includes(cleanSlug));
        });
      }
    }

    let imgSrc = prod ? (prod.image || prod.img || prod.imageUrl || prod.picture || (Array.isArray(prod.images) ? prod.images[0] : null)) : null;

    if (imgSrc) {
      if (imgSrc.startsWith("//")) imgSrc = "https:" + imgSrc;
      if (pdImg.getAttribute("src") !== imgSrc) {
        pdImg.src = imgSrc;
        pdImg.style.display = "block";
        pdImg.style.opacity = "1";
        pdImg.style.visibility = "visible";
        pdImg.style.maxWidth = "100%";
        pdImg.style.objectFit = "contain";
      }
    }
  }

  // 4. STRIPE MOUNTING ENGINE (Guaranteed Exception Handling & UI States)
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

    // If elements iframe is already mounted inside mountPoint and valid, don't re-fetch
    if (mountPoint && mountPoint.querySelector("iframe") && currentClientSecret && !isStripeBusy) {
      return;
    }

    if (isStripeBusy) return;
    isStripeBusy = true;

    // Set initial loading state on button & status
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerText = "Securing Checkout...";
    }
    if (statusMsg) {
      statusMsg.style.display = "block";
      statusMsg.innerText = "⏳ Connecting to secure card gateway...";
    }
    if (errorDiv) errorDiv.style.display = "none";

    try {
      // Load Stripe SDK dynamically if not loaded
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
        throw new Error("Stripe SDK could not be loaded from CDN.");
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
          id: String(i.id || i.sku || "sku"),
          name: String(i.title || i.name || "Fragrance"),
          brand: String(i.brand || ""),
          price: itemPrice,
          quantity: itemQty
        };
      });

      const shipping = subtotal >= 50 ? 0 : 5.99;

      // Call Cloudflare Worker to create Payment Intent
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
      } catch(e) {
        throw new Error(`Server returned non-JSON response (${res.status})`);
      }

      if (!res.ok || !data.clientSecret) {
        throw new Error(data.error || `Payment gateway error (${res.status})`);
      }

      currentClientSecret = data.clientSecret;

      if (statusMsg) statusMsg.style.display = "none";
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
            if (errorDiv) {
              errorDiv.innerText = error.message;
              errorDiv.style.display = "block";
            }
            submitBtn.disabled = false;
            submitBtn.innerText = `Pay $${finalTotal.toFixed(2)}`;
          } else if (paymentIntent && paymentIntent.status === "succeeded") {
            alert(`🎉 Thank you! Order #${data.orderId} placed successfully.`);
            if (typeof clearCart === 'function') clearCart();
            else window.cart = [];
            if (typeof renderCart === 'function') renderCart();
            if (typeof closeDrawer === 'function') closeDrawer();
            currentClientSecret = null;
          }
        };
      }

    } catch (err) {
      console.warn("[Stripe Init Notice]:", err.message);
      if (statusMsg) statusMsg.style.display = "none";
      if (errorDiv) {
        errorDiv.style.display = "block";
        errorDiv.innerText = `Note: ${err.message || "Card checkout unavailable. Please use PayPal below."}`;
      }
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = "Use PayPal Below";
      }
    } finally {
      isStripeBusy = false;
    }
  }

  // 5. OBSERVERS & EVENT LISTENERS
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
