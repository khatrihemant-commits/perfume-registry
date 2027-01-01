'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const read = (p) => fs.readFileSync(p, 'utf8');
const { inject } = require('../inject-openai-ads.cjs');

function oaiqCalls(w) {
  return (w.oaiq && w.oaiq.q ? w.oaiq.q : []).map((args) => Array.from(args));
}

test('build injection adds the OpenAI adapter once after core with matching defer', () => {
  const normal = '<head><script async src="https://www.googletagmanager.com/gtag/js?id=G-JDKC89837Y"></script></head><body><script src="/assets/core.js"></script><script src="/assets/ecommerce.js"></script></body>';
  const output = inject(normal);
  assert.equal(output.split('/assets/openai-ads.js').length, 2);
  assert.ok(output.indexOf('/assets/core.js') < output.indexOf('/assets/openai-ads.js'));
  assert.ok(output.indexOf('/assets/openai-ads.js') < output.indexOf('/assets/ecommerce.js'));
  assert.ok(!/openai-ads\.js" defer/.test(output));
  assert.equal(inject(output), output);

  const deferred = '<head>G-JDKC89837Y</head><body><script src="/assets/core.js" defer></script><script src="/assets/ecommerce.js" defer></script></body>';
  const deferredOutput = inject(deferred);
  assert.match(deferredOutput, /openai-ads\.js" defer data-openai-ads/);
  assert.ok(!inject('<head>no tags</head><body><script src="/assets/core.js"></script></body>').includes('openai-ads'));
  assert.equal(inject('<head>G-JDKC89837Y</head>'), '<head>G-JDKC89837Y</head>');
});

test('OpenAI events wait for consent and map the complete funnel with integer cents', () => {
  const dom = new JSDOM('<!doctype html><html><head><title>Fragrance</title></head><body></body></html>', {
    url: 'https://www.perfumeregistry.com/products/sample',
    runScripts: 'outside-only'
  });
  const w = dom.window;
  const listeners = new Set();
  let snapshot = { choice: null, granted: false };
  const coreCalls = [];
  try {
    w.GoogleConsent = {
      snapshot: () => snapshot,
      subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); }
    };
    w.trackEvent = (event, data) => coreCalls.push([event, data]);
    w.eval(read('assets/openai-ads.js'));

    assert.equal(w.document.querySelectorAll('script[src*="bzrcdn.openai.com"]').length, 0);
    assert.equal(oaiqCalls(w).length, 0);

    w.trackEvent('page_view', { page_path: '/products/sample' });
    w.trackEvent('view_item', { item_id: 'sku-1', item_name: 'Sample fragrance', price: 20, quantity: 1 });
    w.trackEvent('add_to_cart', { item_id: 'sku-1', item_name: 'Sample fragrance', price: 20, quantity: 1 });
    w.trackEvent('begin_checkout', { value: 20, items: [{ item_id: 'sku-1', item_name: 'Sample fragrance', price: 20, quantity: 1 }] });
    w.trackEvent('purchase', { transaction_id: 'PR-test-1', value: 20, currency: 'USD', items: [{ item_id: 'sku-1', item_name: 'Sample fragrance', price: 20, quantity: 1 }] });
    w.trackEvent('purchase', { transaction_id: 'PR-test-1', value: 20, currency: 'USD', items: [{ item_id: 'sku-1', item_name: 'Sample fragrance', price: 20, quantity: 1 }] });

    assert.equal(coreCalls.length, 6);
    assert.equal(oaiqCalls(w).length, 0, 'queued events must not load or ping before consent');

    snapshot = { choice: 'granted', granted: true };
    listeners.forEach((fn) => fn(snapshot));

    assert.equal(w.document.querySelectorAll('script[src="https://bzrcdn.openai.com/sdk/oaiq.min.js"]').length, 1);
    const calls = oaiqCalls(w);
    assert.deepEqual(calls[0], ['consent', true]);
    assert.equal(calls[1][0], 'init');
    assert.equal(calls[1][1].pixelId, 'YE9JZrTQJEL9DeuhvnS1tT');
    const names = calls.filter((c) => c[0] === 'measure').map((c) => c[1]);
    assert.equal(names.join(','), 'page_viewed,contents_viewed,items_added,checkout_started,order_created');

    const page = calls.find((c) => c[1] === 'page_viewed')[2];
    assert.equal(page.contents[0].id, '/products/sample');
    assert.equal(page.contents[0].content_type, 'page');
    const view = calls.find((c) => c[1] === 'contents_viewed')[2];
    assert.equal(view.contents[0].id, 'sku-1');
    const added = calls.find((c) => c[1] === 'items_added')[2];
    assert.equal(added.amount, 2000);
    assert.equal(added.currency, 'USD');
    const checkout = calls.find((c) => c[1] === 'checkout_started')[2];
    assert.equal(checkout.amount, 2000);
    const order = calls.find((c) => c[1] === 'order_created');
    assert.equal(order[2].amount, 2000);
    assert.equal(order[2].currency, 'USD');
    assert.equal(order[2].contents[0].id, 'sku-1');
    assert.equal(order[3].event_id, 'order_PR-test-1');
    assert.equal(names.filter((n) => n === 'order_created').length, 1, 'duplicate purchase is suppressed');
  } finally {
    dom.window.close();
  }
});

