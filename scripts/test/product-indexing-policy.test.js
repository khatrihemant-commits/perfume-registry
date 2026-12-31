'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const policy = require('../lib/product-indexing-policy.cjs');
const { prune } = require('../prune-sitemap-products.cjs');
const base = 'https://www.perfumeregistry.com';

test('policy: not-orderable products are noindex and out of sitemaps; short descriptions stay indexable but leave sitemaps', () => {
  const long = 'A long enough supplier description that easily passes the eighty character minimum for a real product page.';
  const orderable = { orderable: true, catalog_status: 'active_feed', desc: long };
  const short = { orderable: true, catalog_status: 'active_feed', desc: 'Tova Cologne by Tova Beverly Hills' };
  const missing = { orderable: false, catalog_status: 'missing_from_supplier', desc: long };
  const noflag = { catalog_status: 'missing_from_supplier', desc: long };
  assert.equal(policy.isIndexable(orderable), true);
  assert.equal(policy.inSitemap(orderable), true);
  assert.equal(policy.isIndexable(short), true);
  assert.equal(policy.inSitemap(short), false);
  assert.equal(policy.isIndexable(missing), false);
  assert.equal(policy.inSitemap(missing), false);
  assert.equal(policy.isIndexable(noflag), false);
  assert.equal(policy.inSitemap({ orderable: true, desc: '   ' + long.slice(0, 60) + '   ' }), false);
});

test('prune keeps non-product and unknown-catalog URLs byte-identical and drops only ineligible catalog products', () => {
  const long = 'A long enough supplier description that easily passes the eighty character minimum for a real product page.';
  const products = new Map([
    ['keep', { slug: 'keep', orderable: true, catalog_status: 'active_feed', desc: long }],
    ['thin', { slug: 'thin', orderable: true, catalog_status: 'active_feed', desc: 'Short text' }],
    ['gone', { slug: 'gone', orderable: false, catalog_status: 'missing_from_supplier', desc: long }]
  ]);
  const guide = '<url><loc>' + base + '/guides/example</loc></url>';
  const unknown = '<url xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><loc>' + base + '/products/historical-unknown</loc></url>';
  const product = slug => '<url xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><loc>' + base + '/products/' + slug + '</loc></url>';
  const xml = [guide, product('keep'), product('thin'), product('gone'), unknown].join('\n');
  const result = prune(xml, products);
  assert.equal(result.removed, 2);
  assert.equal(result.kept, 3);
  assert.ok(result.xml.includes(guide));
  assert.ok(result.xml.includes(product('keep')));
  assert.ok(result.xml.includes(unknown));
  assert.ok(!result.xml.includes('/products/thin<'));
  assert.ok(!result.xml.includes('/products/gone<'));
  assert.equal(prune(result.xml, products).removed, 0);
});

test('deployed shard filter uses the same policy for EN and ES product locations', () => {
  const { productSitemapFilter } = require('../generate-sitemap-shards.cjs');
  const long = 'A long enough supplier description that easily passes the eighty character minimum for a real product page.';
  const eligible = productSitemapFilter([
    { slug: 'keep', orderable: true, catalog_status: 'active_feed', desc: long },
    { slug: 'thin', orderable: true, catalog_status: 'active_feed', desc: 'Short text' },
    { slug: 'gone', orderable: false, catalog_status: 'missing_from_supplier', desc: long }
  ]);
  assert.equal(eligible(base + '/products/keep'), true);
  assert.equal(eligible(base + '/es/productos/keep'), true);
  assert.equal(eligible(base + '/products/thin'), false);
  assert.equal(eligible(base + '/es/productos/thin'), false);
  assert.equal(eligible(base + '/products/gone'), false);
  assert.equal(eligible(base + '/es/productos/gone'), false);
  assert.equal(eligible(base + '/guides/example'), true);
  assert.equal(eligible(base + '/products/unknown-catalog-slug'), true);
});
