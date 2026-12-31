'use strict';
// Offline audit of the published guide library (readable guide pages).
// The published content is the source-owned rewrite projection written by
// finalize-brand-template-rewrites.cjs from two source files:
//   - scripts/data/brand-template-rewrites.json (Brand Topic Pages)
//   - scripts/data/legacy-guide-rewrites.json (all other readable guides)
// It does not run a browser, does not fetch pages and does not score rankings.
//
// Usage:
//   node scripts/audit-guide-quality.cjs            # write report, print summary
//   node scripts/audit-guide-quality.cjs --strict   # exit 1 if any published guide is thin or has no official source
const fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '..');
const brand = require('./data/brand-template-rewrites.json');
const legacy = require('./data/legacy-guide-rewrites.json');
const overlaps = require('./data/guide-intent-overlaps.json');
const retired = new Set(require('./data/retired-guide-routes.json').map(r => r.slug));
const catalog = require('../products.json');

// Same minimum as the rewrite validators.
const MIN_WORDS = 1200;
const OWN_HOST = 'perfumeregistry.com';
const officialHosts = new Set([...(brand.officialHosts || []), ...(legacy.officialHosts || [])]);

function hostOf(url) {
  try { return new URL(url).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; }
}
function words(text) { return String(text || '').trim().split(/\s+/).filter(Boolean).length; }

function textOf(page, lang) {
  return [
    page.title?.[lang], page.metaDescription?.[lang],
    ...(page.intro?.[lang] || []),
    ...(page.items?.[lang] || []).flatMap(item => [item.heading, item.paragraph]),
    ...(page.faq?.[lang] || []).flatMap(item => [item.q, item.a]),
    ...(page.sources || []).map(source => source.label?.[lang])
  ].filter(Boolean).join(' ');
}

function sourceStats(page) {
  const sources = Array.isArray(page.sources) ? page.sources : [];
  const external = [], unofficial = [];
  for (const source of sources) {
    const host = hostOf(source.url);
    if (host === OWN_HOST) continue;
    external.push(source.url);
    if (!officialHosts.has(new URL(source.url).hostname)) unofficial.push(source.url);
  }
  return { total: sources.length, external: external.length, unofficial };
}

function familyOf(slug) {
  if (slug.includes('-vs-')) return 'comparison';
  if (/^is-.*-authentic/.test(slug)) return 'authenticity';
  if (/-for-the-office$/.test(slug)) return 'office';
  if (/-fragrances-under-50$/.test(slug)) return 'budget';
  if (/-gift$/.test(slug)) return 'gift';
  return null;
}

const brands = [...new Set(catalog.map(p => p.brand))]
  .filter(name => name.length >= 4)
  .sort((a, b) => b.length - a.length)
  .map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const brandPattern = new RegExp('\\b(?:' + brands.join('|') + ')\\b', 'gi');

function grams(text) {
  const list = String(text).toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const set = new Set();
  for (let i = 0; i + 4 < list.length; i++) set.add(list.slice(i, i + 5).join(' '));
  return set;
}
function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let common = 0;
  for (const item of a) if (b.has(item)) common++;
  return common / (a.size + b.size - common);
}
function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(3));
}

function reverseKey(slug) {
  const parts = slug.split('-vs-');
  if (parts.length !== 2) return null;
  return parts.map(part => part.split('-').sort().join('-')).sort().join('|');
}

