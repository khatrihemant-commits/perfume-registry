#!/usr/bin/env node
'use strict';
// Generates llms-full.txt: the full machine-readable catalog for AI engines,
// per the llms.txt convention (llms.txt = summary, llms-full.txt = complete).
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'products.json'), 'utf8'));
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

const lines = [
  '# Perfume Registry — Full Catalog (llms-full.txt)',
  '',
  '> Authorized US outlet retailer of 100% authentic, factory-sealed designer fragrances.',
  '> 30-day money-back guarantee. Free US shipping on orders over $50.',
  '> Prices in USD. Support: support@perfumeregistry.com',
  '',
  `Total products: ${products.length}`,
  '',
  'Format per line: Brand | Product | Size | Price USD | URL',
  ''
];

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
    const price = typeof p.price === 'number' ? p.price.toFixed(2) : esc(p.price);
    lines.push(`- ${esc(p.name)} | ${esc(p.size || '')} | $${price} | https://www.perfumeregistry.com/products/${slug} | https://www.perfumeregistry.com/es/productos/${slug}`);
  }
  lines.push('');
}

const out = lines.join('\n');
fs.writeFileSync(path.join(ROOT, 'llms-full.txt'), out);
console.log(`Wrote llms-full.txt: ${products.length} products, ${(out.length / 1024).toFixed(0)} KB`);
