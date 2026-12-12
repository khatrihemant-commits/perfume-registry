'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const c=require('../../products.json'),ledger=require('../data/published-membership.json'),{eligible}=require('../../assets/pdp-comparison.js'),{withPublishedMembership}=require('../lib/published-membership.cjs');
const ids=require('../data/controlled-absent-test-ids.json'),absent=new Set(ids),rows=c.map(p=>absent.has(String(p.id))?{...p,catalog_status:'missing_from_supplier',availability:'out_of_stock',orderable:false,in_stock:false}:p);
test('publication boundary restores exact baseline page memberships, not purchase eligibility',()=>{
 const lib=require('../lib/catalog-scale.cjs'),base=lib.plan(c),actual=lib.plan(rows),normalize=plan=>plan.pages.map(p=>[p.en,p.es,p.items.map(x=>String(x.id)).sort()]);
 assert.equal(actual.cycle69.baselineLanguagePairOwners,12446);assert.equal(actual.pages.length,598);assert.deepEqual(normalize(actual),normalize(base));
 assert.equal(actual.products.length,11448);assert.equal(actual.products.filter(p=>p.catalog_status==='missing_from_supplier').length,579);
 assert.ok(actual.products.every(p=>rows.includes(p)));assert.ok(actual.products.filter(p=>absent.has(String(p.id))).every(p=>!eligible(p)));
 assert.equal(lib.plan(rows),actual);assert.equal(ledger.source,'eeffb3545fbcf45eb5ee3336c8e432a74c853fdc:products.json');
});
test('graph rebinding preserves active/missing originals and Map/Set indexes without mutation',()=>{
 const source=rows.find(p=>absent.has(String(p.id))),active=c.find(p=>!absent.has(String(p.id))),before=JSON.stringify(source);
 const r=withPublishedMembership([active,source],v=>({items:v,index:new Map([[v[0],new Set(v)],[v[1],new Set(v)]])}));
 assert.equal(r.items[0],active);assert.equal(r.items[1],source);assert.ok(r.index.get(source).has(active));assert.ok(r.index.get(active).has(source));assert.equal(JSON.stringify(source),before);assert.equal(eligible(source),false);
});
test('unreviewed identity/renames/flags fail closed; ordinary out-of-stock rows never projected',()=>{
 const p=rows.find(p=>absent.has(String(p.id)));
 for(const row of [{...p,id:'unknown'},{...p,slug:'renamed'},{...p,orderable:true}])assert.throws(()=>withPublishedMembership([row],x=>x));
 const ordinary={...p,catalog_status:'active_feed'};withPublishedMembership([ordinary],v=>{assert.equal(v[0],ordinary);assert.equal(eligible(v[0]),false);return v;});
});
test('retained collection copy is truthful in EN/ES and peer links keep purchase gate',()=>{
 const lib=require('../lib/catalog-scale.cjs'),plan=lib.plan(rows),p=plan.pages.find(p=>p.items.some(x=>absent.has(String(x.id)))),render=require('../generate-catalog-hubs.cjs').render;
 for(const es of [false,true]){const html=render(p,es,plan.pages);assert.match(html,es?/agotadas y no disponibles para pedir/:/out-of-stock records that cannot be ordered/);assert.ok(html.includes('https://www.perfumeregistry.com'+(es?p.es:p.en)));}
 assert.match(fs.readFileSync(path.join(__dirname,'../generate-pdp-depth.cjs'),'utf8'),/!comparison\.eligible\(x\)/);
});
