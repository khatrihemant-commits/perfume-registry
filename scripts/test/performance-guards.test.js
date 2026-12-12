'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom'),{Miniflare}=require('miniflare');const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('authored entry points have at most three unique critical preconnects and no eager payment SDKs',()=>{
 for(const file of fs.readdirSync(root).filter(f=>f.endsWith('.html'))){
  const dom=new JSDOM(read(file));try{
   const links=Array.from(dom.window.document.querySelectorAll('link[rel="preconnect"]'),el=>new URL(el.href).origin);
   assert.ok(links.length<=3,file);assert.equal(new Set(links).size,links.length,file);
   assert.ok(links.every(h=>['https://fonts.googleapis.com','https://fonts.gstatic.com','https://img.fragrancex.com'].includes(h)),file);
   for(const script of dom.window.document.querySelectorAll('script[src]'))assert.doesNotMatch(script.src,/paypal.com\/sdk|js.stripe.com\/v3/,file);
  }finally{dom.window.close()}
 }
 assert.doesNotMatch(read('scripts/generate-product-pages.js'),/<script[^>]*src="https:\/\/(?:www.paypal.com|js.stripe.com)/);
 assert.doesNotMatch(read('assets/app-v2.js'),/setTimeout\(\(\)=>\{try\{window.loadPayPalSDK/);
});
test('checkout gateway does no work while closed and loads Stripe on actual drawer opening',()=>{
 const dom=new JSDOM('<body><div id="drawer" hidden inert><div id="paypal-button-container"></div></div></body>',{url:'https://www.perfumeregistry.com',runScripts:'outside-only'});
 const w=dom.window,intervals=[];let requests=0;
 try{
  w.setInterval=fn=>{intervals.push(fn);return 1};w.setTimeout=fn=>{fn();return 1};
  w.fetch=()=>{requests++;return Promise.reject(Error('Unexpected request'))};
  w.PerfumeRegistry={getCartItemsList:()=>[{id:'1',price:20,qty:1}],getCartTotals:()=>({subtotal:20})};
  w.eval(read('assets/checkout-gateways.js'));
  const drawer=w.document.getElementById('drawer');
  for(const fn of intervals)fn();assert.equal(requests,0);assert.equal(w.document.getElementById('stripe-checkout-box'),null);
  w.dispatchEvent(new w.Event('perfumeregistry:cart-updated'));assert.equal(requests,0);assert.equal(w.document.getElementById('stripe-checkout-box'),null);
  drawer.hidden=false;drawer.removeAttribute('inert');for(const fn of intervals)fn();assert.equal(w.document.getElementById('stripe-checkout-box'),null);
  drawer.classList.add('open');w.dispatchEvent(new w.Event('perfumeregistry:drawer-opened'));
  assert.ok(w.document.getElementById('stripe-checkout-box'));assert.ok(w.document.querySelector('script[src="https://js.stripe.com/v3/"]'));
 }finally{w.close()}
});
test('production Worker caches only public static success responses, keeping dynamic data private',async()=>{
 const source=require('../lib/catalog-worker-source.cjs').inlineCatalogData(read('_worker.js'),root).replace("import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';",()=>read('assets/brand-faqs-worker.mjs').replace('export const','const')).replace("import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';",()=>read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g,'async function '));
 const mf=new Miniflare({modules:true,script:source,compatibilityDate:'2025-01-01',serviceBindings:{ASSETS:async req=>{
  const p=new URL(req.url).pathname;
  const type=(/\.(?:js|mjs)$/.test(p))?'application/javascript':p.endsWith('.css')?'text/css':p.endsWith('.png')?'image/png':p.endsWith('.json')?'application/json':'text/html';
  const headers={'Content-Type':p.includes('fallback')?'text/html':type};
  if(p.includes('private'))headers['Cache-Control']='private';if(p.includes('cookie'))headers['Set-Cookie']='session=test';
  return new Response('fixture',{status:p.includes('missing')?404:200,headers});
 }}});
 try{
  const get=(p,options)=>mf.dispatchFetch('https://www.perfumeregistry.com'+p,options);
  for(const p of ['/assets/app.js','/assets/styles.css','/assets/module.mjs']){
   const r=await get(p);assert.equal(r.headers.get('Cache-Control'),'public, max-age=3600, must-revalidate');
  }
  assert.equal((await get('/assets/image.png')).headers.get('Cache-Control'),'public, max-age=86400, must-revalidate');
  assert.equal((await get('/assets/app.js',{method:'HEAD'})).headers.get('Cache-Control'),'public, max-age=3600, must-revalidate');
  for(const p of ['/','/products.json','/assets/spanish-seo/aa.json','/.well-known/indexing-deployment.txt','/assets/missing.js','/assets/fallback.js','/assets/private.js','/assets/cookie.js'])assert.match((await get(p)).headers.get('Cache-Control'),/no-store/,p);
  assert.match((await get('/assets/app.js',{headers:{Authorization:'Bearer test'}})).headers.get('Cache-Control'),/no-store/);
 }finally{await mf.dispose()}
});
