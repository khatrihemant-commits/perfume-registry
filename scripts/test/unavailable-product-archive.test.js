'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const {createWorker,assets}=require('../audit-route-rendering.cjs');
const catalog=require('../../products.json');
const slug='maison-alhambra-b-a-d-homme-eau-de-parfum-spray-3-4-oz';
const alias='maison-alhambra-b-a-d-homme-by-maison-alhambra-3-4-oz';
const origin='https://www.perfumeregistry.com';
function worker(products){return createWorker(req=>new URL(req.url).pathname==='/products.json'?(products===null?new Response('Unavailable',{status:503}):Response.json(products)):assets(req));}
test('missing exact SKU has bilingual server-rendered archive without checkout, price or offers',async()=>{
 const mf=worker(catalog.filter(p=>String(p.id)!=='562425'));
 try{for(const prefix of ['/products/','/es/productos/']){
  const target=origin+prefix+slug,r=await mf.dispatchFetch(target);
  assert.equal(r.status,200);assert.doesNotMatch(r.headers.get('x-robots-tag')||'',/noindex/);
  const dom=new JSDOM(await r.text());try{
   const d=dom.window.document;
   assert.equal(d.documentElement.lang,prefix==='/products/'?'en':'es');
   assert.equal(d.querySelector('link[rel=canonical]').href,target);
   assert.equal(d.querySelectorAll('h1').length,1);
   assert.equal(d.querySelectorAll('script[src],button,form').length,0);
   assert.doesNotMatch(d.body.textContent,/\$|add to cart|añadir al carrito/i);
   const p=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);
   assert.equal(p.sku,'562425');assert.equal(p.offers,undefined);assert.equal(p.image,undefined);
   assert.match(d.body.textContent,/not available|no está disponible/);
   assert.equal(d.querySelectorAll('link[hreflang]').length,3);
  }finally{dom.window.close();}
  const head=await mf.dispatchFetch(target,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
 }}finally{await mf.dispose();}
});
test('historical archive aliases and locale variants redirect directly, unrelated or numeric missing products stay 404',async()=>{
 const mf=worker(catalog.filter(p=>String(p.id)!=='562425'));
 try{
  for(const prefix of ['/products/','/es/productos/','/es/products/'])for(const host of ['perfumeregistry.com','www.perfumeregistry.com'])for(const name of [alias,slug])for(const method of ['GET','HEAD']){
   const target=origin+(prefix==='/products/'?'/products/':'/es/productos/')+slug;
   const r=await mf.dispatchFetch('https://'+host+prefix+name+'/?utm_source=old',{method,redirect:'manual'});
   assert.equal(r.status,301);assert.equal(r.headers.get('location'),host==='perfumeregistry.com'?origin+prefix+name+'/?utm_source=old':target);
  }
  const numeric=await mf.dispatchFetch(origin+'/products/562425',{redirect:'manual'});assert.equal(numeric.status,301);const archived=await mf.dispatchFetch(numeric.headers.get('location'),{redirect:'manual'});assert.equal(archived.status,200);assert.match(await archived.text(),/Archived|archived/);
  for(const name of [slug+'-tester','unrelated-missing-product']){
   const r=await mf.dispatchFetch(origin+'/products/'+name,{redirect:'manual'});assert.equal(r.status,404);
  }
 }finally{await mf.dispose();}
});
test('archive never masks catalog failure and never replaces a returning active SKU',async()=>{
 for(const products of [null,[{id:'562425',slug:'verified-new-slug'}]]){
  const mf=worker(products);try{
   const r=await mf.dispatchFetch(origin+'/products/'+alias,{redirect:'manual'});
   assert.equal(r.status,products===null?503:301);
   if(products)assert.equal(r.headers.get('location'),origin+'/products/verified-new-slug');
  }finally{await mf.dispose();}
 }
});
