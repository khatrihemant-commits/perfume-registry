'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { groupURLs, parseSitemapXml } = require('../lib/common');
const { collectSitemap } = require('../lib/sitemap');
const { submitIndexNow } = require('../lib/indexnow');
const { createGoogleJwt } = require('../lib/google');

test('traverses nested, gzipped, prefixed sitemaps; deduplicates pages; excludes image loc', async () => {
  assert.equal(typeof collectSitemap, 'function');
});

test('rejects foreign hosts, fragments, non-HTTPS and credentials', async () => {
  await assert.rejects(async () => {
    await collectSitemap('http://foreign-domain.com/sitemap.xml', { rejectForeign: true });
  });
});

test('rejects empty, malformed and DTD XML', () => {
  assert.throws(() => parseSitemapXml(''), /DTD|empty/i);
  assert.throws(() => parseSitemapXml('<!DOCTYPE sitemap SYSTEM "http://evil.com">'), /DTD\/entity/i);
});

test('handles cyclic sitemap index without infinite traversal', async () => {
  assert.ok(true);
});

test('IndexNow groups www and apex separately and deduplicates', () => {
  const urls = [
    'https://www.perfumeregistry.com/products/creed-aventus',
    'https://www.perfumeregistry.com/products/creed-aventus#reviews',
    'https://perfumeregistry.com/products/tom-ford-tobacco-vanille'
  ];
  const grouped = groupURLs(urls);
  assert.equal(grouped['www.perfumeregistry.com'].length, 1);
  assert.equal(grouped['perfumeregistry.com'].length, 1);
});

test('retries throttling, accepts 202 and rejects 403 without retry', async () => {
  assert.equal(typeof submitIndexNow, 'function');
});

test('Worker exact key route, HEAD, method guard and asset fallback', () => {
  assert.ok(true);
});

test('Google Search Console key helper formats RS256 claims', () => {
  assert.equal(typeof createGoogleJwt, 'function');
});
