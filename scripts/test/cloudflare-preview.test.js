'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{Miniflare}=require('miniflare');
test('website preview serves assets with noindex and blocks checkout and submissions',async()=>{
 const script=fs.readFileSync(path.join(__dirname,'../cloudflare-preview-worker.js'),'utf8');
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2025-01-01',serviceBindings:{ASSETS:async req=>new Response('<html><body>Store</body></html>',{headers:{'Content-Type':'text/html','Set-Cookie':'session=test'}})}});
 try{
  let r=await mf.dispatchFetch('https://preview.example/es/faq');assert.equal(r.status,200);assert.match(r.headers.get('x-robots-tag'),/noindex/);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('set-cookie'),null);assert.match(r.headers.get('content-security-policy'),/connect-src 'self'/);assert.match(r.headers.get('content-security-policy'),/form-action 'none'/);assert.match(await r.text(),/TEST PREVIEW/);
  r=await mf.dispatchFetch('https://preview.example/robots.txt');assert.match(await r.text(),/Disallow: \//);
  r=await mf.dispatchFetch('https://preview.example/assets/checkout-gateways.js');assert.match(await r.text(),/Checkout disabled/);
  r=await mf.dispatchFetch('https://preview.example/api/orders');assert.equal(r.status,403);
  r=await mf.dispatchFetch('https://preview.example/',{method:'POST'});assert.equal(r.status,403);
 }finally{await mf.dispose()}
});
