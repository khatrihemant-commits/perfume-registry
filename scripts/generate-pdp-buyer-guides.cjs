'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom'),{selectPdpBuyerGuides}=require('./lib/pdp-buyer-guide-selection.cjs');
const base='https://www.perfumeregistry.com',dir='deliverables/buyer-roadmap-pairs-41-45',sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function plan(root=path.resolve(__dirname,'..')){
 const catalog=JSON.parse(fs.readFileSync(path.join(root,'products.json'))),context={window:{},document:{getElementById(){}}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/config.js'),'utf8'),context);const hubs=context.window.BRAND_HUBS;
 const protectedPaths=[...new Set(require(path.join(root,'scripts/data/spanish-ranking-baseline.json')).pages.flatMap(p=>p.observed.chain.map(h=>new URL(h.url).pathname)))].sort();assert.equal(protectedPaths.length,218);
 const guides={},byBrand={},bySku={};
 for(const range of ['21-25','26-30','31-35','36-40','41-45'])for(const p of require(path.join(root,'deliverables/buyer-roadmap-pairs-'+range+'/pairs.json'))){
  const brands=new Set();for(const lang of ['en','es']){const text=fs.readFileSync(path.join(root,'deliverables/buyer-roadmap-pairs-'+range,p.files[lang]),'utf8');assert.equal(sha(text),p.sha256[lang]);const d=new JSDOM(text);try{for(const a of d.window.document.querySelectorAll('a[href]')){const u=new URL(a.getAttribute('href'),base);if(lang==='en'&&u.origin===base&&/^\/brand\/[a-z0-9-]+$/.test(u.pathname))brands.add(u.pathname.slice(7)==='dolce-and-gabbana'?'dolce-gabbana':u.pathname.slice(7));}}finally{d.window.close();}}
  guides[p.pair]={pair:p.pair,en:p.en,es:p.es,titleEn:p.titleEn,titleEs:p.titleEs};for(const t of [p.titleEn,p.titleEs])assert.ok(!t.includes('-'));
  for(const s of brands){assert.ok(hubs[s],s);for(const brand of hubs[s].matchers||[hubs[s].name]){const key=brand.toLowerCase().trim();(byBrand[key]??=[]).push(p.pair);}}
  for(const product of p.products){assert.ok(catalog.some(c=>String(c.id)===product.sku&&base+'/products/'+c.slug===product.productEn),product.sku);(bySku[product.sku]??=[]).push(p.pair);}
 }
 for(const map of [byBrand,bySku])for(const k of Object.keys(map))map[k]=[...new Set(map[k])].sort((a,b)=>b-a);
 const data={version:1,guides,byBrand,bySku,protectedPaths};assert.equal(Object.keys(guides).length,25);assert.ok(Buffer.byteLength(JSON.stringify(data))<80000);
 const eligible=[],excluded=[],byLocale={en:0,es:0},brandCounts={};let linkCount=0;for(const p of catalog)for(const lang of ['en','es']){const route=(lang==='en'?'/products/':'/es/productos/')+p.slug,selected=selectPdpBuyerGuides(p,route,data);if(protectedPaths.includes(route)){assert.deepEqual(selected,[]);excluded.push(route);continue;}if(!selected.length)continue;eligible.push(route);byLocale[lang]++;linkCount+=selected.length;brandCounts[p.brand]=(brandCounts[p.brand]||0)+1;}
 const report={version:1,waves:'Pairs 21 through 45',maxLinksPerPdp:3,eligiblePdpCount:eligible.length,eligibleByLocale:byLocale,contextualLinkCount:linkCount,eligiblePathSetSHA256:sha(eligible.sort().join('\n')),brandCounts,protectedChainPaths:218,protectedPdpPathsExcluded:excluded.sort(),dataSHA256:sha(JSON.stringify(data)),catalogSHA256:sha(fs.readFileSync(path.join(root,'products.json')))};
 return {data,report};
}
// Counts, path sets and the catalog hash move with every supplier refresh. Only the reviewed policy is locked.
function reviewedPolicy(r){return {version:r.version,waves:r.waves,maxLinksPerPdp:r.maxLinksPerPdp,protectedChainPaths:r.protectedChainPaths,dataSHA256:r.dataSHA256};}
function generate(root=path.resolve(__dirname,'..')){const current=plan(root);assert.deepEqual(current.data,require(path.join(root,dir,'pdp-guide-data.json')),'Unreviewed PDP guide map');assert.deepEqual(reviewedPolicy(current.report),reviewedPolicy(require(path.join(root,dir,'pdp-plan.json'))),'Unreviewed PDP coverage drift');const source=fs.readFileSync(path.join(root,'_worker.js'),'utf8');assert.ok(source.includes('const PDP_BUYER_GUIDE_DATA='+JSON.stringify(current.data)+';'));const canonical=new Set(require('./sitemap-canonical-coverage.cjs').canonicalPairs(root).flat());for(const g of Object.values(current.data.guides))for(const l of ['en','es'])assert.ok(canonical.has(g[l]));fs.writeFileSync(path.join(root,'public/assets/pdp-buyer-guide-coverage.json'),JSON.stringify(current.report));console.log(JSON.stringify(current.report));return current;}
module.exports={plan,generate,reviewedPolicy};if(require.main===module)generate();
