#!/usr/bin/env node
// The browser config is the source of truth. Regenerate the edge copy whenever FAQs change.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const context = {window: {}, document: {getElementById: () => null, addEventListener: () => {}}};
vm.runInNewContext(fs.readFileSync(require('./lib/catalog-build-config.cjs').configPath(root), 'utf8'), context);
const faqs = context.window.BRAND_FAQS;
if (!faqs || !Object.keys(faqs).length) throw Error('No brand FAQs found in assets/config.js');
for (const [slug, pairs] of Object.entries(faqs)) {
  const expected=10;
  if (pairs.length !== expected || pairs.some(pair => !Array.isArray(pair) || pair.length !== 2 || pair.some(text => typeof text !== 'string' || !text.trim()))) {
    throw Error(`Expected ${expected} non-empty question-answer pairs for ${slug}`);
  }
}
const seenQuestions=new Set();
for(const pairs of Object.values(faqs))for(const [q] of pairs){
  const key=q.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  if(seenQuestions.has(key))throw Error('Duplicate brand FAQ question: '+q);
  seenQuestions.add(key);
}
// Brand snapshot HTML now lives in bounded per-route build artifacts, not module startup.
const generated = '// Generated from assets/config.js by scripts/generate-brand-faq-worker.cjs. Do not edit.\n' +
  'export const BRAND_FAQS = ' + JSON.stringify(faqs, null, 2) + ';\nObject.defineProperty(BRAND_FAQS,"snapshots",{value:'+JSON.stringify({})+'});\n';
const target = path.join(root, 'assets/brand-faqs-worker.mjs');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== generated) {
    console.error('Edge brand FAQs are out of sync. Run node scripts/generate-brand-faq-worker.cjs');
    process.exitCode = 1;
  }
} else {
  fs.writeFileSync(target, generated);
}

// Browser config is also the source of truth for all production edge brand hubs.
const workerPath = path.join(root, '_worker.js');
const workerSource = fs.readFileSync(workerPath, 'utf8');
const expectedHubs = '// generated-brand-hubs:start\nconst BRAND_HUBS = CATALOG_BRAND_HUBS;\n// generated-brand-hubs:end';
const marker=/\/\/ generated-brand-hubs:start[\s\S]*?\/\/ generated-brand-hubs:end/;
if(!marker.test(workerSource))throw Error('Missing brand hub generation markers');
let updatedWorker = workerSource.replace(marker,()=>expectedHubs);
const categoryKeys={'mens-cologne':'mens','womens-perfume':'womens','unisex-fragrances':'unisex','gift-sets':'gift-sets'};
const categories=Object.fromEntries(Object.entries(categoryKeys).map(([path,key])=>[path,context.window.CATEGORY_SEO[key]]));
if(Object.values(categories).some(c=>!c?.title||!c?.desc||!c?.heading))throw Error('Incomplete category SEO config');
const categoryMarker=/\/\/ generated-category-seo:start[\s\S]*?\/\/ generated-category-seo:end/;
if(!categoryMarker.test(updatedWorker))throw Error('Missing category SEO generation markers');
updatedWorker=updatedWorker.replace(categoryMarker,()=> '// generated-category-seo:start\nconst CATEGORY_SEO = CATALOG_CATEGORY_SEO;\n// generated-category-seo:end');
const catalogModule='// Generated catalog data; no Worker code.\nexport const CATALOG_BRAND_HUBS = '+JSON.stringify(context.window.BRAND_HUBS)+';\nexport const CATALOG_CATEGORY_SEO = '+JSON.stringify(categories)+';\n';
const catalogTarget=path.join(root,'assets/catalog-brand-data.mjs');
if(process.argv.includes('--check')){if(fs.readFileSync(catalogTarget,'utf8')!==catalogModule)throw Error('Catalog brand module stale');}else fs.writeFileSync(catalogTarget,catalogModule);
if (process.argv.includes('--check')) {
  if (updatedWorker !== workerSource) throw Error('Edge brand hubs are stale');
} else if(updatedWorker!==workerSource)throw Error('Static Worker catalog import bridge changed');
