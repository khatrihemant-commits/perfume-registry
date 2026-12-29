'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{JSDOM}=require('jsdom');
const read=p=>fs.readFileSync(p,'utf8'),paa=require('../lib/brand-paa.cjs'),policy=require('../lib/store-policy-schema.cjs'),unit=require('../../assets/product-unit-value.js'),catalog=require('../../products.json'),facts=require('../../assets/brand-paa-facts.json');
const c={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(read('.generated/catalog-config.js'),c);

test('Cycle53 search and retrieval robots groups allow all canonical hubs, product and sitemap routes',()=>{
 const allowed=require('../audit-post-merge.cjs').robotsAllowed;assert.equal(typeof allowed,'function');const text=read('robots.txt');
 for(const bot of ['Googlebot','Bingbot','OAI-SearchBot','Claude-SearchBot','PerplexityBot']){for(const route of ['/products/'+catalog[0].slug,'/es/productos/'+catalog[0].slug,'/sitemap.xml','/sitemap-es.xml',...Object.keys(facts).flatMap(s=>['/brand/'+s,'/es/brand/'+s,'/es/marca/'+s])])assert.ok(allowed(text,bot,route),bot+route);}
});

test('Cycle53 documented store shipping tiers and returns express the unchanged US policy',()=>{
 const value=policy.policies(),conditions=value.hasShippingService.shippingConditions;assert.equal(value.hasShippingService['@type'],'ShippingService');
 for(const price of [0,49.98,49.99,50,50.01,500]){const match=conditions.filter(s=>price>=(s.orderValue.minValue??0)&&price<=(s.orderValue.maxValue??Infinity));assert.equal(match.length,1);assert.equal(match[0].shippingDestination.addressCountry,'US');assert.equal(match[0].shippingRate.currency,'USD');assert.equal(match[0].shippingRate.value,price>=50?0:7.95);}
 const ret=value.hasMerchantReturnPolicy;assert.equal(ret.applicableCountry,'US');assert.equal(ret.returnPolicyCountry,'US');assert.equal(ret.merchantReturnDays,30);assert.equal(ret.returnFees,'https://schema.org/ReturnFeesCustomerResponsibility');assert.equal(ret.returnMethod,'https://schema.org/ReturnByMail');assert.match(ret.description,/unopened items in original condition/);assert.ok(!ret.returnShippingFeesAmount);
});

test('Cycle53 prebuilt artifacts and named decision SKUs match full active catalog scans with no fabricated stock',()=>{
 let max=0;for(const [slug,f]of Object.entries(facts)){const hub=c.window.BRAND_HUBS[slug],keys=new Set(hub.matchers.map(paa.key)),items=catalog.filter(p=>keys.has(paa.key(p.brand))&&p.active!==false&&p.status!=='archived');assert.deepEqual(paa.facts(hub,items),f);
  for(const key of ['bestUnitValueSku','lowestInStockSku','freeShippingEligibleSku'])assert.equal(f[key],null);const file=read('public/assets/brand-pages/'+slug+'.json'),page=JSON.parse(file);max=Math.max(max,Buffer.byteLength(file));assert.equal(page.version,53);assert.equal(page.count,items.length);assert.equal(page.slug,slug);require('../lib/cycle86-snapshot-contract.cjs').verify(page.hero,c.window.BRAND_FAQS.snapshots[slug].en,slug);assert.equal(JSON.parse(page.schemaJSON)['@graph'].find(n=>String(n['@id']).endsWith('#in-stock')).numberOfItems,0);
  const dom=new JSDOM(page.hero);try{const d=dom.window.document;assert.equal(d.querySelectorAll('[data-brand-decision]').length,3);for(const el of d.querySelectorAll('[data-brand-decision]')){assert.equal(el.querySelectorAll('a').length,0);assert.match(el.textContent,/Not verifiable/);}assert.equal(d.querySelectorAll('[data-brand-format-cues] li').length,5);}finally{dom.window.close();}
 }assert.ok(max<2000000);assert.ok(Buffer.byteLength(read('public/assets/config-product.js'))<100000);assert.ok(Buffer.byteLength(read('assets/brand-faqs-worker.mjs'))<1000000);
});

test('Cycle53 synthetic explicit stock picks respect unit eligibility, price threshold and excluded records',()=>{
 const make=(id,cost,oz,extra={})=>({id,slug:'fixture-'+id,brand:'Fixture',name:'Fixture Eau de Parfum Spray '+oz+' oz',type:'Eau de Parfum Spray '+oz+' oz',size:oz+' oz',price:cost,in_stock:true,...extra});
 const input=[make('inactive',1,10,{active:false}),make('archived',1,10,{status:'archived'}),make('out',1,10,{in_stock:false}),make('entry',10,1),make('unit',40,10),make('free',38,2)],items=paa.itemsFor({name:'Fixture'},paa.indexCatalog(input)),f=paa.facts({name:'Fixture'},items);
 // Retail prices use the existing tiered policy; no new formula is introduced.
 const {retailPrice}=require('../../assets/catalog-policy.js');assert.equal(f.lowestInStockSku,'entry');assert.equal(f.bestUnitValueSku,'unit');assert.equal(f.freeShippingEligibleSku,'free');assert.ok(f.freeShippingEligible.price>=50);assert.equal(f.bestUnitValue.perOunce,unit.facts(input.find(p=>p.id==='unit'),retailPrice(40)).perOunce);
 const graph=require('../lib/brand-entity-graph.cjs').graph('fixture',{name:'Fixture'},f,items,false,p=>p,[]),verified=graph['@graph'].find(n=>String(n['@id']).endsWith('#in-stock'));assert.ok(verified.itemListElement.every(row=>items.some(p=>p.in_stock===true&&row.url.endsWith('/'+p.slug))));assert.equal(new Set(verified.itemListElement.map(p=>p.url)).size,verified.numberOfItems);
});

test('Cycle53 bounded artifact cache evicts old entries, rejects malformed assets and makes no catalog request',async()=>{
 const worker=read('_worker.js'),a=worker.indexOf('const brandPageCache=new Map()'),b=worker.indexOf('// --- 7. PRE-RENDER HANDLER ---',a),scope={Request,Response,URL};vm.runInNewContext(worker.slice(a,b)+';this.get=getBrandPageArtifact;this.size=()=>brandPageCache.size;this.chars=()=>brandPageCacheChars;',scope);
 let calls=0;const env={ASSETS:{fetch:async r=>{calls++;assert.match(new URL(r.url).pathname,/^\/assets\/brand-pages\//);const slug=new URL(r.url).pathname.split('/').pop().replace('.json','');return new Response(JSON.stringify({version:53,slug,count:0,hero:'x',schemaJSON:JSON.stringify({'@graph':[]}),views:{en:{count:0,cards:'',filters:'',nav:''},es:{count:0,cards:'',filters:'',nav:''}}}),{headers:{'content-type':'application/json'}});}}};const request=new Request('https://www.perfumeregistry.com/brand/chanel');
 const first=await scope.get('chanel',env,request);assert.equal(await scope.get('chanel',env,request),first);assert.equal(calls,1);for(let i=0;i<20;i++)await scope.get('fixture-'+i,env,request);assert.ok(scope.size()<=4);assert.ok(scope.chars()<=4000000);assert.equal(await scope.get('bad',{ASSETS:{fetch:async()=>new Response('<html>SPA</html>',{headers:{'content-type':'text/html'}})}},request),null);
});

test('Cycle53 actual Worker brand SSR succeeds with product catalog asset access forbidden',async()=>{
 const {createWorker,assets}=require('../audit-route-rendering.cjs');let scans=0;const mf=createWorker(async request=>{if(new URL(request.url).pathname==='/products.json'){scans++;throw Error('No catalog fetch permitted for brand SSR');}return assets(request);});try{for(const route of ['/brand/chanel','/es/marca/chanel','/brand/afnan','/es/marca/afnan']){const response=await mf.dispatchFetch('https://www.perfumeregistry.com'+route);assert.equal(response.status,200,route);assert.ok((await response.text()).includes('data-brand-quick-shop'));}assert.equal(scans,0);}finally{await mf.dispose();}
});

test('Cycle53 EN/ES hydration keeps the verified main collection and deduplicates route schemas',()=>{
 const slug='chanel',page=JSON.parse(read('public/assets/brand-pages/'+slug+'.json'));
 for(const es of [false,true]){const dom=new JSDOM('<head><script type="application/ld+json">'+page.schemaJSON+'</script></head><body></body>',{url:'https://www.perfumeregistry.com'+(es?'/es/marca/':'/brand/')+slug,runScripts:'outside-only'});try{const w=dom.window;w.eval(read('.generated/catalog-config.js'));w.eval(read('assets/spanish-routes.js'));w.eval(read('assets/collection-schema.js'));for(let i=0;i<2;i++)w.injectCollectionSchema('brand',slug,'Chanel',catalog);const graphs=[...w.document.querySelectorAll('script[type="application/ld+json"]')].flatMap(el=>JSON.parse(el.textContent)['@graph']||[]),collections=graphs.filter(n=>n['@type']==='CollectionPage'),lists=graphs.filter(n=>n['@type']==='ItemList');assert.equal(collections.length,1);assert.equal(lists.length,1);assert.equal(lists[0].numberOfItems,0);assert.equal(collections[0].mainEntity['@id'],lists[0]['@id']);assert.equal(collections[0].inLanguage,es?'es':'en');assert.equal(graphs.filter(n=>n['@type']==='FAQPage').length,1);}finally{dom.window.close();}}
});

test('Cycle53 EN/ES initial PDP category and offer facts preserve the established listing policy',async()=>{
 const {createWorker}=require('../audit-route-rendering.cjs'),{availabilityPresentation}=require('../lib/availability-presentation.cjs'),{retailPrice}=require('../../assets/catalog-policy.js'),p=catalog.find(p=>p.slug==='ralph-lauren-romance-eau-de-parfum-spray-3-4-oz'),mf=createWorker();
 function nodes(v){if(!v||typeof v!=='object')return [];return [...(v['@type']==='Product'?[v]:[]),...Object.values(v).flatMap(x=>Array.isArray(x)?x.flatMap(nodes):nodes(x))];}
 try{for(const prefix of ['/products/','/es/productos/']){const response=await mf.dispatchFetch('https://www.perfumeregistry.com'+prefix+p.slug);assert.equal(response.status,200);const dom=new JSDOM(await response.text());try{const products=[...dom.window.document.querySelectorAll('script[type="application/ld+json"]')].flatMap(el=>nodes(JSON.parse(el.textContent)));assert.equal(products.length,1);const product=products[0];assert.equal(product.sku,String(p.id));assert.equal(product.category,p.category);assert.equal(Number(product.offers.price),retailPrice(p.price));assert.equal(product.offers.priceCurrency,'USD');assert.equal(product.offers.availability,availabilityPresentation(p).schema);assert.equal(product.offers.itemCondition,'https://schema.org/NewCondition');}finally{dom.window.close();}}}finally{await mf.dispose();}
});
