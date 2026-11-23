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
test('complete SEO-SSR Worker bot response emits real SKU for exact products and 404 for unowned legacy URLs', async () => {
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
  for(const slug of ['example-product-old','not-in-catalog']){
    const response=await worker.fetch(new Request('https://www.perfumeregistry.com/products/'+slug,{headers:{'User-Agent':'Googlebot'}}),env,{});
    assert.equal(response.status,404);assert.match(response.headers.get('x-robots-tag'),/noindex/);
  }
});
test('client-side product schema never invents an MPN and uses the actual SKU', async () => {
  const fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
  const source=fs.readFileSync(path.join(__dirname,'../../assets/app-v2.js'),'utf8');
  const dom=new JSDOM('<main></main>',{url:'https://www.perfumeregistry.com/',runScripts:'dangerously'});const w=dom.window;w.scrollTo=()=>{};for(const name of ['renderHome','renderCart','renderWishBadge','initNewsletterForm','initAnnounceRotator','initQuiz','renderProductDetail'])w[name]=()=>{};
  w.eval(fs.readFileSync(path.join(__dirname,'../../assets/catalog-policy.js'),'utf8'));w.eval(source);const item={id:'551396',slug:'example',name:'Example',brand:'Example',price:20,image:'https://example.com/real-photo.jpg'};w.injectProductSchema(item);
  let schema=JSON.parse(w.document.getElementById('json-ld-product-schema').textContent);assert.equal(schema.sku,'551396');assert.equal(schema.mpn,undefined);
  w.injectProductSchema({...item,mpn:'REAL-MPN'});schema=JSON.parse(w.document.getElementById('json-ld-product-schema').textContent);assert.equal(schema.mpn,'REAL-MPN');
  w.injectProductSchema({...item,id:undefined});schema=JSON.parse(w.document.getElementById('json-ld-product-schema').textContent);assert.equal(schema.sku,undefined);assert.equal(schema.mpn,undefined);w.close();
});
test('client canonical matches the category URLs already in the sitemap',()=>{
 const fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom'),source=fs.readFileSync(path.join(__dirname,'../../assets/app-v2.js'),'utf8');
 const dom=new JSDOM('<head><link rel="canonical" href="https://www.perfumeregistry.com/"></head><main></main>',{url:'https://www.perfumeregistry.com/',runScripts:'dangerously'});const w=dom.window;w.scrollTo=()=>{};for(const name of ['renderHome','renderCart','renderWishBadge','initNewsletterForm','initAnnounceRotator','initQuiz'])w[name]=()=>{};w.eval(source);
 for(const route of ['/shop/mens-cologne','/shop/womens-perfume','/shop/unisex-fragrances','/shop/gift-sets']){w.updateCanonicalURL(route);assert.equal(w.document.querySelector('link[rel="canonical"]').href,'https://www.perfumeregistry.com'+route)}w.close();
});
