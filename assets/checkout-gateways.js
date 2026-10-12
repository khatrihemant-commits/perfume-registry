// ================================================================
// RANGOUTLET: PRODUCTION STRIPE ELEMENTS, PAYPAL & MULTI-PIXEL TRACKER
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
  // 1. MULTI-PIXEL PURCHASE TRACKER (Google, Meta, TikTok, Pinterest)
  // ----------------------------------------------------
  window.fireMultiPixelPurchase = function (orderId, totalValue, items = []) {
    const value = parseFloat(totalValue || 0);

    // 1A. Google Ads Conversion Tag
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'conversion', {
        'send_to': GOOGLE_CONVERSION_TAG,
        'value': value,
        'currency': 'USD',
        'transaction_id': String(orderId)
      });

      // 1B. Google Analytics 4 (GA4) Purchase Event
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

    // 2. Meta (Facebook/IG) Pixel Purchase Event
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

    // 3. TikTok Pixel CompletePayment Event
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

    // 4. Pinterest Tag Checkout Event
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

  // ----------------------------------------------------
  // 2. SAFE NUMERIC PRICE PARSER
  // ----------------------------------------------------
  function parsePrice(val) {
    if (typeof val === "number" && !isNaN(val)) return val;
    if (!val) return 0;
    const cleaned = String(val).replace(/[^0-9.]/g, "");
    return parseFloat(cleaned) || 0;
  }

  // ----------------------------------------------------
  // 3. UNIFIED CART DATA RESOLVER
  // ----------------------------------------------------
    // 3. UNIFIED CART DATA RESOLVER (WITH PROMO DISCOUNT)
  function resolveCartData() {
    let items = [];
    try {
      const raw = localStorage.getItem('rangoutlet_cart') || localStorage.getItem('cart');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) items = parsed;
      }
    } catch (e) {}

    let subtotal = 0;
    items.forEach(i => {
      subtotal += parsePrice(i.price) * (Number(i.quantity || i.qty || 1));
    });

    // Check applied promo/voucher discount from sessionStorage
    const promoCode = sessionStorage.getItem('rangoutlet_applied_promo') || null;
    const discountVal = parseFloat(sessionStorage.getItem('rangoutlet_discount_val') || 0);

    const shipping = subtotal >= 50 ? 0 : 7.95;
    const discount = Math.min(subtotal, discountVal);
    const total = Math.max(0, subtotal + shipping - discount);

    return {
      items,
      subtotal: +subtotal.toFixed(2),
      shipping: +shipping.toFixed(2),
      discount: +discount.toFixed(2),
      total: +total.toFixed(2),
      totalCents: Math.round(total * 100),
      promo: promoCode
    };
  }

  // 4. PROMO CODE VALIDATION HANDLER
  window.applyCartPromoCode = async function() {
    const input = document.getElementById('cart-promo-input');
    const msgEl = document.getElementById('cart-promo-msg');
    const code = (input?.value || '').trim().toUpperCase();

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

      if (data.valid) {
        sessionStorage.setItem('rangoutlet_applied_promo', code);
        sessionStorage.setItem('rangoutlet_discount_val', data.amount || 25.00);

        if (msgEl) {
          msgEl.style.color = '#1b7f3a';
          msgEl.textContent = `✅ ${data.message || '$25.00 Discount Applied!'}`;
        }

        // Re-mount Stripe Elements with updated discounted amount
        setTimeout(() => mountStripeElements(true), 200);
      } else {
        sessionStorage.removeItem('rangoutlet_applied_promo');
        sessionStorage.removeItem('rangoutlet_discount_val');

        if (msgEl) {
          msgEl.style.color = '#b00020';
          msgEl.textContent = `❌ ${data.error || 'Invalid voucher code.'}`;
        }
        setTimeout(() => mountStripeElements(true), 200);
      }
    } catch(err) {
      if (msgEl) {
        msgEl.style.color = '#b00020';
        msgEl.textContent = 'Validation error. Please try again.';
      }
    }
  };

  // ----------------------------------------------------
  // 4. STRIPE ELEMENTS MOUNTING & CHECKOUT ENGINE
  // ----------------------------------------------------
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
      } catch (e) {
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

              // 🔥 1. FIRE ALL MULTI-PIXEL PURCHASE EVENTS (Google Ads, GA4, Meta, TikTok, Pinterest)
              window.fireMultiPixelPurchase(orderData.orderId, orderData.total, orderData.items);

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

  // ----------------------------------------------------
  // 5. EVENT-DRIVEN SUBSCRIPTIONS
  // ----------------------------------------------------
  window.addEventListener("rang:drawer-opened", () => {
    setTimeout(() => mountStripeElements(false), 50);
  });

  window.addEventListener("rang:cart-updated", () => {
    const drawer = document.getElementById("drawer");
    if (drawer && drawer.classList.contains("open")) {
      setTimeout(() => mountStripeElements(true), 150);
    }
  });

  const drawerEl = document.getElementById("drawer");
  if (drawerEl && window.MutationObserver) {
    new MutationObserver(() => {
      if (drawerEl.classList.contains("open")) {
        mountStripeElements(false);
      }
    }).observe(drawerEl, { attributes: true, attributeFilter: ["class"] });
  }

})();

