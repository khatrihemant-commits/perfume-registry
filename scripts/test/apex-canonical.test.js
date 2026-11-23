'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createWorker}=require('../audit-route-rendering.cjs');
const www='https://www.perfumeregistry.com';
test('apex redirects to www preserving query, combining guide slash/alias normalization; unknown stays unknown',async()=>{
 const mf=createWorker();
 try {
  const guide='/guides/hermes-perfume-terre-h24-barenia-buying-guide';
  for(const [source,target,finalStatus] of [['/','/',200],['/?utm_source=test','/?utm_source=test',200],[guide+'/',guide,200],[guide+'/?page=2',guide+'?page=2',200],['/guides/top-office-fragrances/','/guides/best-beginner-fragrances-for-men',200],['/brand/montblanc/','/brand/mont-blanc',200],['/unknown?x=1','/unknown?x=1',404]])for(const method of ['GET','HEAD']) {
   const r=await mf.dispatchFetch('https://perfumeregistry.com'+source,{method,redirect:'manual'});
   assert.equal(r.status,301,source);assert.equal(r.headers.get('location'),www+target,source);
   assert.equal(await r.text(),'');
   const final=await mf.dispatchFetch(r.headers.get('location'),{method,redirect:'manual'});
   assert.equal(final.status,finalStatus,source);assert.equal(final.headers.get('location'),null,source);
  }
  assert.equal((await mf.dispatchFetch(www+'/',{redirect:'manual'})).status,200);
 }finally{await mf.dispose();}
});
