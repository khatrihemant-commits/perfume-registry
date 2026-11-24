'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {availabilityPresentation}=require('../lib/availability-presentation.cjs');
const {item}=require('../sync-feed-prices.cjs');
const {createWorker}=require('../audit-route-rendering.cjs');
const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..');
test('availability presentation follows authorized active-orderable catalog policy; Worker shares exact semantics',()=>{
 const worker=fs.readFileSync(path.join(root,'_worker.js'),'utf8');
 const source=worker.slice(worker.indexOf('function availabilityPresentation('),worker.indexOf('// --- 6. HTMLRewriter'));
 const edge=vm.runInNewContext(source+'\navailabilityPresentation;');
 for(const p of [{},{availability:'unknown'},{availability:'in_stock'},{availability:'out_of_stock'},{availability:'pre_order'},{availability:'backorder'},{in_stock:false},{in_stock:'false'}])for(const es of [true,false]){
  assert.equal(JSON.stringify(edge(p,es)),JSON.stringify(availabilityPresentation(p,es)));
 }
 assert.equal(availabilityPresentation({}).schema,null);
 assert.match(availabilityPresentation({}).text,/not verified/);
 assert.equal(availabilityPresentation({in_stock:false}).schema,'https://schema.org/OutOfStock');
});
test('active orderable stock is included in XML; explicit out of stock is never promoted',()=>{
 const p={id:'test',slug:'test',name:'Test',brand:'Brand',price:10,image:'https://example.com/real.jpg'};
 assert.match(item(p),/<g:availability>in_stock<\/g:availability>/);
 assert.throws(()=>item({...p,orderable:false}),/Missing required merchant field availability/); // Reject incomplete merchant XML; do not invent stock.
 assert.match(item({...p,availability:'out_of_stock'}),/<g:availability>out_of_stock<\/g:availability>/);
});
test('initial EN/ES product responses match authorized listing stock and display a qualification',async()=>{
 const mf=createWorker(),product=require('../../products.json').find(p=>!p.availability&&p.in_stock===undefined&&p.image&&!/noimage/i.test(p.image));
 try{for(const prefix of ['/products/','/es/productos/']){
  const r=await mf.dispatchFetch('https://www.perfumeregistry.com'+prefix+product.slug);assert.equal(r.status,200);
  const dom=new JSDOM(await r.text());try{
   const d=dom.window.document;
   for(const el of d.querySelectorAll('script[type="application/ld+json"]'))for(const p of require('../audit-merchant-schema.cjs').products(JSON.parse(el.textContent))){assert.equal(p.offers?.availability,'https://schema.org/InStock');}
   assert.equal(d.querySelectorAll('#pdAvailability').length,1);
   assert.match(d.querySelector('#pdAvailability').textContent,prefix.startsWith('/es')?/En stock/:/in stock/);
  }finally{dom.window.close();}
 }}finally{await mf.dispose();}
});
test('all legacy browser schema writers preserve explicit states and omit unknown without changing catalog data',()=>{
 for(const file of ['assets/core.js','assets/view.js','assets/app-v2.js']){
  const source=fs.readFileSync(path.join(root,file),'utf8');
  const snippet=source.match(/function\(p\)\{const status=[\s\S]*?\}\)\([nt]\)/)?.[0];
  assert.ok(snippet,file);
  const fn=vm.runInNewContext('('+snippet.slice(0,snippet.lastIndexOf(')('))+')');
  for(const p of [{},{id:'test',slug:'test',price:10},{id:'test',slug:'test',price:10,availability:'out_of_stock'},{in_stock:false},{availability:'in_stock'},{availability:'out_of_stock'},{availability:'pre_order'},{in_stock:'false'}]){
   const before=JSON.stringify(p),actual=fn(p),expected=availabilityPresentation(p).schema;
   assert.equal(actual.availability,expected||undefined,file);assert.equal(JSON.stringify(p),before);
  }
 }
});
