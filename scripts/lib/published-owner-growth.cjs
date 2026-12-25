'use strict';
// Historical intent evidence is immutable; additions get navigation, not automatic intent admission.
const assert=require('node:assert/strict'),ledger=require('../data/published-membership.json'),baseline=require('../data/published-owner-baseline.json');
const {eligible,family}=require('../../assets/pdp-comparison.js'),unit=require('../../assets/product-unit-value.js'),seg=require('./catalog-segments.cjs'),{retailPrice}=require('../../assets/catalog-policy.js');
const {withPublishedMembership,rebindPublished}=require('./published-membership.cjs');
const facts=require('../data/published-planning-facts.json');
assert.equal(require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync(require('node:path').join(__dirname,'../data/published-planning-facts.json'))).digest('hex'),'154588aa25b390856142aeda4f9fe3dfb25860df89e91901f6c2e6119130de6f','Historical planning facts changed; explicit review required');
assert.equal(facts.catalogSha256,baseline.catalogSha256);
const planningCatalog=facts.rows.map(row=>Object.freeze(Object.fromEntries(facts.fields.map((key,i)=>[key,row[i]]))));
assert.equal(planningCatalog.length,Object.keys(ledger.identities).length);
for(const p of planningCatalog)assert.equal(p.slug,ledger.identities[String(p.id)]?.slug,'Planning identity mismatch');
// Immutable reviewed evidence, never regenerated from the incoming supplier catalog.
assert.equal(require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync(require('node:path').join(__dirname,'../data/published-owner-baseline.json'))).digest('hex'),'86a23aba2279007eab80ed8eb2e1d8f66e4fd2c7b611c5b1bc11c89d6814ed16','Published owner evidence changed; explicit review required');
assert.equal(baseline.version,1);assert.equal(baseline.source,'33ca4b8cba7d5d6196d2408463811436dad635d2');assert.equal(baseline.pages.length,598);
const norm=s=>String(s||'').normalize('NFKC').trim().toLowerCase();
let verifiedSources=false;
function sourceOwners(cycle){
 if(!verifiedSources){
  const fs=require('node:fs'),path=require('node:path'),routes=new Set();
  for(let i=0;i<256;i++)for(const [key,r]of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname,'../../assets/spanish-seo',i.toString(16).padStart(2,'0')+'.json'))))){
   if(!r.index||key!==r.spanishPath)continue;routes.add(r.englishPath);
   if(r.schema?.['@type']==='Product'&&ledger.identities[String(r.schema.sku)])assert.equal(r.englishPath,'/products/'+ledger.identities[String(r.schema.sku)].slug,'Published source PDP identity drift');
  }
  const retiredRoutes=new Set(require('../data/retired-guide-routes.json').flatMap(r=>[r.en,r.es]));
  for(const record of baseline.sourceOwners)assert.ok(routes.has(record.route)||retiredRoutes.has(record.route),'Missing historical source owner: '+record.route);
  verifiedSources=true;
 }
 return baseline.sourceOwners.filter(r=>cycle!==68||!r.skip68);
}
function validateHistorical(plan){
 assert.equal(plan.pages.length,598,'All 598 published scale pages must survive');
 const pages=new Map(plan.pages.map(p=>[p.en,p]));assert.equal(pages.size,598,'Duplicate historical owner');
 for(const saved of baseline.pages){const page=pages.get(saved.en);assert.ok(page,'Missing historical route: '+saved.en);assert.equal(page.es,saved.es,'Historical Spanish route changed');assert.deepEqual(page.items.map(p=>String(p.id)).sort(),[...saved.ids].sort(),'Historical membership drift: '+saved.en);}
}
function planWithGrowth(catalog,compute){
 const ids=new Set(),slugs=new Set(),current=new Map(),historical=[],added=[];
 for(const p of catalog){const id=String(p.id||'');assert.ok(id&&id===id.trim()&&typeof p.slug==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug),'Invalid catalog identity');assert.ok(!ids.has(id)&&!slugs.has(p.slug),'Duplicate catalog identity');ids.add(id);slugs.add(p.slug);current.set(id,p);
  const saved=ledger.identities[id];
  if(saved){assert.equal(p.slug,saved.slug,'Historical identity renamed: '+id);historical.push(p);}
  else {
   // A post-review product can leave the supplier feed. Keep its URL and directory parent, but only as unavailable.
   if(p.catalog_status==='missing_from_supplier')assert.ok(p.orderable===false&&p.in_stock===false&&p.availability==='out_of_stock','Retained record must remain unavailable: '+id);
   assert.ok(Number.isFinite(Number(p.price))&&Number(p.price)>0,'Invalid new-product price: '+id);added.push(p);}
 }
 for(const id of Object.keys(ledger.identities))assert.ok(current.has(id),'Missing published identity: '+id);
 // Existing cohort minimums, exact counts, Jaccard and approved-ID assertions still execute.
 // Validate retained flags, but never use current prices/stock to re-review historical counts.
 withPublishedMembership(historical,()=>null);
 for(const p of historical)assert.ok(Number.isFinite(Number(p.price))&&Number(p.price)>0,'Invalid current price: '+p.id);
 const reviewed=compute(planningCatalog);validateHistorical(reviewed);
 const plan=rebindPublished(reviewed,new Map(planningCatalog.map(p=>[p,current.get(String(p.id))])));validateHistorical(plan);
 const collections=require('./current-collection.cjs');
 for(const page of plan.pages){page.currentItems=page.items.filter(p=>collections.qualifies(page,p));page.referenceItems=page.items.filter(p=>!page.currentItems.includes(p));}
 // Peer indexes must reflect today's attributes and stock, never the historical planning inputs.
 for(const key of ['brands','families','byConcentration','valueBands'])plan[key]=new Map();
 const historicalRoutes=new Set([...baseline.sourceOwners.map(r=>r.route),...plan.pages.flatMap(p=>[p.en,p.es])]);
 for(const p of added)assert.ok(!historicalRoutes.has('/products/'+p.slug),'New PDP collides with historical owner');
 const additions=[...added].sort((a,b)=>String(a.id).localeCompare(String(b.id))),directories=[];
 // Stable ID ranges (or hash prefixes for nonnumeric IDs), never array offsets.
 // Inserting an earlier SKU cannot move an already assigned PDP to another parent.
 const groups=new Map();
 for(const p of additions){const id=String(p.id),group=/^[0-9]+$/.test(id)?'n'+(BigInt(id)/100n):'h'+require('node:crypto').createHash('sha256').update(id).digest('hex').slice(0,2);const items=groups.get(group)||[];items.push(p);groups.set(group,items);}
 for(const [group,items]of [...groups].sort(([a],[b])=>a.localeCompare(b))){const key='scale-new-products-'+group;
  const page={key,en:'/discover/'+key,es:'/es/descubrir/'+key,titleEn:'Additional catalog listings — group '+group,titleEs:'Fichas adicionales del catálogo — grupo '+group,kind:'catalog',items};
  assert.ok(!historicalRoutes.has(page.en)&&!historicalRoutes.has(page.es),'New directory collides with historical owner');directories.push(page);
 }
 // No additions participate in reviewed intent cohorts: no overlap/admission rule is relaxed.
 for(const page of directories)for(const p of page.items){assert.ok(!ledger.identities[String(p.id)],'Historical item in additions directory');plan.byProduct.set(String(p.id),page);}
 const push=(map,key,p)=>{if(key==null)return;const values=map.get(key)||[];map.set(key,values.includes(p)?values:[...values,p]);};
 plan.products=[...plan.products];
 for(const p of additions.filter(eligible))plan.products.push(p);
 for(const p of catalog.filter(eligible)){const concentration=seg.concentration(p),facts=unit.facts(p,retailPrice(p.price));
  push(plan.brands,norm(p.brand),p);push(plan.families,family(p),p);push(plan.byConcentration,concentration,p);if(facts)push(plan.valueBands,concentration+'|'+Math.floor(Math.log2(facts.perOunce)),p);
 }
 plan.pages.push(...directories);plan.buckets.push(...directories);
 validateHistorical({...plan,pages:plan.pages.slice(0,598)});
 const parents=new Set(plan.pages.flatMap(p=>[p.en,p.es]));
 for(const p of additions){const parent=plan.byProduct.get(String(p.id));assert.ok(parent&&parent.items.includes(p)&&parents.has(parent.en)&&parents.has(parent.es),'New product lacks bilingual parent');}
 plan.publication={historicalScalePages:598,historicalCycle69Owners:plan.cycle69.baselineLanguagePairOwners,newProductOwners:additions.map(p=>({id:String(p.id),en:'/products/'+p.slug,es:'/es/productos/'+p.slug,parentEn:plan.byProduct.get(String(p.id)).en,parentEs:plan.byProduct.get(String(p.id)).es})),newDirectoryOwners:directories.map(p=>({en:p.en,es:p.es,ids:p.items.map(p=>String(p.id))})),liveMembershipChanges:plan.pages.filter(p=>p.referenceItems?.length).map(p=>({en:p.en,historical:p.items.length,current:p.currentItems.length,referenceIDs:p.referenceItems.map(p=>String(p.id))})),newIntentCohorts:[],intentAdmission:'deferred-pending-reviewed-evidence'};
 return plan;
}
module.exports={sourceOwners,planWithGrowth,validateHistorical};
