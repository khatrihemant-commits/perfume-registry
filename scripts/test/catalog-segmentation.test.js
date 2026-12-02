'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {concentration,format,priceTier,listingPrice,merchantTitle}=require('../lib/catalog-segments.cjs');
const {hubs,MINIMUM}=require('../lib/catalog-hubs.cjs');
const catalog=require('../../products.json');
test('Merchant segmentation uses catalog facts and exact retail boundaries, without guessed formats',()=>{
 const p={brand:'Versace',title:'Versace Pour Homme Mini EDT',size:'.17 oz',gender:'Men'};
 assert.equal(merchantTitle(p),'Versace Pour Homme Mini · Eau de Toilette · .17 oz · Men');assert.equal(concentration(p),'edt');assert.equal(format(p),'mini-sample');assert.equal(format({title:'Mystery',size:'3 oz'}),null);assert.equal(format({title:'Eau de Parfum Spray Refill 3 oz'}),null);
 assert.equal(format({title:'Eau de Parfum Spray 3 oz'}),'full-bottle');assert.equal(format({title:'Tester Eau de Parfum Spray 3 oz'}),'tester');assert.equal(format({title:'Gift Set 3 piece'}),'gift-set');assert.equal(priceTier({}),null);
 for(const p of catalog){const price=listingPrice(p);if(price!==null)assert.equal(priceTier(p),price<25?'under-25':price<50?'25-50':price<100?'50-100':'100-plus');assert.ok(merchantTitle(p).length<=150);}
});
test('Hub eligibility enforces minimum, stock policy and deterministic catalog-only membership',()=>{
 assert.equal(hubs(catalog.slice(0,MINIMUM-1)).length,0);const all=hubs(catalog);assert.ok(all.length>=4);for(const h of all){assert.ok(h.items.length>=MINIMUM);assert.deepEqual(h.items.map(x=>x.id),[...h.items].sort((a,b)=>String(a.id).localeCompare(String(b.id))).map(x=>x.id));}
 assert.equal(hubs(catalog.map(p=>({...p,active:false}))).length,0);
});
test('Generated bilingual hubs have matching schema, canonical/hreflang, sitemap and discovery links',()=>{
 const manifest=JSON.parse(fs.readFileSync('public/hub-content/manifest.json'));for(const h of manifest.hubs)for(const lang of ['en','es']){const html=fs.readFileSync('public/hub-content/'+lang+'-'+h.key+'.html','utf8');assert.ok(html.includes('href="https://www.perfumeregistry.com'+h[lang]+'"'));for(const l of ['en','es','x-default'])assert.ok(html.includes('hreflang="'+l+'"'));const schema=JSON.parse(html.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1]);assert.equal(schema[0].itemListElement.length,Math.min(60,h.count));assert.equal(schema[1]['@type'],'BreadcrumbList');assert.ok(!html.includes('FAQPage'));assert.ok(html.includes('What determines this selection?')||html.includes('¿Qué determina esta selección?'));assert.ok(fs.readFileSync(lang==='es'?'sitemap-es.xml':'sitemap.xml','utf8').includes(h[lang]));}assert.ok(fs.readFileSync('index.html','utf8').includes('/discover/concentration-edp'));
});
test('Actual local Worker serves hubs, HEAD, aliases and rejects unknown/private paths',async()=>{
 const mf=require('../audit-route-rendering.cjs').createWorker();try{for(const path of ['/discover/concentration-edp','/es/descubrir/concentration-edp']){const r=await mf.dispatchFetch('https://www.perfumeregistry.com'+path);assert.equal(r.status,200);assert.match(await r.text(),/data-catalog-hub/);const head=await mf.dispatchFetch('https://www.perfumeregistry.com'+path,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');const query=await mf.dispatchFetch('https://www.perfumeregistry.com'+path+'?sort=x');assert.match(query.headers.get('x-robots-tag'),/noindex/);const alias=await mf.dispatchFetch('https://www.perfumeregistry.com'+path+'/',{redirect:'manual'});assert.equal(alias.status,301);}for(const path of ['/discover/not-real','/hub-content/manifest.json'])assert.equal((await mf.dispatchFetch('https://www.perfumeregistry.com'+path)).status,404);}finally{await mf.dispose();}
});
function analytics(){const calls=[],window={document:{getElementById:()=>({value:'Buyer@Example.test'})},dataLayer:[],gtag(...args){calls.push(args);}};vm.runInNewContext(fs.readFileSync('assets/google-ads-purchase.js','utf8'),{window});return {window,calls};}
test('Ads adapter is default-deny, transient event-scoped PII, no duplicate purchase/conversion and clearable',()=>{
 const {window:w,calls}=analytics(),p={transaction_id:'one',value:42,currency:'USD',items:[{item_id:'sku',item_name:'Name',price:42,quantity:1}]};w.gtag('event','conversion',p);assert.equal(calls[0][2].user_data,undefined);w.GoogleAdsPurchase.setConsent({ad_user_data:'granted',ad_storage:'granted'});w.gtag('event','conversion',p);assert.equal(calls[1][2].user_data.email,'buyer@example.test');assert.equal(p.user_data,undefined);w.gtag('event','purchase',p);w.gtag('event','purchase',p);assert.equal(w.dataLayer.length,1);assert.equal(w.dataLayer[0].enhanced_conversion_ready,true);assert.ok(!JSON.stringify(w.dataLayer).includes('buyer'));assert.equal(calls.filter(x=>x[1]==='conversion').length,2);w.GoogleAdsPurchase.setConsent({});w.gtag('event','conversion',p);assert.equal(calls.at(-1)[2].user_data,undefined);
});
