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

const p = path.join(ROOT, 'sitemap.xml');
let xml = fs.readFileSync(p, 'utf8');

// Remove existing guide/brand entries to stay idempotent
xml = xml.replace(/\s*<url><loc>https:\/\/www\.perfumeregistry\.com\/(guides|brand|es\/guias)\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');

const today = new Date().toISOString().slice(0, 10);
if(!xml.includes('xmlns:xhtml='))xml=xml.replace('<urlset ', '<urlset xmlns:xhtml="http://www.w3.org/1999/xhtml" ');
const entries = slugs.flatMap(s => {
 const en=BASE+'/guides/'+s,es=BASE+routes['/guides/'+s];
 const alt=`<xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="es" href="${es}"/>`;
 return [en,es].map(u=>`  <url><loc>${u}</loc><lastmod>${today}</lastmod>${alt}</url>`);
}).join('\n');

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
