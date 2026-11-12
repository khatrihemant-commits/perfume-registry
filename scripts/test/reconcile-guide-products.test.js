'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm');
const {reconcile,generate}=require('../reconcile-guide-products.cjs'),catalog=require('../../products.json');
const guides=require('../generate-citation-guides.cjs'),{record}=require('../sync-guide-translations.cjs');
test('supplier removal retires Afnan and Tom Ford purchase references without changing editorial content',()=>{
 const deleted=new Set(['538121','526215']),updated=catalog.filter(p=>!deleted.has(String(p.id)));
 for(const slug of ['afnan-perfume-questions-and-buying-guide','tom-ford-perfume-scents-value-and-buying-guide']){
  const original=JSON.parse(JSON.stringify(guides.load()[slug])),result=reconcile('const g='+JSON.stringify(original),updated),c={};vm.runInNewContext(result.text+';globalThis.g=g;',c);const g=JSON.parse(JSON.stringify(c.g));
  assert.deepEqual(g.featuredSkus,original.featuredSkus.filter(id=>!deleted.has(id)));
  const copy={...g,featuredSkus:original.featuredSkus};assert.deepEqual(copy,original);
  const en=guides.render(g,updated),es=record(g).html;
  for(const id of deleted){const p=catalog.find(p=>String(p.id)===id);if(p){assert.ok(!en.includes('/products/'+p.slug));assert.ok(!es.includes('/es/productos/'+p.slug));}}
  for(const id of g.featuredSkus){const p=updated.find(p=>String(p.id)===id);assert.ok(p);assert.ok(en.includes('/products/'+p.slug));assert.ok(es.includes('/es/productos/'+p.slug));}
  assert.equal(reconcile(result.text,updated).text,result.text);
 }
});
test('reconciliation handles complete product retirement, rejects empty catalog, and persists source changes idempotently',()=>{
 const source='window.GUIDES_DATA_RAW={x:{featuredSkus:["retired"],publishDate:"2024-01-01",intro:["Keep this prose."]}};';
 assert.throws(()=>reconcile(source,[]),/empty catalog/);
 const result=reconcile(source,[{id:'different'}]);assert.deepEqual(result.removed,['retired']);assert.ok(result.text.includes('featuredSkus:[]'));assert.ok(result.text.includes('Keep this prose.'));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'guide-reconcile-'));try{fs.mkdirSync(path.join(dir,'assets'));for(const name of ['config.js','view.js'])fs.writeFileSync(path.join(dir,'assets',name),source);fs.writeFileSync(path.join(dir,'products.json'),JSON.stringify([{id:'different'}]));const report=generate(dir);assert.deepEqual(report['assets/config.js'],['retired']);assert.deepEqual(report['assets/view.js'],['retired']);assert.deepEqual(generate(dir)['assets/config.js'],[]);}finally{fs.rmSync(dir,{recursive:true,force:true});}
});
