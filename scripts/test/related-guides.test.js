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