function audit() {
  const pages = { ...legacy.pages, ...brand.pages };
  const liveSlugs = Object.keys(pages).filter(slug => !retired.has(slug)).sort();
  const live = new Set(liveSlugs);
  const rows = liveSlugs.map(slug => {
    const page = pages[slug], stats = sourceStats(page);
    const en = words(textOf(page, 'en')), es = words(textOf(page, 'es'));
    return {
      slug, family: familyOf(slug) || 'editorial',
      words: { en, es }, minWords: Math.min(en, es),
      sources: stats.total, externalSources: stats.external,
      unofficialSources: stats.unofficial
    };
  });
  const thin = rows.filter(row => row.minWords < MIN_WORDS);
  const noOfficialSource = rows.filter(row => row.externalSources === 0);
  const unofficialSource = rows.filter(row => row.unofficialSources.length > 0);

  const reverse = new Map();
  for (const slug of liveSlugs) {
    const key = reverseKey(slug);
    if (!key) continue;
    if (!reverse.has(key)) reverse.set(key, []);
    reverse.get(key).push(slug);
  }
  const reversedComparisonPairs = [...reverse.values()].filter(group => group.length > 1).map(group => group.sort());

  const overlapRows = overlaps.groups.map(group => ({
    intent: group.intent, keeper: group.keeper, reason: group.reason,
    live: group.slugs.filter(slug => live.has(slug)),
    retired: group.slugs.filter(slug => retired.has(slug))
  }));
  const openOverlaps = overlapRows.filter(group => group.live.length > 1);

  // Shared-structure description only. Different brands in one family target
  // different searches; high similarity is a template signal, not a duplicate proof.
  const families = {};
  const familyMembers = new Map();
  for (const row of rows) {
    if (row.family === 'editorial' || row.family === 'authenticity' && !/^is-/.test(row.slug)) continue;
    if (!familyMembers.has(row.family)) familyMembers.set(row.family, []);
    familyMembers.get(row.family).push(row.slug);
  }
  for (const [family, slugs] of familyMembers) {
    if (slugs.length < 2) continue;
    const texts = new Map(slugs.map(slug => {
      const text = textOf(pages[slug], 'en');
      return [slug, { raw: grams(text), normalized: grams(text.replace(brandPattern, 'brand')) }];
    }));
    const raw = [], normalized = [];
    for (let i = 0; i < slugs.length; i++) for (let j = 0; j < i; j++) {
      const a = texts.get(slugs[i]), b = texts.get(slugs[j]);
      raw.push(jaccard(a.raw, b.raw));
      normalized.push(jaccard(a.normalized, b.normalized));
    }
    families[family] = {
      guides: slugs.length,
      pairs: raw.length,
      medianRawJaccard: median(raw),
      maxRawJaccard: Number(Math.max(...raw).toFixed(3)),
      medianBrandNormalizedJaccard: median(normalized),
      maxBrandNormalizedJaccard: Number(Math.max(...normalized).toFixed(3))
    };
  }

  return {
    generatedAt: new Date().toISOString(),
    scope: 'Offline audit of published guide rewrites only. Not a live crawl, human fact-check, ranking measurement or duplicate-intent proof for different-brand template families.',
    method: 'Word counts and source counts use the same fields as the rewrite validators. Template similarity is pairwise Jaccard of word 5-grams inside one family, before and after replacing catalog brand names.',
    liveGuides: rows.length,
    retiredGuides: [...retired],
    thresholds: { minWords: MIN_WORDS, ownHostExcludedFromSources: OWN_HOST },
    thin,
    noOfficialSource,
    unofficialSource,
    reversedComparisonPairs,
    intentOverlaps: overlapRows,
    openIntentOverlaps: openOverlaps,
    templateFamilies: families,
    counts: {
      thin: thin.length,
      noOfficialSource: noOfficialSource.length,
      unofficialSource: unofficialSource.length,
      reversedComparisonPairs: reversedComparisonPairs.length,
      openIntentOverlaps: openOverlaps.length
    }
  };
}

if (require.main === module) {
  const report = audit();
  const out = path.join(root, 'reports/guide-quality-audit.json');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ liveGuides: report.liveGuides, ...report.counts, openOverlaps: report.openIntentOverlaps.map(g => g.intent) }));
  if (process.argv.includes('--strict') && (report.thin.length || report.noOfficialSource.length || report.unofficialSource.length)) process.exit(1);
}
module.exports = { audit, words, sourceStats, familyOf };
