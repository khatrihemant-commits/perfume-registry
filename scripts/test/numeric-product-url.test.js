'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createWorker}=require('../audit-route-rendering.cjs');
const catalog=require('../../products.json');
const prefixes=['/products/','/es/productos/','/es/products/'];
const targetPrefix=prefix=>prefix==='/products/'?prefix:'/es/productos/';
const origin='https://www.perfumeregistry.com';
const source=fs.readFileSync(path.resolve(__dirname,'../../_worker.js'),'utf8');
// Exercise the actual production handler over every SKU, without booting a Worker
// or running HTML rewriting 34,000 times. Integration coverage follows below.
function handler(products=catalog){
 const start=source.indexOf('const BAD_HOMME_ARCHIVE ='),end=source.indexOf('// --- 1. INDEXNOW',start);
 assert.ok(start>=0&&end>start);
 const context={Request,Response,URL,escapeHtml:s=>String(s).replace(/[&<>"]/g,''),SITE_URL:origin,getCachedCatalog:async()=>products,publicPageError:(_req,status)=>new Response(null,{status})};
 const indexStart=source.indexOf('const catalogIndexes = new WeakMap();');
 const indexEnd=source.indexOf('\nasync function getCachedCatalog',indexStart);
 assert.ok(indexStart>=0&&indexEnd>indexStart);
 vm.createContext(context);
 vm.runInContext(source.slice(indexStart,indexEnd),context);
 vm.runInContext(source.slice(start,end),context);return (req,env,path)=>context.handleRetiredProductURL(req,{ASSETS:{fetch:async()=>Response.json({version:1,aliases:{}})},...env},path);
}
test('every catalog numeric ID redirects to its exact current slug in all supported languages',async()=>{
 const resolve=handler(),ids=new Set(),slugs=new Set(catalog.map(p=>p.slug));
 for(const p of catalog){
  const id=String(p.id);assert.match(id,/^\d+$/);assert.ok(!ids.has(id),'Duplicate SKU '+id);ids.add(id);
  assert.match(p.slug,/^[a-z0-9-]+$/);assert.ok(!/^\d+$/.test(p.slug));
  for(const prefix of prefixes){
   const req=new Request(origin+prefix+id),response=await resolve(req,{},new URL(req.url).pathname);
   assert.equal(response.status,301,id);assert.equal(response.headers.get('location'),origin+targetPrefix(prefix)+p.slug,id);
  }
 }
 assert.equal(ids.size,catalog.length);assert.equal(slugs.size,catalog.length);
});
test('numeric redirects run through production Worker for apex/www, GET/HEAD, slash and query variants',async()=>{
 const mf=createWorker(),p=catalog.find(p=>String(p.id)==='573973')||catalog[0];assert.ok(p,'A published catalog must contain at least one product');
 try{
  for(const prefix of prefixes)for(const host of ['perfumeregistry.com','www.perfumeregistry.com'])for(const method of ['GET','HEAD'])for(const suffix of ['','/','?srsltid=test&utm_source=legacy','/?srsltid=test&utm_source=legacy']){
   const url='https://'+host+prefix+p.id+suffix,r=await mf.dispatchFetch(url,{method,redirect:'manual'});
   assert.equal(r.status,301,url);if(host==='perfumeregistry.com'){assert.equal(r.headers.get('location'),origin+prefix+p.id+suffix);continue;}assert.equal(r.headers.get('location'),origin+targetPrefix(prefix)+p.slug+new URL(url).search);assert.equal(await r.text(),'');assert.equal(r.headers.get('cache-control'),'no-store');
  }
  for(const prefix of ['/products/','/es/productos/']){
   const target=origin+prefix+p.slug,r=await mf.dispatchFetch(target,{redirect:'manual'});assert.equal(r.status,200,target);assert.equal(r.headers.get('location'),null);
   const html=await r.text(),dom=new (require('jsdom').JSDOM)(html);
   try{assert.equal(dom.window.document.querySelector('link[rel=canonical]').href,target);const entities=[...dom.window.document.querySelectorAll('script[type="application/ld+json"]')].flatMap(el=>require('../audit-merchant-schema.cjs').products(JSON.parse(el.textContent)));assert.equal(entities.length,1);assert.equal(String(entities[0].sku),String(p.id));}finally{dom.window.close();}
  }
  for(const prefix of prefixes){const r=await mf.dispatchFetch(origin+prefix+'999999999999999999999',{redirect:'manual'});assert.equal(r.status,404);assert.equal(r.headers.get('location'),null);}
 }finally{await mf.dispose();}
});
test('numeric resolution fails closed and never uses approximate IDs, aliases or unsafe targets',async()=>{
 const cases=[
  [null,'573973',503],
  [[], '573973',404],
  [[{id:'573973',slug:'../checkout'}],'573973',503],
  [[{id:'573973',slug:'573973'}],'573973',503],
  [[{id:'573973',slug:'https://other.example'}],'573973',503],
  [[{id:'573973',slug:'valid-slug'}],'0573973',404],
  [[{id:'573973',slug:'valid-slug'}],'57397',404]
 ];
 for(const [products,id,status]of cases){const req=new Request(origin+'/products/'+id),r=await handler(products)(req,{},new URL(req.url).pathname);assert.equal(r.status,status);assert.equal(r.headers.get('location'),null);}
 const resolve=handler([{id:'573973',slug:'valid-slug'}]);
 for(const method of ['POST','PUT','DELETE']){const req=new Request(origin+'/products/573973',{method});assert.equal(await resolve(req,{},new URL(req.url).pathname),null);}
 const named=new Request(origin+'/products/valid-slug');assert.equal(await resolve(named,{},new URL(named.url).pathname),null);
});

test('protected numeric links reach the exact active SKU or return an honest 404 when removed',async()=>{
 const pinned={
  '573973':'ajmal-aurum-winter-eau-de-parfum-spray-2-5-oz',
  '574338':'risala-zenith-ayla-eau-de-parfum-spray-3-4-oz',
  '573039':'michael-kors-pour-homme-absolu-eau-de-parfum-spray-3-4-oz',
  '562425':'maison-alhambra-b-a-d-homme-eau-de-parfum-spray-3-4-oz'
 };
 const mf=createWorker();
 try{
  for(const [id,slug]of Object.entries(pinned))for(const prefix of prefixes){
   const label=prefix+id,expected=origin+targetPrefix(prefix)+slug;
   const redirect=await mf.dispatchFetch(origin+label,{redirect:'manual'});
   const current=catalog.find(p=>String(p.id)===id);
   if(!current){assert.equal(redirect.status,301,label);const archive=await mf.dispatchFetch(redirect.headers.get('location'),{redirect:'manual'});assert.equal(archive.status,200,label);const html=await archive.text();assert.match(html,/Archived|archived|Historical/);assert.ok(!html.includes('Add to Bag'));continue;}
   assert.equal(current.slug,slug,'Protected SKU must retain its canonical slug: '+id);
   assert.equal(redirect.status,301,label);assert.equal(redirect.headers.get('location'),expected,label);
   const page=await mf.dispatchFetch(redirect.headers.get('location'),{redirect:'manual'});
   assert.equal(page.status,200,label);assert.equal(page.headers.get('location'),null,'Redirect chain: '+label);
   const dom=new (require('jsdom').JSDOM)(await page.text());
   try{
    const doc=dom.window.document;
    assert.equal(doc.querySelector('link[rel=canonical]')?.href,expected,label);
    const entities=[...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap(el=>require('../audit-merchant-schema.cjs').products(JSON.parse(el.textContent)));
    assert.equal(entities.length,1,'Expected exactly one Product: '+label);
    assert.equal(String(entities[0].sku),id,'Wrong actual product for '+label);
    assert.equal(entities[0].offers.url,expected,'Offer points to different product: '+label);
   }finally{dom.window.close();}
  }
 }finally{await mf.dispose();}
});

test('numeric links follow exact SKU when catalog order or product titles/slugs change',async()=>{
 const products=[
  {id:'573974',slug:'ajmal-aurum-winter-similar-but-wrong',name:'Ajmal Aurum Winter'},
  {id:573973,slug:'ajmal-current-verified-slug',name:'Ajmal Aurum Winter'},
  {id:'57397',slug:'shorter-id-not-the-product',name:'Ajmal Aurum Winter'}
 ];
 const resolve=handler(products);
 for(const prefix of prefixes){
  const request=new Request(origin+prefix+'573973');
  assert.equal((await resolve(request,{},new URL(request.url).pathname)).headers.get('location'),origin+targetPrefix(prefix)+'ajmal-current-verified-slug');
  products[1].slug='ajmal-later-verified-slug';
  assert.equal((await resolve(request,{},new URL(request.url).pathname)).headers.get('location'),origin+targetPrefix(prefix)+'ajmal-later-verified-slug');
  products[1].slug='ajmal-current-verified-slug';
 }
});

// Historical fixtures keep positive coverage even when the supplier removes every protected SKU.
test('all protected numeric contracts resolve independently of live supplier inventory', async () => {
 const fixtures = require('./fixtures/url-contract-products.json').slice(0,4);
 const resolve = handler(fixtures);
 for(const p of fixtures) for(const prefix of prefixes){
  const request = new Request(origin+prefix+p.id);
  const response = await resolve(request,{},new URL(request.url).pathname);
  assert.equal(response.status,301);
  assert.equal(response.headers.get('location'),origin+targetPrefix(prefix)+p.slug);
 }
});

test('supplier removal never redirects a protected numeric SKU to a similar item', async () => {
 const {assets}=require('../audit-route-rendering.cjs');
 const protectedProducts=require('./fixtures/url-contract-products.json').slice(0,4);
 const protectedIds=new Set(protectedProducts.map(p=>String(p.id)));
 const remaining=catalog.filter(p=>!protectedIds.has(String(p.id)));
 // Deliberately tempting names and slugs cannot substitute for the removed IDs.
 remaining.push(...protectedProducts.map(p=>({...p,id:'different-'+p.id,slug:p.slug+'-different-size'})));
 const mf=createWorker(req=>new URL(req.url).pathname==='/products.json'?Response.json(remaining):assets(req));
 try{
  for(const p of protectedProducts)for(const prefix of prefixes)for(const method of ['GET','HEAD']){
   const r=await mf.dispatchFetch(origin+prefix+p.id+'/?srsltid=removed',{method,redirect:'manual'});
   const archived=JSON.parse(fs.readFileSync('public/assets/product-url-aliases.json')).archives?.[String(p.id)];
   assert.equal(r.status,archived?301:404,p.id);assert.equal(r.headers.get('location'),archived?origin+targetPrefix(prefix)+archived:null,p.id);
   if(!archived)assert.match(r.headers.get('x-robots-tag')||'',/noindex/);
   if(method==='HEAD')assert.equal(await r.text(),'');
  }
 }finally{await mf.dispose();}
});
