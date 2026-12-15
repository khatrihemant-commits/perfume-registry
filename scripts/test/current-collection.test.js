'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const catalog=require('../../products.json'),{plan,}=require('../lib/catalog-scale.cjs'),defs=require('../lib/cycle69-cohorts.cjs').definitions,{render}=require('../generate-catalog-hubs.cjs'),{eligible}=require('../../assets/pdp-comparison.js');
const d=defs.find(d=>d.expected===146),original=catalog.find(d.test),id=String(original.id);
function changed(record){return catalog.map(p=>String(p.id)===id?{...p,...record}:p);}
function cohort(rows){const p=plan(rows);assert.equal(p.cycle69.baselineLanguagePairOwners,12446);assert.equal(p.pages.length,598);const h=p.pages.find(h=>h.en===d.en);assert.equal(h.items.length,146);assert.equal(p.cycle69.rows.find(r=>r.en===d.en).skuCount,146);return {p,h};}
test('reported 145/146 drift is audited historically and displayed using current prices',()=>{
 const rows=changed({price:60}),{p,h}=cohort(rows);assert.equal(h.currentItems.length,145);assert.deepEqual(h.referenceItems.map(p=>String(p.id)),[id]);assert.equal(h.referenceItems[0],rows.find(p=>String(p.id)===id));
 assert.equal(p.publication.liveMembershipChanges.find(r=>r.en===d.en).current,145);
 for(const es of [false,true]){const doc=new JSDOM(render(h,es,p.pages)).window.document;assert.equal(doc.querySelector('#catalog-listings a[href$="/'+original.slug+'"]'),null);assert.ok(doc.querySelector('[data-historical-references] a[href$="/'+original.slug+'"]'));assert.ok(doc.querySelector('[data-historical-references]').textContent.includes(require('../lib/catalog-segments.cjs').listingPrice(h.referenceItems[0]).toFixed(2)));assert.equal(doc.querySelector('h1').textContent,es?d.titleEs:d.titleEn);
  for(const node of doc.querySelectorAll('script[type="application/ld+json"]'))for(const entry of JSON.parse(node.textContent))if(entry['@type']==='ItemList')assert.ok(entry.itemListElement.every(item=>!item.url.endsWith('/'+original.slug)));
 }
});
test('valid price return restores current qualification without changing published ownership',()=>{
 const {h}=cohort(changed({price:original.price}));assert.equal(h.currentItems.length,146);assert.equal(h.referenceItems.length,0);
});
test('ordinary supplier out-of-stock remains a truthful unavailable listing, never purchase eligible',()=>{
 const rows=changed({catalog_status:'active_feed',availability:'out_of_stock',orderable:false,in_stock:false}),{h}=cohort(rows),row=rows.find(p=>String(p.id)===id);
 assert.equal(h.currentItems.length,146);assert.equal(h.items.find(p=>String(p.id)===id),row);assert.equal(eligible(row),false);assert.match(render(h,false,[]),/out-of-stock/);
});
test('image, brand and gender changes cannot falsely qualify through historical facts',()=>{
 for(const change of [{image:''},{brand:'Different Brand'},{gender:'Men'}]){const {h}=cohort(changed(change));assert.equal(h.currentItems.length,145);assert.equal(h.referenceItems[0].id,original.id);}
});
test('zero-current-match page retains references without Infinity or false matching schema',()=>{
 const ids=new Set(catalog.filter(d.test).map(p=>String(p.id))),rows=catalog.map(p=>ids.has(String(p.id))?{...p,price:60}:p),{h}=cohort(rows);assert.equal(h.currentItems.length,0);assert.equal(h.referenceItems.length,146);
 const detail=require('../lib/long-tail-expansion.cjs').detail(require('../lib/current-collection.cjs').view(h),false);assert.doesNotMatch(detail,/Infinity|NaN/);
 const doc=new JSDOM(render(h,false,[])).window.document;assert.equal(doc.querySelectorAll('#catalog-listings li').length,0);assert.equal(doc.querySelectorAll('[data-historical-references] li').length,146);
});
test('invalid current prices still fail closed; historical prices never repair live data',()=>{
 for(const price of [0,-1,NaN,Infinity])assert.throws(()=>plan(changed({price})),/Invalid current price/);
});
test('all unchanged baseline pages have exactly the same current qualifying membership',()=>{
 const p=plan(catalog);for(const h of p.pages){assert.deepEqual(h.currentItems,h.items,h.key);assert.equal(h.referenceItems.length,0);}assert.equal(p.publication.liveMembershipChanges.length,0);
});
