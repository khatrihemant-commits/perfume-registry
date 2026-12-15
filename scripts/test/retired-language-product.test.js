'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createWorker}=require('../audit-route-rendering.cjs');
const origin='https://www.perfumeregistry.com';
test('German and French duplicates redirect only to an exact active English product',async()=>{
 const mf=createWorker();try{
 for(const id of ['565499','425072']){
  const p=require('../../products.json').find(p=>String(p.id)===id);assert.ok(p);
  for(const lang of ['de','fr'])for(const token of [p.slug,id])for(const method of ['GET','HEAD']){
   const r=await mf.dispatchFetch(origin+'/'+lang+'/products/'+token+'/?utm_source=qa',{method,redirect:'manual'});
   assert.equal(r.status,301);assert.equal(r.headers.get('location'),origin+'/products/'+p.slug);assert.equal(await r.text(),'');
  }
  const r=await mf.dispatchFetch(origin+'/products/'+p.slug,{redirect:'manual'});assert.equal(r.status,200);assert.doesNotMatch(r.headers.get('x-robots-tag')||'',/noindex/);await r.arrayBuffer();
 }
 for(const lang of ['de','fr']){const r=await mf.dispatchFetch(origin+'/'+lang+'/products/unknown-verified-missing',{redirect:'manual'});assert.equal(r.status,404);assert.equal(r.headers.get('location'),null);}
 }finally{await mf.dispose();}
});
test('legacy languages fail honestly on outages, unsafe catalog slugs and unresolvable aliases',async()=>{
 for(const [products,registry,token,status]of [
  [null,{version:1,aliases:{}},'missing',503],
  [[],null,'missing',503],
  [[],{version:1,aliases:{},archives:{'123':'archived-sku-123'}},'123',404],
  [[{id:'123',slug:'active-exact'}],{version:1,aliases:{old:'123'}},'old',301],
  [[{id:'123',slug:'../checkout'}],{version:1,aliases:{}},'123',503],
  [[{id:'999',slug:'unrelated'}],{version:1,aliases:{old:'123'}},'old',404]
 ]){
  const mf=createWorker(req=>{const p=new URL(req.url).pathname;return p==='/products.json'?(products===null?new Response('',{status:503}):Response.json(products)):p==='/assets/product-url-aliases.json'?(registry===null?new Response('',{status:503}):Response.json(registry)):new Response('',{status:404});});
  try{for(const lang of ['de','fr']){const r=await mf.dispatchFetch(origin+'/'+lang+'/products/'+token,{redirect:'manual'});assert.equal(r.status,status);if(status===301)assert.equal(r.headers.get('location'),origin+'/products/active-exact');else assert.equal(r.headers.get('location'),null);}}
  finally{await mf.dispose();}
 }
});
