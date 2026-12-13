'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createWorker}=require('../audit-route-rendering.cjs'),{audit,routes,expectedNotFound,expectedRetired,expectedArchives}=require('../audit-crawl-availability.cjs');
const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),catalog=require('../../products.json');
function loader(){
 const source=fs.readFileSync(path.join(root,'_worker.js'),'utf8');let now=0;
 const context={Request,Response,URL,Date:{now:()=>now},console:{warn(){}},PRODUCTS_JSON_PATH:'/products.json'};vm.createContext(context);
 const start=source.indexOf('let catalogCache ='),end=source.indexOf('// Exact retired URLs',start);vm.runInContext(source.slice(start,end),context);
 return {load:context.getCachedCatalog,expire:()=>{now+=300001;}};
}
test('cold and expired concurrent catalog loads share one fetch and JSON parse without stale fallback',async()=>{
 const cache=loader();let fetches=0,parses=0,release;const pending=()=>new Promise(resolve=>{release=resolve;});let gate=pending();
 const env={ASSETS:{fetch:async()=>{fetches++;await gate;return {ok:true,json:async()=>{parses++;return [{id:'573973',slug:'exact-product'}];}};}}},req=new Request('https://www.perfumeregistry.com/brand/mancera');
 for(let phase=0;phase<2;phase++){
  const batch=Array.from({length:20},()=>cache.load(env,req));await Promise.resolve();assert.equal(fetches,phase+1);release();const values=await Promise.all(batch);assert.ok(values.every(v=>v===values[0]));assert.equal(parses,phase+1);
  await cache.load(env,req);assert.equal(fetches,phase+1);cache.expire();gate=pending();
 }
 const unavailable={ASSETS:{fetch:async()=>new Response('Unavailable',{status:503})}};
 assert.equal(await cache.load(unavailable,req),null,'Expired data must not mask failure');
});
test('catalog failures reset the in-flight promise so later requests can recover',async()=>{
 for(const failure of [()=>new Response('Unavailable',{status:503}),()=>new Response('invalid json'),()=>Response.json({not:'an array'}),()=>{throw Error('network');}]){
  const cache=loader(),req=new Request('https://www.perfumeregistry.com/about-us'),env={ASSETS:{fetch:async()=>failure()}};
  assert.equal(await cache.load(env,req),null);env.ASSETS.fetch=async()=>Response.json([{id:'1',slug:'recovered'}]);assert.equal((await cache.load(env,req))[0].slug,'recovered');
 }
});
test('all reported URLs retain expected Worker statuses for concurrent GET/HEAD requests',async()=>{
 const worker=createWorker();try{
  const results=await Promise.all(routes.flatMap(route=>['GET','HEAD'].map(async method=>{if(expectedRetired.has(route)){await require('./helpers/assert-historical-archive.cjs')(worker,route,method);return 301;}const r=await worker.dispatchFetch('https://www.perfumeregistry.com'+route,{method,redirect:'manual'});assert.equal(r.status,200,method+' '+route);assert.equal(r.headers.get('location'),null);const html=await r.text();if(method==='HEAD')assert.equal(html,'');else if(!expectedNotFound.has(route))assert.doesNotMatch(html,/<title>Page Not Found|<title>Temporarily Unavailable/);return r.status;})));assert.equal(results.length,routes.length*2);
  for(const route of ['/brand/nautica','/es/marca/nautica']){
   const r=await worker.dispatchFetch('https://www.perfumeregistry.com'+route);assert.equal(r.status,200,route);const dom=new JSDOM(await r.text());try{
    const d=dom.window.document;assert.equal(d.querySelector('link[rel=canonical]').href,'https://www.perfumeregistry.com'+route);
    const section=d.querySelector(route.startsWith('/es')?'#spanishSeoContent':'#view-brand');assert.ok(section);assert.equal(d.querySelectorAll('#view-brand h1').length,1);
    const products=catalog.filter(p=>p.brand.toLowerCase()==='nautica'),links=[...section.querySelectorAll('.catalog-discovery__products a')];assert.ok(products.length>0);assert.equal(links.length,products.length);
    for(const a of links)assert.ok(products.some(p=>a.getAttribute('href')===(route.startsWith('/es')?'/es/productos/':'/products/')+p.slug));
   }finally{dom.window.close();}
  }
 }finally{await worker.dispose();}
});
test('availability monitor records transient 503s and headers rather than hiding them after recovery',async()=>{
 let calls=0;const report=await audit({rounds:2,transport:async(url,options)=>{
  const first=calls++===0,route=new URL(url).pathname,isArchive=route.startsWith('/products/archived-sku-'),status=first?503:expectedNotFound.has(route)?404:expectedArchives.has(route)?301:200;
  return new Response(options.method==='HEAD'?null:isArchive?'<link rel="canonical" href="'+url+'"><main data-historical-reference>Archived</main>':'<title>Expected page</title>',{status,headers:{'content-type':'text/html','cf-ray':'test-ray',...(expectedArchives.has(route)?{location:'https://www.perfumeregistry.com'+expectedArchives.get(route)}:{}),...(isArchive?{'x-robots-tag':'noindex, follow'}:{})}});
 }});
 assert.equal(report.results.length,routes.length*4);assert.equal(report.failures.length,1);assert.equal(report.failures[0].status,503);assert.equal(report.failures[0].headers['cf-ray'],'test-ray');
 const error=await audit({rounds:1,transport:async()=>{throw Error('network unavailable');}});assert.equal(error.failures.length,routes.length*2);assert.equal(error.failures[0].error,'network unavailable');
});

