'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {createWorker} = require('../audit-route-rendering.cjs');
const origin = 'https://www.perfumeregistry.com';
const unsupported = [
  '/sitemap_index.xml', '/sitemap-index.xml', '/wp-sitemap.xml',
  '/.well-known/api-catalog', '/.well-known/oauth-protected-resource',
  '/.well-known/oauth-authorization-server'
];
test('unsupported metadata and sitemap paths return real 404s before SPA asset fallback', async () => {
  let assetCalls = 0;
  const mf = createWorker(async () => {
    assetCalls++;
    return new Response('<html><h1>Storefront fallback</h1></html>', {headers: {'content-type': 'text/html'}});
  });
  try {
    for (const route of unsupported) for (const method of ['GET', 'HEAD', 'POST']) {
      for (const suffix of ['', '/', '?probe=1', '/?probe=1']) {
        const r = await mf.dispatchFetch(origin + route + suffix, {method, redirect: 'manual'});
        assert.equal(r.status, 404, method + ' ' + route + suffix);
        assert.match(r.headers.get('content-type'), /^text\/plain/);
        assert.equal(r.headers.get('x-robots-tag'), 'noindex, follow');
        assert.equal(r.headers.get('cache-control'), 'no-store');
        assert.equal(r.headers.get('cdn-cache-control'), 'no-store');
        assert.equal(r.headers.get('location'), null);
        assert.equal(await r.text(), method === 'HEAD' ? '' : 'Not found\n');
      }
    }
    assert.equal(assetCalls, 0, 'Unsupported requests must never reach SPA assets');
  } finally { await mf.dispose(); }
});
test('real sitemaps, metadata, deployment markers and static assets are not blanket blocked', async () => {
  const fixtures = new Map([
    ['/sitemap.xml', ['application/xml', '<urlset/>']],
    ['/sitemap-es.xml', ['application/xml', '<urlset/>']],
    ['/.well-known/ard.json', ['application/json', '{"fixture":"ard"}']],
    ['/.well-known/ai-catalog.json', ['application/json', '{"fixture":"catalog"}']],
    ['/.well-known/indexing-deployment.txt', ['text/plain', 'deployment-marker-fixture']],
    ['/.well-known/security.txt', ['text/plain', 'Contact: mailto:support@example.com']],
    ['/assets/test.css', ['text/css', 'body{color:black}']]
  ]);
  const mf = createWorker(async request => {
    const fixture = fixtures.get(new URL(request.url).pathname);
    assert.ok(fixture, 'Unexpected asset request: ' + request.url);
    return new Response(request.method === 'HEAD' ? null : fixture[1], {headers: {'content-type': fixture[0]}});
  });
  try {
    for (const [route, [type, body]] of fixtures) for (const method of ['GET', 'HEAD']) {
      const r = await mf.dispatchFetch(origin + route, {method, redirect: 'manual'});
      assert.equal(r.status, 200, route);
      assert.ok(r.headers.get('content-type').startsWith(type), route);
      assert.equal(await r.text(), method === 'HEAD' ? '' : body, route);
    }
  } finally { await mf.dispose(); }
});
