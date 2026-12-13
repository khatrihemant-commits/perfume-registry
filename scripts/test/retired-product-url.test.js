'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createWorker}=require('../audit-route-rendering.cjs');
const catalog=require('../../products.json');
const active=catalog.some(p=>String(p.id)==='574338');
const old='risala-risala-zenith-ayla-by-risala-3-4-oz',current='risala-zenith-ayla-eau-de-parfum-spray-3-4-oz';
test('verified Risala www alias resolves by identity after apex host normalization',async()=>{
 const mf=createWorker();try{for(const prefix of ['/products/','/es/productos/','/es/products/'])for(const host of ['www.perfumeregistry.com','perfumeregistry.com'])for(const method of ['GET','HEAD'])for(const suffix of ['','/','?srsltid=example','/?srsltid=example']){
  const r=await mf.dispatchFetch('https://'+host+prefix+old+suffix,{method,redirect:'manual'});if(host==='perfumeregistry.com'){assert.equal(r.status,301);assert.equal(r.headers.get('location'),'https://www.perfumeregistry.com'+prefix+old+suffix);continue;}assert.equal(r.status,active?301:404);if(!active){assert.equal(r.headers.get('location'),null);continue;}const target='https://www.perfumeregistry.com'+(prefix==='/products/'?prefix:'/es/productos/')+current;assert.equal(r.headers.get('location'),target);assert.equal(await r.text(),'');assert.equal(r.headers.get('cache-control'),'no-store');
 }
 if(active)for(const prefix of ['/products/','/es/productos/']){const url='https://www.perfumeregistry.com'+prefix+current;const r=await mf.dispatchFetch(url,{redirect:'manual'});assert.equal(r.status,200);const html=await r.text();const dom=new (require('jsdom').JSDOM)(html);try{assert.equal(dom.window.document.querySelector('link[rel=canonical]').href,url);}finally{dom.window.close();}assert.ok(html.includes('Risala'));}
 const missing=await mf.dispatchFetch('https://www.perfumeregistry.com/products/unrelated-missing-product',{redirect:'manual'});assert.equal(missing.status,404);
 }finally{await mf.dispose();}
});
test('retired product lookup follows stable SKU, fails closed on missing catalog/product, and rejects unsafe slugs',async()=>{
 for(const [products,status,target]of [[[{id:'574338',slug:'future-verified-name'}],301,'future-verified-name'],[[],404],[[{id:'other',slug:current}],404],[[{id:'574338',slug:'../checkout'}],503],[null,503]]){
  const mf=createWorker(req=>new URL(req.url).pathname.startsWith('/assets/pdp-depth/')?Response.json({version:54,records:{}}):new URL(req.url).pathname==='/assets/product-url-aliases.json'?Response.json({version:1,aliases:{[old]:'574338'}}):new URL(req.url).pathname==='/products.json'?(products===null?new Response('Unavailable',{status:503}):Response.json(products)):new Response('Not found',{status:404}));
  try{const r=await mf.dispatchFetch('https://www.perfumeregistry.com/products/'+old+'?srsltid=example',{redirect:'manual'});assert.equal(r.status,status);if(target)assert.equal(r.headers.get('location'),'https://www.perfumeregistry.com/products/'+target);else assert.equal(r.headers.get('location'),null);}finally{await mf.dispose();}
 }
});
