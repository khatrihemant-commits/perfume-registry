'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');const {Miniflare}=require('miniflare');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
function shard(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(16).padStart(8,'0').slice(0,2)}
test('every Spanish Product record has its real catalog offer, including translated aliases',()=>{
 const products=JSON.parse(read('products.json')),records={};for(let i=0;i<256;i++)Object.assign(records,JSON.parse(read('assets/spanish-seo/'+i.toString(16).padStart(2,'0')+'.json')));
 for(const p of products){const r=records['/products/'+p.slug];for(const record of [r,records[r.spanishPath]]){
  assert.equal(record.schema.offers.price,require('../../assets/catalog-policy.js').retailPrice(p.price).toFixed(2),p.slug);assert.equal(record.schema.offers.priceCurrency,'USD');assert.equal(record.schema.offers.url,'https://www.perfumeregistry.com/es'+r.spanishPath);
  assert.equal(record.schema.aggregateRating,undefined);assert.equal(record.schema.review,undefined);assert.ok(record.html.includes('USD '+require('../../assets/catalog-policy.js').retailPrice(p.price).toFixed(2)));
 }}
});
test('workerd emits eligible Product JSON-LD for a reported Fragluxe Spanish URL and redirects the legacy URL',async()=>{
 const slug='fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz',p='/productos/'+slug;
 const mf=new Miniflare({modules:true,script:read('scripts/seo-ssr/spanish-seo-adapter.js')+'\nexport default {async fetch(request,env){return await handleSpanishSEO(request,env.ASSETS.fetch.bind(env.ASSETS))}}',compatibilityDate:'2025-01-01',serviceBindings:{ASSETS:async req=>{
  const url=new URL(req.url);return new Response(url.pathname==='/index.html'?read('index.html'):read(url.pathname.slice(1)),{headers:{'content-type':url.pathname.endsWith('.json')?'application/json':'text/html'}});
 }}});
 try{
  const response=await mf.dispatchFetch('https://www.perfumeregistry.com/es'+p),html=await response.text();assert.equal(response.status,200);
  const dom=new JSDOM(html),schemas=Array.from(dom.window.document.querySelectorAll('script[type="application/ld+json"]'),el=>JSON.parse(el.textContent));assert.ok(schemas.length);
  for(const schema of schemas)if(schema['@type']==='Product'){assert.ok(Number(schema.offers.price)>0);assert.equal(schema.offers.priceCurrency,'USD');assert.equal(schema.offers.url,'https://www.perfumeregistry.com/es'+p)}
  assert.ok(schemas.some(s=>s['@type']==='Product'));
  const legacy=await mf.dispatchFetch('https://www.perfumeregistry.com/es/products/'+slug,{redirect:'manual'});assert.equal(legacy.status,301);assert.equal(legacy.headers.get('location'),'https://www.perfumeregistry.com/es'+p);
 }finally{await mf.dispose()}
});
test('cart core opens, traps focus, closes with Escape and restores focus without aria-hidden controls',()=>{
 const dom=new JSDOM('<body><button id="cartToggle">Cart</button><main><a href="/">Home</a></main><div id="overlay"></div><div id="drawer" role="dialog" hidden inert><button id="closeDrawer">Close</button><input id="last"></div></body>',{url:'https://www.perfumeregistry.com',runScripts:'outside-only'}),w=dom.window;
 try{
  w.eval(read('assets/config.js'));w.eval(read('assets/core.js'));w.loadPayPalSDK=()=>{};
  const d=w.document,el=d.getElementById('drawer'),trigger=d.getElementById('cartToggle'),first=d.getElementById('closeDrawer'),last=d.getElementById('last');
  trigger.focus();trigger.click();assert.equal(el.hidden,false);assert.equal(el.hasAttribute('inert'),false);assert.equal(el.hasAttribute('aria-hidden'),false);assert.equal(el.getAttribute('aria-modal'),'true');assert.equal(d.activeElement,first);assert.ok(d.querySelector('main').hasAttribute('inert'));
  last.focus();d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true}));assert.equal(d.activeElement,first);
  first.focus();d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Tab',shiftKey:true,bubbles:true,cancelable:true}));assert.equal(d.activeElement,last);
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));assert.ok(el.hidden);assert.ok(el.hasAttribute('inert'));assert.equal(d.activeElement,trigger);assert.equal(el.hasAttribute('aria-hidden'),false);assert.equal(d.querySelector('main').hasAttribute('inert'),false);
  trigger.click();first.click();assert.ok(el.hidden);assert.equal(d.activeElement,trigger);
 }finally{w.close()}
});
test('authored shell and template have semantic payment badges and initially inert cart',()=>{
 for(const file of ['index.html','page-template.html']){const dom=new JSDOM(read(file)),doc=dom.window.document;
  const drawer=doc.getElementById('drawer');assert.ok(drawer.hidden,file);assert.ok(drawer.hasAttribute('inert'),file);assert.equal(drawer.hasAttribute('aria-hidden'),false);
  for(const badge of doc.querySelectorAll('.pay-badge[aria-label]'))assert.equal(badge.getAttribute('role'),'img');dom.window.close();
 }
});
