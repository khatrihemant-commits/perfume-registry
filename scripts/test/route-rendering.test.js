'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const {createWorker}=require('../audit-route-rendering.cjs');
const root=path.resolve(__dirname,'../..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
const origin='https://www.perfumeregistry.com';
const product=JSON.parse(read('products.json')).find(p=>p.slug==='fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz');
const shell=read('index.html');
async function assets(request){
 const p=new URL(request.url).pathname;
 if(p==='/assets/organic-growth-hubs.json')return require('../audit-route-rendering.cjs').assets(request);
 if(p==='/guide-content/')return require('../audit-route-rendering.cjs').assets(request);
 if(/^\/assets\/(?:pdp-depth|brand-pages)\//.test(p))return require('../audit-route-rendering.cjs').assets(request);
 if(p==='/assets/product-url-aliases.json')return Response.json({version:1,aliases:{}});
 if(p==='/products.json')return Response.json([product,{id:'test',slug:'dior-test',brand:'Dior',name:'Test',price:50}]);
 if(/^\/assets\/spanish-seo\/[a-f0-9]{2}\.json$/.test(p))return new Response(read(p.slice(1)),{headers:{'content-type':'application/json'}});
 if(p==='/assets/guide-manifest.json')return Response.json({version:1,slugs:['hermes-perfume-terre-h24-barenia-buying-guide'],auditedSlugs:[]});
 return new Response(request.method==='HEAD'?null:shell,{headers:{'content-type':'text/html'}});
}
function visibleH1(document){return [...document.querySelectorAll('h1')].filter(el=>{for(let p=el;p;p=p.parentElement)if(p.hidden||p.getAttribute('aria-hidden')==='true'||document.defaultView.getComputedStyle(p).display==='none')return false;return true;});}
test('English and Spanish route responses provide correct initial content, canonical, alternates and GET/HEAD parity without Accept negotiation',async()=>{
 const mf=createWorker(assets);
 try{
  const routes=[['/shipping-and-returns','view-shipping-returns','en'],['/about-us','view-about','en'],['/faq','view-faq','en'],['/guides','view-guides','en'],['/products/'+product.slug,'view-product','en'],['/es/envios-y-devoluciones','spanishSeoContent','es'],['/es/productos/'+product.slug,'view-product','es'],['/brand/dior','view-brand','en'],['/shop/mens-cologne','view-shop','en'],['/brand/mont-blanc','view-brand','en']];
  for(const [route,view,lang]of routes)for(const agent of ['Mozilla/5.0','Googlebot']){
   const response=await mf.dispatchFetch(origin+route,{headers:{'user-agent':agent}});
   assert.equal(response.status,200,route);assert.equal(response.headers.get('content-language'),lang,route);
   const dom=new JSDOM(await response.text());
   try{
    const d=dom.window.document;assert.equal(d.documentElement.lang,lang);
    assert.equal(d.querySelector('link[rel="canonical"]').href,origin+route,route);
    const h1=visibleH1(d);assert.equal(h1.length,1,route);assert.ok((route==='/guides'?d.querySelector('main'):d.getElementById(view)).contains(h1[0]),route);
    assert.equal(d.querySelectorAll('link[rel="alternate"][hreflang="en"]').length,1,route);
    assert.equal(d.querySelectorAll('link[rel="alternate"][hreflang="es"]').length,1,route);
    if(view==='view-product')assert.ok(d.getElementById('pdName').textContent.includes('Cuba Touch'));
   }finally{dom.window.close();}
   const head=await mf.dispatchFetch(origin+route,{method:'HEAD'});assert.equal(head.status,response.status,route);assert.equal(await head.text(),'');
   for(const header of ['content-language','x-robots-tag','content-type'])assert.equal(head.headers.get(header),response.headers.get(header),route+' '+header);
  }
 }finally{await mf.dispose();}
});
test('missing English/Spanish products, brands, categories and general routes return real GET/HEAD 404s; query variants are noindex',async()=>{
 const mf=createWorker(assets);
 try{
  for(const route of ['/not-a-real-route','/products/not-a-product','/products/'+product.slug+'/extra','/brand/not-a-brand','/shop/not-a-category','/es/not-a-real-route','/guides/not-a-guide'])for(const method of ['GET','HEAD']){
   const r=await mf.dispatchFetch(origin+route,{method});assert.equal(r.status,404,method+' '+route);assert.match(r.headers.get('x-robots-tag')||'',/noindex/,route);
   if(method==='HEAD')assert.equal(await r.text(),'');
  }
  for(const route of ['/shipping-and-returns','/shop','/brand/dior','/shop/mens-cologne','/products/'+product.slug]) {
   const clean=await mf.dispatchFetch(origin+route);
   assert.equal(clean.headers.get('x-robots-tag'),'index, follow',route);
   for(const query of ['?sort=price','?filter=fresh','?page=2','?q=rose','?utm_source=test&sort=price']) {
    const r=await mf.dispatchFetch(origin+route+query);
    assert.equal(r.status,200,route+query);
    assert.equal(r.headers.get('x-robots-tag'),'noindex, follow',route+query);
    const dom=new JSDOM(await r.text());
    try {
     assert.equal(dom.window.document.querySelector('link[rel="canonical"]').href,origin+route);
     assert.match(dom.window.document.querySelector('meta[name="robots"]').content,/noindex/);
    } finally {dom.window.close();}
   }
  }
 }finally{await mf.dispose();}
});
test('unavailable product catalog fails closed with 503 rather than inventing a 404 or returning a homepage',async()=>{
 const mf=createWorker(async request=>(new URL(request.url).pathname==='/products.json'||new URL(request.url).pathname.startsWith('/assets/pdp-depth/'))?new Response('Unavailable',{status:503}):assets(request));
 try{for(const method of ['GET','HEAD'])assert.equal((await mf.dispatchFetch(origin+'/products/'+product.slug,{method})).status,503);}finally{await mf.dispose();}
});
test('heading helper retains one semantic H1 and restores titles across navigation',()=>{
 const dom=new JSDOM('<main><section id="view-home" hidden><h1>Home</h1></section><section id="view-product"><h1 id="pdName">Product</h1></section><section id="view-shipping-returns" hidden><h1>Shipping</h1></section></main>',{runScripts:'outside-only',url:origin});
 try{
  dom.window.eval(read('assets/page-headings.js'));
  dom.window.eval(read('assets/view.js'));
  for(let i=0;i<4;i++)dom.window.enforceSingleH1();
  assert.equal(dom.window.document.querySelectorAll('h1').length,1);
  assert.equal(dom.window.document.getElementById('pdName').tagName,'H1');
 }finally{dom.window.close();}
});

 test('deployment validation requires the exact requested commit, not arbitrary nonempty HTTP 200',()=>{
  const {matchesDeployment}=require('../lib/deployment-marker.cjs'),sha='a'.repeat(40);
  assert.equal(matchesDeployment(200,sha+'\n',sha),true);
  for(const body of ['deployed','b'.repeat(40),'<html>'+sha+'</html>',''])assert.equal(matchesDeployment(200,body,sha),false);
  assert.equal(matchesDeployment(503,sha,sha),false);
 });
test('raw shop, category, product and policy responses contain canonical retailer identity for normal and AI user-agents',async()=>{
 const {inspect}=require('../audit-business-identity.cjs');
 const identity=require('../lib/business-identity.cjs');
 const mf=createWorker(assets);
 try{
  for(const route of ['/','/shop','/shop/mens-cologne','/shop/womens-perfume','/shop/unisex-fragrances','/about-us','/faq','/products/'+product.slug,'/es/tienda','/es/productos/'+product.slug]){
   for(const agent of ['Mozilla/5.0','Claude-User','OAI-SearchBot']){
    const response=await mf.dispatchFetch(origin+route,{headers:{'user-agent':agent}});
    assert.equal(response.status,200,route);
    const html=await response.text();assert.deepEqual(inspect(html,route+'.html'),[],route+' '+agent);
    assert.ok(html.includes(identity.address.streetAddress),route+' street');
    assert.ok(html.includes(identity.telephone),route+' JSON-LD phone');
    const dom=new JSDOM(html);
    try{
     for(const nap of dom.window.document.querySelectorAll('.business-nap')){
      assert.ok(nap.textContent.includes('25 Hillcrest Ave'),route);
      assert.ok(nap.textContent.includes('Iselin'),route);
      assert.equal(nap.querySelector('[itemprop="telephone"]').getAttribute('href'),identity.phoneHref,route);
     }
    }finally{dom.window.close();}
   }
  }
 }finally{await mf.dispose();}
});
