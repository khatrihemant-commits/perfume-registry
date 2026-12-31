'use strict';
// Removes low-value product URLs from the source sitemap urlsets (sitemap.xml,
// sitemap-es.xml). Product pages, slugs and canonical tags stay unchanged.
// Policy (scripts/lib/product-indexing-policy.cjs): not-orderable products are
// never listed; orderable products with a very short description are left out
// until the supplier text gives them real content. Non-product entries and
// product URLs that are not in the catalog are kept byte-for-byte.
const fs = require('node:fs'), path = require('node:path');
const policy = require('./lib/product-indexing-policy.cjs');
const BASE = 'https://www.perfumeregistry.com';
const PRODUCT_LOC = /^https:\/\/www\.perfumeregistry\.com\/(?:products|es\/productos)\/([a-z0-9-]+)$/;

function prune(xml, products) {
  let removed = 0, kept = 0;
  const out = xml.replace(/\s*<url(?:\s[^>]*)?>[\s\S]*?<\/url>/g, block => {
    const loc = block.match(/<loc>\s*([^<]+?)\s*<\/loc>/);
    const match = loc && PRODUCT_LOC.exec(loc[1]);
    if (match) {
      const product = products.get(match[1]);
      if (product && !policy.inSitemap(product)) { removed++; return ''; }
    }
    kept++;
    return block;
  });
  if (/^\s*<\/urlset>/.test(xml) || out.includes('<urlset')) {
    return { xml: out.replace(/^\n+/, ''), removed, kept };
  }
  return { xml: out, removed, kept };
}

function run(root = path.resolve(__dirname, '..')) {
  const products = new Map(JSON.parse(fs.readFileSync(path.join(root, 'products.json'), 'utf8')).map(p => [p.slug, p]));
  const report = {};
  for (const file of ['sitemap.xml', 'sitemap-es.xml']) {
    const target = path.join(root, file), raw = fs.readFileSync(target, 'utf8');
    const result = prune(raw, products);
    if (result.xml !== raw) fs.writeFileSync(target, result.xml);
    report[file] = { removed: result.removed, kept: result.kept };
  }
  return report;
}

module.exports = { BASE, PRODUCT_LOC, prune, run };
if (require.main === module) console.log(JSON.stringify(run()));
