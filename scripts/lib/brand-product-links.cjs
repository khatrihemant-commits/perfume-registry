'use strict';
// Build-time link repair for brand snapshot product links.
// Links to not-orderable listings are replaced with the best orderable
// same-brand, same-line, same-concentration listing. When no good match
// exists, callers fall back to the brand hub instead of linking a dead offer.
const fs = require('node:fs');
const path = require('node:path');
const policy = require('./product-indexing-policy.cjs');

const root = path.resolve(__dirname, '../..');
let catalog = null;
let bySlug = null;
let byBrand = null;

function load() {
  if (catalog) return;
  catalog = JSON.parse(fs.readFileSync(path.join(root, 'products.json'), 'utf8'));
  bySlug = new Map();
  byBrand = new Map();
  for (const product of catalog) {
    if (product && product.slug) bySlug.set(product.slug, product);
    if (!product || !policy.isOrderable(product)) continue;
    const brand = product.brand || '';
    if (!byBrand.has(brand)) byBrand.set(brand, []);
    byBrand.get(brand).push(product);
  }
  byBrand.set('__all__', catalog.filter(p => p && policy.isOrderable(p)));
}

const norm = value => String(value || '')
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[’']/g, '')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();
const STOP = new Set(['the', 'and', 'with', 'for', 'de', 'la', 'le', 'du', 'des', 'by', 'in', 'of', 'a', 'an', 'to', 'x', 'new', 'packaging', 'limited', 'edition', 'unisex']);
const ANCILLARY = /\b(?:shower gel|body lotion|body milk|soap|deodorant|shampoo|conditioner|body wash|hand wash|after[ -]?shave|body cream|body butter|hair mist|body spray|body mist|fragrance mist)\b/i;
const PACKAGING = /\b(?:tester|testers|unboxed|boxed|retail box|new in box|sample|vial|mini|miniature|mini gift set|gift set|set|gift|refillable|refill|refills|limited edition|new packaging|travel|rollerball|roll[ -]?on)\b/gi;

function concentration(title) {
  const text = norm(title);
  if (/\bextrait(?: de parfum)?\b/.test(text)) return 'extrait';
  if (/\beau de parfum\b|\bedp\b/.test(text)) return 'edp';
  if (/\beau de toilette\b|\bedt\b/.test(text)) return 'edt';
  if (/\beau de cologne\b|\bedc\b/.test(text)) return 'edc';
  if (/\bparfum\b/.test(text)) return 'parfum';
  if (/\bcologne\b/.test(text)) return 'cologne';
  if (/\bperfume spray\b/.test(text)) return 'perfume';
  return '';
}

function lineTokens(title, brand) {
  const raw = String(title || '').split(/\s*--\s*/)[0].replace(/\bgift\s+set\b[\s\S]*$/i, '');
  let text = norm(raw);
  for (const word of norm(brand).split(' ').filter(Boolean)) {
    text = text.replace(new RegExp('\\b' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g'), ' ');
  }
  text = text.replace(/\b(?:extrait de parfum|eau de parfum intense|eau de parfum|eau de toilette|eau de cologne|perfume spray|cologne spray|parfum spray|body mist|fragrance mist|body spray|eau de cologne spray|edp|edt|edc)\b/g, ' ');
  text = text.replace(/\b(?:spray|splash|unisex|women|womens|men|mens|for her|for him|for women|for men)\b/g, ' ');
  text = text.replace(PACKAGING, ' ');
  text = text.replace(/\b\d+(?:\s+\d+)?\s*(?:fl\s*)?(?:oz|ml)\b/g, ' ');
  text = text.replace(/\b(?:\d+\s+\d+|\d+)\s*(?:piece|pc|pieces)\b/g, ' ');
  text = text.replace(/\b(?:shower gel|body lotion|body milk|luxury soap|soap|deodorant spray|deodorant stick|deodorant|shampoo|conditioner|body wash|hand wash|after shave balm|after shave|body cream|body butter|hair mist)\b/g, ' ');
  return text.split(' ').filter(word => word && !STOP.has(word));
}

function isAncillary(product) {
  return ANCILLARY.test(product.title || '') && !concentration(product.title);
}

function packagingFlags(product) {
  const text = norm(product.title);
  const size = norm(product.size).match(/^(\d+(?: \d+)?) (oz|ml)$/);
  const amount = size ? Number(size[1].replace(' ', '.')) : NaN;
  return {
    tester: /\btesters?\b/.test(text),
    unboxed: /\bunboxed\b/.test(text),
    set: /\bgift set\b|\bset\b/.test(text),
    travel: /\b(?:travel|mini|miniature|vial|sample|rollerball|roll on)\b/.test(text) || !!(size && (size[2] === 'oz' ? amount <= 1 : amount <= 30)),
    standard: !/\b(?:tester|testers|unboxed|sample|vial|mini|miniature|gift set|set|refill|refillable|travel|rollerball|roll on)\b/.test(text)
  };
}

function numericSize(product) {
  const size = norm(product.size).match(/^(\d+(?: \d+)?) (oz|ml)$/);
  return size ? Number(size[1].replace(' ', '.')) : null;
}

function findCandidate(original, options = {}) {
  load();
  if (!original || isAncillary(original)) return null;
  const brand = original.brand || '';
  const wantedConcentration = concentration(original.title);
  const wantedTokens = lineTokens(original.title, brand).join(' ');
  const pool = byBrand.get(brand) || [];
  const matches = [];
  for (const candidate of pool) {
    if (isAncillary(candidate)) continue;
    const candidateConcentration = concentration(candidate.title);
    if (wantedConcentration && candidateConcentration !== wantedConcentration) continue;
    if (lineTokens(candidate.title, brand).join(' ') !== wantedTokens) continue;
    const flags = packagingFlags(candidate);
    if (options.cue && !flags[options.cue]) continue;
    matches.push({ candidate, flags });
  }
  if (!matches.length) return null;
  const originalSize = numericSize(original);
  const scored = matches.map(({ candidate, flags }) => {
    let penalty = flags.standard ? 0 : 80;
    if (flags.tester) penalty += 20;
    if (flags.unboxed) penalty += 20;
    if (flags.set && options.cue !== 'set') penalty += 20;
    const size = numericSize(candidate);
    if (originalSize != null && size != null) penalty += Math.abs(originalSize - size);
    if (originalSize != null && size === originalSize) penalty -= 5;
    return { candidate, penalty, price: Number(candidate.price) || 0 };
  }).sort((a, b) => a.penalty - b.penalty || a.price - b.price || String(a.candidate.id).localeCompare(String(b.candidate.id)));
  if (options.unit) {
    const paa = require('./brand-paa.cjs');
    for (const row of scored) if (paa.productFact(row.candidate).perOunce !== undefined) return row.candidate;
    return null;
  }
  return scored[0].candidate;
}

function resolveFact(fact, options = {}) {
  if (!fact) return null;
  if (fact.hub) return fact;
  load();
  const original = fact.slug && bySlug.get(fact.slug);
  if (!original) return fact;
  if (policy.isOrderable(original)) return fact;
  const candidate = findCandidate(original, options);
  if (!candidate) return null;
  return require('./brand-paa.cjs').productFact(candidate);
}

function hubFallback(fact, context) {
  if (!fact || !context || !context.hubHref) return null;
  return { hub: true, href: context.hubHref, title: context.hubName || fact.title || '' };
}

function resolveFacts(f, context = {}) {
  if (!f) return f;
  const out = { ...f };
  const unitKeys = new Set(['lowestUnit', 'bestUnitValue']);
  for (const key of ['entry', 'lowestInStock', 'lowestUnit', 'bestUnitValue', 'freeShippingEligible']) {
    const resolved = resolveFact(f[key], { unit: unitKeys.has(key) });
    out[key] = resolved || hubFallback(f[key], context);
  }
  out.topInStock = (f.topInStock || []).map(item => resolveFact(item)).filter(Boolean);
  out.sets = (f.sets || []).map(item => resolveFact(item, { cue: 'set' })).filter(Boolean);
  out.formatCues = {};
  for (const [cue, item] of Object.entries(f.formatCues || {})) {
    const resolved = resolveFact(item, { cue });
    out.formatCues[cue] = resolved || hubFallback(item, context);
  }
  return out;
}

module.exports = { resolveFact, resolveFacts, findCandidate, lineTokens, concentration, isAncillary };
