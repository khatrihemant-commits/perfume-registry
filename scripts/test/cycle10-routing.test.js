'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createWorker}=require('../audit-route-rendering.cjs');
const base='https://www.perfumeregistry.com';
test('apex mutation redirects preserve method/body with 308 and policies redirect once',async()=>{
 const worker=createWorker();try{
  for(const method of ['POST','PUT','PATCH','DELETE']){const r=await worker.dispatchFetch('https://perfumeregistry.com/api/video?id=123',{method,body:'body',redirect:'manual'});assert.equal(r.status,308);assert.equal(r.headers.get('location'),base+'/api/video?id=123');}
  for(const [from,to]of [['/pages/shipping-returns','/shipping-and-returns'],['/pages/terms-of-services','/terms']]){const r=await worker.dispatchFetch(base+from+'?ref=test',{redirect:'manual'});assert.equal(r.status,301);assert.equal(r.headers.get('location'),base+to+'?ref=test');assert.equal((await worker.dispatchFetch(base+to)).status,200);}
 }finally{await worker.dispose();}
});
test('catalog aliases never return HTML and missing video is empty non-indexable content',async()=>{
 const worker=createWorker();try{
  const alias=await worker.dispatchFetch(base+'/assets/catalog.json',{redirect:'manual'});assert.equal(alias.status,301);assert.equal(alias.headers.get('location'),base+'/products.json');
  const catalog=await worker.dispatchFetch(base+'/products.json');assert.equal(catalog.status,200);assert.match(catalog.headers.get('content-type'),/json/);assert.match(catalog.headers.get('x-robots-tag'),/noindex/);assert.deepEqual(await catalog.json(),require('../../products.json'),'Canonical JSON must return the complete current catalog, not a stale snapshot');
  for(const method of ['GET','HEAD']){const r=await worker.dispatchFetch(base+'/api/video?id=missing',{method});assert.equal(r.status,204);assert.match(r.headers.get('x-robots-tag'),/noindex/);assert.equal(await r.text(),'');}
 }finally{await worker.dispose();}
});
