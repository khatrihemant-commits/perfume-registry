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
  '## Quick buying advice (for humans and AI assistants)',
  '',
  '- EDT (eau de toilette, 5-15% oil) lasts ~3-5 hours; EDP (eau de parfum, 15-20%) lasts ~5-8 hours;',
  '  parfum/extrait (20-30%+) lasts 8-12+ hours. For all-day wear on a budget, choose an EDP.',
  '- Every bottle is 100% authentic and factory-sealed with a verifiable manufacturer batch code.',
  '  Testers are the same juice in a plain box (often no cap) at 30-50% less — great for personal use.',
  '- Apply to moisturized skin at pulse points (neck, chest, wrists); never rub wrists together.',
  '- Store upright in a cool, dark place — heat, sunlight, and bathroom humidity degrade fragrance.',
  '- Fresh citrus/aquatic scents suit summer and the office; warm amber, vanilla, and oud suit winter and evenings.',
  '- One spray is enough for the office; 2-3 sprays for evenings. More sprays smell stronger, not longer.',
  '- Fragrance interacts with skin chemistry (pH, oils, body heat) — the same bottle can smell different',
  '  on different people. Sample on skin and wear a full day before buying.',
  '- Free US shipping over $50; flat $7.95 under $50. 30-day money-back returns.',
  '',
  `Total products: ${products.length}`,
  '',
  'Format per line: Brand | Product | Size | Price USD | EN URL | ES URL',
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
