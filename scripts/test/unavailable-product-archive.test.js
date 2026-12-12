'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const {createWorker,assets}=require('../audit-route-rendering.cjs');
const catalog=require('../../products.json');
const slug='maison-alhambra-b-a-d-homme-eau-de-parfum-spray-3-4-oz';
const alias='maison-alhambra-b-a-d-homme-by-maison-alhambra-3-4-oz';
const origin='https://www.perfumeregistry.com';
// These tests exercise catalog fallback. A removed SKU must also be absent
// from prepared shards AND the alias/archive registry, not only catalog JSON.
function worker(products,fallback=assets){return createWorker(req=>{
 const path=new URL(req.url).pathname;
 if(path.startsWith('/assets/pdp-depth/'))return Response.json({version:54,records:{}});
 if(path==='/products.json')return products===null?new Response('Unavailable',{status:503}):Response.json(products);
 if(path==='/assets/product-url-aliases.json')return Response.json({
  version:1,aliases:{[slug]:'562425',[alias]:'562425'},
  archives:products?.some(p=>String(p.id)==='562425')?{}:{'562425':'archived-sku-562425'},ambiguous:{}
 });
 return fallback(req);
});}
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
test('prepared current SKU and catalog-only archive fixtures are separate coherent snapshots',async()=>{
 // Reproduce why overriding only products.json is insufficient after a SKU returns:
 // the approved prepared-PDP fast path is authoritative for its own snapshot.
 const p={id:'562425',slug},seen=[];
 const mf=createWorker(req=>{
  const path=new URL(req.url).pathname;seen.push(path);
  if(path.startsWith('/assets/pdp-depth/'))return Response.json({version:54,records:{[slug]:{product:p,choices:{en:'',es:''},related:[]}}});
  if(path==='/products.json')return Response.json([]);
  return assets(req);
 });
 try{for(const prefix of ['/products/','/es/productos/'])for(const method of ['GET','HEAD']){
  const r=await mf.dispatchFetch(origin+prefix+slug+'/?utm_source=old',{method,redirect:'manual'});
  assert.equal(r.status,301);assert.equal(r.headers.get('location'),origin+prefix+slug+'?utm_source=old');assert.equal(await r.text(),'');
 }assert.ok(seen.some(p=>p.startsWith('/assets/pdp-depth/')));assert.ok(!seen.includes('/products.json'));
 }finally{await mf.dispose();}
 const archived=worker([]);
 try{for(const prefix of ['/products/','/es/productos/'])for(const method of ['GET','HEAD']){
  const r=await archived.dispatchFetch(origin+prefix+slug+'/?utm_source=old',{method,redirect:'manual'});
  assert.equal(r.status,301);assert.equal(r.headers.get('location'),origin+prefix+slug);assert.equal(await r.text(),'');
 }}finally{await archived.dispose();}
});
test('archive fixture is independent of whether the built registry considered the SKU active or missing',async()=>{
 for(const builtArchives of [{},{'562425':'archived-sku-562425'}]){
  let registryFetches=0;
  const fallback=req=>{
   if(new URL(req.url).pathname==='/assets/product-url-aliases.json'){registryFetches++;return Response.json({version:1,aliases:{[alias]:'562425'},archives:builtArchives,ambiguous:{}});}
   return assets(req);
  };
  const mf=worker([],fallback);
  try{for(const prefix of ['/products/','/es/productos/'])for(const method of ['GET','HEAD']){
   const response=await mf.dispatchFetch(origin+prefix+'562425',{method,redirect:'manual'});
   assert.equal(response.status,301);assert.equal(response.headers.get('location'),origin+prefix+'archived-sku-562425');assert.equal(await response.text(),'');
   const page=await mf.dispatchFetch(response.headers.get('location'),{method,redirect:'manual'});assert.equal(page.status,200);
   const html=await page.text();if(method==='HEAD')assert.equal(html,'');else{assert.match(html,/Archived|archivad/i);assert.doesNotMatch(html,/<form|<button|"offers"|\$/);}
   const unknown=await mf.dispatchFetch(origin+prefix+'999999999',{method,redirect:'manual'});assert.equal(unknown.status,404);
  }assert.equal(registryFetches,0,'Fixture registry must not depend on current generated assets');
  }finally{await mf.dispose();}
  const active=worker([{id:'562425',slug:'verified-new-slug'}],fallback);
  try{const response=await active.dispatchFetch(origin+'/products/562425',{redirect:'manual'});assert.equal(response.status,301);assert.equal(response.headers.get('location'),origin+'/products/verified-new-slug');assert.equal(registryFetches,0);}finally{await active.dispose();}
 }
});
