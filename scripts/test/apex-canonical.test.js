'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createWorker}=require('../audit-route-rendering.cjs');
const www='https://www.perfumeregistry.com';
test('Cycle 21: apex entry 301 preserves path/query before any asset or route lookup',async()=>{
 let assetCalls=0;
 const mf=createWorker(()=>{assetCalls++;throw new Error('Apex must not access assets');});
 try {
  for(const path of ['/','/?utm_source=test','/guides/top-office-fragrances/?page=2','/brand/montblanc/','/products/573973/?srsltid=test','/es/products/574338','/unknown?x=1','/assets/app.js','/api/video?id=123','/sitemap.xml'])
   for(const method of ['GET','HEAD','POST','PUT','PATCH','DELETE','OPTIONS']) {
    const r=await mf.dispatchFetch('https://perfumeregistry.com'+path,{method,redirect:'manual'});
    assert.equal(r.status,301,method+' '+path);
    assert.equal(r.headers.get('location'),www+path,path);
    assert.equal(await r.text(),'');
   }
  assert.equal(assetCalls,0);
 }finally{await mf.dispose();}
});
test('Cycle 21: fetch entry works with no environment and does not redirect www or other hosts',async()=>{
 const fs=require('node:fs'),vm=require('node:vm');
 const source=fs.readFileSync(require('node:path').join(__dirname,'../../_worker.js'),'utf8');
 const entry=source.slice(source.indexOf('  async fetch(request, env, ctx) {')+'  async fetch(request, env, ctx) {'.length,source.indexOf('    const path = urlAtEntry.pathname;'));
 const run=vm.runInNewContext('(async function(request){'+entry+'return null;})',{URL,Response});
 const r=await run(new Request('https://perfumeregistry.com/a%20b/?x=1&x=2'));
 assert.equal(r.status,301);assert.equal(r.headers.get('location'),www+'/a%20b/?x=1&x=2');
 for(const host of ['www.perfumeregistry.com','preview.example','perfumeregistry.com.example'])assert.equal(await run(new Request('https://'+host+'/')),null);
});