test('real catalog dependency failures produce uncached retryable 503s and recover without fake 200s',async()=>{
 let broken=true;
 const worker=createWorker(async req=>{
  const pathname=new URL(req.url).pathname;
  if(pathname.startsWith('/assets/brand-pages/'))return broken?new Response('Unavailable',{status:503}):require('../audit-route-rendering.cjs').assets(req);
  if(pathname==='/products.json')return broken?new Response('Unavailable',{status:503}):Response.json(catalog);
  if(pathname==='/index.html'||pathname==='/brand/nautica')return new Response(fs.readFileSync(path.join(root,'public/index.html'),'utf8'),{headers:{'content-type':'text/html'}});
  return new Response('Not found',{status:404});
 });
 try{
  for(const method of ['GET','HEAD']){const r=await worker.dispatchFetch('https://www.perfumeregistry.com/brand/nautica',{method});assert.equal(r.status,503);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('cdn-cache-control'),'no-store');assert.equal(r.headers.get('retry-after'),'60');if(method==='HEAD')assert.equal(await r.text(),'');}
  broken=false;const r=await worker.dispatchFetch('https://www.perfumeregistry.com/brand/nautica');assert.equal(r.status,200);assert.match(await r.text(),/Nautica/);
 }finally{await worker.dispose();}
});

test('reported live product pages retain exact SKU and named canonical; removed items never redirect to another SKU',async()=>{
 const worker=createWorker();try{
  for(const route of routes.filter(r=>r.startsWith('/products/'))){
   const r=await worker.dispatchFetch('https://www.perfumeregistry.com'+route,{redirect:'manual'});
   if(expectedRetired.has(route)){await r.arrayBuffer();await require('./helpers/assert-historical-archive.cjs')(worker,route);continue;}
   const product=catalog.find(p=>'/products/'+p.slug===route);assert.ok(product,'No exact catalog identity for '+route);assert.equal(r.status,200,route);
   const dom=new JSDOM(await r.text());try{
    const d=dom.window.document;assert.equal(d.querySelector('link[rel=canonical]').href,'https://www.perfumeregistry.com'+route);
    const entities=[...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(el=>require('../audit-merchant-schema.cjs').products(JSON.parse(el.textContent)));
    assert.equal(entities.length,1,route);assert.equal(String(entities[0].sku),String(product.id),route);
   }finally{dom.window.close();}
  }
 }finally{await worker.dispose();}
});

test('reported source pages do not keep linking to the three removed or unverified product URLs',async()=>{
 const worker=createWorker();try{
  for(const route of routes.filter(r=>!expectedRetired.has(r))){
   const r=await worker.dispatchFetch('https://www.perfumeregistry.com'+route);assert.equal(r.status,200,route);
   const html=await r.text();for(const missing of expectedRetired){
    assert.ok(!html.includes('href="'+missing+'"')&&!html.includes('href="https://www.perfumeregistry.com'+missing+'"'),route+' links to '+missing);
   }
  }
 }finally{await worker.dispose();}
});
