// ================================================================
// PerfumeRegistry: PRODUCTION CHECKOUT GATEWAYS & MULTI-PIXEL ENGINE
// Includes: Stripe Payment & Address Elements, Email Collector,
// Promo Engine, Apple Pay, & Multi-Pixel Purchase Tracker
// ================================================================
(function () {
  "use strict";

  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER_URL = "https://orders-api.khatrihemant.workers.dev";
  const GOOGLE_CONVERSION_TAG = "AW-734504524/teDYCPeB-ZMdEMzMnt4C";

  let stripeInstance = null;
  let stripeElementsInstance = null;
  let stripeAddressElement = null;
  let isStripeBusy = false;
  let currentClientSecret = null;
  let lastMountedTotalCents = null;

  // ----------------------------------------------------
  // 1. MULTI-PIXEL PURCHASE TRACKER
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

  function parsePrice(val) {
    if (typeof val === "number" && !isNaN(val)) return val;
    if (!val) return 0;
    const cleaned = String(val).replace(/[^0-9.]/g, "");
    return parseFloat(cleaned) || 0;
  }

  // ----------------------------------------------------
  // 2. UNIFIED CART DATA RESOLVER
  // ----------------------------------------------------
  function resolveCartData() {
    let items = [];
    let subtotal = 0;
    let promo = sessionStorage.getItem('PerfumeRegistry_applied_promo') || null;
    let discountVal = parseFloat(sessionStorage.getItem('PerfumeRegistry_discount_val') || 0);

    if (window.PerfumeRegistry && typeof window.PerfumeRegistry.getCartTotals === 'function') {
      items = window.PerfumeRegistry.getCartItemsList() || [];
      const totals = window.PerfumeRegistry.getCartTotals();
      subtotal = totals.subtotal || 0;
    } else {
      try {
        const raw = localStorage.getItem('PerfumeRegistry_cart') || localStorage.getItem('cart');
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

  // ----------------------------------------------------
  // 3. PROMO CODE VALIDATION ENGINE
  // ----------------------------------------------------
  window.applyCartPromoCode = async function(inputOverride) {
    const promoInput = inputOverride || document.querySelector('input[placeholder*="Promo"], input[placeholder*="promo"], #cart-promo-input, .promo-input');
    const msgEl = document.querySelector('#cart-promo-msg, .promo-msg, .cart-promo-message, .promo-error, .err-msg, #stripe-error-message');
    const code = (promoInput?.value || sessionStorage.getItem('PerfumeRegistry_applied_promo') || '').trim().toUpperCase();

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
        sessionStorage.setItem('PerfumeRegistry_applied_promo', code);
        sessionStorage.setItem('PerfumeRegistry_discount_val', data.discount || data.amount || 25.00);

        if (msgEl) {
          msgEl.style.display = 'block';
          msgEl.style.color = '#1b7f3a';
          msgEl.textContent = `✅ ${data.message || '$25.00 Discount Applied!'}`;
        }

        setTimeout(() => mountStripeElements(true), 150);
      } else {
        sessionStorage.removeItem('PerfumeRegistry_applied_promo');
        sessionStorage.removeItem('PerfumeRegistry_discount_val');

        if (msgEl) {
          msgEl.style.display = 'block';
          msgEl.style.color = '#b00020';
          msgEl.textContent = `❌ ${data.error || 'Invalid promo code'}`;
        }
        setTimeout(() => mountStripeElements(true), 150);
      }
    } catch(err) {
      if (msgEl) {
        msgEl.style.display = 'block';
        msgEl.style.color = '#b00020';
        msgEl.textContent = 'Network error validating code.';
      }
    }
  };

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

  // ----------------------------------------------------
  // 4. DOM SELF-HEALER
  // ----------------------------------------------------
  function ensureStripeDOM() {
    let checkoutBox = document.getElementById("stripe-checkout-box");

    const hasAddressField = document.getElementById("address-element");
    const hasEmailField = document.getElementById("stripe-customer-email");

    if (!checkoutBox || !hasAddressField || !hasEmailField) {
      const drawerContainer = document.querySelector('.cart-drawer, #drawer, .drawer, #cart-drawer, .bag-drawer, div[class*="drawer"]');
      if (!drawerContainer) return null;

      if (!checkoutBox) {
        checkoutBox = document.createElement('div');
        checkoutBox.id = 'stripe-checkout-box';
      }

      checkoutBox.style.cssText = 'margin: 16px 0; padding: 16px; background: #ffffff; border: 1px solid #e8e8ed; border-radius: 12px; box-shadow: 0 4px 14px rgba(0,0,0,0.04); text-align: left;';
      checkoutBox.innerHTML = `
        <div style="font-weight:700; font-size:14px; color:#1d1d1f; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center;">
          <span>📦 Shipping & Contact Info</span>
          <span style="font-size:11px; color:#1b7f3a; font-weight:600;">🔒 256-Bit Encrypted</span>
        </div>

        <div style="margin-bottom:12px;">
          <label style="font-size:11px; font-weight:600; color:#6e6e73; display:block; margin-bottom:4px;">Email Address (for order tracking)</label>
          <input id="stripe-customer-email" type="email" placeholder="your@email.com" style="width:100%; padding:10px 12px; border:1px solid #d2d2d7; border-radius:8px; font-size:13px; outline:none; box-sizing:border-box;" required />
        </div>

        <div id="address-element" style="margin-bottom:14px; min-height:150px;"></div>

        <div style="font-weight:700; font-size:13px; color:#1d1d1f; margin:14px 0 8px;">Payment Details</div>
        <div id="stripe-status-msg" style="font-size:12px; color:#0066cc; margin-bottom:10px; font-weight:600;">⏳ Connecting card gateway...</div>
        <div id="payment-element" style="min-height:100px; margin-bottom:12px;"></div>
        <div id="stripe-error-message" style="display:none; color:#de350b; font-size:12px; margin-bottom:10px; font-weight:600;"></div>
        <button id="stripe-submit-btn" class="btn-dark" style="width:100%; padding:14px; font-size:15px; font-weight:700; border-radius:8px; cursor:pointer; background:#1d1d1f; color:#fff; border:none; transition:background 0.2s;">Complete Order</button>
      `;

      const paypalContainer = document.getElementById('paypal-button-container') || 
                              Array.from(document.querySelectorAll('div, span, p')).find(el => el.textContent.includes('OR PAY WITH PAYPAL')) ||
                              drawerContainer.querySelector('.cart-footer, .drawer-footer, .checkout-section');

      if (paypalContainer && paypalContainer.parentNode) {
        const targetParent = paypalContainer.classList?.contains('cart-footer') ? paypalContainer : paypalContainer.parentNode;
        if (paypalContainer.parentNode === targetParent) {
          targetParent.insertBefore(checkoutBox, paypalContainer);
        } else {
          targetParent.prepend(checkoutBox);
        }
      } else {
        drawerContainer.appendChild(checkoutBox);
      }
    }
    return checkoutBox;
  }

  // ----------------------------------------------------
  // 5. STRIPE ELEMENTS & ADDRESS MOUNTING ENGINE
  // ----------------------------------------------------
  async function mountStripeElements(forceRefresh) {
    const checkoutBox = ensureStripeDOM();

    const mountPoint = document.getElementById("payment-element");
    const addressMountPoint = document.getElementById("address-element");
    const statusMsg = document.getElementById("stripe-status-msg");
    const submitBtn = document.getElementById("stripe-submit-btn");
    const errorDiv = document.getElementById("stripe-error-message");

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
      statusMsg.innerText = "⏳ Connecting card gateway...";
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
        throw new Error("Stripe SDK could not be loaded.");
      }

      if (!stripeInstance) {
        stripeInstance = Stripe(STRIPE_PK);
      }

      const pendingOrderId = window.PerfumeRegistry?.generateOrderId ? window.PerfumeRegistry.generateOrderId() : `RO-${Date.now()}`;
      sessionStorage.setItem('pending_stripe_order_id', pendingOrderId);

      const res = await fetch(`${WORKER_URL}/api/create-payment-intent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartData.items.map(i => ({
            id: String(i.id),
            name: String(i.name || 'Fragrance'),
            brand: String(i.brand || 'PerfumeRegistry'),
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
      if (addressMountPoint) addressMountPoint.innerHTML = "";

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

      // 1. Mount Address Element (Name & Address Autocomplete)
      if (addressMountPoint) {
        stripeAddressElement = stripeElementsInstance.create("address", {
          mode: "shipping",
          allowedCountries: ["US", "CA"],
          fields: { phone: "never" } // 🟢 FIXED: Valid Stripe options are "auto", "always", or "never"
        });
        stripeAddressElement.mount("#address-element");
      }

      // 2. Mount Payment Element (Credit Card, Apple Pay, Google Pay)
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
            // Validate Customer Email
            const emailInput = document.getElementById("stripe-customer-email");
            const customerEmail = (emailInput?.value || "").trim();
            if (!customerEmail || !customerEmail.includes("@")) {
              if (errorDiv) {
                errorDiv.innerText = "Please enter a valid email address for order confirmation & tracking updates.";
                errorDiv.style.display = "block";
              }
              submitBtn.disabled = false;
              submitBtn.innerText = `Complete Order (${finalTotalStr})`;
              return;
            }

            // Validate Shipping Address
            let customerName = "Customer";
            let shippingAddress = {};
            if (stripeAddressElement) {
              const addressResult = await stripeAddressElement.getValue();
              if (!addressResult.complete) {
                if (errorDiv) {
                  errorDiv.innerText = "Please complete your shipping address details.";
                  errorDiv.style.display = "block";
                }
                submitBtn.disabled = false;
                submitBtn.innerText = `Complete Order (${finalTotalStr})`;
                return;
              }

              const shipVal = addressResult.value;
              customerName = shipVal.name || "Customer";
              shippingAddress = {
                name: customerName,
                line1: shipVal.address.line1 || "",
                line2: shipVal.address.line2 || "",
                city: shipVal.address.city || "",
                state: shipVal.address.state || "",
                postal_code: shipVal.address.postal_code || "",
                country: shipVal.address.country || "US"
              };
            }

            if (window.PerfumeRegistry?.trackEvent) {
              window.PerfumeRegistry.trackEvent('begin_checkout', { value: cartData.total, currency: 'USD' });
            }

            const { error, paymentIntent } = await stripeInstance.confirmPayment({
              elements: stripeElementsInstance,
              confirmParams: {
                return_url: `${window.location.origin}/#order-confirmed?id=${pendingOrderId}`,
                receipt_email: customerEmail,
                shipping: {
                  name: customerName,
                  address: {
                    line1: shippingAddress.line1,
                    line2: shippingAddress.line2 || '',
                    city: shippingAddress.city,
                    state: shippingAddress.state,
                    postal_code: shippingAddress.postal_code,
                    country: shippingAddress.country
                  }
                }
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
                  name: customerName,
                  email: customerEmail
                },
                customerName: customerName,
                email: customerEmail,
                customerEmail: customerEmail,
                shippingAddress: shippingAddress,
                items: cartData.items,
                itemsTotal: cartData.subtotal,
                shipping: cartData.shipping,
                discount: cartData.discount,
                total: cartData.total,
                promo: cartData.promo
              };

              // Fire Pixels
              window.fireMultiPixelPurchase(orderData.orderId, orderData.total, orderData.items);

              if (window.PerfumeRegistry?.saveOrder) {
                window.PerfumeRegistry.saveOrder(orderData);
              }
              if (window.PerfumeRegistry?.clearCart) {
                window.PerfumeRegistry.clearCart();
              }
              if (window.PerfumeRegistry?.closeDrawer) {
                window.PerfumeRegistry.closeDrawer();
              }

              if (window.toast) {
                window.toast(`🎉 Thank you! Order #${orderData.orderId} placed successfully.`);
              }

              currentClientSecret = null;
              lastMountedTotalCents = null;
              sessionStorage.removeItem('pending_stripe_order_id');
              sessionStorage.removeItem('PerfumeRegistry_applied_promo');
              sessionStorage.removeItem('PerfumeRegistry_discount_val');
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
      console.warn("[Stripe Gateway Notice]:", err.message);
      if (statusMsg) statusMsg.style.display = "none";
      if (errorDiv) {
        errorDiv.style.display = "block";
        errorDiv.innerText = `Notice: ${err.message || "Please use PayPal below."}`;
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
  // 6. CONTINUOUS AUTO-DETECTION GUARD
  // ----------------------------------------------------
  function checkAndMountIfDrawerOpen() {
    const drawerContainer = document.querySelector('.cart-drawer, #drawer, .drawer, #cart-drawer, .bag-drawer, div[class*="drawer"]');
    const isVisible = drawerContainer && (
      drawerContainer.classList.contains('open') || 
      drawerContainer.classList.contains('active') || 
      getComputedStyle(drawerContainer).display !== 'none' ||
      getComputedStyle(drawerContainer).visibility !== 'hidden'
    );

    if (isVisible) {
      ensureStripeDOM();
      if (!document.querySelector('#payment-element iframe')) {
        mountStripeElements(false);
      }
    }
  }

  setInterval(checkAndMountIfDrawerOpen, 400);

  window.addEventListener("rang:drawer-opened", () => setTimeout(() => mountStripeElements(false), 50));
  window.addEventListener("rang:cart-updated", () => setTimeout(() => mountStripeElements(true), 150));

})();
