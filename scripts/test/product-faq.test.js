'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');
const source = fs.readFileSync(path.resolve(__dirname, '../../assets/view.js'), 'utf8');

function fixture() {
  const dom = new JSDOM('<main id="view-product"><h1 id="pdName"></h1><div id="pdDesc"></div><div id="relatedScroll"></div></main>', {
    url: 'https://www.perfumeregistry.com/products/first', runScripts: 'outside-only'
  });
  const w = dom.window;
  const products = ['first', 'second'].map((slug, i) => ({id: String(i + 1), slug, name: slug, brand: 'Designer', price: 25}));
  w.catalogLoaded = true;
  w.state = {all: products, bySlug: Object.fromEntries(products.map(p => [p.slug, p])), byId: {}};
  w.fetch = async () => ({ok: false, headers: {get: () => ''}});
  w.generateOlfactoryNotes = () => ({family: 'Floral', top: 'Rose', heart: 'Jasmine', base: 'Musk'});
  w.renderFrequentlyBoughtTogether = () => '<div>Bundle</div>';
  w.wireCardEvents = w.scrollTo = () => {};
  // Deterministically flush timers to reproduce multiple renders within the old 300ms window.
  const pending = [];
  w.setTimeout = callback => {pending.push(callback); return pending.length;};
  w.eval(source);
  w.productCard = () => '<div>Related product</div>';
  return {dom, w, flush: () => {while (pending.length) pending.shift()();}};
}

function assertSingleFaq(w, name) {
  assert.equal(w.document.querySelectorAll('[id="pdFaqAccordion"]').length, 1);
  assert.equal(w.document.querySelectorAll('[id="json-ld-faq-schema"]').length, 1);
  const schema = JSON.parse(w.document.getElementById('json-ld-faq-schema').textContent);
  assert.equal(schema['@type'], 'FAQPage');
  assert.ok(schema.mainEntity.length > 0);
  assert.ok(schema.mainEntity[0].name.includes(name));
  assert.ok(w.document.getElementById('pdFaqAccordion').textContent.includes(name));
}

test('repeated product renders (including refresh initialization) produce one FAQ and schema', () => {
  const {dom, w, flush} = fixture();
  try {
    w.renderProductDetail('first');
    w.renderProductDetail('first');
    w.renderProductDetail('first');
    flush();
    assertSingleFaq(w, 'first');
    // Render again after initialization, not just within the same timer window.
    w.renderProductDetail('first');
    flush();
    assertSingleFaq(w, 'first');
  } finally {dom.window.close();}
});

test('fast product navigation cannot append stale FAQs or leave FAQ schema on other pages', () => {
  const {dom, w, flush} = fixture();
  try {
    w.renderProductDetail('first');
    w.renderProductDetail('second');
    flush();
    assertSingleFaq(w, 'second');
    assert.ok(!w.document.getElementById('pdFaqAccordion').textContent.includes('first'));
    w.renderProductDetail('first');
    w.clearProductSchema();
    flush();
    assert.equal(w.document.querySelectorAll('[id="pdFaqAccordion"], [id="json-ld-faq-schema"]').length, 0);
    assert.equal(w.document.getElementById('ldDynamic').textContent, '{}');
  } finally {dom.window.close();}
});

test('a new render removes all FAQ duplicates left by an older script', () => {
  const {dom, w, flush} = fixture();
  try {
    for (let i = 0; i < 3; i++) {
      w.document.getElementById('view-product').insertAdjacentHTML('beforeend', '<div id="pdFaqAccordion">Old FAQ</div>');
      w.document.head.insertAdjacentHTML('beforeend', '<script id="json-ld-faq-schema" type="application/ld+json">{}</script>');
    }
    w.renderProductDetail('second');
    flush();
    assertSingleFaq(w, 'second');
    assert.ok(!w.document.getElementById('pdFaqAccordion').textContent.includes('Old FAQ'));
  } finally {dom.window.close();}
});
