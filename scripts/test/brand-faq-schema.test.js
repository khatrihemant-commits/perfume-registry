'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const {pathToFileURL} = require('node:url');
const {JSDOM} = require('jsdom');
const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function browser(pathname) {
  const dom = new JSDOM(read('index.html'), {url: 'https://www.perfumeregistry.com' + pathname});
  const {window} = dom;
  vm.runInNewContext(read('assets/config.js'), {window, document: window.document});
  window.shopFilteredList = () => [{id: 'shop-1', slug: 'shop-1', name: 'Shop scent', price: 50}];
  window.brandFilteredList = () => [{id: 'brand-1', slug: 'brand-1', brand: 'Tom Ford', name: 'Oud Wood', price: 100}];
  window.renderShop = () => {};
  window.renderBrandHub = () => {};
  window.showView = () => {};
  vm.runInNewContext(read('assets/collection-schema.js'), {window, document: window.document});
  return window;
}
const graph = window => JSON.parse(window.document.getElementById('ldCollectionPage').textContent)['@graph'];
const faq = window => graph(window).find(node => node['@type'] === 'FAQPage');

test('brand FAQ data matches the brand hubs and the generated edge module', () => {
  execFileSync(process.execPath, [path.join(root, 'scripts/generate-brand-faq-worker.cjs'), '--check']);
  const window = browser('/brand/tom-ford');
  assert.deepEqual(Object.keys(window.BRAND_FAQS).sort(), Object.keys(window.BRAND_HUBS).sort());
  assert.equal(Object.keys(window.BRAND_FAQS).length, 25); // 24 brands; MFK has two URL aliases.
  assert.strictEqual(window.BRAND_FAQS.mfk, window.BRAND_FAQS['maison-francis-kurkdjian']);
  for (const pairs of Object.values(window.BRAND_FAQS)) {
    assert.equal(pairs.length, 5);
    for (const [question, answer] of pairs) {
      assert.ok(question.trim());
      assert.ok(answer.trim());
    }
  }
});

test('each brand emits five complete questions matching visible answers, even with zero products', () => {
  const window = browser('/brand/tom-ford');
  for (const [slug, pairs] of Object.entries(window.BRAND_FAQS)) {
    window.history.replaceState(null, '', '/brand/' + slug);
    window.brandFilteredList = () => [];
    window.renderBrandHub(slug);
    const nodes = faq(window).mainEntity;
    assert.equal(nodes.length, 5, slug);
    assert.equal(graph(window)[0].mainEntity.numberOfItems, 0, slug);
    assert.equal(window.document.querySelectorAll('#brandFaq details').length, 5, slug);
    nodes.forEach((node, index) => {
      assert.equal(node.name, pairs[index][0], slug);
      assert.equal(node.acceptedAnswer.text, pairs[index][1], slug);
      assert.equal(window.document.querySelectorAll('#brandFaq summary')[index].textContent, node.name, slug);
      assert.equal(window.document.querySelectorAll('#brandFaq details p')[index].textContent, node.acceptedAnswer.text, slug);
    });
  }
  assert.equal(graph(window)[0].url, 'https://www.perfumeregistry.com/brand/maison-francis-kurkdjian');
});

test('shop keeps its four generic questions, and brand item lists contain brand products', () => {
  const window = browser('/shop');
  window.renderShop();
  assert.equal(faq(window).mainEntity.length, 4);
  assert.equal(window.document.querySelectorAll("#shopFaq details").length, 4);
  assert.equal(window.document.querySelector("#shopFaq summary").textContent, faq(window).mainEntity[0].name);
  assert.match(faq(window).mainEntity[0].name, /fragrances on this page/);
  window.history.replaceState(null, '', '/brand/tom-ford');
  window.renderBrandHub('tom-ford');
  assert.equal(graph(window)[0].name, 'Tom Ford');
  assert.equal(graph(window)[0].mainEntity.itemListElement[0].item.name, 'Tom Ford Oud Wood');
  assert.equal(window.document.querySelectorAll('#ldCollectionPage').length, 1);
  window.document.getElementById('ldEdgeBrandFaq').textContent = '{"@type":"FAQPage"}';
  window.showView('product');
  assert.equal(window.document.getElementById('ldCollectionPage'), null);
  assert.equal(window.document.getElementById('ldEdgeBrandFaq').textContent, '');
});

