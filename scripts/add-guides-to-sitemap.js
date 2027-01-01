// Injects all live guide + brand URLs into sitemap.xml.
// Run: node scripts/add-guides-to-sitemap.js
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const routes = require(path.join(ROOT, 'scripts/spanish-route-map.json'));
const BASE = 'https://www.perfumeregistry.com';
const retired = new Set(require('./data/retired-guide-routes.json').map(r => r.slug));
const slugs = Object.keys(routes)
  .filter(k => k.startsWith('/guides/'))
  .map(k => k.replace('/guides/', ''))
  .filter(s=>s&&!require('./withdrawn-guide-manifest.json').includes(s)&&!retired.has(s))
  .sort();

const p = path.join(ROOT, 'sitemap.xml');
let xml = fs.readFileSync(p, 'utf8');

// Remove existing guide/brand entries to stay idempotent
xml = xml.replace(/\s*<url><loc>https:\/\/www\.perfumeregistry\.com\/(guides|brand|es\/guias)\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');

const guides = require('./generate-citation-guides.cjs').load();
const {lastmod} = require('./guide-sitemap-date.cjs');
if(!xml.includes('xmlns:xhtml='))xml=xml.replace('<urlset ', '<urlset xmlns:xhtml="http://www.w3.org/1999/xhtml" ');
const entries = slugs.map(s => {
 const en=BASE+'/guides/'+s,es=BASE+routes['/guides/'+s];
 const alt=`<xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="es" href="${es}"/>`;
 return `  <url><loc>${en}</loc>${lastmod(guides[s])}${alt}</url>`;
}).join('\n');

if (!xml.includes(`${BASE}/ai</loc>`)) {
  xml = xml.replace('</urlset>', `  <url><loc>${BASE}/ai</loc></url>\n</urlset>`);
}

// Brand hubs
global.window = {};
global.document = { getElementById: () => null, addEventListener: () => {} };
require(require('./lib/catalog-build-config.cjs').configPath(ROOT));
const brands = Object.keys(window.BRAND_HUBS || {});
const brandEntries = brands.map(b =>
  `  <url><loc>${BASE}/brand/${b}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`
).join('\n');

if (!xml.includes('</urlset>')) throw new Error('</urlset> not found');
xml = xml.replace('</urlset>', entries + '\n' + brandEntries + '\n</urlset>');
// Keep every indexable canonical English route discoverable here, even when
// a legacy entry was present only in sitemap-es.xml. Never pad counts by
// reintroducing opposite-language guides or removing existing product URLs.
const locations=new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
const missing=[],canonicalPairs=require('./sitemap-canonical-coverage.cjs').canonicalPairs(ROOT);
for(const [english,spanish] of canonicalPairs){
 const en=BASE+english,es=BASE+spanish;
 if(locations.has(en))continue;
 missing.push(`  <url><loc>${en}</loc><xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="es" href="${es}"/></url>`);
 locations.add(en);
}
xml=xml.replace('</urlset>',missing.join('\n')+(missing.length?'\n':'')+'</urlset>');
// Only emit canonical indexable routes known to the generated route inventory.
// This removes stale aliases and utility noindex URLs (e.g. track-order).
const canonicalLocations=new Set(canonicalPairs.map(([en])=>BASE+en));
canonicalLocations.add(BASE+'/ai');
xml=xml.replace(/\s*<url>[\s\S]*?<\/url>/g,entry=>{
 const location=entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
 return canonicalLocations.has(location)?entry:'';
});
// Reciprocal annotations belong on every verified pair, not only new entries.
const languagePairs=new Map(canonicalPairs.map(([en,es])=>[BASE+en,BASE+es]));
xml=xml.replace(/<url>[\s\S]*?<\/url>/g,entry=>{
 const en=entry.match(/<loc>([^<]+)<\/loc>/)?.[1],es=languagePairs.get(en);
 entry=entry.replace(/<xhtml:link\b[^>]*\/>/g,'');
 if(!es)return entry; // /ai intentionally has no invented Spanish equivalent.
 return entry.replace('</url>',`<xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="es" href="${es}"/><xhtml:link rel="alternate" hreflang="x-default" href="${en}"/></url>`);
});
fs.writeFileSync(p, xml);
console.log(`Canonical coverage: added ${missing.length} missing English locations.`);
console.log(`sitemap.xml updated: +${slugs.length} guide URLs, +${brands.length} brand URLs`);

// Static bilingual data page is generated separately, not a translated SPA record.
const esFile=path.join(ROOT,'sitemap-es.xml');
let esXML=fs.readFileSync(esFile,'utf8');
const priceEn=BASE+'/fragrance-price-index',priceEs=BASE+'/es/indice-precios-perfumes';
if(!esXML.includes('<loc>'+priceEs+'</loc>'))esXML=esXML.replace('</urlset>',`<url><loc>${priceEs}</loc><xhtml:link rel="alternate" hreflang="en" href="${priceEn}"/><xhtml:link rel="alternate" hreflang="es" href="${priceEs}"/><xhtml:link rel="alternate" hreflang="x-default" href="${priceEn}"/></url></urlset>`);
fs.writeFileSync(esFile,esXML);
