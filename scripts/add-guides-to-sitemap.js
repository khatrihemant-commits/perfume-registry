// Injects all live guide + brand URLs into sitemap.xml.
// Run: node scripts/add-guides-to-sitemap.js
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const routes = require(path.join(ROOT, 'scripts/spanish-route-map.json'));
const BASE = 'https://www.perfumeregistry.com';
const slugs = Object.keys(routes)
  .filter(k => k.startsWith('/guides/'))
  .map(k => k.replace('/guides/', ''))
  .filter(Boolean)
  .sort();
// English-only audited guide; do not invent a Spanish translation or hreflang.
slugs.push('lattafa-ajayeb-dubai-scent-price-guide', 'calvin-klein-perfume-best-popular-beauty-guide');
slugs.sort();

const p = path.join(ROOT, 'sitemap.xml');
let xml = fs.readFileSync(p, 'utf8');

// Remove existing guide/brand entries to stay idempotent
xml = xml.replace(/\s*<url><loc>https:\/\/www\.perfumeregistry\.com\/(guides|brand)\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');

const today = new Date().toISOString().slice(0, 10);
const entries = slugs.map(s =>
  `  <url><loc>${BASE}/guides/${s}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`
).join('\n');

if (!xml.includes(`${BASE}/ai</loc>`)) {
  xml = xml.replace('</urlset>', `  <url><loc>${BASE}/ai</loc></url>\n</urlset>`);
}

// Brand hubs
global.window = {};
global.document = { getElementById: () => null, addEventListener: () => {} };
require(path.join(ROOT, 'assets/config.js'));
const brands = Object.keys(window.BRAND_HUBS || {});
const brandEntries = brands.map(b =>
  `  <url><loc>${BASE}/brand/${b}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`
).join('\n');

if (!xml.includes('</urlset>')) throw new Error('</urlset> not found');
xml = xml.replace('</urlset>', entries + '\n' + brandEntries + '\n</urlset>');
fs.writeFileSync(p, xml);
console.log(`sitemap.xml updated: +${slugs.length} guide URLs, +${brands.length} brand URLs`);
