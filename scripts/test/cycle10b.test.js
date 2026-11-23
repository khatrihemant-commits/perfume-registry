'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom'),{createWorker}=require('../audit-route-rendering.cjs');
const {collectBoth}=require('../collect-sitemap');
const {cleanProductName}=require('../lib/availability-presentation.cjs');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),tick=()=>new Promise(r=>setImmediate(r));
const origin='https://www.perfumeregistry.com';
test('SSR keeps catalog network silent through startup and scrolling; search releases one coalesced request',async()=>{
 const source=read('assets/core.js'),start=source.indexOf('window.loadCatalog=function()'),end=source.indexOf(',"complete"===document.readyState',start);
 for(const route of ['/brand/dior','/es/marca/dior','/products/test']){
  const dom=new JSDOM('<body data-ssr-route><h1>Correct server identity</h1><input id="navSearchInput" type="search"><button id="mnavCart">Cart</button></body>',{url:origin+route,runScripts:'outside-only'}),w=dom.window;
  try{
   let calls=0;w.state={all:[],byId:{},bySlug:{}};w.CatalogPolicy={retailPrice:n=>n};w.console={log(){},warn(){}};
   w.fetch=async()=>{calls++;return {ok:true,text:async()=>JSON.stringify(Array.from({length:51},(_,i)=>({id:String(i),slug:'p-'+i,price:10})))}};
   w.eval(read('assets/ssr-catalog-gate.js'));w.eval(source.slice(start,end));
   const a=w.loadCatalog(),b=w.loadCatalog();w.dispatchEvent(new w.Event('scroll'));w.dispatchEvent(new w.Event('load'));await tick();
   assert.equal(calls,0,route);assert.equal(w.document.querySelector('h1').textContent,'Correct server identity');
   w.document.getElementById('navSearchInput').focus();await Promise.all([a,b]);assert.equal(calls,1);assert.equal(w.catalogLoaded,true);assert.equal(w.preserveInitialSSR(),false);
  }finally{w.close();}
 }
});
test('SSR cart activation waits for catalog then replays the original user action once',async()=>{
 const dom=new JSDOM('<body data-ssr-route><button id="cartToggle">Cart</button>',{url:origin+'/brand/dior',runScripts:'outside-only'}),w=dom.window;
 try{let loaded=false,clicked=0;w.eval(read('assets/ssr-catalog-gate.js'));w.loadCatalog=async()=>{await tick();loaded=true;};const button=w.document.querySelector('button');button.addEventListener('click',()=>{assert.equal(loaded,true);clicked++;});button.click();assert.equal(clicked,0);await tick();await tick();assert.equal(clicked,1);}finally{w.close();}
});
test('both sitemap languages are collected and utility URLs cannot enter the delta snapshot',async()=>{
 const calls=[];const result=await collectBoth(async url=>{calls.push(url);return url.includes('sitemap-es')?[origin+'/es/guias/test',origin+'/es/seguimiento-de-pedido']:[origin+'/guides/test',origin+'/track-order'];});
 assert.equal(calls.length,2);assert.deepEqual(result.urls,[origin+'/es/guias/test',origin+'/guides/test']);
});
test('deduplicated product identity retains exact format facts within bounded names',()=>{
 const n=cleanProductName('Donna Karan','Donna Karan Donna Karan Dkny Eau De Toilette Spray 3.4 oz (Eau De Toilette Spray · 3.4 oz)','Eau De Toilette Spray','3.4 oz');
 assert.equal(n,'Donna Karan Dkny Eau De Toilette Spray 3.4 oz');assert.equal(cleanProductName('Dior','Diorissimo'),'Dior Diorissimo');assert.ok(cleanProductName('Brand','X'.repeat(200)).length<=120);
});
test('EN/ES brand responses show priced bottles before long copy; banner, NAP and cache policies agree',async()=>{
 const worker=createWorker();try{
  for(const route of ['/brand/tom-ford','/es/marca/tom-ford']){
   const r=await worker.dispatchFetch(origin+route),html=await r.text();assert.equal(r.status,200);const dom=new JSDOM(html);try{const d=dom.window.document,grid=d.querySelector('[data-brand-shopping-grid]'),copy=d.querySelector('[data-brand-long-copy]');assert.ok(grid);assert.ok(grid.querySelector('img'));assert.match(grid.textContent,/(?:\$|USD )\d/);assert.ok(grid.compareDocumentPosition(copy)&4);assert.equal(!!d.getElementById('spanishNotice'),route.startsWith('/es'));assert.doesNotMatch(html,/Shop 10,000\+/);if(route.startsWith('/es'))assert.doesNotMatch(html,/Shop Authentic [^<]+ Fragrances<\/a>/);assert.match(html,/hannah@perfumeregistry.com/);assert.match(html,/Hannah Khatri/);}finally{dom.window.close();}
  }
  for(const resource of ['/assets/config.js','/assets/app.css','/assets/core.js']){const r=await worker.dispatchFetch(origin+resource);assert.equal(r.status,200);assert.match(r.headers.get('cache-control'),/public, max-age=3600/);}
  const json=await worker.dispatchFetch(origin+'/products.json');assert.match(json.headers.get('x-robots-tag'),/noindex/);
  for(const route of ['/products/null','/es/productos/null'])assert.equal((await worker.dispatchFetch(origin+route)).status,404);
 }finally{await worker.dispose();}
});
test('missing product identities never navigate to a literal null slug',async()=>{
 const dom=new JSDOM('<body>',{runScripts:'outside-only'});try{dom.window.eval(read('assets/spanish-routes.js'));assert.equal(dom.window.englishRouteToSpanish('/products/null'),'/es/tienda');assert.equal(dom.window.englishRouteToSpanish('/products/undefined'),'/es/tienda');const app=read('assets/app-v2.js'),start=app.indexOf('window.__goProduct=function'),end=app.indexOf(',window.showView=',start);dom.window.eval('const s=null;'+app.slice(start,end)+';');const navigated=[];dom.window.go=p=>navigated.push(p);for(const key of [null,undefined,'null','undefined',''])dom.window.__goProduct(key);assert.deepEqual(navigated,[]);dom.window.__goProduct('actual-sku');assert.deepEqual(navigated,['/products/actual-sku']);}finally{dom.window.close();}
});
