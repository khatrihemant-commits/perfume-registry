#!/usr/bin/env node
'use strict';
// Update only Product JSON-LD identifiers. Do not guess IDs for legacy URLs.
const fs = require('node:fs');
const path = require('node:path');
function identifier(value, max) {
  if (value == null) return undefined;
  const text = String(value).trim();
  return text && text.length <= max ? text : undefined;
}
function fixHtml(html, product) {
  return html.replace(/(<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script\s*>)/gi, (all, open, content, close) => {
    let data;
    try { data = JSON.parse(content); } catch { return all; }
    let changed = false;
    function visit(node) {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) return node.forEach(visit);
      const type = node['@type'];
      if (type === 'Product' || (Array.isArray(type) && type.includes('Product'))) {
        const sku = product && identifier(product.id, 50);
        const mpn = product && identifier(product.mpn, 70);
        if (sku ? node.sku !== sku : Object.prototype.hasOwnProperty.call(node, 'sku')) {
          if (sku) node.sku = sku; else delete node.sku;
          changed = true;
        }
        if (mpn ? node.mpn !== mpn : Object.prototype.hasOwnProperty.call(node, 'mpn')) {
          if (mpn) node.mpn = mpn; else delete node.mpn;
          changed = true;
        }
      }
      if (node['@graph']) visit(node['@graph']);
    }
    visit(data);
    return changed ? open + JSON.stringify(data).replace(/</g, '\\u003c') + close : all;
  });
}
function run(root, selected) {
  const products = JSON.parse(fs.readFileSync(path.join(root, 'products.json'), 'utf8'));
  const catalog = new Map(products.map(p => [p.slug, p]));
  const dir = process.env.PRODUCTS_OUTPUT_DIR ? path.resolve(process.env.PRODUCTS_OUTPUT_DIR) : path.join(root, 'products');
  const files = selected.length ? selected : fs.readdirSync(dir).filter(name => name.endsWith('.html'));
  let changed = 0;
  for (const file of files) {
    if (path.basename(file) !== file || !file.endsWith('.html')) throw new Error('Expected product HTML filename');
    const filepath = path.join(dir, file);
    const before = fs.readFileSync(filepath, 'utf8');
    const after = fixHtml(before, catalog.get(file.slice(0, -5)));
    if (after !== before) { fs.writeFileSync(filepath, after); changed++; }
  }
  console.log(`Updated identifiers in ${changed} product pages.`);
}
if (require.main === module) run(path.resolve(__dirname, '..'), process.argv.slice(2));
module.exports = { fixHtml };
