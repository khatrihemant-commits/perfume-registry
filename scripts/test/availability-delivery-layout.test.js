'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('Spanish product offers reflect only explicit catalog inventory and preserve delivery windows, without invented reviews',()=>{
 let count=0;const catalog=new Map(JSON.parse(read('products.json')).map(p=>[String(p.id),p]));
 const {availabilityPresentation}=require('../lib/availability-presentation.cjs');
 for(let i=0;i<256;i++)for(const [url,r]of Object.entries(JSON.parse(read('assets/spanish-seo/'+i.toString(16).padStart(2,'0')+'.json')))){
  if(!url.startsWith('/products/'))continue;count++;
  const s=r.schema,o=s.offers,d=o.shippingDetails.deliveryTime;
  assert.equal(o.availability,availabilityPresentation(catalog.get(String(s.sku))).schema||undefined);
  assert.deepEqual([d.handlingTime.minValue,d.handlingTime.maxValue,d.handlingTime.unitCode],[1,2,'DAY']);
  assert.deepEqual([d.transitTime.minValue,d.transitTime.maxValue,d.transitTime.unitCode],[3,5,'DAY']);
  assert.equal(s.aggregateRating,undefined);assert.equal(s.review,undefined);
  assert.ok(r.html.includes(availabilityPresentation(catalog.get(String(s.sku)),true).text));
 }
 assert.equal(count,JSON.parse(read('products.json')).length);
});
test('English authored shell never contains the Spanish translation banner, even with stored language',()=>{
 const html=read('index.html');assert.doesNotMatch(html,/El contenido traducido automáticamente/);
 for(const route of ['/','/products/test']){const dom=new JSDOM(html,{url:'https://www.perfumeregistry.com'+route,runScripts:'outside-only'});try{dom.window.localStorage.setItem('perfumeregistry_language','es');dom.window.eval(dom.window.document.getElementById('initial-language-notice').textContent);assert.equal(dom.window.document.getElementById('spanishNotice'),null);}finally{dom.window.close();}}
});

test('legacy product emitters no longer inject fabricated reviews, ratings or rating badges',()=>{
 for(const file of ['assets/core.js','assets/view.js','assets/app-v2.js','_worker.js','SEO-SSR.js','SEO-SSR-spanish.js','SEO-SSR-staging.js','scripts/generate-product-pages.js']){
  let s=read(file);if(file==='_worker.js'){const approved=s.match(/\/\/ generated-review-hub:start([\s\S]*?)\/\/ generated-review-hub:end/);assert.ok(approved);assert.match(approved[1],/function rating\(reviews\)\{if\(!reviews.length\)return \{\}/);s=s.replace(approved[0],'');}assert.doesNotMatch(s,/aggregateRating\s*:|"aggregateRating"\s*:|Verified PerfumeRegistry Buyer/,file);
 }
 for(const file of ['assets/core.js','assets/app-v2.js'])assert.doesNotMatch(read(file),/perfumeregistry-pdp-rating-badge/,file);
});
