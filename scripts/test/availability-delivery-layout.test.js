'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('Spanish product offers use confirmed inventory and delivery windows, without invented reviews',()=>{
 let count=0;
 for(let i=0;i<256;i++)for(const [url,r]of Object.entries(JSON.parse(read('assets/spanish-seo/'+i.toString(16).padStart(2,'0')+'.json')))){
  if(!url.startsWith('/products/'))continue;count++;
  const s=r.schema,o=s.offers,d=o.shippingDetails.deliveryTime;
  assert.equal(o.availability,'https://schema.org/InStock');
  assert.deepEqual([d.handlingTime.minValue,d.handlingTime.maxValue,d.handlingTime.unitCode],[1,2,'DAY']);
  assert.deepEqual([d.transitTime.minValue,d.transitTime.maxValue,d.transitTime.unitCode],[3,5,'DAY']);
  assert.equal(s.aggregateRating,undefined);assert.equal(s.review,undefined);
  assert.ok(r.html.includes('En stock.'));assert.ok(r.html.includes('3–5'));
 }
 assert.equal(count,JSON.parse(read('products.json')).length);
});
test('notice is set before the header renders, without waiting for asynchronous translation',()=>{
 const html=read('index.html');
 for(const [route,stored,visible]of [['/es/productos/test',null,true],['/',null,false],['/','es',true],['/fr/faq','es',false]]){
  const dom=new JSDOM(html,{url:'https://www.perfumeregistry.com'+route,runScripts:'outside-only'});
  try{
   if(stored)dom.window.localStorage.setItem('perfumeregistry_language',stored);
   const script=dom.window.document.getElementById('initial-language-notice');dom.window.eval(script.textContent);
   assert.equal(dom.window.document.getElementById('spanishNotice').hidden,!visible,route);
   assert.ok(html.indexOf('id="initial-language-notice"')<html.indexOf('<header class="nav">'));
   const logo=dom.window.document.querySelector('img.logo-img');assert.equal(logo.width,640);assert.equal(logo.height,100);
  }finally{dom.window.close()}
 }
});

test('legacy product emitters no longer inject fabricated reviews, ratings or rating badges',()=>{
 for(const file of ['assets/core.js','assets/view.js','assets/app-v2.js','_worker.js','SEO-SSR.js','SEO-SSR-spanish.js','SEO-SSR-staging.js','scripts/generate-product-pages.js']){
  const s=read(file);assert.doesNotMatch(s,/aggregateRating\s*:|"aggregateRating"\s*:|Verified PerfumeRegistry Buyer/,file);
 }
 for(const file of ['assets/core.js','assets/app-v2.js'])assert.doesNotMatch(read(file),/perfumeregistry-pdp-rating-badge/,file);
});
