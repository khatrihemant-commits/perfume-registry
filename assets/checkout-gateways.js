// ================================================================
// RANGOUTLET: PRODUCTION STRIPE ELEMENTS & CHECKOUT GATEWAYS ENGINE
// ================================================================
(function () {
  "use strict";

  const STRIPE_PK = "pk_live_51UO5sS3yGj3WPZ1aNQEeQsEAxqZSVKZ0hkjSw1goVonGQR2587wimqyOMKplHVtStBSxoN3Oxa1NPWlZFWSI81QU00eA1ilomw";
  const WORKER_URL = "https://orders-api.khatrihemant.workers.dev";

  let stripeInstance = null;
  let stripeElementsInstance = null;
  let isStripeBusy = false;
  let currentClientSecret = null;
  let lastMountedTotalCents = null;

  // 1. SAFE NUMERIC PRICE PARSER
  function parsePrice(val) {
    if (typeof val === "number" && !isNaN(val)) return val;
    if (!val) return 0;
    const cleaned = String(val).replace(/[^0-9.]/g, "");
    return parseFloat(cleaned) || 0;
  }

  // 2. UNIFIED CART DATA RESOLVER
  function resolveCartData() {
    if (window.RangOutlet && typeof window.RangOutlet.getCartTotals === 'function') {
      const items = window.RangOutlet.getCartItemsList();
      const totals = window.RangOutlet.getCartTotals();
      return { items, ...totals };
    }

    // Fallback: Memory or LocalStorage cart
    let items = [];
    try {
      const raw = localStorage.getItem('rangoutlet_cart') || localStorage.getItem('cart');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) items = parsed;
      }
    } catch(e){}

    let subtotal = 0;
    items.forEach(i => {
      subtotal += parsePrice(i.price) * (Number(i.quantity || i.qty || 1));
    });

    const shipping = subtotal >= 50 ? 0 : 7.95;
    const discount = 0;
    const total = Math.max(0, subtotal + shipping - discount);

    return {
      items,
      subtotal,
      shipping,
      discount,
      total: +total.toFixed(2),
      totalCents: Math.round(total * 100),
      promo: null
    };
  }

  // 3. STRIPE ELEMENTS MOUNTING ENGINE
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

              // 1. Fire Full Purchase Pixels (Google Ads, GA4, Meta, Pinterest, Clarity)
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

  // 4. CLEAN EVENT-DRIVEN SUBSCRIPTIONS (Replaces polling intervals)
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
