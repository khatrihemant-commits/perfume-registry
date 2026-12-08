'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const catalog=require('../../products.json'),baseline=require('../data/published-owner-baseline.json'),ledger=require('../data/published-membership.json'),{eligible}=require('../../assets/pdp-comparison.js'),{plan}=require('../lib/catalog-scale.cjs');
const absent=new Set(require('../data/controlled-absent-test-ids.json'));
const missing=p=>({...p,catalog_status:'missing_from_supplier',orderable:false,in_stock:false,availability:'out_of_stock'});
const additions=Array.from({length:751},(_,i)=>({...catalog[0],id:String(9900000+i),slug:'fixture-new-product-'+i,name:'Deterministic fixture new product '+i,catalog_status:'active_feed',availability:'in_stock',orderable:true,in_stock:true}));
const normalize=p=>p.pages.slice(0,598).map(h=>[h.en,h.es,h.items.map(p=>String(p.id)).sort()]);
const frozen=baseline.pages.map(h=>[h.en,h.es,[...h.ids].sort()]);
function verify(rows,newCount){
 const p=plan(rows);assert.deepEqual(normalize(p),frozen);assert.equal(p.cycle69.baselineLanguagePairOwners,12446);assert.equal(p.cycle70.baselineLanguagePairOwners,12451);assert.equal(p.cycle71.baselineLanguagePairOwners,12471);assert.equal(p.cycle73.baselineLanguagePairOwners,12477);
 assert.equal(p.pages.length,598+Math.ceil(newCount/100));assert.equal(p.publication.newProductOwners.length,newCount);assert.equal(p.publication.newIntentCohorts.length,0);
 const originals=new Map(rows.map(r=>[String(r.id),r]));for(const h of p.pages)for(const r of h.items)assert.equal(r,originals.get(String(r.id)));
 const historicalIDs=new Set(Object.keys(ledger.identities));
 for(const h of p.filters){assert.ok(h.items.every(r=>historicalIDs.has(String(r.id))));}
 const allRoutes=p.pages.flatMap(h=>[h.en,h.es]);assert.equal(new Set(allRoutes).size,allRoutes.length);
 for(const owner of p.publication.newProductOwners){assert.ok(allRoutes.includes(owner.parentEn)&&allRoutes.includes(owner.parentEs));assert.ok(p.byProduct.get(owner.id).items.includes(originals.get(owner.id)));}
 // Current objects only: historical projections never escape into new catalog output.
 assert.ok(p.products.every(r=>rows.includes(r)));return p;
}
test('751 additions retain historical cohorts and get separate bilingual navigation owners',()=>{
 const rows=[...catalog,...additions],before=JSON.stringify(rows),p=verify(rows,751);
 assert.equal(rows.length,12199);assert.equal(p.products.length,12199);assert.equal(p.publication.newDirectoryOwners.length,8);assert.equal(JSON.stringify(rows),before);
 assert.equal(plan(rows),p);
 const inserted=plan([...catalog,{...additions[0],id:'9899999',slug:'fixture-earlier-insertion'},...additions]);for(const row of additions)assert.equal(inserted.byProduct.get(row.id).en,p.byProduct.get(row.id).en,'Insertion moved an existing new PDP parent');
 for(const row of additions)assert.equal(p.brands.get(String(row.brand).toLowerCase()).find(p=>p.id===row.id),row);
});
test('579 omissions stay unavailable without losing historical owners',()=>{
 const rows=catalog.map(p=>absent.has(String(p.id))?missing(p):p),p=verify(rows,0);
 assert.equal(p.products.filter(r=>!eligible(r)).length,579);
});
test('exact-ID returns and combined additions+omissions+returns preserve current identity',()=>{
 const returnedIDs=new Set([...absent].slice(0,31));
 const rows=catalog.map(p=>absent.has(String(p.id))&&!returnedIDs.has(String(p.id))?missing(p):({...p,catalog_status:'active_feed'}));
 const returned=verify(rows,0);assert.equal(returned.products.filter(r=>!eligible(r)).length,548);
 const combined=verify([...rows,...additions],751);assert.equal(combined.products.length,12199);assert.equal(combined.products.filter(r=>!eligible(r)).length,548);
 for(const id of returnedIDs){const row=combined.products.find(r=>String(r.id)===id);assert.ok(eligible(row));assert.notEqual(row.catalog_status,'missing_from_supplier');}
});
test('invalid additions, missing historical records and renamed/duplicate identities fail closed',()=>{
 for(const rows of [[...catalog,{...additions[0],id:'   '}],[...catalog,additions[0],additions[0]],[...catalog,{...additions[0],slug:catalog[0].slug}],[...catalog,{...additions[0],price:Infinity}],[...catalog,{...additions[0],price:0}],[...catalog,{...additions[0],catalog_status:'missing_from_supplier'}],catalog.slice(1),catalog.map((p,i)=>i?p:{...p,slug:'renamed-historical'})])assert.throws(()=>plan(rows));
});
test('no historical count, exact membership or overlap assertion was relaxed',()=>{
 const read=f=>fs.readFileSync(path.join(__dirname,'../lib',f),'utf8');
 assert.match(read('cycle69-cohorts.cjs'),/assert\.equal\(baselineOwners,12446/);assert.match(read('cycle70-cohorts.cjs'),/assert\.equal\(baselineOwners,12451/);
 assert.match(read('cycle71-cohorts.cjs'),/assert\.equal\(owners.size,12471/);assert.match(read('cycle73-cohorts.cjs'),/assert\.equal\(owners.size,12477/);
 assert.match(read('cycle69-cohorts.cjs'),/assert\.equal\(ids.size,d.expected/);assert.match(read('cycle73-cohorts.cjs'),/assert\.deepEqual/);
 for(const f of ['cycle69-cohorts.cjs','cycle73-cohorts.cjs'])assert.match(read(f),/assert\.ok\(maximum<\.8/);
});
test('legitimate price updates keep historical membership while unauthorized membership edits fail',()=>{
 const rows=catalog.map((p,i)=>i===0?{...p,price:0.01}:p),p=plan(rows);verify(rows,0);
 const bad={...p,pages:p.pages.map((h,i)=>i===0?{...h,items:h.items.slice(1)}:h)};
 assert.throws(()=>require('../lib/published-owner-growth.cjs').validateHistorical(bad),/Historical membership drift/);
});
test('regenerated translation PDP records for additions do not inflate the historical inventory',()=>{
 const {spawnSync}=require('node:child_process');
 const script=`
 const fs=require('fs'),original=fs.readFileSync;
 const c=require('./products.json'),p={...c[0],id:'99887766',slug:'fixture-regenerated-new-product'};
 fs.readFileSync=function(file,...args){const value=original.call(this,file,...args);if(String(file).endsWith('/assets/spanish-seo/00.json')){const records=JSON.parse(value);records['/fixture-regenerated-new-product']={index:true,spanishPath:'/fixture-regenerated-new-product',englishPath:'/products/'+p.slug,schema:{'@type':'Product',sku:p.id}};return JSON.stringify(records);}return value;};
 const plan=require('./scripts/lib/catalog-scale.cjs').plan([...c,p]);
 require('assert/strict').equal(plan.cycle69.baselineLanguagePairOwners,12446);
 require('assert/strict').equal(plan.publication.newProductOwners.length,1);
 `;
 const r=spawnSync(process.execPath,['-e',script],{cwd:path.join(__dirname,'../..'),encoding:'utf8',timeout:60000});assert.equal(r.status,0,r.stderr);
});
test('missing historical source records fail closed despite the frozen owner ledger',()=>{
 const {spawnSync}=require('node:child_process');
 const script=`
 const fs=require('fs'),original=fs.readFileSync,baseline=require('./scripts/data/published-owner-baseline.json'),target=baseline.sourceOwners[0].route;
 fs.readFileSync=function(file,...args){const value=original.call(this,file,...args);if(/assets\\/spanish-seo\\/[a-f0-9]{2}\\.json$/.test(String(file))){const records=JSON.parse(value);for(const [key,r] of Object.entries(records))if(r.englishPath===target)delete records[key];return JSON.stringify(records);}return value;};
 require('assert/strict').throws(()=>require('./scripts/lib/published-owner-growth.cjs').sourceOwners(69),/Missing historical source owner/);
 `;
 const r=spawnSync(process.execPath,['-e',script],{cwd:path.join(__dirname,'../..'),encoding:'utf8',timeout:60000});assert.equal(r.status,0,r.stderr);
});