test('deployed Worker renders crawlers the same FAQPage and visible text; MFK alias redirects', async () => {
  const worker = (await import(pathToFileURL(path.join(root, '_worker.js')).href)).default;
  const {BRAND_FAQS} = await import(pathToFileURL(path.join(root, 'assets/brand-faqs-worker.mjs')).href);
  const rewritten = {};
  const original = globalThis.HTMLRewriter;
  globalThis.HTMLRewriter = class {
    constructor() { this.handlers = []; }
    on(selector, handler) { this.handlers.push([selector, handler]); return this; }
    transform(response) {
      for (const [selector, handler] of this.handlers) {
        handler.element({setInnerContent(value) { rewritten[selector] = value; }, setAttribute() {}});
      }
      return response;
    }
  };
  try {
    const env = {ASSETS: {fetch: async () => new Response('<html></html>', {headers: {'content-type': 'text/html'}})}};
    for (const [slug, pairs] of Object.entries(BRAND_FAQS)) {
      if (slug === 'mfk') continue; // redirect instead of duplicate indexable URL
      for (const key of Object.keys(rewritten)) delete rewritten[key];
      const response = await worker.fetch(new Request('https://www.perfumeregistry.com/brand/' + slug, {headers: {Accept: 'text/html', 'User-Agent': 'Googlebot'}}), env, {});
      assert.equal(response.status, 200);
      assert.ok(rewritten['#ldEdgeBrandFaq'], `Missing edge FAQ for ${slug}`);
      const schema = JSON.parse(rewritten['#ldEdgeBrandFaq']);
      assert.equal(schema['@type'], 'FAQPage');
      assert.equal(schema.mainEntity.length, 5);
      assert.match(rewritten['#brandFaq'], /<details>/);
      schema.mainEntity.forEach((node, index) => {
        assert.equal(node.name, pairs[index][0], slug);
        assert.equal(node.acceptedAnswer.text, pairs[index][1], slug);
      });
    }
    const alias = await worker.fetch(new Request('https://www.perfumeregistry.com/brand/mfk?sort=popular', {headers: {Accept: 'text/html'}}), env, {});
    assert.equal(alias.status, 301);
    assert.equal(alias.headers.get('location'), 'https://www.perfumeregistry.com/brand/maison-francis-kurkdjian?sort=popular');
  } finally { globalThis.HTMLRewriter = original; }
});

test('workerd renders brand FAQ content and JSON-LD into the actual HTML response', async () => {
  const {Miniflare} = require('miniflare');
  assert.match(read('wrangler.jsonc'), /\"\/brand\/\*\"/); // Edge must run before SPA asset fallback.
  const mf = new Miniflare({
    modules: true, scriptPath: path.join(root, '_worker.js'), modulesRoot: root,
    compatibilityDate: '2026-09-25',
    serviceBindings: {ASSETS: async () => new Response(read('index.html'), {headers: {'content-type': 'text/html'}})}
  });
  try {
    const res = await mf.dispatchFetch('https://www.perfumeregistry.com/brand/tom-ford', {headers: {Accept: 'text/html'}});
    assert.equal(res.status, 200);
    const doc = new JSDOM(await res.text()).window.document;
    const schema = JSON.parse(doc.getElementById('ldEdgeBrandFaq').textContent);
    assert.equal(schema.mainEntity.length, 5);
    assert.equal(doc.querySelectorAll('#brandFaq details').length, 5);
    assert.equal(doc.querySelector('#brandFaq summary').textContent, schema.mainEntity[0].name);
    assert.equal(doc.querySelector('#brandFaq details p').textContent, schema.mainEntity[0].acceptedAnswer.text);
    const shop = await mf.dispatchFetch('https://www.perfumeregistry.com/shop', {headers: {Accept: 'text/html'}});
    assert.equal(new JSDOM(await shop.text()).window.document.getElementById('ldEdgeBrandFaq').textContent, '');
  } finally { await mf.dispose(); }
});
