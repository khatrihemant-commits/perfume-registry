'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');
const source = fs.readFileSync(path.resolve(__dirname, '../../assets/view.js'), 'utf8');

function fixture() {
  // Use the shipped recommendation markup, including its heading and scroll container.
  const template = new JSDOM(fs.readFileSync(path.resolve(__dirname, '../../index.html'), 'utf8'));
  const related = template.window.document.getElementById('pdRelatedSection').outerHTML;
  template.window.close();
  const dom = new JSDOM(`<main id="view-product"><h1 id="pdName"></h1><div id="pdDesc"></div>${related}</main>`, {
    url: 'https://www.perfumeregistry.com/products/first', runScripts: 'outside-only'
  });
  const w = dom.window;
  const products = ['first', 'second'].map((slug, i) => ({id: String(i + 1), slug, name: slug, brand: 'Designer', price: 25}));
  w.catalogLoaded = true;
  w.state = {all: products, bySlug: Object.fromEntries(products.map(p => [p.slug, p])), byId: {}};
  w.fetch = async () => ({ok: false, headers: {get: () => ''}});
  w.generateOlfactoryNotes = () => ({family: 'Floral', top: 'Rose', heart: 'Jasmine', base: 'Musk'});
  w.wireCardEvents = w.scrollTo = () => {};
  // Deterministically flush timers to reproduce multiple renders within the old 300ms window.
  const pending = [];
  w.setTimeout = callback => {pending.push(callback); return pending.length;};
  w.eval(fs.readFileSync(path.resolve(__dirname,'../../assets/catalog-policy.js'),'utf8'));
  w.eval(source);
  w.renderFrequentlyBoughtTogether = () => '<div>Bundle</div>';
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
    assert.ok(!w.document.getElementById('ldDynamic')||w.document.getElementById('ldDynamic').textContent==='{}');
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

test('recommendation heading stays with its cards, outside FAQ and bundle on every render', () => {
  const {dom, w, flush} = fixture();
  try {
    for (const slug of ['first', 'first', 'second']) {
      w.renderProductDetail(slug);
      flush();
      const d = w.document;
      const section = d.getElementById('pdRelatedSection');
      const scroll = d.getElementById('relatedScroll');
      const faq = d.getElementById('pdFaqAccordion');
      const bundle = d.getElementById('fbtContainer');
      assert.equal(section.hidden, false);
      assert.equal(section.querySelector('h2').textContent, 'You May Also Like');
      assert.equal(section.children.length, 2);
      assert.equal(section.lastElementChild, scroll);
      assert.equal(scroll.children.length, 1);
      assert.equal(faq.nextElementSibling, section);
      assert.equal(bundle.nextElementSibling, faq);
      assert.equal(d.querySelectorAll('[id="fbtContainer"]').length, 1);
      assert.equal(section.contains(faq), false);
      assert.equal(section.contains(bundle), false);
    }
    w.renderFrequentlyBoughtTogether = () => '';
    w.renderProductDetail('first');
    assert.equal(w.document.getElementById('fbtContainer'), null);
    assert.equal(w.document.getElementById('pdFaqAccordion').nextElementSibling.id, 'pdRelatedSection');
  } finally {dom.window.close();}
});

test('empty recommendations hide their heading and recover when catalog recommendations arrive', () => {
  const {dom, w, flush} = fixture();
  try {
    const all = w.state.all;
    w.state.all = [all[0]];
    w.renderFrequentlyBoughtTogether = () => '';
    w.renderProductDetail('first');
    flush();
    assert.equal(w.document.getElementById('relatedScroll').children.length, 0);
    assert.equal(w.document.getElementById('pdRelatedSection').hidden, true);
    assertSingleFaq(w, 'first');
    w.state.all = all;
    w.renderProductDetail('first');
    flush();
    assert.equal(w.document.getElementById('pdRelatedSection').hidden, false);
    assert.equal(w.document.getElementById('relatedScroll').children.length, 1);
  } finally {dom.window.close();}
});

test('FAQ questions do not repeat brand or full bottle/gift-set variants', () => {
  const {dom, w, flush} = fixture();
  try {
    for (const name of [
      'Calvin Klein Obsession Eau De Toilette Spray 6.7 oz',
      'Calvin Klein Obsession Gift Set -- 4.2 oz Eau De Toilette Spray + 3.4 oz After Shave Balm + 2.6 oz Deodorant Stick'
    ]) {
      Object.assign(w.state.bySlug.first, {name, brand: 'Calvin Klein', size: '6.7 oz', type: name.replace('Calvin Klein Obsession ', '')});
      w.renderProductDetail('first');
      flush();
      const summaries = [...w.document.querySelectorAll('#pdFaqAccordion summary')].map(n => n.textContent);
      assert.equal(summaries[0], `Is ${name} 100% authentic at PerfumeRegistry?`);
      assert.equal(summaries[1], `How long does ${name} last on skin?`);
      assert.equal(summaries[4], `Do you offer free shipping on ${name}?`);
      const schema = JSON.parse(w.document.getElementById('json-ld-faq-schema').textContent);
      assert.equal(schema.mainEntity[0].name, summaries[0]);
      assert.equal(schema.mainEntity[1].name, summaries[1]);
    }
  } finally {dom.window.close();}
});

test('brand hub card follows recommendations, uses valid configured hubs and updates without duplicates', () => {
  const {dom,w,flush}=fixture();
  try {
    w.BRAND_HUBS={'calvin-klein':{name:'Calvin Klein',matchers:['calvin klein']},dior:{name:'Dior',matchers:['christian dior']}};
    Object.assign(w.state.bySlug.first,{brand:'Calvin Klein'});
    w.renderProductDetail('first');flush();
    const d=w.document,card=d.getElementById('pdBrandHub');
    assert.equal(card.getAttribute('href'),'/brand/calvin-klein');
    assert.equal(card.querySelector('strong').textContent,'Explore Calvin Klein →');
    assert.equal(card.previousElementSibling.id,'pdRelatedSection');
    assert.equal(card.parentElement.id,'view-product');
    w.renderProductDetail('first');flush();
    assert.equal(d.querySelectorAll('#pdBrandHub').length,1);
    Object.assign(w.state.bySlug.second,{brand:'Christian Dior'});
    w.renderProductDetail('second');flush();
    assert.equal(d.getElementById('pdBrandHub').getAttribute('href'),'/brand/dior');
    w.clearProductSchema();assert.equal(d.getElementById('pdBrandHub'),null);
    Object.assign(w.state.bySlug.first,{brand:'Unknown Designer'});
    w.renderProductDetail('first');flush();
    assert.equal(d.getElementById('pdBrandHub'),null);
    Object.assign(w.state.bySlug.first,{brand:''});
    w.renderProductDetail('first');flush();
    assert.equal(d.getElementById('pdBrandHub'),null);
  } finally {dom.window.close();}
});