// ================================================================
// 🎟️ UNIVERSAL CART PROMO CODE INTERCEPTOR
// Handles CREATOR25 & WELCOME10 validation and updates cart totals
// ================================================================
(function initCartPromoInterceptor() {
  async function validateAndApplyPromoCode(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return;

    const subtotal = window.RangOutlet?.getCartTotals 
      ? window.RangOutlet.getCartTotals().subtotal 
      : (window.state?.cartSubtotal || 35.99);

    const msgEl = document.querySelector('#cart-promo-msg, .promo-msg, .cart-promo-message, .promo-error, .err-msg, .cart-drawer .err');

    try {
      const res = await fetch(`https://orders-api.khatrihemant.workers.dev/api/validate-voucher?code=${encodeURIComponent(code)}&subtotal=${subtotal}`);
      const data = await res.json();

      if (data.success || data.valid || data.ok) {
        sessionStorage.setItem('rangoutlet_applied_promo', code);
        sessionStorage.setItem('rangoutlet_discount_val', data.discount || data.amount || 25.00);

        if (window.state) {
          window.state.promo = code;
          window.state.discount = data.discount || data.amount || 25.00;
        }

        if (msgEl) {
          msgEl.style.display = 'block';
          msgEl.style.color = '#1b7f3a';
          msgEl.textContent = `✅ ${data.message || 'Discount Applied!'}`;
        }

        // Re-render cart UI
        const renderFn = window.renderCart || window.renderBag || window.updateCartUI;
        if (typeof renderFn === 'function') renderFn();

        window.dispatchEvent(new CustomEvent('rang:cart-updated'));
      } else {
        sessionStorage.removeItem('rangoutlet_applied_promo');
        sessionStorage.removeItem('rangoutlet_discount_val');

        if (msgEl) {
          msgEl.style.display = 'block';
          msgEl.style.color = '#b00020';
          msgEl.textContent = `❌ ${data.error || 'Invalid promo code'}`;
        }
      }
    } catch(err) {
      console.warn('Promo validation error:', err);
    }
  }

  // Listen for click on any "Apply" button inside the cart drawer
  document.addEventListener('click', function(e) {
    const applyBtn = e.target.closest('button[onclick*="Promo"], button[onclick*="promo"], .cart-promo-btn, #apply-promo-btn, .promo-apply, button:has(+ input[placeholder*="Promo"])');
    if (applyBtn || (e.target.tagName === 'BUTTON' && e.target.textContent.trim() === 'Apply')) {
      const input = document.querySelector('input[placeholder*="Promo"], input[placeholder*="promo"], #cart-promo-input, .promo-input, input[type="text"]');
      if (input && input.value && input.value.toUpperCase().startsWith('CREATOR25')) {
        e.preventDefault();
        e.stopPropagation();
        validateAndApplyPromoCode(input.value);
      }
    }
  }, true);
})();
