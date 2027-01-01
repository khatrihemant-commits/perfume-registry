/* OpenAI Ads (ChatGPT Ads) measurement Pixel adapter. Analytics only.
 * No payment, pricing or cart logic. Events wait for the site consent choice.
 */
(function (w, d) {
  'use strict';
  if (w.OpenAIAdsTracking) return;
  const PIXEL_ID = w.OPENAI_ADS_PIXEL_ID || 'YE9JZrTQJEL9DeuhvnS1tT';
  const SDK_URL = 'https://bzrcdn.openai.com/sdk/oaiq.min.js';
  const ORDER_PREFIX = 'pr_openai_order_v1:';
  const maxQueue = 100;
  const state = { choice: null, granted: false, denied: false, started: false, queue: [], pendingOrders: new Set() };

  const uid = function () {
    try { if (w.crypto && typeof w.crypto.randomUUID === 'function') return w.crypto.randomUUID(); } catch (_) {}
    return Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
  };
  const cents = function (value) {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
  };
  const text = function (value) { return typeof value === 'string' ? value.trim() : ''; };

  function normalizeItems(input) {
    return (Array.isArray(input) ? input : []).map(function (item) {
      if (!item || typeof item !== 'object') return null;
      const id = String(item.item_id != null ? item.item_id : (item.id != null ? item.id : (item.productId != null ? item.productId : ''))).trim();
      if (!id) return null;
      const quantity = Math.max(1, Math.round(Number(item.quantity != null ? item.quantity : (item.qty != null ? item.qty : 1)) || 1));
      const row = {
        id: id,
        name: text(String(item.item_name != null ? item.item_name : (item.name != null ? item.name : (item.title != null ? item.title : 'Fragrance')))).slice(0, 200) || 'Fragrance',
        content_type: 'product',
        quantity: quantity
      };
      const price = Number(item.price != null ? item.price : (item.unitPrice != null ? item.unitPrice : NaN));
      if (Number.isFinite(price) && price >= 0) {
        row.amount = Math.round(price * 100);
        row.currency = 'USD';
      }
      return row;
    }).filter(Boolean);
  }

  function itemTotal(items) {
    return items.reduce(function (sum, item) {
      const quantity = Number(item.quantity) || 1;
      const amount = Number(item.amount);
      return sum + (Number.isFinite(amount) && amount > 0 ? amount * quantity : 0);
    }, 0);
  }

  function pageData() {
    const id = (w.location && (w.location.pathname + w.location.search)) || '/';
    return {
      type: 'contents',
      contents: [{ id: id, name: text(d.title).slice(0, 200) || 'PerfumeRegistry', content_type: 'page' }]
    };
  }
  function contentsData(data) {
    const source = data || {};
    const items = normalizeItems(Array.isArray(source.items) ? source.items : (source.item_id ? [source] : []));
    if (!items.length) return null;
    return { type: 'contents', contents: items };
  }
  function initialProductView() {
    const path = (w.location && w.location.pathname) || '';
    if (!/^\/(?:products|es\/productos)\/[^/]+\/?$/.test(path)) return null;
    const scripts = d.querySelectorAll ? d.querySelectorAll('script[type="application/ld+json"]') : [];
    for (const script of scripts) {
      let data;
      try { data = JSON.parse(script.textContent || ''); } catch (_) { continue; }
      const nodes = Array.isArray(data) ? data : (data && Array.isArray(data['@graph']) ? data['@graph'] : [data]);
      for (const node of nodes) {
        if (!node || typeof node !== 'object') continue;
        const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
        if (types.indexOf('Product') === -1) continue;
        const id = text(String(node.sku || node.productID || ''));
        if (!id) continue;
        const offer = Array.isArray(node.offers) ? node.offers[0] : node.offers;
        const price = Number(offer ? (offer.price != null ? offer.price : offer.lowPrice) : NaN);
        let name = text(node.name);
        const nameEl = d.getElementById('pdName');
        if (nameEl) {
          const identity = text(nameEl.getAttribute('data-rich-identity'));
          if (identity) name = identity;
        }
        return { id: id, name: name || id, price: Number.isFinite(price) && price >= 0 ? price : null, path: path };
      }
    }
    return null;
  }
  function commerceData(data) {
    const source = data || {};
    const items = normalizeItems(Array.isArray(source.items) ? source.items : (source.item_id ? [source] : []));
    if (!items.length) return null;
    let amount = cents(source.value);
    if (!amount) amount = itemTotal(items);
    const out = { type: 'contents', contents: items };
    if (amount > 0) {
      out.amount = amount;
      out.currency = 'USD';
    }
    return out;
  }
  function orderData(orderId, total, items) {
    if (!orderId) return null;
    const rows = normalizeItems(items);
    let amount = cents(total);
    if (!amount) amount = itemTotal(rows);
    if (!amount) return null;
    return { type: 'contents', amount: amount, currency: 'USD', contents: rows };
  }

  function persistedOrder(id) {
    const key = ORDER_PREFIX + id;
    for (const storage of ['localStorage', 'sessionStorage']) {
      try { if (w[storage] && w[storage].getItem(key)) return true; } catch (_) {}
    }
    return false;
  }
  function markOrder(id) {
    const key = ORDER_PREFIX + id;
    for (const storage of ['localStorage', 'sessionStorage']) {
      try { if (w[storage]) w[storage].setItem(key, 'sent'); } catch (_) {}
    }
    state.pendingOrders.delete(id);
  }

  function ensurePixel() {
    if (state.started) return;
    state.started = true;
    if (typeof w.oaiq !== 'function') {
      const q = function () { q.q.push(arguments); };
      q.q = [];
      w.oaiq = q;
      const js = d.createElement('script');
      js.async = true;
      js.src = SDK_URL;
      const first = d.getElementsByTagName('script')[0];
      if (first && first.parentNode) first.parentNode.insertBefore(js, first);
      else (d.head || d.documentElement).appendChild(js);
    }
    w.oaiq('consent', true);
    w.oaiq('init', { pixelId: PIXEL_ID });
  }

  function deliver(event) {
    ensurePixel();
    w.oaiq('measure', event.name, event.data, event.options);
  }

  function queueOrSend(event) {
    if (state.denied) return;
    if (state.granted) {
      deliver(event);
      return;
    }
    if (state.choice === null && state.queue.length < maxQueue) state.queue.push(event);
  }

  function sendOrder(orderId, data) {
    const id = text(String(orderId || ''));
    if (!id || !data || state.denied) return;
    if (state.pendingOrders.has(id) || persistedOrder(id)) return;
    const event = { name: 'order_created', data: data, options: { event_id: 'order_' + id }, orderId: id };
    if (state.granted) {
      deliver(event);
      markOrder(id);
      return;
    }
    if (state.choice === null && state.queue.length < maxQueue) {
      state.pendingOrders.add(id);
      state.queue.push(event);
    }
  }

  function flush() {
    const events = state.queue.splice(0);
    for (const event of events) {
      if (event.orderId) {
        if (persistedOrder(event.orderId)) continue;
        deliver(event);
        markOrder(event.orderId);
      } else {
        deliver(event);
      }
    }
  }

  function grant() {
    state.granted = true;
    state.denied = false;
    state.choice = 'granted';
    ensurePixel();
    flush();
  }
  function deny() {
    state.granted = false;
    state.denied = true;
    state.choice = 'denied';
    state.queue.length = 0;
    state.pendingOrders.clear();
    if (state.started && typeof w.oaiq === 'function') {
      try { w.oaiq('consent', false); } catch (_) {}
    }
  }
  function sync(snapshot) {
    if (snapshot && snapshot.granted) { grant(); return; }
    if (snapshot && snapshot.choice === 'denied') { deny(); return; }
    if (!state.granted && !state.denied) state.choice = null;
  }

  // Map the existing storefront analytics events to the OpenAI standard events.
  let lastPage = (w.location && (w.location.pathname + w.location.search)) || '/';
  queueOrSend({ name: 'page_viewed', data: pageData(), options: { event_id: 'page_' + uid() } });

  // Server-rendered product pages defer hydration until the first interaction.
  // Send the product view from the Product JSON-LD on load, then skip the
  // matching hydration view_item so the product is counted only once.
  const initialProduct = initialProductView();
  let initialViewPendingId = initialProduct ? initialProduct.id : '';
  if (initialProduct) {
    const content = contentsData({ item_id: initialProduct.id, item_name: initialProduct.name, price: initialProduct.price });
    if (content) queueOrSend({ name: 'contents_viewed', data: content, options: { event_id: 'view_' + uid() } });
  }

  const priorTrackEvent = w.trackEvent;
  w.trackEvent = function (event, data) {
    let result;
    try {
      result = typeof priorTrackEvent === 'function' ? priorTrackEvent.apply(this, arguments) : undefined;
    } catch (error) {
      try { measureExistingEvent(event, data); } catch (_) {}
      throw error;
    }
    try { measureExistingEvent(event, data); } catch (_) {}
    return result;
  };

  function measureExistingEvent(event, data) {
    const payload = data || {};
    if (event === 'page_view') {
      const url = (w.location && (w.location.pathname + w.location.search)) || text(payload.page_path) || '/';
      if (url === lastPage) return;
      lastPage = url;
      queueOrSend({ name: 'page_viewed', data: pageData(), options: { event_id: 'page_' + uid() } });
      return;
    }
    if (event === 'view_item') {
      const content = contentsData(payload);
      if (!content) return;
      const path = (w.location && w.location.pathname) || '';
      const viewId = content.contents && content.contents[0] ? String(content.contents[0].id) : '';
      if (initialViewPendingId) {
        const pendingId = initialViewPendingId;
        initialViewPendingId = '';
        if (path === initialProduct.path && viewId === pendingId) return;
      }
      queueOrSend({ name: 'contents_viewed', data: content, options: { event_id: 'view_' + uid() } });
      return;
    }
    if (event === 'add_to_cart') {
      const content = commerceData(payload);
      if (content) queueOrSend({ name: 'items_added', data: content, options: { event_id: 'add_' + uid() } });
      return;
    }
    if (event === 'begin_checkout') {
      const content = commerceData(payload);
      if (content) queueOrSend({ name: 'checkout_started', data: content, options: { event_id: 'checkout_' + uid() } });
      return;
    }
    if (event === 'purchase') {
      const orderId = text(String(payload.transaction_id || payload.orderId || ''));
      sendOrder(orderId, orderData(orderId, payload.value != null ? payload.value : payload.total, payload.items));
    }
  }

  // Stripe purchase calls fireMultiPixelPurchase directly. Wrap it when the
  // checkout gateway defines it later, and keep any existing implementation.
  function wrapFire(fn) {
    return function (orderId, total, items) {
      let result;
      try {
        result = fn.apply(this, arguments);
      } finally {
        try {
          const id = text(String(orderId || ''));
          sendOrder(id, orderData(id, total, items));
        } catch (_) {}
      }
      return result;
    };
  }
  try {
    const descriptor = Object.getOwnPropertyDescriptor(w, 'fireMultiPixelPurchase');
    if (descriptor && typeof descriptor.value === 'function') {
      Object.defineProperty(w, 'fireMultiPixelPurchase', Object.assign({}, descriptor, { value: wrapFire(descriptor.value) }));
    } else if (!descriptor) {
      let implementation = null;
      Object.defineProperty(w, 'fireMultiPixelPurchase', {
        configurable: true,
        enumerable: true,
        get: function () { return implementation; },
        set: function (fn) { implementation = typeof fn === 'function' ? wrapFire(fn) : fn; }
      });
    }
  } catch (_) {}

  const consent = w.GoogleConsent;
  if (consent && typeof consent.subscribe === 'function') consent.subscribe(sync);
  if (consent && typeof consent.snapshot === 'function') {
    try { sync(consent.snapshot()); } catch (_) {}
  }

  w.OpenAIAdsTracking = {
    pixelId: PIXEL_ID,
    snapshot: function () { return { choice: state.choice, granted: state.granted, denied: state.denied, started: state.started, queued: state.queue.length }; }
  };
})(window, document);
