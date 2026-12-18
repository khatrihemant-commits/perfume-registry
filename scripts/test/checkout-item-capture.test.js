'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {JSDOM} = require('jsdom');
const {Miniflare} = require('miniflare');
const root = path.resolve(__dirname, '../..'), read = p => fs.readFileSync(path.join(root, p), 'utf8');
const source = () => require('../lib/catalog-worker-source.cjs').inlineCatalogData(read('_worker.js'), root)
  .replace("import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';", read('assets/brand-faqs-worker.mjs').replace('export const', 'const'))
  .replace("import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';", () => read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g, 'async function '));
const origin = 'https://www.perfumeregistry.com';
const orderId = 'PR-83b695ac-0b6b-4919-95ce-fd3950964385';
const capturedItems = [{id: '400028', name: 'Baccarat Rouge 540', brand: 'Maison Francis Kurkdjian', size: '2.4 oz', price: 107.82, quantity: 2}];

test('checkout capture stores reconciled line items once and only exposes them to an admin session', async () => {
  const mf = new Miniflare({modules: true, script: source(), compatibilityDate: '2025-01-01', d1Databases: ['CONTACTS_DB'], bindings: {ADMIN_PASSWORD: 'test-capture-secret'}});
  const db = await mf.getD1Database('CONTACTS_DB');
  try {
    const migration = read('migrations/0048_checkout_item_captures.sql').split('\n').filter(line => !line.trim().startsWith('--')).join('\n');
    for (const sql of migration.split(';').map(s => s.trim()).filter(Boolean)) await db.prepare(sql).run();
    const post = (payload, extra = {}) => mf.dispatchFetch(origin + '/api/checkout-items', {
      method: 'POST',
      headers: {Origin: origin, 'Content-Type': 'application/json', ...extra},
      body: typeof payload === 'string' ? payload : JSON.stringify(payload)
    });
    const body = {orderId, items: capturedItems, shipping: 0, discount: 0, total: 215.64};

    assert.equal((await post(body)).status, 204);
    assert.equal((await post(body)).status, 204, 'repeat capture is ignored, not duplicated');
    assert.equal((await post({...body, orderId: 'not-an-order'})).status, 422);
    assert.equal((await post({...body, items: []})).status, 422);
    assert.equal((await post({...body, total: 99})).status, 422, 'a cart that does not add up is refused');
    assert.equal((await post(body, {Origin: 'https://evil.test'})).status, 403);
    assert.equal((await post(JSON.stringify({orderId, items: capturedItems}).padEnd(40000, ' '))).status, 413);
    const count = await db.prepare('SELECT COUNT(*) AS n FROM checkout_item_captures').first();
    assert.equal(Number(count.n), 1);

    assert.equal((await mf.dispatchFetch(origin + '/admin/api/checkout-items?id=' + orderId)).status, 401);
    assert.equal((await mf.dispatchFetch(origin + '/admin/api/checkout-items?id=' + orderId, {headers: {'X-Admin-Password': 'wrong'}})).status, 401);
    const auth = {'X-Admin-Password': 'test-capture-secret'};
    const res = await mf.dispatchFetch(origin + '/admin/api/checkout-items?id=' + orderId, {headers: auth});
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.items.length, 1);
    assert.equal(data.items[0].id, '400028');
    assert.equal(data.verified, false);
    const cached = await mf.dispatchFetch(origin + '/admin/api/checkout-items?id=' + orderId, {headers: auth});
    assert.match(cached.headers.get('Cache-Control'), /no-store/);
    assert.equal(cached.headers.get('X-Robots-Tag'), 'noindex, nofollow');
    assert.equal((await mf.dispatchFetch(origin + '/admin/api/checkout-items?id=PR-00000000-0000-0000-0000-000000000000', {headers: auth})).status, 404);
  } finally { await mf.dispose(); }
});

