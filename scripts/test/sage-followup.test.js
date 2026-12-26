'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const {createWorker}=require('../audit-route-rendering.cjs');
const {normalizeData}=require('../normalize-business-identity.cjs');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),origin='https://www.perfumeregistry.com';
test('authored shells have named newsletter fields, native dismiss controls and dimensioned lightbox images',()=>{
 for(const file of ['index.html','page-template.html']){
  const dom=new JSDOM(read(file),{runScripts:'outside-only',url:origin});try{const d=dom.window.document;
   assert.equal(d.querySelector('#newsletterForm input[type=email]').name,'email');
   assert.ok(d.querySelector('label[for=newsletterEmail]'));
   assert.equal(d.querySelector('#overlay').tagName,'BUTTON');assert.equal(d.querySelector('#overlay').type,'button');assert.ok(d.querySelector('#overlay').getAttribute('aria-label'));
   if(file==='index.html'){
    const button=d.querySelector('#filtersBackdrop');assert.equal(button.tagName,'BUTTON');assert.equal(button.type,'button');
    d.querySelector('#shopFilters').classList.add('mobile-open');button.classList.add('active');button.onclick=dom.window.Function('event',button.getAttribute('onclick'));button.click();assert.ok(!button.classList.contains('active'));assert.ok(!d.querySelector('#shopFilters').classList.contains('mobile-open'));
   }
   assert.equal(d.querySelector('#lightboxImg'),null);assert.equal(d.querySelector('#perfumeregistry-lightbox'),null);const source=read('assets/app-v2.js'),a=source.indexOf('window.openLightbox='),z=source.indexOf(',window.initStickyAddToCart=',a);assert.ok(a>0&&z>a);dom.window.eval(source.slice(a,z)+';');dom.window.openLightbox('/assets/test-image.jpg');const overlay=d.getElementById('perfumeregistry-lightbox'),image=overlay.querySelector('img');assert.equal(overlay.style.position,'fixed');assert.equal(image.getAttribute('src'),'/assets/test-image.jpg');assert.equal(image.style.objectFit,'contain');assert.ok(image.alt);dom.window.closeLightbox();assert.equal(overlay.style.display,'none');
   assert.doesNotMatch(read(file),/"@type"\s*:\s*"WebApplication"/);
  }finally{dom.window.close();}
 }
 assert.match(read('assets/app.css'),/\.overlay\s*\{ visibility: hidden;/);assert.match(read('assets/app.css'),/\.overlay\.open\s*\{ visibility: visible;/);
});
test('nested retailer schemas have a canonical URL without altering manufacturers',()=>{
 const x={provider:{'@type':'Organization',name:'PerfumeRegistry'},brand:{'@type':'Organization',name:'Chanel'}};normalizeData(x);assert.equal(x.provider.url,origin+'/');assert.equal(x.brand.url,undefined);
});
test('public routes retain canonical/alternates and do not emit quiz or collection Product markup',async()=>{
 const catalog=JSON.parse(read('products.json')),product=catalog.find(p=>p.slug==='calvin-klein-obsession-eau-de-toilette-spray-6-7-oz');
 const mf=createWorker(req=>{const p=new URL(req.url).pathname;
 if(/^\/assets\/(?:pdp-depth|brand-pages)\//.test(p)||p==='/assets/organic-growth-hubs.json')return require('../audit-route-rendering.cjs').assets(req);
  if(p==='/products.json')return Response.json(catalog);
  if(/^\/assets\/spanish-seo\/[a-f0-9]{2}\.json$/.test(p))return new Response(read(p.slice(1)),{headers:{'content-type':'application/json'}});
  return new Response(read('index.html'),{headers:{'content-type':'text/html'}});
 });
 try{for(const route of ['/','/brand/chanel','/shop/unisex-fragrances','/products/'+product.slug,'/es/productos/'+product.slug]){
  const response=await mf.dispatchFetch(origin+route);assert.equal(response.status,200,route);
  const dom=new JSDOM(await response.text());try{const d=dom.window.document;
   assert.equal(d.querySelectorAll('link[rel=canonical]').length,1);assert.equal(d.querySelector('link[rel=canonical]').href,origin+route);
   for(const lang of ['en','es'])assert.equal(d.querySelectorAll('link[hreflang='+lang+']').length,1,route+' '+lang);
   let products=0;function visit(x){if(!x||typeof x!=='object')return;assert.notEqual(x['@type'],'WebApplication',route);if(x['@type']==='Product')products++;Object.values(x).forEach(v=>Array.isArray(v)?v.forEach(visit):visit(v));}
   for(const s of d.querySelectorAll('script[type="application/ld+json"]'))visit(JSON.parse(s.textContent));
   if(!route.includes('/products/')&&!route.includes('/productos/'))assert.equal(products,0,route);else assert.ok(products>0,route);
   assert.doesNotMatch(d.querySelector('meta[name=description]').content,/verified batch.coded/i);
  }finally{dom.window.close();}
 }}finally{await mf.dispose();}
});
