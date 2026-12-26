'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {JSDOM} = require('jsdom');
const entries = require('../data/scent-exploration-guides.json');
const {load, render, slugs} = require('../generate-citation-guides.cjs');
const {record} = require('../sync-guide-translations.cjs');
const routes = require('../spanish-route-map.json');
const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
test('the completed scent series contains twenty distinct bilingual topics', () => {
  assert.equal(entries.length, 20);
  assert.equal(new Set(entries.map(entry => entry.slug)).size, 20);
  assert.equal(new Set(entries.map(entry => entry.spanishSlug)).size, 20);
  for (const entry of entries) {
    assert.ok(entry.sections.length >= 8, entry.slug);
    assert.ok(entry.sources.length >= 1, entry.slug);
    for (const section of entry.sections) {
      assert.equal(section.heading.length, 2);
      assert.equal(section.text.length, 2);
    }
  }
});

test('customer guide bodies independently meet word limits in both languages without dash punctuation', () => {
  for (const entry of entries) for (const lang of [0, 1]) {
    const text = entry.sections.map(s => s.heading[lang] + ' ' + s.text[lang]).join(' ');
    const count = text.trim().split(/\s+/u).length;
    assert.ok(count >= 1000 && count <= 1200, `${entry.slug} ${lang}: ${count}`);
    assert.doesNotMatch(text, /[-\u2010-\u2015]/u);
    assert.doesNotMatch(text, /written by a human|human authored|we wore|we tested|escrito por humanos|hemos probado/i);
  }
});
test('customer guides retain exact content, sources and reciprocal language URLs in generated HTML and sitemaps', () => {
  const sitemaps = ['sitemap.xml', 'sitemap-es.xml'].map(file => [...read(file).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));
  for (const entry of entries) {
    assert.ok(slugs.includes(entry.slug));
    const en = '/guides/' + entry.slug, es = '/es/guias/' + entry.spanishSlug;
    assert.equal(routes[en], es);
    const g = load()[entry.slug];
    const translated = record(g);
    const pages = [render(g, []), translated.html];
    for (const lang of [0, 1]) {
      const dom = new JSDOM(pages[lang]);
      try {
        const d = dom.window.document;
        assert.equal(d.querySelector('h1').textContent, entry.title[lang]);
        for (const section of entry.sections) assert.ok(d.querySelector('article').textContent.includes(section.text[lang]));
        for (const source of entry.sources) assert.ok(d.querySelector(`a[href="${source.url}"]`));
        const prose = d.querySelector('article').cloneNode(true);
        prose.querySelectorAll('script').forEach(node => node.remove());
        // Count block text with spaces: textContent alone joins adjacent headings and paragraphs.
        const visibleWords = [...prose.querySelectorAll('h1,h2,h3,p,li')]
          .map(node => node.textContent).join(' ').trim().split(/\s+/u).length;
        assert.ok(visibleWords >= 1000 && visibleWords <= 1200, `${entry.slug} ${lang}: ${visibleWords} rendered words`);
        prose.querySelectorAll('time').forEach(node => node.remove());
        assert.doesNotMatch(prose.textContent, /[-\u2010-\u2015]/u);
      } finally { dom.window.close(); }
      const url = 'https://www.perfumeregistry.com' + [en, es][lang];
      assert.equal(sitemaps[lang].filter(value => value === url).length, 1);
      assert.ok(!sitemaps[1 - lang].includes(url));
    }
    assert.equal(translated.englishPath, en);
    assert.equal(translated.spanishPath, es.slice(3));
    assert.ok(pages[0].includes('hreflang="es" href="https://www.perfumeregistry.com' + es + '"'));
  }
});
test('new guide route resolver preserves query strings and existing canonical paths', () => {
  const c = {window: {}};
  vm.runInNewContext(read('assets/spanish-routes.js'), c);
  const resolve = c.window;
  for (const entry of entries) {
    const en = '/guides/' + entry.slug, es = '/es/guias/' + entry.spanishSlug;
    assert.equal(resolve.englishRouteToSpanish(en), es);
    assert.equal(resolve.spanishRouteToEnglish(es), en);
    assert.equal(resolve.spanishRouteToEnglish(es + '/'), en);
    const url = new URL('https://www.perfumeregistry.com' + en + '?utm_source=stability');
    const before = url.href;
    resolve.englishRouteToSpanish(url.pathname);
    assert.equal(url.href, before);
  }
  assert.equal(resolve.englishRouteToSpanish('/products/calvin-klein-beauty'), '/es/productos/calvin-klein-beauty');
  assert.equal(resolve.spanishRouteToEnglish('/es/guias'), '/guides');
});

test('new articles do not reuse body paragraphs or publish the same language URL twice', () => {
  for (const language of [0, 1]) {
    const paragraphs = new Map();
    const paths = new Set();
    for (const entry of entries) {
      const route = language === 0 ? entry.slug : entry.spanishSlug;
      assert.ok(!paths.has(route), route);
      paths.add(route);
      for (const section of entry.sections) {
        const normalized = section.text[language].normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
        assert.ok(!paragraphs.has(normalized), `${entry.slug} reuses prose from ${paragraphs.get(normalized)}`);
        paragraphs.set(normalized, entry.slug);
      }
    }
  }
});

test('established guide and policy language mappings remain stable as the series grows', () => {
  for (const [english, spanish] of [
    ['/guides', '/es/guias'],
    ['/guides/how-to-spot-fake-perfume', '/es/guias/como-detectar-perfumes-falsos'],
    ['/guides/best-beginner-fragrances-for-men', '/es/guias/mejores-fragancias-para-principiantes-hombre'],
    ['/guides/how-to-choose-your-signature-scent', '/es/guias/como-elegir-tu-aroma-personal'],
    ['/shipping-and-returns', '/es/envios-y-devoluciones']
  ]) assert.equal(routes[english], spanish, english);
});

test('completing the scent series preserves every established route and earlier article source', () => {
  const crypto = require('node:crypto');
  const baseline = require('./fixtures/pre-scent-completion.json');
  const hash = value => crypto.createHash('sha256').update(value).digest('hex');
  for (const [en, es] of Object.entries(baseline.routes)) { if (require('./retired-guides.cjs').isRetiredPath(en)) { assert.equal(routes[en], undefined, en); continue; } assert.equal(routes[en], es, en); }
  assert.equal(hash(JSON.stringify(entries.slice(0, 4))), baseline.firstFourHash);
  assert.equal(hash(read('scripts/data/reddit-customer-guides.json')), baseline.customerSeriesHash);
});
