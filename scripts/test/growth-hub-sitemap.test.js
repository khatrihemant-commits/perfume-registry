'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '../..'), base = 'https://www.perfumeregistry.com';
const hubs = require('../../assets/organic-growth-hubs.json');
const products = require('../../products.json');
const policy = require('../lib/product-indexing-policy.cjs');
const bySlug = new Map(products.map(product => [product.slug, product]));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const locations = file => new Set([...read(file).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]));

function hubLinks(entry) {
  const links = new Set();
  for (const match of String(entry.html || '').matchAll(/href="([^"]+)"/g)) links.add(match[1]);
  for (const link of entry.links || []) links.add(link.href);
  for (const match of JSON.stringify(entry.schema || {}).matchAll(/"(https:\/\/www\.perfumeregistry\.com\/(?:products|es\/productos)\/[^"]+)"/g)) links.add(match[1]);
  return [...links].map(href => href.replace(base, ''));
}

test('organic growth hubs link only to products allowed by the sitemap policy and present in the matching language sitemap', () => {
  const sitemaps = { en: locations('sitemap.xml'), es: locations('sitemap-es.xml') };
  let checked = 0;
  for (const [hub, entry] of Object.entries(hubs)) {
    const hubLanguage = hub.startsWith('/es/') ? 'es' : 'en';
    for (const href of hubLinks(entry)) {
      if (!/^\/(?:products|es\/productos)\//.test(href)) continue;
      checked++;
      const language = href.startsWith('/es/') ? 'es' : 'en';
      const slug = href.split('/').pop();
      const product = bySlug.get(slug);
      assert.ok(product, hub + ': unknown product ' + href);
      assert.equal(language, hubLanguage, hub + ': product link language differs from hub language ' + href);
      assert.ok(policy.inSitemap(product), hub + ': product fails the sitemap policy ' + href);
      const url = base + (language === 'es' ? '/es/productos/' : '/products/') + slug;
      assert.ok(sitemaps[language].has(url), hub + ': product URL missing from ' + language + ' sitemap ' + href);
    }
  }
  assert.ok(checked > 0, 'Expected product links in organic growth hubs');
});

test('organic growth hub guide links are live guides in the matching language sitemap and not retired', () => {
  const sitemaps = { en: locations('sitemap.xml'), es: locations('sitemap-es.xml') };
  const retired = require('../data/retired-guide-routes.json');
  const retiredPaths = new Set(retired.flatMap(route => [route.en, route.es]));
  let checked = 0;
  for (const [hub, entry] of Object.entries(hubs)) {
    const hubLanguage = hub.startsWith('/es/') ? 'es' : 'en';
    for (const href of hubLinks(entry)) {
      if (!/^\/(?:es\/)?(?:guias|guides)\//.test(href)) continue;
      checked++;
      const language = href.startsWith('/es/') ? 'es' : 'en';
      assert.equal(language, hubLanguage, hub + ': guide link language differs from hub language ' + href);
      assert.ok(!retiredPaths.has(href), hub + ': retired guide link ' + href);
      assert.ok(sitemaps[language].has(base + href), hub + ': guide URL missing from ' + language + ' sitemap ' + href);
    }
  }
  assert.ok(checked > 0, 'Expected guide links in organic growth hubs');
});
