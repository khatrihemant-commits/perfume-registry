#!/usr/bin/env node
'use strict';
// Generates llms-full.txt: the full machine-readable catalog for AI engines,
// per the llms.txt convention (llms.txt = summary, llms-full.txt = complete).
const fs = require('fs');
const path = require('path');

const {retailPrice} = require('../assets/catalog-policy.js');
const policy = require('./lib/ai-resource-policy.cjs');
const ROOT = path.resolve(__dirname, '..');
const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'products.json'), 'utf8'));
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

const lines = [
  '# PerfumeRegistry — Full Catalog (llms-full.txt)', '',
  '> US-based online retailer of designer fragrances.',
  'PerfumeRegistry · 25 Hillcrest Ave, Iselin, NJ 08830, US · (732) 630-7166',
  'Hannah Khatri, Customer Specialist · support@perfumeregistry.com · hannah@perfumeregistry.com',
  '24/7 Email · Mon-Fri 9am-6pm EST Phone',
  'sameAs: https://www.youtube.com/@PerfumeRegistry',
  policy.shipping, policy.returns, policy.packaging, '',
  require('./lib/llms-discovery.cjs').section(products.length), '',
  'Prices in USD. Verify current price, availability and condition on the individual product page.',
  'Fragrance concentration alone does not guarantee longevity or projection. Performance and preferences vary.',
  'These optional discovery resources do not guarantee AI indexing or citations.', '',
  'Crawlable catalog directory: https://www.perfumeregistry.com/catalog/page/1',
  'Follow numbered catalog pages and canonical product links. Listings do not establish verified live stock.', '',
  `Total products: ${products.length}`, '',
  'Products grouped by brand. Format: Product | Size | Price USD | EN URL | ES URL', ''
];

// Use the same generated canonical guide index as the concise resource.
const summary = fs.readFileSync(path.join(ROOT, 'llms.txt'), 'utf8');
const guideIndex = summary.match(/## Expert Buying Guides\n\n[\s\S]*?(?=\n## )/);
if (!guideIndex) throw new Error('Missing guide index; run generate-llms-guides.js first');
lines.splice(lines.indexOf(`Total products: ${products.length}`), 0, summary.match(/## Brand Hubs\n[\s\S]*?(?=\n## )/)[0], '', guideIndex[0], '');

const byBrand = new Map();
for (const p of products) {
  const brand = esc(p.brand || 'Perfume Registry');
  if (!byBrand.has(brand)) byBrand.set(brand, []);
  byBrand.get(brand).push(p);
}

for (const [brand, items] of [...byBrand.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  lines.push(`## ${brand}`, '');
  for (const p of items.sort((a, b) => String(a.name).localeCompare(String(b.name)))) {
    const slug = p.slug || '';
    const price = retailPrice(p.price).toFixed(2);
    lines.push(`- ${esc(p.name)} | ${esc(p.size || '')} | $${price} | https://www.perfumeregistry.com/products/${slug} | https://www.perfumeregistry.com/es/productos/${slug}`);
  }
  lines.push('');
}

const out = lines.join('\n');
fs.writeFileSync(path.join(ROOT, 'llms-full.txt'), out);
console.log(`Wrote llms-full.txt: ${products.length} products, ${(out.length / 1024).toFixed(0)} KB`);
