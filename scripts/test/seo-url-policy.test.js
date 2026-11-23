'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const {createWorker}=require('../audit-route-rendering.cjs');
const origin='https://www.perfumeregistry.com';
const product=require('../../products.json')[0];
const guide='hermes-perfume-terre-h24-barenia-buying-guide';
test('known English slash routes redirect once preserving query and final canonical; unknowns remain 404',async()=>{
 const mf=createWorker();
 try {
  for(const route of ['/about-us','/shop','/brand/dior','/shop/mens-cologne','/products/'+product.slug]) {
   for(const query of ['', '?sort=price'])for(const method of ['GET','HEAD']) {
    const r=await mf.dispatchFetch(origin+route+'/'+query,{method,redirect:'manual'});
    assert.equal(r.status,301,route);assert.equal(r.headers.get('location'),origin+route+query);
    const final=await mf.dispatchFetch(r.headers.get('location'),{method,redirect:'manual'});
    assert.equal(final.status,200,route);
    if(method==='HEAD')assert.equal(await final.text(),'');
    else {
     const dom=new JSDOM(await final.text());
     try{assert.equal(dom.window.document.querySelector('link[rel=canonical]').href,origin+route);}finally{dom.window.close();}
    }
   }
  }
  for(const route of ['/unknown/','/products/unknown/','/brand/unknown/','/shop/unknown/'])assert.equal((await mf.dispatchFetch(origin+route,{redirect:'manual'})).status,404,route);
 } finally {await mf.dispose();}
});
test('guide query variants expose noindex in response headers and initial meta while clean guide stays indexable',async()=>{
 const mf=createWorker();
 try {
  for(const query of ['', '?sort=price','?page=2','?utm_source=test'])for(const method of ['GET','HEAD']) {
   const r=await mf.dispatchFetch(origin+'/guides/'+guide+query,{method,redirect:'manual'});
   assert.equal(r.status,200);assert.equal(r.headers.get('x-robots-tag'),query?'noindex, follow':'index, follow');
   if(method==='HEAD')assert.equal(await r.text(),'');
   else {
    const dom=new JSDOM(await r.text());
    try {
     assert.equal(dom.window.document.querySelector('link[rel=canonical]').href,origin+'/guides/'+guide);
     assert.match(dom.window.document.querySelector('meta[name=robots]').content,query?/noindex/:/^index/);
    }finally{dom.window.close();}
   }
  }
  const slash=await mf.dispatchFetch(origin+'/guides/'+guide+'/?page=2',{redirect:'manual'});
  assert.equal(slash.status,301);assert.equal(slash.headers.get('location'),origin+'/guides/'+guide+'?page=2');
 } finally {await mf.dispose();}
});
