'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {fixHtml} = require('../fix-product-identifiers');
const {apply} = require('../seo-ssr/fix-identifiers');
test('static Product schema uses a real ID and omits invented MPN', () => {
  const html = '<script type="application/ld+json">{"@type":"Product","sku":"long-slug","mpn":"MPN-LONG-SLUG","name":"Example"}</script>';
  const result = fixHtml(html, {id: '551396'});
  assert.match(result, /"sku":"551396"/); assert.doesNotMatch(result, /"mpn"/);
  const missing = fixHtml(html, undefined);
  assert.doesNotMatch(missing, /"sku"|"mpn"/);
  assert.match(fixHtml(html, {id: 'a'.repeat(51), mpn:'REAL-MPN'}), /"mpn":"REAL-MPN"/);
  assert.doesNotMatch(fixHtml(html, {id: 'a'.repeat(51)}), /"sku"/);
});
test('SEO-SSR patch only emits identifier for exact matches', async () => {
  const source = `function generate(product, prodSlug) {
let extraSchema = {
  sku: prodSlug,${" "}
};
return {${" "}
      "sku": extraData.sku || "PR-OUTLET",
      "mpn": extraData.sku || "PR-OUTLET",
};
}`;
  // Exercise patched source using a real Product schema object and matching logic.
  const corrected = apply(source.replace('return { \n', 'const extraData = extraSchema; return { \n'));
  const fn = new Function(corrected + '; return generate;')();
  assert.deepEqual(fn({id: '551396', slug:'example'}, 'example'), {sku:'551396'});
  assert.deepEqual(fn({id:'551396',slug:'example'}, 'example-old'), {});
  assert.deepEqual(fn(null, 'missing'), {});
  assert.deepEqual(fn({id:'551396',slug:'example',mpn:'ABC-1'}, 'example'), {sku:'551396',mpn:'ABC-1'});
  assert.throws(() => apply('unexpected source'));
});
test('complete SEO-SSR Worker bot response emits real SKU for exact products and none for legacy URLs', async () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const workerCode = fs.readFileSync(path.join(__dirname, '../../SEO-SSR.js'), 'utf8');
  const {default: worker} = await import('data:text/javascript,' + encodeURIComponent(workerCode));
  const catalog = [{id:'551396',slug:'example-product',title:'Test',brand:'Test',price:40,image:'https://example.com/image.png'}];
  const env = {ASSETS:{fetch: async () => new Response(JSON.stringify(catalog), {headers:{'content-type':'application/json'}})}};
  async function productSchema(slug) {
    const request = new Request('https://www.perfumeregistry.com/products/' + slug, {headers:{'User-Agent':'Googlebot'}});
    const response = await worker.fetch(request, env, {});
    assert.equal(response.status, 200);
    const html = await response.text();
    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(match);
    return JSON.parse(match[1])['@graph'].find(item => item['@type'] === 'Product');
  }
  const exact = await productSchema('example-product');
  assert.equal(exact.sku, '551396');
  assert.equal(exact.mpn, undefined);
  const fuzzy = await productSchema('example-product-old');
  assert.equal(fuzzy.sku, undefined);
  assert.equal(fuzzy.mpn, undefined);
  const unknown = await productSchema('not-in-catalog');
  assert.equal(unknown.sku, undefined);
  assert.equal(unknown.mpn, undefined);
});
