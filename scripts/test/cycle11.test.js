'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom'),{createWorker}=require('../audit-route-rendering.cjs');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),catalog=require('../../products.json'),origin='https://www.perfumeregistry.com';
const ids=['573354','400050','562032','550718'];
// Historical records are test evidence only; never reinsert a removed supplier SKU into production.
const retired=require('./fixtures/cycle11-retired-products.json');
const contractCatalog=[...catalog,...retired.filter(p=>!catalog.some(current=>current.id===p.id))];
test('browser product lookup accepts only one exact slug or ID, never name, size or numeric suffix similarity',()=>{
 const core=read('assets/core.js'),start=core.indexOf('window.findProductBySlug=function'),end=core.indexOf(',window.wishlist=',start);
 const app=read('assets/app-v2.js'),a=app.indexOf('function t(e){if(!e)return null'),z=app.indexOf('window.getRatingAndReviews=e',a);
 const dom=new JSDOM('',{runScripts:'outside-only'}),w=dom.window;
 try{w.state={all:contractCatalog};w.eval(core.slice(start,end)+';');w.eval(app.slice(a,z)+'window.exactApp=t;');
  for(const id of ids){const p=contractCatalog.find(p=>p.id===id);for(const resolve of [w.findProductBySlug,w.exactApp]){assert.equal(resolve(p.slug).id,id);assert.equal(resolve(id).id,id);assert.equal(resolve(p.slug+'-not-a-variant'),null);assert.equal(resolve('prefix-'+id),null);}}
  w.state.all=catalog;for(const p of retired.filter(p=>!catalog.some(current=>current.id===p.id)))for(const resolve of [w.findProductBySlug,w.exactApp]){assert.equal(resolve(p.slug),null);assert.equal(resolve(p.id),null);}
  assert.equal(w.findProductBySlug(catalog[0].slug,[catalog[0],{...catalog[0],id:'different'}]),null);
  assert.doesNotMatch(app,/n\.endsWith\(t\)|\.45|Math\.min\(1,.*size/);
 }finally{w.close();}
});
test('reported exact PDP variants retain initial and hydrated identity; Spanish UI and one FAQ are server rendered',async()=>{
 const worker=createWorker();try{
 for(const id of ids){const p=catalog.find(p=>p.id===id),historical=retired.find(p=>p.id===id);
 if(!p){assert.ok(historical,'Missing SKU must have historical identity evidence');for(const prefix of ['/products/','/es/productos/'])for(const method of ['GET','HEAD']){await require('./helpers/assert-historical-archive.cjs')(worker,prefix+historical.slug,method,id);}continue;}
 for(const lang of ['en','es']){
  const route=(lang==='es'?'/es/productos/':'/products/')+p.slug,r=await worker.dispatchFetch(origin+route);assert.equal(r.status,200);
  const dom=new JSDOM(await r.text(),{url:origin+route,runScripts:'outside-only'}),w=dom.window;
  try{const d=w.document,h1=d.querySelector('#pdName').textContent;assert.ok(h1.includes(p.size));assert.equal(d.querySelectorAll('#pdFaqAccordion').length,1);assert.equal(d.querySelectorAll('#pdFaqAccordion details').length,3);assert.equal(d.querySelectorAll('#json-ld-faq-schema').length,0);
   const product=[...d.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent)).find(v=>v['@type']==='Product');assert.equal(product.sku,id);
   for(const language of ['en','es','x-default'])assert.equal(d.querySelectorAll('link[hreflang="'+language+'"]').length,1);
   assert.doesNotMatch(d.querySelector('#pdDesc').textContent,/Supplier description|no verified scent|not independently verified|No tenemos notas/);
   if(lang==='es'){assert.match(d.querySelector('#pdAddBtn').textContent,/Añadir/);assert.match(d.querySelector('#pdFaqAccordion').textContent,/sin abrir/);assert.doesNotMatch(d.querySelector('#view-product').textContent,/Add to Bag|Buy Now|Shipping & Returns|You May Also Like|Guaranteed Safe/);}
   w.state={all:catalog,bySlug:Object.fromEntries(catalog.map(p=>[p.slug,p])),byId:Object.fromEntries(catalog.map(p=>[p.id,p]))};w.catalogLoaded=true;w.fetch=async()=>({ok:false});w.scrollTo=w.wireCardEvents=()=>{};w.eval(read('assets/catalog-policy.js'));w.eval(read('assets/view.js'));w.renderFrequentlyBoughtTogether=()=>'';w.productCard=()=>'';w.fmt=p=>'$'+p;w.isWished=()=>false;w.renderProductDetail(p.slug);
   assert.ok(d.querySelector('#pdName').textContent.includes(p.size));assert.equal(d.querySelectorAll('#pdFaqAccordion').length,1);assert.equal(d.querySelector('link[rel=canonical]').href,origin+route);
  }finally{w.close();}
 }}
 // Historical exact SKU ownership can redirect, never choose a related size.
 const history=require('../data/product-url-history.json');const aliases=require('../generate-product-url-aliases.cjs').compile(history,catalog);
 for(const id of ['400050','562032']){const p=catalog.find(p=>p.id===id);const entries=Object.entries(aliases.aliases||aliases);const entry=entries.find(([slug,v])=>slug!==p.slug&&(String(v)===id||String(v?.id||v?.sku)===id));assert.ok(entry,'Historical alias for '+id);if(entry){const r=await worker.dispatchFetch(origin+'/products/'+entry[0],{redirect:'manual'});assert.equal(r.status,301);assert.equal(r.headers.get('location'),origin+'/products/'+p.slug);}}
 for(const key of ['obsession-1-7-wrong','bharara-bleu-unknown','prefix-550718'])assert.equal((await worker.dispatchFetch(origin+'/products/'+key)).status,404);
 }finally{await worker.dispose();}
});
test('confirmed public video is optional, exact SKU scoped and fails open without binding, bad ID, private or missing KV',async()=>{
 const p=catalog.find(p=>p.id==='573354'),route=origin+'/products/'+p.slug;
 const worker=createWorker(undefined,{kvNamespaces:['VIDEOS'],bindings:{PRODUCT_VIDEO_SCHEMA:'true'}});
 try{const kv=await worker.getKVNamespace('VIDEOS');const valid={youtubeVideoId:'aBcdEFghI12',title:p.name,privacyStatus:'public',uploadedAt:1794000000000,productId:p.id,slug:p.slug};
 for(const [receipt,expected]of [[null,false],[{...valid,youtubeVideoId:'fake'},false],[{...valid,privacyStatus:'private'},false],[{...valid,productId:'other'},false],[valid,true]]){
  if(receipt)await kv.put('product_youtube:'+p.id,JSON.stringify(receipt));const r=await worker.dispatchFetch(route);assert.equal(r.status,200);const d=new JSDOM(await r.text()).window.document;const node=d.querySelector('script[data-confirmed-product-video]');assert.equal(!!node,expected);if(node){const schema=JSON.parse(node.textContent);assert.equal(schema.about.sku,p.id);assert.equal(schema.embedUrl,'https://www.youtube.com/embed/aBcdEFghI12');}
 }
 }finally{await worker.dispose();}
 const w=createWorker();try{assert.equal((await w.dispatchFetch(route)).status,200);}finally{await w.dispose();}
});
test('revised guides preserve publication evidence and contain bilingual verdict and exact bottle shortlist',()=>{
 const {load,render}=require('../generate-citation-guides.cjs'),{record}=require('../sync-guide-translations.cjs'),guides=load();
 for(const slug of ['best-office-colognes-for-men','best-winter-colognes-for-men','is-creed-authentic-how-to-verify','best-niche-unisex-fragrances-2024']){assert.match(guides[slug].modifiedDate,/^2026-11-07/);assert.ok(guides[slug].publishDate);}
 const g=guides['versace-eros-edt-vs-edp-vs-parfum'];assert.deepEqual(Array.from(g.featuredSkus),['498150','554295','567334']);assert.match(render(g,catalog),/Best Overall/);assert.match(record(g).html,/Mejor para invierno/);assert.doesNotMatch(render(g,catalog),/8–12|6–8|5–15%|Eros Flame Mini|Crystal Noir Mini/);
 for(const slug of ['best-beginner-fragrances-for-men','best-first-perfume-for-teenagers']){const g=guides[slug];for(const id of g.featuredSkus){const p=catalog.find(p=>p.id===id);assert.ok(p);assert.ok(render(g,catalog).includes('/products/'+p.slug));assert.ok(record(g).html.includes('/es/productos/'+p.slug));}}
});


