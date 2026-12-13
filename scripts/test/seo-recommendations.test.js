'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const {createWorker}=require('../audit-route-rendering.cjs');
const {follow}=require('../audit-seo-endpoints.cjs');
const {inspectResponse}=require('../audit-ai-live.cjs');
const {Miniflare}=require('miniflare');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),origin='https://www.perfumeregistry.com';
const real=JSON.parse(read('products.json')).find(p=>p.slug==='fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz');
const catalog=Array.from({length:50},(_,i)=>({...real,id:String(i+1),slug:i?'test-'+i:real.slug,name:i?'Test '+i:real.name}));
function assets(req){const p=new URL(req.url).pathname;
 if(p==='/assets/organic-growth-hubs.json')return require('../audit-route-rendering.cjs').assets(req);
 if(/^\/assets\/(?:pdp-depth|brand-pages)\//.test(p))return require('../audit-route-rendering.cjs').assets(req);
 if(p==='/products.json')return Response.json(catalog);
 if(p==='/_private/ai/')return new Response(read('ai.html'),{headers:{'content-type':'text/html'}});
 // Simulate the .html canonical redirect that previously conflicted with a rewrite.
 if(p==='/ai.html')return new Response(null,{status:307,headers:{location:'/ai'}});
 return new Response(read('index.html'),{headers:{'content-type':'text/html'}});
}
test('AI resource is a direct 200, aliases are 301, GET/HEAD match and private asset cannot be requested',async()=>{
 const mf=createWorker(assets);
 try{
  for(const agent of ['Mozilla/5.0','Googlebot','OAI-SearchBot'])for(const method of ['GET','HEAD']){
   const r=await mf.dispatchFetch(origin+'/ai',{method,headers:{'user-agent':agent}});
   assert.equal(r.status,200);assert.equal(r.headers.get('x-pr-ai-route'),'directory-v1');
   const body=await r.text();if(method==='HEAD')assert.equal(body,'');else {assert.ok(body.includes('/llms.txt'));assert.deepEqual(inspectResponse('/ai',200,r.headers,body,origin),[]);}
  }
  for(const alias of ['/ai/','/ai.html']){const r=await mf.dispatchFetch(origin+alias,{redirect:'manual'});assert.equal(r.status,301);assert.equal(r.headers.get('location'),origin+'/ai');}
  assert.equal((await mf.dispatchFetch(origin+'/_private/ai/')).status,404);
  assert.equal((await mf.dispatchFetch(origin+'/ai',{method:'POST'})).status,405);
 }finally{await mf.dispose();}
});
test('runtime descriptions are distinct from titles and product social type/price/schema agree',async()=>{
 const mf=createWorker(assets);
 try{
  for(const route of ['/','/shop','/about-us','/faq','/products/'+real.slug]){
   const r=await mf.dispatchFetch(origin+route);const dom=new JSDOM(await r.text());
   try{const d=dom.window.document,description=d.querySelector('meta[name="description"]').content;assert.notEqual(description,d.title,route);assert.ok(description.length>40,route);assert.doesNotMatch(description,/\.\.\./);
    if(route.startsWith('/products/')){
     assert.equal(d.querySelector('meta[property="og:type"]').content,'product');
     const schema=JSON.parse(d.querySelector('#ldDynamic').textContent);assert.equal(Number(schema.offers.price),require('../../assets/catalog-policy.js').retailPrice(real.price));assert.ok(schema.image.length);assert.ok(schema.brand.name);assert.equal(schema.aggregateRating,undefined);
     assert.ok(d.querySelector('[data-buying-advice]').textContent.includes('concentration alone'));
    }
   }finally{dom.window.close();}
  }
 }finally{await mf.dispose();}
});
test('all products are reachable through non-JS directory pages with self-canonicals and boundary 404s',async()=>{
 const mf=createWorker(assets),seen=new Set();
 try{
  for(let page=1;page<=3;page++){
   const url='/catalog/page/'+page,r=await mf.dispatchFetch(origin+url);assert.equal(r.status,200);
   const dom=new JSDOM(await r.text());try{const d=dom.window.document;assert.equal(d.querySelector('link[rel="canonical"]').href,origin+url);assert.equal(d.querySelectorAll('script[src]').length,0);
    for(const a of d.querySelectorAll('a[href^="/products/"]'))seen.add(a.getAttribute('href'));
    if(page===1)assert.equal(d.querySelectorAll('nav[aria-label="All catalog pages"] a').length,3);
    assert.equal(!!d.querySelector('[rel="prev"]'),page>1);assert.equal(!!d.querySelector('[rel="next"]'),page<3);
   }finally{dom.window.close();}
   const head=await mf.dispatchFetch(origin+url,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
  }
  assert.equal(seen.size,50);
  for(const p of ['/catalog/page/0','/catalog/page/4','/catalog/page/1/extra','/catalog/page/90071992547409999'])assert.equal((await mf.dispatchFetch(origin+p)).status,404,p);
  const shop=await (await mf.dispatchFetch(origin+'/shop')).text();assert.ok(shop.includes('href="/catalog/page/1"'));
 }finally{await mf.dispose();}
});
test('new SEO wrapper delegates managed public routes instead of overriding origin metadata',async()=>{
 const mf=new Miniflare({modules:true,script:read('SEO-SSR-spanish.js'),compatibilityDate:'2025-01-01',serviceBindings:{ASSETS:async req=>new Response('<html><head><title>Origin metadata</title><meta name="description" content="Origin description"></head><body><h1>Origin view</h1></body></html>',{headers:{'content-type':'text/html'}})}});
 try{for(const p of ['/','/ai','/shop','/catalog/page/2','/brand/dolce-gabbana','/products/test'])for(const agent of ['Mozilla/5.0','Googlebot']){
  const r=await mf.dispatchFetch(origin+p,{headers:{'user-agent':agent}});assert.equal(r.headers.get('x-pr-seo-routing'),'origin-public-v1');assert.ok((await r.text()).includes('Origin metadata'));
 }}finally{await mf.dispose();}
});
test('redirect probe detects genuine loops and records finite redirects without pretending bot authentication',async()=>{
 await assert.rejects(follow('/ai','GET','Googlebot',async()=>new Response(null,{status:307,headers:{location:'/ai'}})),/loop/);
 const r=await follow('/ai.html','GET','Googlebot',async url=>url.endsWith('/ai.html')?new Response(null,{status:301,headers:{location:'/ai'}}):new Response('resource',{headers:{'content-type':'text/html'}}));
 assert.equal(r.chain.length,2);assert.equal(r.url,origin+'/ai');
});
test('canonical brand aliases resolve with a real 301 and category advice avoids invented performance claims',async()=>{
 const mf=createWorker(assets);
 try{
  for(const [from,to] of [['montblanc','mont-blanc'],['dolce-gabbana','dolce-and-gabbana']]){
   const r=await mf.dispatchFetch(origin+'/brand/'+from,{redirect:'manual'});assert.equal(r.status,301);assert.equal(r.headers.get('location'),origin+'/brand/'+to);
  }
  const r=await mf.dispatchFetch(origin+'/shop/unisex-fragrances');const dom=new JSDOM(await r.text());try{assert.match(dom.window.document.querySelector('[data-buying-advice]').textContent,/not a guarantee/);}finally{dom.window.close();}
 }finally{await mf.dispose();}
});

test('shop discovery has readable semantic layout and preserves initial product links for all visitors',async()=>{
 const mf=createWorker(assets);
 try{
  for(const agent of ['Mozilla/5.0','Googlebot']){
   const r=await mf.dispatchFetch(origin+'/shop',{headers:{'user-agent':agent}});
   assert.equal(r.status,200);
   const dom=new JSDOM(await r.text());
   const nav=dom.window.document.querySelector('nav.catalog-discovery[data-initial-route-links]');
   assert.ok(nav);assert.equal(nav.querySelector('h2').textContent,'Explore the catalog');
   assert.equal(nav.querySelector('.catalog-discovery__browse').getAttribute('href'),'/catalog/page/1');
   assert.equal(nav.querySelectorAll('ul.catalog-discovery__products > li > a').length,12);
   assert.equal(nav.querySelector('ul a').getAttribute('href'),'/products/'+catalog[0].slug);
   assert.ok(!nav.hasAttribute('hidden'));assert.doesNotMatch(nav.textContent,/without JavaScript/);
   dom.window.close();
  }
  assert.match(read('assets/app.css'),/@media\(max-width:540px\)/);
 }finally{await mf.dispose();}
});
