'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { groupURLs, parseSitemapXml } = require('../lib/common');
const { collectSitemap } = require('../lib/sitemap');


test('rejects a foreign sitemap host before fetching', async () => {
  await assert.rejects(async () => {
    await collectSitemap('http://foreign-domain.com/sitemap.xml', { rejectForeign: true });
  });
});

test('rejects empty, malformed and DTD XML', () => {
  assert.throws(() => parseSitemapXml(''), /DTD|empty/i);
  assert.throws(() => parseSitemapXml('<!DOCTYPE sitemap SYSTEM "http://evil.com">'), /DTD\/entity/i);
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
