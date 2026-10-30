#!/usr/bin/env node
'use strict';
// Patch the user's separately managed v10.1 Worker without enabling the CPU candidate.
const fs = require('node:fs');
function apply(source) {
  const replacements = [
    ['      "sku": extraData.sku || "PR-OUTLET",\n      "mpn": extraData.sku || "PR-OUTLET",', '      ...(extraData.sku ? { "sku": extraData.sku } : {}),\n      ...(extraData.mpn ? { "mpn": extraData.mpn } : {}),'],
    ['  sku: prodSlug, ', `  // Use IDs only for exact catalog matches, never infer them from a fuzzy match.
  sku: product && [product.slug, product.handle, product.id].some(v => v != null && String(v).toLowerCase() === prodSlug.toLowerCase()) && product.id != null && String(product.id).trim() && String(product.id).trim().length <= 50 ? String(product.id).trim() : undefined,
  mpn: product && [product.slug, product.handle, product.id].some(v => v != null && String(v).toLowerCase() === prodSlug.toLowerCase()) && product.mpn != null && String(product.mpn).trim() && String(product.mpn).trim().length <= 70 ? String(product.mpn).trim() : undefined,`]
  ];
  for (const [before, after] of replacements) {
    if (source.split(before).length !== 2) throw new Error('Unexpected SEO-SSR version: expected unique identifier anchor');
    source = source.replace(before, after);
  }
  return source;
}
if (require.main === module) {
  if (process.argv.length !== 4) { console.error('Usage: node scripts/seo-ssr/fix-identifiers.js original.js candidate.js'); process.exit(1); }
  try { fs.writeFileSync(process.argv[3], apply(fs.readFileSync(process.argv[2], 'utf8'))); }
  catch (err) { console.error(err.message); process.exit(1); }
}
module.exports = { apply };
