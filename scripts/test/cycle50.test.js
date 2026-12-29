'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{JSDOM}=require('jsdom');
const paa=require('../lib/brand-paa.cjs'),catalog=require('../../products.json'),policy=require('../../assets/catalog-policy.js'),origin='https://www.perfumeregistry.com',read=p=>fs.readFileSync(p,'utf8');
function config(){const c={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(read('.generated/catalog-config.js'),c);return c.window;}
const c=config(),generated=paa.generate(c.BRAND_HUBS,catalog),aliases={montblanc:'mont-blanc','dolce-gabbana':'dolce-and-gabbana'},routes={window:{}};vm.runInNewContext(read('assets/spanish-routes.js'),routes);
function nodes(x,t){return !x||typeof x!=='object'?[]:[...(x['@type']===t?[x]:[]),...Object.values(x).flatMap(v=>Array.isArray(v)?v.flatMap(y=>nodes(y,t)):nodes(v,t))];}
function schemas(d){return [...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>nodes(JSON.parse(s.textContent),'FAQPage'));}
function visible(d,es){return [...d.querySelectorAll((es?'.brand-collection-faq':'#brandFaq')+' details')].map(el=>[el.querySelector('summary').textContent,el.querySelector('p').textContent]);}

test('Cycle50 all 141 hub identities stay unchanged; ten deterministic EN/ES Q&As use independently checked catalog counts, prices, units and labels',()=>{
 assert.deepEqual(JSON.parse(JSON.stringify((()=>{const a={window:{},document:{getElementById(){},addEventListener(){}}};require('node:vm').runInNewContext(require('node:fs').readFileSync('assets/config.js','utf8'),a);return a.window;})().BRAND_HUBS)),require('../data/cycle50-hub-baseline.json'));assert.equal(Object.keys(generated.en).length,141);
 const answers=new Set(),questions=new Set(),dictionary=JSON.parse(read('assets/spanish-ui-overrides.json'));
 for(const [slug,f]of Object.entries(generated.summaries)){
  const hub=c.BRAND_HUBS[slug],names=new Set(hub.matchers.map(paa.key)),items=catalog.filter(p=>names.has(paa.key(p.brand))&&p.active!==false&&p.status!=='archived');
  assert.equal(f.count,items.length,slug);assert.ok(f.count>0,slug);assert.equal(Object.values(f.categories).reduce((a,b)=>a+b,0),items.length);assert.equal(Object.values(f.genders).reduce((a,b)=>a+b,0),items.length);
  assert.deepEqual(f.price,[Math.min(...items.map(p=>policy.retailPrice(p.price))),Math.max(...items.map(p=>policy.retailPrice(p.price)))]);
  for(const title of f.examples)assert.ok(items.some(p=>(p.name||p.title).replace(/\s+/g,' ').trim()===title));
  for(const [unit,[min,max]]of Object.entries(f.ranges)){const numbers=items.map(p=>(p.size||'').trim().match(new RegExp('^(\\d+(?:\\.\\d+)?)\\s*'+unit+'$','i'))).filter(Boolean).map(m=>Number(m[1]));assert.equal(min,Math.min(...numbers));assert.equal(max,Math.max(...numbers));}
  assert.deepEqual(JSON.parse(JSON.stringify(c.BRAND_FAQS[slug])),generated.en[slug]);assert.deepEqual(JSON.parse(JSON.stringify(c.BRAND_FAQS.spanish[slug])),generated.es[slug]);
  for(const es of [false,true]){const pairs=(es?generated.es:generated.en)[slug];assert.equal(pairs.length,10);for(const [q,a]of pairs){assert.ok(q.includes(hub.name)||(slug==='maison-francis-kurkdjian'&&q.includes('MFK')));assert.ok(a.includes(hub.name));assert.doesNotMatch(q+' '+a,paa.prohibited);assert.doesNotMatch(a,/no expired|sin.*caduc|US fragrance discounters|distribuidores.*estadounidenses|batch.code/i);assert.ok(!questions.has(q),q);assert.ok(!answers.has(a),slug);questions.add(q);answers.add(a);
    // Replace the entity first: a period in Alexandre. J is not a sentence break.
    const words=a.replace(hub.name,'BRAND').split('. ')[0].split(/\s+/).length+hub.name.split(/\s+/).length-1;assert.ok(words>=40&&words<=60,slug+' lead has '+words+' words');
   }}
  for(let i=0;i<10;i++)for(let j=0;j<2;j++)assert.equal(dictionary[generated.en[slug][i][j]],generated.es[slug][i][j]);
 }
 assert.equal(answers.size,141*10*2);
 assert.equal(paa.labeledFormat({type:'Perfume Spray'}),'Perfume');assert.notEqual(paa.labeledFormat({type:'Perfume Spray'}),'Parfum');assert.equal(paa.labeledFormat({type:'Extrait de Parfum'}),'Extrait de Parfum');
 const fixture=[{id:'1',brand:'Fixture',name:'Fixture',price:10,size:'3.4 oz',gender:'Unisex',category:'unisex'},{id:'2',brand:'Fixture',name:'Fixture Unboxed Tester 3 Pc Gift Set',price:20,size:'3.4 oz + 1 oz',gender:'Unisex',category:'gift-sets'}],f=paa.facts({name:'Fixture'},fixture);
 assert.equal(f.pack.tester,1);assert.equal(f.pack.unboxed,1);assert.equal(f.pack.boxed,0);assert.equal(f.pack.set,1);assert.equal(f.sizeMissing,1);assert.deepEqual(f.ranges.oz,[3.4,3.4]);assert.equal(paa.facts({name:'Fixture'},[fixture[0]]).pack.set,0);
});

test('Cycle50 full-config EN/ES client re-render keeps exact visible/FAQPage parity for all 141 identities and removes stale SSR FAQ nodes',async()=>{
 for(const es of [false,true]){const dom=new JSDOM(read('index.html'),{url:origin+(es?'/es/marca/':'/brand/')+'chanel',runScripts:'outside-only'}),w=dom.window;try{
  w.setInterval=()=>0;w.setTimeout=()=>0;w.fetch=async()=>({ok:false});w.scrollTo=()=>{};w.showView=()=>{};for(const file of ['config','catalog-policy','core','product-unit-value','spanish-routes','view','collection-schema'])w.eval(read(file==='config'?'.generated/catalog-config.js':'assets/'+file+'.js'));w.catalogLoaded=true;w.document.documentElement.lang=es?'es':'en';w.document.getElementById('siteLanguage').value=es?'es':'en';
  const stale=w.document.createElement('script');stale.type='application/ld+json';stale.textContent=JSON.stringify({'@graph':[{'@type':'FAQPage',mainEntity:[]},{'@type':'BreadcrumbList',itemListElement:[]}]});w.document.head.appendChild(stale);
  for(const slug of Object.keys(generated.en)){const en='/brand/'+(aliases[slug]||slug),path=es?routes.window.englishRouteToSpanish(en):en;w.history.replaceState({},'',path);w.state.all=paa.itemsFor(c.BRAND_HUBS[slug],paa.indexCatalog(catalog)).map(p=>({...p,price:policy.retailPrice(p.price)}));w.renderBrandHub(slug);w.renderBrandGrid();const pairs=[...w.document.querySelectorAll('#brandFaq details')].map(el=>[el.querySelector('summary').textContent,el.querySelector('p').textContent]);assert.deepEqual(pairs,(es?generated.es:generated.en)[slug],slug);assert.equal(w.document.querySelectorAll('[data-brand-catalog-snapshot]').length,1);assert.equal(w.document.querySelectorAll('[data-brand-catalog-snapshot] tr').length,5);assert.equal(schemas(w.document).length,1);assert.deepEqual(schemas(w.document)[0].mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),pairs);}
  if(es){w.fetch=async input=>{const file=String(input).split('?')[0].replace(/^\//,'');try{return {ok:true,json:async()=>JSON.parse(read(file))};}catch(_){return {ok:false};}};w.eval(read('assets/spanish-site.js'));await new Promise(resolve=>setImmediate(resolve));assert.equal(w.document.querySelectorAll('[data-brand-catalog-snapshot]').length,1);assert.equal(schemas(w.document).length,1,'Async Spanish metadata must not re-add the SSR FAQPage beside the hydrated one');assert.deepEqual(schemas(w.document)[0].mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),generated.es['english-laundry']);}
  assert.ok([...w.document.querySelectorAll('script[type="application/ld+json"]')].some(el=>nodes(JSON.parse(el.textContent),'BreadcrumbList').length));w.showView('shop');assert.equal(schemas(w.document).length,0);
 }finally{await new Promise(resolve=>setImmediate(resolve));dom.window.close();}}
});

test('Cycle50 brand lookup caches matcher results by immutable catalog snapshot, and PDP FAQ data remains outside the unchanged startup limit',()=>{
 const worker=read('_worker.js'),start=worker.indexOf('const catalogIndexes = new WeakMap()'),end=worker.indexOf('async function getCachedCatalog',start),context={};vm.runInNewContext(worker.slice(start,end)+';this.lookup=getBrandCatalogItems;',context);
 let scans=0;const products=[{id:1,slug:'one',brand:' A ’ B '},{id:2,slug:'two',brand:'Other'}],entries=products.entries.bind(products);products.entries=()=>{scans++;return entries();};products.filter=()=>{throw Error('No per-request full catalog filtering');};const hub={name:'Fixture',matchers:["a ' b"]};const first=context.lookup(products,hub);assert.equal(first.length,1);assert.equal(context.lookup(products,hub),first);assert.equal(scans,1);assert.notEqual(context.lookup([...products],hub),first);
 const lean=read('public/assets/config-product.js');assert.ok(Buffer.byteLength(lean)<220000);assert.ok(Buffer.byteLength(lean)<100000);assert.ok(!lean.includes('What concentrations and bottle sizes'));assert.ok(!lean.includes('The current Chanel catalog'));assert.ok(!lean.includes('BRAND_FAQS.spanish'));
});

test('Cycle50 ten distinct intents and two historical preservation sources have a complete, truthful audit trail',()=>{
 const old=require('../data/cycle50-original-faqs.json'),four=require('../data/cycle50-existing-four.json');
 for(const slug of Object.keys(generated.en)){
  assert.equal(new Set(generated.intents[slug]).size,10);assert.deepEqual([...generated.intents[slug]].sort(),[...require('../lib/brand-paa-ten.cjs').topicOrder].sort());
  const audit=generated.audit[slug];for(const [q] of [...old[slug],...four.en[slug]])assert.ok(audit.some(r=>r.question===q),slug+': '+q);
  for(const row of audit.filter(r=>r.action.startsWith('preserve-'))){assert.ok(generated.en[slug].some(([q])=>q===row.question),row.question);assert.ok(generated.es[slug].some(([q])=>q===row.spanishQuestion),row.question);}
  for(const es of [false,true]){const pairs=(es?generated.es:generated.en)[slug],auth=pairs[9][1].split(/\s+/).length;assert.ok(auth>=45&&auth<=55,slug+' authenticity length '+auth);}
 }
 const f=generated.summaries.chanel,ten=require('../lib/brand-paa-ten.cjs');assert.throws(()=>ten.preserve([['A new unreviewed question?','Unknown answer']],[],ten.candidates(f),ten.candidates(f,true)),/Unreviewed bespoke/);
 const heritage=require('../data/brand-expansion49.json').filter(r=>r.status==='create');for(const row of heritage){assert.ok(row.source&&row.sourceReviewed);assert.ok(generated.en[row.slug].some(([q])=>q==='What is the heritage of '+row.name+'?'));}
 assert.match(generated.en.demeter.find(([q])=>q.includes('Pomegranate'))[1],/do not identify a Pomegranate tester/);assert.doesNotMatch(generated.en['maison-alhambra'].find(([q])=>q.includes('Coastal'))[1],/includes.*Unboxed version/);
 assert.equal(ten.classify(four.en.lacoste[0][0])[0],'lineup','Lacoste must not be mistaken for cost');
});

test('Cycle50 stock, travel, sets, concentrations and unit-value aggregates use explicit independent evidence',()=>{
 const unit=require('../../assets/product-unit-value.js');
 for(const [slug,f] of Object.entries(generated.summaries)){
  const hub=c.BRAND_HUBS[slug],match=new Set(hub.matchers.map(paa.key)),items=catalog.filter(p=>match.has(paa.key(p.brand))&&p.active!==false&&p.status!=='archived');
  assert.equal(f.stock.unknown,items.filter(p=>p.catalog_status!=='missing_from_supplier').length);assert.equal(f.stock.inStock,0);assert.equal(f.lowestInStock,null);assert.equal(Object.values(f.formatCounts).reduce((a,b)=>a+b,0),items.length);assert.equal(Object.values(f.sizeCounts).reduce((a,b)=>a+b,0),items.length);
  const prices=items.filter(p=>Number(p.price)>0).map(p=>policy.retailPrice(p.price));assert.equal(f.entry.price,Math.min(...prices));assert.ok(items.some(p=>p.slug===f.entry.slug));
  const units=items.map(p=>unit.facts(p,policy.retailPrice(p.price))).filter(Boolean);assert.equal(f.lowestUnit?.perOunce??null,units.length?Math.min(...units.map(u=>u.perOunce)):null);
  assert.equal(f.travelCount,items.filter(p=>{const m=(p.size||'').trim().match(/^(\d+(?:\.\d+)?)\s*(oz|ml)$/i);return (m&&Number(m[1])>0&&Number(m[1])<=(m[2].toLowerCase()==='oz'?1:30))||/\btravel\b|\bmini(?:ature)?\b|\brollerball\b|\broll[ -]?on\b/i.test([p.type,p.name,p.title].join(' '));}).length);
 }
 assert.equal(paa.stockEvidence({in_stock:true}),'inStock');assert.equal(paa.stockEvidence({in_stock:false}),'outOfStock');assert.equal(paa.stockEvidence({in_stock:true,availability:'out_of_stock'}),'unknown');assert.equal(paa.stockEvidence({}),'unknown');
 const fixture={id:'fixture',brand:'Fixture',name:'Fixture Eau de Parfum Spray 1 oz',type:'Eau de Parfum Spray 1 oz',size:'1 oz',price:10,in_stock:true};const f=paa.facts({name:'Fixture'},[fixture]);assert.equal(f.lowestInStock.id,'fixture');assert.equal(f.topInStock.length,1);assert.equal(f.travelCount,1);
});
