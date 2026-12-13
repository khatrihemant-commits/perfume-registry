'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),lib=require('../lib/delivered-budget.cjs'),read=f=>fs.readFileSync(path.join(root,f)),sha=x=>crypto.createHash('sha256').update(x).digest('hex'),retention=require('../../deliverables/delivered-budget-path/retention.json');
test('single-item shipping uses integer cents and the published US tiers; strict under50 excludes5000',()=>{
 assert.deepEqual(lib.estimate(4204),{itemCents:4204,shippingCents:795,totalCents:4999});assert.equal(lib.estimate(4205).totalCents,5000);assert.equal(lib.estimate(4999).totalCents,5794);assert.equal(lib.estimate(5000).shippingCents,0);for(const n of [0,-1,NaN,Infinity,40.5,'4000'])assert.throws(()=>lib.estimate(n));
});
test('both old article languages, all256 built Spanish shards and protected source files remain byte-identical',()=>{
 assert.equal(Object.keys(retention.articles).length,838);assert.equal(Object.keys(retention.spanish).length,256);
 for(const[p,h]of Object.entries(retention.articles))assert.equal(sha(read('public/'+p)),h,p);
 for(const[p,h]of Object.entries(retention.spanish))assert.equal(sha(read('public/assets/spanish-seo/'+p)),h,p);
 for(const[p,h]of Object.entries(retention.source))assert.equal(sha(read(p)),h,p);
});
test('twelve deterministic candidates meet existing eligibility, exact size/format, band and price rules',()=>{
 const pairs=new Map(require('../sitemap-canonical-coverage.cjs').canonicalPairs()),catalog=require('../../products.json'),rows=lib.select(catalog,pairs),published=JSON.parse(read('public/assets/delivered-budget.json'));
 assert.deepEqual(rows,published.rows);assert.equal(rows.length,12);assert.equal(new Set(rows.map(r=>r.id)).size,12);assert.equal(rows.filter(r=>r.totalCents<3500).length,6);assert.equal(rows.filter(r=>r.totalCents>=3500).length,6);
 const byId=new Map(catalog.map(p=>[String(p.id),p])),brands=new Map();for(const r of rows){const p=byId.get(r.id);assert.ok(require('../../assets/pdp-comparison.js').eligible(p));assert.ok(require('../../assets/product-unit-value.js').facts(p,r.itemCents/100));assert.equal(r.itemCents,Math.round(require('../../assets/catalog-policy.js').retailPrice(p.price)*100));assert.deepEqual(lib.estimate(r.itemCents),{itemCents:r.itemCents,shippingCents:r.shippingCents,totalCents:r.totalCents});assert.ok(r.totalCents<5000);brands.set(r.brand,(brands.get(r.brand)||0)+1);assert.ok(brands.get(r.brand)<=2);assert.ok(!/tester|unboxed|miniature|sample|refill/i.test([p.name,p.type,p.condition].join(' ')));}
 const unavailable=catalog.map(p=>({...p,orderable:false}));assert.throws(()=>lib.select(unavailable,pairs),/six comparable eligible listings/);
});
test('two canonical pages, both entry points and all linked routes return direct local Worker200 with correct bilingual markup',async()=>{
 const w=require('../audit-route-rendering.cjs').createWorker(),targets=new Set();try{for(const lang of ['en','es']){
  const r=await w.dispatchFetch(lib.base+lib.route[lang],{redirect:'manual'});assert.equal(r.status,200);assert.equal(r.headers.get('location'),null);assert.ok(!/noindex/.test(r.headers.get('x-robots-tag')));const dom=new JSDOM(await r.text());try{const d=dom.window.document;assert.equal(d.documentElement.lang,lang);assert.equal(d.querySelectorAll('h1').length,1);assert.equal(d.querySelector('link[rel=canonical]').href,lib.base+lib.route[lang]);for(const l of ['en','es','x-default'])assert.equal(d.querySelector('link[hreflang="'+l+'"]').href,lib.base+lib.route[l==='x-default'?'en':l]);assert.equal(d.querySelectorAll('[data-sku]').length,12);assert.equal(d.querySelectorAll('.cta').length,12);const schema=[...d.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent)).find(s=>s['@type']==='CollectionPage');assert.equal(schema.mainEntity.numberOfItems,12);assert.match(d.body.textContent,lang==='en'?/before tax/:/antes de impuestos/);assert.match(d.body.textContent,lang==='en'?/Not verified/:/No verificadas/);for(const a of d.querySelectorAll('a[href^="/"]'))targets.add(a.getAttribute('href'));}finally{dom.window.close();}
  const h=await w.dispatchFetch(lib.base+lib.route[lang],{method:'HEAD',redirect:'manual'});assert.equal(h.status,200);assert.equal(await h.text(),'');const q=await w.dispatchFetch(lib.base+lib.route[lang]+'?budget=40',{redirect:'manual'});assert.equal(q.status,200);assert.match(q.headers.get('x-robots-tag'),/noindex/);await q.arrayBuffer();
  const hub=await w.dispatchFetch(lib.base+(lang==='en'?'/guides':'/es/guias'));assert.equal(hub.status,200);const html=await hub.text();assert.ok(html.includes('href="'+lib.route[lang]+'"'));const hubDOM=new JSDOM(html);try{assert.equal(hubDOM.window.document.querySelectorAll('[data-guide-card]').length,442);}finally{hubDOM.window.close();}
 }for(const target of targets){const r=await w.dispatchFetch(lib.base+target,{redirect:'manual'});assert.equal(r.status,200,target);assert.equal(r.headers.get('location'),null);await r.arrayBuffer();}
 }finally{await w.dispose();}
});
test('exactly one sitemap URL per language added; every preexisting entry byte retained',()=>{
 const parse=require('../lib/sitemap-urlset.cjs').entries,baseline=require('../../deliverables/delivered-budget-path/before.json');for(const [file,lang]of [['sitemap.xml','en'],['sitemap-es.xml','es']]){const xml=read(file).toString(),locations=parse(xml,{serialize:false}).map(e=>e.location);assert.equal(locations.length,13820);assert.equal(new Set(locations).size,13820);assert.equal(locations.filter(u=>new URL(u).pathname.startsWith(lang==='en'?'/guides/':'/es/guias/')).length,442);const entry=xml.match(new RegExp('<url><loc>'+lib.base.replace(/\./g,'\\.')+lib.route[lang]+'</loc>[\\s\\S]*?</url>\\n'))?.[0];assert.ok(entry);assert.equal(sha(require('../lib/buyer-intent-test-boundary.cjs').withoutNewEntries(xml,lang).replace(entry,'')),baseline[file].sha256);}
});
test('new-only integration is normal-build wired and refuses repeat collisions without modifying output',()=>{
 const code=read('scripts/integrate-approved-guide-batches.cjs').toString();assert.ok(code.indexOf('scripts/integrate-delivered-budget.cjs')>code.indexOf('scripts/integrate-buyer-qa.cjs'));
 const f='public/curated-content/en-delivered-under-50.html',before=read(f);assert.throws(()=>require('../integrate-delivered-budget.cjs').integrate(root),/canonical collision/);assert.deepEqual(read(f),before);
});
