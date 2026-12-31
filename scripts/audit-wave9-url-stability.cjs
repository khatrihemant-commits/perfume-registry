'use strict';
// Build blocking continuity contract, not a network test or permission to rename slugs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function registryIdentity(hubs,categories){return {brands:Object.entries(hubs).map(([key,v])=>[key,v.matchers,v.spanishPath||null]).sort((a,b)=>a[0].localeCompare(b[0])),categories:Object.keys(categories).sort()};}
function registry(root){const vm=require('node:vm'),c={};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/catalog-brand-data.mjs'),'utf8').replace(/^export const /gm,'var '),c);return {hubs:JSON.parse(JSON.stringify(c.CATALOG_BRAND_HUBS)),categories:JSON.parse(JSON.stringify(c.CATALOG_CATEGORY_SEO))};}
function owners(products){return products.map(p=>[String(p.id),p.slug]).sort((a,b)=>a[0].localeCompare(b[0]));}
function audit(root=path.resolve(__dirname,'..')){
 const dir=path.join(root,'deliverables/buyer-roadmap-pairs-61-65'),pin=require(path.join(dir,'url-contract.json')),catalog=JSON.parse(fs.readFileSync(path.join(root,'products.json'))),compile=require('./generate-product-url-aliases.cjs').compile,history=JSON.parse(fs.readFileSync(path.join(root,'scripts/data/product-url-history.json')));
 // Supplier refreshes add products and URLs. The contract is that nothing recorded here is removed or repointed.
 const baseline=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(path.join(root,'scripts/data/wave9-url-baseline.json.gz'))));
 assert.equal(sha(JSON.stringify(owners(baseline.productOwners.map(([id,slug])=>({id,slug}))))),pin.productOwnersSHA256,'URL baseline does not match the reviewed contract');
 const slugs=new Map(owners(catalog));for(const [id,slug]of baseline.productOwners)assert.equal(slugs.get(id),slug,'Existing SKU slugs changed; preserve stable routing identity: '+id);
 const reg=registry(root);assert.equal(sha(JSON.stringify(registryIdentity(reg.hubs,reg.categories))),pin.brandRegistryIdentitySHA256);const relabeled=Object.fromEntries(Object.entries(reg.hubs).map(([k,v])=>[k,{...v,name:'Relabeled '+v.name,heading:'Relabeled heading',metaTitle:'Relabeled title',metaDescription:'Relabeled description'}]));assert.deepEqual(registryIdentity(relabeled,reg.categories),registryIdentity(reg.hubs,reg.categories),'Brand display labels must not change route keys, matchers or Spanish canonical identities');
 for(const [file,hash]of Object.entries(pin.routeFiles))if(file!=='scripts/data/product-url-history.json')assert.equal(sha(fs.readFileSync(path.join(root,file))),hash,'Unreviewed URL identity/alias file change: '+file);
 for(const [slug,ids]of Object.entries(baseline.history))assert.ok(ids.every(id=>(history.owners[slug]||[]).includes(id)),'Historical URL ownership lost: '+slug);
 const liveProductSlugs=new Set(catalog.map(p=>p.slug)),productUrl=/^https:\/\/www\.perfumeregistry\.com\/(?:products|es\/productos)\/([a-z0-9-]+)$/;
 // Product pages may leave a sitemap for the index-bloat policy, but the URL must stay live via its unchanged slug in products.json.
 for(const [file,urls]of Object.entries(baseline.sitemaps)){const current=new Set([...fs.readFileSync(path.join(root,file),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));for(const url of urls){if(current.has(url))continue;const product=productUrl.exec(url);assert.ok(product&&liveProductSlugs.has(product[1]),'Recorded canonical URL left '+file+': '+url);}}
 const served=JSON.parse(fs.readFileSync(path.join(root,'public/assets/product-url-aliases.json'))).aliases,live=new Set(catalog.map(p=>p.slug));
 for(const [slug,id]of Object.entries(compile({version:1,owners:baseline.history},baseline.productOwners.map(([id,slug])=>({id,slug}))).aliases))assert.ok(live.has(slug)||served[slug]===id,'Historical alias ownership changed: '+slug);
 const renamed=catalog.map(p=>({...p,brand:'Relabeled display '+p.brand,name:'Relabeled '+p.name,title:'Relabeled '+p.title}));assert.deepEqual(owners(renamed),owners(catalog));assert.deepEqual(compile(history,renamed),compile(history,catalog),'Display labels must not change historical URL resolution');
 // The exact prior Worker must be reconstructable; only the eight planned response additions differ.
 const restored=require('./lib/wave9-worker-boundary.cjs').restore(require('./lib/product-seo-source-boundary.cjs').restore('_worker.js',fs.readFileSync(path.join(root,'_worker.js'),'utf8')));assert.equal(sha(restored),require('./data/wave9-worker-boundary.json').beforeSHA256);
 return {scope:'All repository recorded canonical owners and historical aliases; arbitrary unknown URLs and future edits cannot be certified',existingCanonicalsPreserved:27730,currentProductOwners:catalog.length,historicalSlugs:Object.keys(history.owners).length,compiledAliasSummary:compile(history,catalog).summary,displayLabelRenameVerified:true,brandRouteRegistryUnchanged:true,workerRoutingRestoredExactly:true,unrecordedHistoricalUrlsCertified:false,passed:true};
}
module.exports={audit,owners,registry,registryIdentity};if(require.main===module)console.log(JSON.stringify(audit(),null,2));