test('Stripe fireMultiPixelPurchase is wrapped after assignment and duplicate retries stay single', () => {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
    url: 'https://www.perfumeregistry.com/checkout',
    runScripts: 'outside-only'
  });
  const w = dom.window;
  try {
    w.GoogleConsent = { snapshot: () => ({ choice: 'granted', granted: true }), subscribe: () => {} };
    w.trackEvent = () => {};
    w.eval(read('assets/openai-ads.js'));
    let originalCalls = 0;
    w.fireMultiPixelPurchase = function () { originalCalls++; };
    w.fireMultiPixelPurchase('PR-stripe-1', 47.95, [{ id: 'sku-2', name: 'Second fragrance', price: 20, quantity: 2 }]);
    w.fireMultiPixelPurchase('PR-stripe-1', 47.95, [{ id: 'sku-2', name: 'Second fragrance', price: 20, quantity: 2 }]);
    assert.equal(originalCalls, 2);
    const orders = oaiqCalls(w).filter((c) => c[0] === 'measure' && c[1] === 'order_created');
    assert.equal(orders.length, 1);
    assert.equal(orders[0][2].amount, 4795);
    assert.equal(orders[0][2].contents[0].id, 'sku-2');
    assert.equal(orders[0][2].contents[0].quantity, 2);
    assert.equal(orders[0][3].event_id, 'order_PR-stripe-1');
  } finally {
    dom.window.close();
  }
});

test('denying consent clears queued events and never loads the SDK', () => {
  const dom = new JSDOM('<!doctype html><html><head><title>Shop</title></head><body></body></html>', {
    url: 'https://www.perfumeregistry.com/shop',
    runScripts: 'outside-only'
  });
  const w = dom.window;
  const listeners = new Set();
  try {
    w.GoogleConsent = { snapshot: () => ({ choice: null, granted: false }), subscribe: (fn) => listeners.add(fn) };
    w.trackEvent = () => {};
    w.eval(read('assets/openai-ads.js'));
    w.trackEvent('view_item', { item_id: 'sku-3', item_name: 'Third', price: 10, quantity: 1 });
    listeners.forEach((fn) => fn({ choice: 'denied', granted: false }));
    assert.equal(oaiqCalls(w).length, 0);
    assert.equal(w.document.querySelectorAll('script[src*="bzrcdn.openai.com"]').length, 0);
    assert.equal(w.OpenAIAdsTracking.snapshot().queued, 0);
  } finally {
    dom.window.close();
  }
});