test('admin dashboard shows captured lines as unverified without inventing cost or changing the stored order', async () => {
  const dom = new JSDOM(read('admin.html'), {url: origin + '/admin.html', runScripts: 'outside-only'});
  try {
    const w = dom.window, d = w.document, saved = [];
    let orders = [{orderId, orderDate: '2026-12-18T04:07:57.553Z', status: 'paid', total: 215.64, items: [], itemsTotal: 215.64, shippingAddress: {line1: '6820 Maddux Dr', city: 'Cincinnati', state: 'OH'}}];
    w.__MEDIA_ADMIN_SESSION = true; w.alert = () => {}; w.Blob = Blob;
    w.fetch = async (url, opts = {}) => {
      if (String(url).startsWith('/admin/api/checkout-items?id=')) {
        return {ok: true, json: async () => ({items: capturedItems, capturedAt: '2026-12-18T04:07:57.000Z', verified: false})};
      }
      if (url === '/admin/api/orders' && opts.method === 'POST') { saved.push(JSON.parse(opts.body)); return {ok: true}; }
      if (url === '/admin/api/orders') return {ok: true, json: async () => ({orders})};
      if (url === '/admin/api/newsletter') return {ok: true, json: async () => ({subscribers: [], count: 0})};
      return {ok: true, json: async () => ({queueCount: 0})};
    };
    w.eval([...d.querySelectorAll('script')].map(s => s.textContent).join('\n'));
    await new Promise(r => setImmediate(r));
    await new Promise(r => setImmediate(r));

    const row = [...d.querySelectorAll('#ordersTbody tr')].find(r => r.textContent.includes(orderId));
    assert.ok(row, 'order row rendered');
    assert.match(row.textContent, /Baccarat Rouge 540/);
    assert.match(row.textContent, /Captured at checkout/);
    assert.match(row.textContent, /not part of the order record/);
    assert.match(row.textContent, /Profit: Unknown/);
    assert.doesNotMatch(row.textContent, /Profit: \$0\.00/);
    assert.doesNotMatch(row.textContent, /cost \$/);
    assert.equal(d.getElementById('statProfit').textContent, 'Incomplete');

    // A status change must send the stored order, never the captured lines.
    await w.markOrderStatus(orderId, 'shipped');
    const body = saved.at(-1);
    assert.ok(body, 'order save sent');
    assert.deepEqual(body.items, []);
    assert.equal(body.status, 'shipped');
  } finally { dom.window.close(); }
});

test('checkout page captures the cart without ever blocking payment', () => {
  const js = read('assets/checkout-gateways.js');
  const captureAt = js.indexOf('/api/checkout-items'), paymentAt = js.indexOf('/api/create-payment-intent');
  assert.ok(captureAt > -1 && paymentAt > -1 && captureAt < paymentAt, 'capture is sent before the payment intent');
  const call = js.slice(captureAt - 80, captureAt + 500);
  assert.match(call, /keepalive:!0/);
  assert.match(call, /\.catch\(\(\)=>\{\}\)/);
  const retryAt = js.indexOf('/api/checkout-items', paymentAt);
  assert.ok(retryAt > paymentAt, 'a second capture is attempted once the payment succeeds');
  assert.match(js.slice(retryAt, retryAt + 500), /keepalive:!0/);
  const core = read('assets/core.js');
  const paypalCapture = core.indexOf('/api/checkout-items'), paypalOrder = core.indexOf("'pending_order_id'");
  assert.ok(paypalCapture > -1 && paypalOrder > -1 && paypalCapture > paypalOrder, 'PayPal checkout captures the cart too');
  const admin = read('admin.html');
  assert.match(admin, /'capturedItemsUnverified','capturedTotalUnverified'/);
  assert.match(admin, /checkoutCaptures\.get\(String\(o\.orderId\)\)/);
  const worker = read('_worker.js');
  assert.match(worker, /u0\.pathname === '\/api\/checkout-items'/);
  assert.match(worker, /normalized === '\/admin\/api\/checkout-items'/);
  assert.match(read('migrations/0048_checkout_item_captures.sql'), /CREATE TABLE IF NOT EXISTS checkout_item_captures/);
});
