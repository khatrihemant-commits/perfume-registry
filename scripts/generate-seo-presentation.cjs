'use strict';
const fs=require('node:fs'),path=require('node:path');
const {createSeoPresentation,loadData}=require('./lib/seo-presentation.cjs');
const root=path.resolve(__dirname,'..'),file=path.join(root,'_worker.js'),source=fs.readFileSync(file,'utf8');
const marker=/\/\/ generated-seo-presentation:start[\s\S]*?\/\/ generated-seo-presentation:end/;
if(!marker.test(source))throw Error('Missing edge presentation markers');
const data=loadData();fs.writeFileSync(path.join(root,'assets/catalog-seo-data.mjs'),'// Generated catalog data; no Worker code.\nexport const CATALOG_SEO_DATA = '+JSON.stringify(data)+';\n');
const expected='// generated-seo-presentation:start\nconst SEO_PRESENTATION=('+createSeoPresentation.toString()+')(CATALOG_SEO_DATA);\n// generated-seo-presentation:end';
if(source.match(marker)[0]!==expected)throw Error('Static Worker SEO factory/import bridge changed');
const titleMarker=/\/\/ generated-spanish-title:start[\s\S]*?\/\/ generated-spanish-title:end/;
const worker=fs.readFileSync(file,'utf8');if(!titleMarker.test(worker))throw Error('Missing Spanish title markers');
fs.writeFileSync(file,worker.replace(titleMarker,()=> '// generated-spanish-title:start\n'+fs.readFileSync(path.join(root,'assets/spanish-product-title.js'),'utf8')+'// generated-spanish-title:end'));
console.log('Generated exact-SKU/brand discovery and bounded edge metadata.');

const unitMarker=/\/\/ generated-product-unit-value:start[\s\S]*?\/\/ generated-product-unit-value:end/;
const unitWorker=fs.readFileSync(file,'utf8');if(!unitMarker.test(unitWorker))throw Error('Missing unit value markers');
fs.writeFileSync(file,unitWorker.replace(unitMarker,()=> '// generated-product-unit-value:start\n'+fs.readFileSync(path.join(root,'assets/product-unit-value.js'),'utf8')+'// generated-product-unit-value:end'));
const viewFile=path.join(root,'assets/view.js'),viewSource=fs.readFileSync(viewFile,'utf8');if(!unitMarker.test(viewSource))throw Error('Missing client unit value markers');
fs.writeFileSync(viewFile,viewSource.replace(unitMarker,()=> '// generated-product-unit-value:start\n'+fs.readFileSync(path.join(root,'assets/product-unit-value.js'),'utf8')+'// generated-product-unit-value:end'));

const reviewMarker=/\/\/ generated-review-hub:start[\s\S]*?\/\/ generated-review-hub:end/;
const reviewWorker=fs.readFileSync(file,'utf8');if(!reviewMarker.test(reviewWorker))throw Error('Missing review hub markers');
fs.writeFileSync(file,reviewWorker.replace(reviewMarker,()=> '// generated-review-hub:start\n'+fs.readFileSync(path.join(root,'assets/review-hub.js'),'utf8')+'// generated-review-hub:end'));

// One comparison implementation across edge and client, with no new startup requests.
for(const target of ['_worker.js','assets/view.js']){
 const file=path.join(root,target),source=fs.readFileSync(file,'utf8'),marker=/\/\/ generated-pdp-comparison:start[\s\S]*?\/\/ generated-pdp-comparison:end/;
 const block='// generated-pdp-comparison:start\n'+fs.readFileSync(path.join(root,'assets/pdp-comparison.js'),'utf8')+'// generated-pdp-comparison:end';
 fs.writeFileSync(file,marker.test(source)?source.replace(marker,()=>block):source+'\n'+block+'\n');
}

const categoryFile=path.join(root,'assets/view.js'),categorySource=fs.readFileSync(categoryFile,'utf8'),categoryMarker=/\/\/ generated-home-categories:start[\s\S]*?\/\/ generated-home-categories:end/;
const categoryBlock='// generated-home-categories:start\n'+fs.readFileSync(path.join(root,'assets/home-categories.js'),'utf8')+'// generated-home-categories:end';
fs.writeFileSync(categoryFile,categoryMarker.test(categorySource)?categorySource.replace(categoryMarker,()=>categoryBlock):categorySource+'\n'+categoryBlock+'\n');

