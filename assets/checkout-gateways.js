// ================================================================
// RANGOUTLET: PRODUCTION STRIPE ELEMENTS & CHECKOUT GATEWAYS ENGINE
// Features: Stripe Elements, Apple Pay, Promo Code Engine & Multi-Pixel Tracker
// ================================================================
(function () {
  "use strict";

  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER_URL = "https://orders-api.khatrihemant.workers.dev";
  const GOOGLE_CONVERSION_TAG = "AW-734504524/teDYCPeB-ZMdEMzMnt4C";

  let stripeInstance = null;
  let stripeElementsInstance = null;
  let isStripeBusy = false;
  let currentClientSecret = null;
  let lastMountedTotalCents = null;

  // ----------------------------------------------------
  // MULTI-PIXEL PURCHASE TRACKER (Google, Meta, TikTok, Pinterest)
  // ----------------------------------------------------
  window.fireMultiPixelPurchase = function (orderId, totalValue, items = []) {
    const value = parseFloat(totalValue || 0);

    // Google Ads Conversion Tag
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'conversion', {
        'send_to': GOOGLE_CONVERSION_TAG,
        'value': value,
        'currency': 'USD',
        'transaction_id': String(orderId)
      });

      // GA4 Purchase Event
      window.gtag('event', 'purchase', {
        'transaction_id': String(orderId),
        'value': value,
        'currency': 'USD',
        'items': items.map(i => ({
          'item_id': String(i.id || i.productId || ''),
          'item_name': String(i.name || i.title || 'Fragrance'),
          'price': parseFloat(i.price || i.unitPrice || 0),
          'quantity': Number(i.quantity || i.qty || 1)
        }))
      });
    }

    // Meta Pixel Purchase Event
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Purchase', {
        value: value,
        currency: 'USD',
        content_type: 'product',
        contents: items.map(i => ({
          id: String(i.id || i.productId || ''),
          quantity: Number(i.quantity || i.qty || 1)
        }))
      });
    }

    // TikTok Pixel CompletePayment Event
    if (typeof window.ttq === 'function') {
      window.ttq.track('CompletePayment', {
        value: value,
        currency: 'USD',
        contents: items.map(i => ({
          content_id: String(i.id || i.productId || ''),
          quantity: Number(i.quantity || i.qty || 1)
        }))
      });
    }

    // Pinterest Tag Checkout Event
    if (typeof window.pintrk === 'function') {
      window.pintrk('track', 'checkout', {
        value: value,
        currency: 'USD',
        order_id: String(orderId),
        line_items: items.map(i => ({
          product_id: String(i.id || i.productId || ''),
          product_name: String(i.name || ''),
          product_price: parseFloat(i.price || 0),
          product_quantity: Number(i.quantity || 1)
        }))
      });
    }
  };

  // 1. SAFE NUMERIC PRICE PARSER
  function parsePrice(val) {
    if (typeof val === "number" && !isNaN(val)) return val;
    if (!val) return 0;
    const cleaned = String(val).replace(/[^0-9.]/g, "");
    return parseFloat(cleaned) || 0;
  }

  // 2. UNIFIED CART DATA RESOLVER (WITH PROMO SUPPORT)
  function resolveCartData() {
    let items = [];
    let subtotal = 0;
    let promo = sessionStorage.getItem('rangoutlet_applied_promo') || null;
    let discountVal = parseFloat(sessionStorage.getItem('rangoutlet_discount_val') || 0);

    if (window.RangOutlet && typeof window.RangOutlet.getCartTotals === 'function') {
      items = window.RangOutlet.getCartItemsList() || [];
      const totals = window.RangOutlet.getCartTotals();
      subtotal = totals.subtotal || 0;
    } else {
      try {
        const raw = localStorage.getItem('rangoutlet_cart') || localStorage.getItem('cart');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) items = parsed;
        }
      } catch(e){}

      items.forEach(i => {
        subtotal += parsePrice(i.price) * (Number(i.quantity || i.qty || 1));
      });
    }

    const shipping = (subtotal >= 50 || subtotal === 0) ? 0 : 7.95;
    const discount = Math.min(subtotal, discountVal);
    const total = Math.max(0, subtotal + shipping - discount);

    return {
      items,
      subtotal: +subtotal.toFixed(2),
      shipping: +shipping.toFixed(2),
      discount: +discount.toFixed(2),
      total: +total.toFixed(2),
      totalCents: Math.round(total * 100),
      promo: promo
    };
  }

  // 3. PROMO CODE VALIDATION ENGINE
  window.applyCartPromoCode = async function(inputOverride) {
    const promoInput = inputOverride || document.querySelector('input[placeholder*="Promo"], input[placeholder*="promo"], #cart-promo-input, .promo-input');
    const msgEl = document.querySelector('#cart-promo-msg, .promo-msg, .cart-promo-message, .promo-error, .err-msg, #stripe-error-message');
    const code = (promoInput?.value || sessionStorage.getItem('rangoutlet_applied_promo') || '').trim().toUpperCase();

    if (!code) return;

    const cartData = resolveCartData();

    if (msgEl) {
      msgEl.style.display = 'block';
      msgEl.style.color = '#0066cc';
      msgEl.textContent = '⏳ Validating promo code...';
    }

    try {
      const res = await fetch(`${WORKER_URL}/api/validate-voucher?code=${encodeURIComponent(code)}&subtotal=${cartData.subtotal}`);
      const data = await res.json();

      if (data.success || data.valid || data.ok) {
        sessionStorage.setItem('rangoutlet_applied_promo', code);
        sessionStorage.setItem('rangoutlet_discount_val', data.discount || data.amount || 25.00);

        if (msgEl) {
          msgEl.style.display = 'block';
          msgEl.style.color = '#1b7f3a';
          msgEl.textContent = `✅ ${data.message || '$25.00 Discount Applied!'}`;
        }

        // Re-mount Stripe Elements with updated discounted amount
        setTimeout(() => mountStripeElements(true), 100);
      } else {
        sessionStorage.removeItem('rangoutlet_applied_promo');
        sessionStorage.removeItem('rangoutlet_discount_val');

        if (msgEl) {
          msgEl.style.display = 'block';
          msgEl.style.color = '#b00020';
          msgEl.textContent = `❌ ${data.error || 'Invalid promo code'}`;
        }
        setTimeout(() => mountStripeElements(true), 100);
      }
    } catch(err) {
      console.warn('[Promo Validation Notice]:', err);
      if (msgEl) {
        msgEl.style.display = 'block';
        msgEl.style.color = '#b00020';
        msgEl.textContent = 'Validation error. Please try again.';
      }
    }
  };

  // Intercept click on "Apply" button inside cart drawer
  document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (btn && (btn.textContent.trim() === 'Apply' || btn.id === 'apply-promo-btn' || btn.classList.contains('cart-promo-btn'))) {
      const input = document.querySelector('input[placeholder*="Promo"], input[placeholder*="promo"], #cart-promo-input, .promo-input');
      if (input && input.value) {
        e.preventDefault();
        e.stopPropagation();
        window.applyCartPromoCode(input);
      }
    }
  }, true);

  // 4. STRIPE ELEMENTS MOUNTING ENGINE
  async function mountStripeElements(forceRefresh) {
    const mountPoint = document.getElementById("payment-element");
    const statusMsg = document.getElementById("stripe-status-msg");
    const submitBtn = document.getElementById("stripe-submit-btn");
    const errorDiv = document.getElementById("stripe-error-message");
    const checkoutBox = document.getElementById("stripe-checkout-box");

    if (!mountPoint || !checkoutBox) return;

    const cartData = resolveCartData();

    if (!cartData.items || cartData.items.length === 0 || cartData.total <= 0) {
      checkoutBox.style.display = "none";
      return;
    } else {
      checkoutBox.style.display = "block";
    }

    // Prevent redundant network roundtrips if already mounted with the exact same amount
    if (!forceRefresh && mountPoint.querySelector("iframe") && currentClientSecret && lastMountedTotalCents === cartData.totalCents && !isStripeBusy) {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = `Complete Order (${window.fmt ? window.fmt(cartData.total) : '$' + cartData.total.toFixed(2)})`;
      }
      return;
    }

    if (isStripeBusy) return;
    isStripeBusy = true;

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
      // 1. Ensure Stripe SDK is loaded
      if (!window.Stripe) {
        await new Promise((resolve) => {
          const s = document.createElement("script");
          s.src = "https://js.stripe.com/v3/";
          s.async = true;
          s.onload = () => resolve(true);
          s.onerror = () => resolve(false);
          document.head.appendChild(s);
        });
      }

      if (!window.Stripe) {
        throw new Error("Stripe SDK could not be loaded. Please check your connection.");
      }

      if (!stripeInstance) {
        stripeInstance = Stripe(STRIPE_PK);
      }

      const pendingOrderId = window.RangOutlet?.generateOrderId ? window.RangOutlet.generateOrderId() : `RO-${Date.now()}`;
      sessionStorage.setItem('pending_stripe_order_id', pendingOrderId);

      // 2. Call Cloudflare Worker to create Stripe Payment Intent
      const res = await fetch(`${WORKER_URL}/api/create-payment-intent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartData.items.map(i => ({
            id: String(i.id),
            name: String(i.name || 'Fragrance'),
            brand: String(i.brand || 'RangOutlet'),
            price: parsePrice(i.price),
            quantity: Number(i.quantity || i.qty || 1)
          })),
          subtotal: cartData.subtotal,
          discount: cartData.discount,
          shipping: cartData.shipping,
          total: cartData.total,
          promo: cartData.promo,
          orderId: pendingOrderId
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
      lastMountedTotalCents = cartData.totalCents;

      if (statusMsg) statusMsg.style.display = "none";
      if (errorDiv) errorDiv.style.display = "none";
      mountPoint.innerHTML = "";

      // 3. Initialize Stripe Elements (Supports Apple Pay, Google Pay, Cards automatically)
      stripeElementsInstance = stripeInstance.elements({
        clientSecret: data.clientSecret,
        appearance: {
          theme: 'stripe',
          variables: {
            colorPrimary: '#1d1d1f',
            colorBackground: '#ffffff',
            colorText: '#1d1d1f',
            colorDanger: '#de350b',
            fontFamily: 'Inter, system-ui, sans-serif',
            borderRadius: '8px',
            spacingUnit: '4px'
          }
        }
      });

      const paymentElement = stripeElementsInstance.create("payment", {
        layout: "tabs"
      });
      paymentElement.mount("#payment-element");

      // 4. Attach Order Submission Handler
      if (submitBtn) {
        const finalTotalStr = window.fmt ? window.fmt(cartData.total) : `$${cartData.total.toFixed(2)}`;
        submitBtn.disabled = false;
        submitBtn.innerText = `Complete Order (${finalTotalStr})`;

        submitBtn.onclick = async (e) => {
          e.preventDefault();
          submitBtn.disabled = true;
          submitBtn.innerText = "Authorizing Card...";
          if (errorDiv) errorDiv.style.display = "none";

          try {
            if (window.RangOutlet?.trackEvent) {
              window.RangOutlet.trackEvent('begin_checkout', { value: cartData.total, currency: 'USD' });
            }

            const { error, paymentIntent } = await stripeInstance.confirmPayment({
              elements: stripeElementsInstance,
              confirmParams: {
                return_url: `${window.location.origin}/#order-confirmed?id=${pendingOrderId}`
              },
              redirect: "if_required"
            });

            if (error) {
              if (errorDiv) {
                errorDiv.innerText = error.message || "Payment authorization failed. Please try another card.";
                errorDiv.style.display = "block";
              }
              submitBtn.disabled = false;
              submitBtn.innerText = `Complete Order (${finalTotalStr})`;
            } else if (paymentIntent && paymentIntent.status === "succeeded") {
              submitBtn.innerText = "Payment Succeeded! 🎉";

              // Build comprehensive order object
              const orderData = {
                orderId: pendingOrderId,
                orderDate: new Date().toISOString(),
                status: 'paid',
                paymentGateway: 'stripe',
                stripePaymentIntentId: paymentIntent.id,
                customer: {
                  name: (paymentIntent.shipping && paymentIntent.shipping.name) || '',
                  email: (paymentIntent.receipt_email) || ''
                },
                shippingAddress: paymentIntent.shipping?.address || {},
                items: cartData.items,
                itemsTotal: cartData.subtotal,
                shipping: cartData.shipping,
                discount: cartData.discount,
                total: cartData.total,
                promo: cartData.promo
              };

              // 1. Fire Full Purchase Pixels (Google Ads, GA4, Meta, TikTok, Pinterest)
              window.fireMultiPixelPurchase(orderData.orderId, orderData.total, orderData.items);

              if (window.RangOutlet?.trackEvent) {
                window.RangOutlet.trackEvent('purchase', {
                  transaction_id: orderData.orderId,
                  value: orderData.total,
                  currency: 'USD',
                  items: orderData.items.length
                });
              }

              // 2. Save Order to Cloudflare Worker & LocalStorage
              if (window.RangOutlet?.saveOrder) {
                window.RangOutlet.saveOrder(orderData);
              }

              // 3. Clear Bag & Close Drawer
              if (window.RangOutlet?.clearCart) {
                window.RangOutlet.clearCart();
              }
              if (window.RangOutlet?.closeDrawer) {
                window.RangOutlet.closeDrawer();
              }

              if (window.toast) {
                window.toast(`🎉 Thank you! Order #${orderData.orderId} placed successfully.`);
              }

              currentClientSecret = null;
              lastMountedTotalCents = null;
              sessionStorage.removeItem('pending_stripe_order_id');
              sessionStorage.removeItem('rangoutlet_applied_promo');
              sessionStorage.removeItem('rangoutlet_discount_val');
            }
          } catch (confirmErr) {
            console.error("Stripe Confirmation Error:", confirmErr);
            if (errorDiv) {
              errorDiv.innerText = confirmErr.message || "An unexpected error occurred during checkout.";
              errorDiv.style.display = "block";
            }
            submitBtn.disabled = false;
            submitBtn.innerText = `Complete Order (${finalTotalStr})`;
          }
        };
      }

    } catch (err) {
      console.warn("[Stripe Gateway Warning]:", err.message);
      if (statusMsg) statusMsg.style.display = "none";
      if (errorDiv) {
        errorDiv.style.display = "block";
        errorDiv.innerText = `Card gateway notice: ${err.message || "Please use PayPal below."}`;
      }
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = "Use PayPal Below";
      }
    } finally {
      isStripeBusy = false;
    }
  }

  // 5. CLEAN EVENT-DRIVEN SUBSCRIPTIONS
  window.addEventListener("rang:drawer-opened", () => {
    setTimeout(() => mountStripeElements(false), 50);
  });

  window.addEventListener("rang:cart-updated", () => {
    const drawer = document.getElementById("drawer");
    if (drawer && drawer.classList.contains("open")) {
      setTimeout(() => mountStripeElements(true), 150);
    }
  });

  // Fallback observer for direct DOM class changes
  const drawerEl = document.getElementById("drawer");
  if (drawerEl && window.MutationObserver) {
    new MutationObserver(() => {
      if (drawerEl.classList.contains("open")) {
        mountStripeElements(false);
      }
    }).observe(drawerEl, { attributes: true, attributeFilter: ["class"] });
  }

})();
