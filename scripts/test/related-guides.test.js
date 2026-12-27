'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const {relatedGuides}=require('../lib/related-guides.cjs');
const {load,render,slugs}=require('../generate-citation-guides.cjs');
test('related links prefer shared SKU evidence, exclude unrelated/withdrawn/self and deduplicate',()=>{
 const g={slug:'rose',title:'Rose guide',featuredSkus:['1']};
 const library={rose:g,match:{slug:'match',title:'Another title',featuredSkus:[1]},topic:{slug:'topic',title:'Rose scents'},unrelated:{slug:'unrelated',title:'Winter woods'},withdrawn:{slug:'withdrawn',title:'Rose guide',editorialWithdrawn:true}};
 assert.deepEqual(relatedGuides(g,library,Object.keys(library).concat('match')).map(g=>g.slug),['match','topic']);
});
test('related lists are deterministic, bounded and do not pad with irrelevant links',()=>{
 const g={slug:'source',title:'Vanilla'};
 const library=Object.fromEntries(Array.from({length:20},(_,i)=>['g'+i,{slug:'g'+i,title:'Vanilla '+i}]));
 assert.equal(relatedGuides(g,library,Object.keys(library)).length,6);
 assert.deepEqual(relatedGuides(g,library,Object.keys(library)),relatedGuides(g,library,Object.keys(library).reverse()));
 assert.deepEqual(relatedGuides({slug:'none',title:'UniqueTopic'},library,Object.keys(library)),[]);
});
test('every generated related link targets a known audited non-withdrawn guide; directory links preserve discovery',()=>{
 const library=load();
 for(const g of Object.values(library)){
  const selected=relatedGuides(g,library,slugs);
  assert.ok(selected.length<=6,g.slug);
  for(const other of selected){assert.ok(slugs.includes(other.slug));assert.notEqual(other.slug,g.slug);assert.ok(!other.editorialWithdrawn);}
 }
 const g=library['best-beginner-fragrances-for-men'];
 const dom=new JSDOM(render(g,[]));
 try{
  const nav=dom.window.document.querySelector('nav[aria-label="Related audited guides"]');
  assert.ok(nav.querySelectorAll('a').length<=8);
  assert.ok(nav.querySelector('a[href="/guides"]'));
  assert.ok(nav.querySelector('a[href="/catalog/page/1"]'));
 }finally{dom.window.close();}
});

test('historical related-guide targets remain ordered, audited and fail closed when an owner disappears',()=>{
 const fs=require('node:fs'),crypto=require('node:crypto'),file='scripts/data/historical-related-guide-owners.json',raw=fs.readFileSync(file),baseline=JSON.parse(raw),pins=require('../../deliverables/buyer-roadmap-pairs-61-65/retention.json').files,library=load();
 assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),'8c59c022f0979c88efc5d95e8514c630c30f47df413fded4e4f3a10dd84aec69');assert.equal(baseline.sourceCommit,'e6d83a0ff91f0b657f7aeb1d6773b2ad9fb0516a');assert.equal(Object.keys(baseline.owners).length,71);
 for(const [slug,row] of Object.entries(baseline.owners)){assert.equal(row.historicalSHA256,pins['guide-content/'+slug+'.html']);assert.deepEqual(relatedGuides(library[slug],library,slugs).map(g=>g.slug),row.slugs);assert.equal(new Set(row.slugs).size,row.slugs.length);assert.ok(row.slugs.length<=6);if(row.slugs.length)assert.throws(()=>relatedGuides(library[slug],library,slugs.filter(s=>s!==row.slugs[0])),/no longer an eligible audited target/);}
});

test('historical shopping links remain ordered only while every category and brand has featured SKU evidence',()=>{
 const fs=require('node:fs'),crypto=require('node:crypto'),vm=require('node:vm'),raw=fs.readFileSync('scripts/data/historical-shopping-guide-links.json'),data=JSON.parse(raw),pins=require('../../deliverables/buyer-roadmap-pairs-61-65/retention.json').files,catalog=require('../../products.json'),library=load(),context={window:{},document:{getElementById:()=>null,addEventListener(){}}};vm.runInNewContext(fs.readFileSync(require('../lib/catalog-build-config.cjs').configPath(process.cwd()),'utf8'),context);const links=require('../lib/guide-shopping-links.cjs').shoppingLinks;
 assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),'5eb447affe2950991a8da852d0f9350f89abf0d74bf1551d0858aff33275fc9d');assert.equal(Object.keys(data.owners).length,5);for(const [slug,row]of Object.entries(data.owners)){assert.equal(row.historicalSHA256,pins['guide-content/'+slug+'.html']);assert.deepEqual(links(library[slug],catalog,context.window.BRAND_HUBS,{}),row.links);assert.deepEqual(links(library[slug],[],context.window.BRAND_HUBS,{}),[]);}
});