{const file=path.join(root,'assets/storefront-ui.js'),source=fs.readFileSync(file,'utf8');fs.writeFileSync(file,source.replace(/\/\/ generated-card-availability:start[\s\S]*?\/\/ generated-card-availability:end/,()=> '// generated-card-availability:start\n'+require('./lib/availability-presentation.cjs').availabilityPresentation.toString()+'\n// generated-card-availability:end'));}

for(const target of ['_worker.js','assets/view.js']){
 const file=path.join(root,target),source=fs.readFileSync(file,'utf8'),marker=/\/\/ generated-storefront-ui:start[\s\S]*?\/\/ generated-storefront-ui:end/;
 const block='// generated-storefront-ui:start\n'+fs.readFileSync(path.join(root,'assets/storefront-ui.js'),'utf8')+'// generated-storefront-ui:end';
 fs.writeFileSync(file,marker.test(source)?source.replace(marker,()=>block):source+'\n'+block+'\n');
}

// Keep authored shell footer in sync with the normalized public page shells.
{const file=path.join(root,'index.html');fs.writeFileSync(file,require('./normalize-business-identity.cjs').normalizeHtml(fs.readFileSync(file,'utf8')));}

// Store-level policies share the same existing business terms across EN/ES.
{const file=path.join(root,'scripts/seo-ssr/spanish-seo-adapter.js'),source=fs.readFileSync(file,'utf8'),marker=/\/\/ generated-store-policies:start[\s\S]*?\/\/ generated-store-policies:end/;const block='// generated-store-policies:start\nObject.assign(SPANISH_RETAILER_IDENTITY,'+JSON.stringify(require('./lib/store-policy-schema.cjs').policies())+');\n// generated-store-policies:end';fs.writeFileSync(file,marker.test(source)?source.replace(marker,()=>block):source.replace('function spanishShard',block+'\nfunction spanishShard'));}

// Shared factual PDP cues must be regenerated for client-side product navigation too.
for(const target of ['assets/view.js']){const file=path.join(root,target),source=fs.readFileSync(file,'utf8'),marker=/\/\/ generated-pdp-depth:start[\s\S]*?\/\/ generated-pdp-depth:end/;const block='// generated-pdp-depth:start\n'+fs.readFileSync(path.join(root,'assets/pdp-depth.js'),'utf8')+'// generated-pdp-depth:end';fs.writeFileSync(file,marker.test(source)?source.replace(marker,()=>block):source+'\n'+block+'\n');}

{const file=path.join(root,'assets/view.js'),source=fs.readFileSync(file,'utf8'),marker=/\/\/ generated-curated-bridges:start[\s\S]*?\/\/ generated-curated-bridges:end/,block='// generated-curated-bridges:start\n'+fs.readFileSync(path.join(root,'assets/curated-bridges.js'),'utf8')+'// generated-curated-bridges:end';fs.writeFileSync(file,marker.test(source)?source.replace(marker,()=>block):source+'\n'+block+'\n');}

// Cycle57: serialize the exact feed title/availability projection for bounded PDP use.
{const {createMerchantParity}=require('./lib/merchant-parity.cjs'),segments=require('./lib/catalog-segments.cjs'),feed=require('./lib/product-feed.cjs'),file=path.join(root,'_worker.js'),source=fs.readFileSync(file,'utf8'),marker=/\/\/ generated-merchant-parity:start[\s\S]*?\/\/ generated-merchant-parity:end/;
 const block='// generated-merchant-parity:start\nconst MERCHANT_PARITY=(()=>{const clean=s=>String(s??"").replace(/<[^>]*>/g," ").replace(/\\s+/g," ").trim();const display='+JSON.stringify(segments.display)+';const availabilityValues=new Set('+JSON.stringify([...feed.availabilityValues])+');'+segments.concentration.toString()+';return ('+createMerchantParity.toString()+')('+segments.merchantTitle.toString()+','+feed.availability.toString()+');})();\n// generated-merchant-parity:end';
 fs.writeFileSync(file,marker.test(source)?source.replace(marker,()=>block):source+'\n'+block+'\n');}