test('optional video disabled path makes no KV calls; KV timeout and errors leave HTML response usable',async()=>{
 const source=read('_worker.js'),a=source.indexOf('async function withConfirmedProductVideo('),z=source.indexOf('const historicalContinuityWorker = {',a);
 assert.ok(a>=0&&z>a,'Expected video decorator and following Worker boundary');
 const p=catalog.find(p=>p.id==='573354');const passthrough=async(request,response)=>response;
 const decorate=new Function('getProductBySlug','SITE_URL','withCuratedPresentation','withPdpDelivery','withStorefrontUI','withPdpCatalogChoices','withBoutiquePresentation','withProductOrderClarity','withRelatedBuyerGuides','return ('+source.slice(a,z).trim()+');')(async()=>p,origin,passthrough,passthrough,passthrough,passthrough,passthrough,passthrough,passthrough);
 const request=new Request(origin+'/products/'+p.slug);let calls=0;
 for(const env of [{},{VIDEOS:{get(){calls++;throw Error('must not read')}}}]){const response=new Response('original');assert.equal(await decorate(request,response,env),response);}assert.equal(calls,0);
 for(const get of [()=>Promise.reject(Error('offline')),()=>new Promise(()=>{})]){const response=new Response('original'),start=Date.now();assert.equal(await decorate(request,response,{PRODUCT_VIDEO_SCHEMA:'true',VIDEOS:{get}}),response);assert.ok(Date.now()-start<500);}
});
