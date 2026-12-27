'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const catalog=require('../../products.json'),scale=require('../lib/catalog-scale.cjs'),depth=require('../../assets/pdp-depth.js'),unit=require('../../assets/product-unit-value.js'),{retailPrice}=require('../../assets/catalog-policy.js');
test('catalog-scale assigns exactly clusters 51–120 and never materializes empty routes',()=>{
 const p=scale.plan(catalog);assert.deepEqual(p.rows.map(r=>r.id),Array.from({length:70},(_,i)=>51+i));
 const paths=new Set();for(const page of p.pages){assert.ok(page.items.length);for(const route of [page.en,page.es]){assert.ok(!paths.has(route),route);paths.add(route);}}
 assert.equal(p.rows.find(r=>r.query==='Zimaya').state,'deferred');
 for(const q of ['Montblanc','Ard Al Zaafaran']){const r=p.rows.find(r=>r.query===q);assert.ok(r.count>0,q);assert.equal(r.state,'existing',q);}
 assert.equal(scale.plan(catalog),p,'weak cached build projection');
});
test('catalog-scale bounded catalog pages cover each current or retained SKU exactly once',()=>{
 const p=scale.plan(catalog),seen=new Set(),eligible=require('../../assets/pdp-comparison.js').eligible,ledger=require('../data/published-membership.json');
 for(const bucket of p.buckets){assert.ok(bucket.items.length<=100);for(const item of bucket.items){assert.ok(!seen.has(String(item.id)));seen.add(String(item.id));assert.equal(p.byProduct.get(String(item.id)),bucket);}}
 const catalogIds=new Set(catalog.map(item=>String(item.id))),planned=new Set(p.products.map(item=>String(item.id)));
 assert.deepEqual(seen,catalogIds);assert.equal(planned.size,p.products.length);
 for(const item of p.products)assert.ok(seen.has(String(item.id)),item.id);
 // New supplier-missing records retain their directory parent, but are not
 // included in the current eligible planning projection or offered for sale.
 for(const item of catalog.filter(item=>!planned.has(String(item.id)))){
  assert.ok(!ledger.identities[String(item.id)],item.id);assert.equal(eligible(item),false,item.id);
  assert.equal(item.catalog_status,'missing_from_supplier',item.id);assert.equal(item.orderable,false,item.id);
  assert.equal(item.in_stock,false,item.id);assert.equal(item.availability,'out_of_stock',item.id);
 }
});
test('listing specifications render bilingual escaped facts without inferring missing packaging or unit values',()=>{
 for(const es of [false,true])for(const p of [catalog.find(p=>unit.facts(p,retailPrice(p.price))),{name:'Example <script>',brand:'A & B',type:'Gift Set',size:'3 pieces',id:'fixture'}]){
  const price=p.price?retailPrice(p.price):25,dom=new JSDOM(depth.specifications(p,price,es,unit.facts));try{
   const d=dom.window.document;assert.equal(d.querySelectorAll('table[data-product-specifications]').length,1);assert.equal(d.querySelectorAll('tr').length,9);assert.equal(d.querySelectorAll('th[scope="row"]').length,9);assert.equal(d.querySelectorAll('script').length,0);
   const cells=[...d.querySelectorAll('td')].map(n=>n.textContent);assert.equal(cells[0],p.brand);assert.equal(cells[1],p.name);assert.equal(cells[3],p.size);assert.equal(cells[4],'USD '+price.toFixed(2));assert.equal(cells[6],depth.packaging(p,es));assert.match(cells[7],/7\.95/);assert.match(cells[8],/30/);
   const value=unit.facts(p,price);if(value)assert.equal(cells[5],'USD '+value.perOunce.toFixed(2));else assert.match(cells[5],/Unavailable|No disponible/);
  }finally{dom.window.close();}
 }
});
test('prepared EN/ES PDP tables agree with rendered Product offer and unit schema without loading full catalog',async()=>{
 const {createWorker,assets}=require('../audit-route-rendering.cjs');let full=0;const worker=createWorker(async request=>{if(new URL(request.url).pathname==='/products.json'){full++;throw Error('Full catalog forbidden on PDP');}return assets(request);});
 try{const examples=[catalog.find(p=>unit.facts(p,retailPrice(p.price))),catalog.find(p=>/gift\s*set/i.test(p.name+' '+p.type))];
  for(const p of examples)for(const es of [false,true]){const response=await worker.dispatchFetch('https://www.perfumeregistry.com'+(es?'/es/productos/':'/products/')+p.slug);assert.equal(response.status,200);const dom=new JSDOM(await response.text());try{
   const d=dom.window.document,table=d.querySelector('table[data-product-specifications]');assert.ok(table,p.slug);const cells=[...table.querySelectorAll('td')].map(n=>n.textContent);
   const schemas=[...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>{const v=JSON.parse(n.textContent);return v['@graph']||[v];}),product=schemas.find(n=>n['@type']==='Product');assert.ok(product);for(const row of table.querySelectorAll('tr')){const name=row.querySelector('th').textContent,value=row.querySelector('td').textContent;assert.ok(product.additionalProperty.some(x=>x.name===name&&x.value===value),name);}assert.equal(Number(cells[4].replace('USD ','')),Number(product.offers.price));
   const value=unit.facts(p,retailPrice(p.price));if(value)assert.equal(Number(cells[5].replace('USD ','')),product.offers.unitPriceSpecification.price);else assert.ok(!product.offers.unitPriceSpecification);
  }finally{dom.window.close();}}
  assert.equal(full,0);
 }finally{await worker.dispose();}
});
const fs=require('node:fs'),base='https://www.perfumeregistry.com',read=p=>fs.readFileSync(p,'utf8');
test('all prepared SKU identities and specification projections are fresh, unique, bounded and attribute-linked',()=>{
 const seen={en:new Set(),es:new Set()},headings={en:new Set(),es:new Set()},identity=require('../lib/pdp-identity.cjs').identity;let count=0;
 for(const file of fs.readdirSync('public/assets/pdp-depth')){const raw=read('public/assets/pdp-depth/'+file);assert.ok(Buffer.byteLength(raw)<1500000);for(const r of Object.values(JSON.parse(raw).records)){count++;const p=r.product;for(const language of ['en','es']){const es=language==='es',expected=identity(p,es),heading=expected.name+' SKU '+p.id;assert.deepEqual(r.identity[language],expected);assert.ok(!seen[language].has(expected.title),p.slug);seen[language].add(expected.title);assert.ok(!headings[language].has(heading));headings[language].add(heading);assert.ok(expected.title.toLowerCase().includes(depth.displayText(p.brand).toLowerCase()));assert.ok(expected.title.includes(String(p.size||'').replace(/\s+/g,' ').trim()));assert.ok(expected.title.toLowerCase().includes(depth.displayText(depth.packaging(p,es)).toLowerCase()));assert.deepEqual(r.specifications[language],depth.specificationRows(p,retailPrice(p.price),es,unit.facts));const nav=r.choices[language].match(/<nav data-attribute-links[\s\S]*?<\/nav>/)?.[0];assert.ok(nav);const links=[...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);assert.ok(links.length>=2&&links.length<=6,p.slug+' '+links.length);assert.equal(new Set(links).size,links.length,p.slug+' duplicate attribute link');assert.ok(links.includes(scale.plan(catalog).byProduct.get(String(p.id))[language]));assert.ok(links.includes(es?'/es/guias/comparar-presentaciones-precios-politicas':'/guides/compare-fragrance-formats-prices-policies'),p.slug+' comparison guide');}}}
 assert.equal(count,catalog.length);assert.ok(fs.statSync('public/assets/config-product.js').size<220000);
});
test('deployed EN/ES sitemap shards have exact canonical coverage, reciprocal self/en/es/default links and XML size limits',()=>{
 const pairs=require('../sitemap-canonical-coverage.cjs').canonicalPairs(),map=new Map(pairs.flatMap(([en,es])=>[[base+en,[en,es]],[base+es,[en,es]] ]));
 for(const [file,language]of [['sitemap.xml',0],['sitemap-es.xml',1]]){const raw=require('../lib/deployed-sitemap.cjs').readLanguage('public',language?'es':'en'),nodes=[...raw.matchAll(/<url>([\s\S]*?)<\/url>/g)];assert.ok(Buffer.byteLength(raw)<50*1024*1024);assert.ok(nodes.length<50000);const seen=new Set();for(const [,node]of nodes){const url=node.match(/<loc>([^<]+)<\/loc>/)?.[1];assert.ok(!seen.has(url),url);seen.add(url);if(url===base+'/ai')continue;const pair=map.get(url);assert.ok(pair,url);assert.equal(url,base+pair[language]);for(const [lang,target]of [['en',pair[0]],['es',pair[1]],['x-default',pair[0]]])assert.ok(node.includes('hreflang="'+lang+'" href="'+base+target+'"'),url+' '+lang);}for(const pair of pairs)assert.ok(seen.has(base+pair[language]),pair[language]);}
});
test('every sitemap URL has a crawlable home-directory-collection path in at most three clicks',async()=>{
 const p=scale.plan(catalog),worker=require('../audit-route-rendering.cjs').createWorker(),hrefs=html=>new Set([...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m=>m[1]));
 try{for(const es of [false,true]){const home=es?'/es':'/',directory=p.index[es?'es':'en'],response=await worker.dispatchFetch(base+home);assert.equal(response.status,200);assert.ok(hrefs(await response.text()).has(directory),home);const index=await worker.dispatchFetch(base+directory);assert.equal(index.status,200);const linked=hrefs(await index.text()),reachable=new Set([home,directory,...linked]);const guideHub=es?'/es/guias':'/guides',homeLinks=hrefs(await (await worker.dispatchFetch(base+home)).text());assert.ok(homeLinks.has(guideHub),home+' guide hub');const guideResponse=await worker.dispatchFetch(base+guideHub);assert.equal(guideResponse.status,200,guideHub);for(const href of hrefs(await guideResponse.text()))reachable.add(href);for(const bucket of p.buckets){assert.ok(linked.has(bucket[es?'es':'en']));const html=read('public/hub-content/'+(es?'es-':'en-')+bucket.key+'.html');for(const href of hrefs(html))reachable.add(href);}for(const [,node]of require('../lib/deployed-sitemap.cjs').readLanguage('public',es?'es':'en').matchAll(/<loc>([^<]+)<\/loc>/g)){const path=new URL(node).pathname;assert.ok(reachable.has(path),path);}}
 }finally{await worker.dispose();}
});
for(const es of [false,true])test('all active '+(es?'ES':'EN')+' scale routes render canonical 200 with unique identity and valid breadcrumb/organization graphs',async()=>{
 const worker=require('../audit-route-rendering.cjs').createWorker(),titles=new Set(),headings=new Set(),{inspect,htmlSchemas}=require('../lib/cycle58-schema.cjs');
 try{for(const h of scale.plan(catalog).pages){const route=h[es?'es':'en'],r=await worker.dispatchFetch(base+route,{redirect:'manual'});assert.equal(r.status,200,route);assert.ok(!/noindex/.test(r.headers.get('x-robots-tag')));const html=await r.text(),title=html.match(/<title>(.*?)<\/title>/)?.[1],heading=html.match(/<h1>(.*?)<\/h1>/)?.[1];assert.ok(title&&!titles.has(title),route);titles.add(title);assert.ok(heading&&!headings.has(heading),route);headings.add(heading);assert.ok(html.includes('rel="canonical" href="'+base+route+'"'));assert.deepEqual(inspect(htmlSchemas(html)),[],route);for(const [lang,target]of [['en',h.en],['es',h.es],['x-default',h.en]])assert.ok(html.includes('hreflang="'+lang+'" href="'+base+target+'"'));assert.ok(h.items.length>0);}
 const h=scale.plan(catalog).pages[1];assert.equal((await worker.dispatchFetch(base+h[es?'es':'en']+'/',{redirect:'manual'})).status,301);assert.equal((await worker.dispatchFetch(base+(es?'/es/descubrir/':'/discover/')+'scale-never-existed')).status,404);
 }finally{await worker.dispose();}
});
test('hydration restores the rich SSR heading/title without stale identity on another SKU',async()=>{
 const p=catalog[0],identity=require('../lib/pdp-identity.cjs').identity(p),dom=new JSDOM('<main><h1 id="pdName"></h1></main>',{url:base+'/products/'+p.slug,runScripts:'outside-only'});
 try{const w=dom.window,h=w.document.getElementById('pdName');for(const [key,value]of Object.entries({'data-rich-identity':identity.name,'data-rich-title':identity.title,'data-rich-slug':p.slug}))h.setAttribute(key,value);w.state={bySlug:{[p.slug]:p}};w.eval(read('assets/page-headings.js'));h.textContent='Hydrated supplied name';w.document.title='Old short title';await new Promise(r=>w.setTimeout(r,10));assert.equal(w.document.title,identity.title);assert.ok(h.textContent.startsWith(identity.name));assert.equal(h.querySelectorAll('[data-listing-identity]').length,1);w.history.pushState({},'', '/products/another-record');w.syncPageHeadings();assert.ok(!h.hasAttribute('data-rich-identity'));
 }finally{dom.window.close();}
});
