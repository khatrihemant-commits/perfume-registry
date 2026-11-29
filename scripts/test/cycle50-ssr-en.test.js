'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{JSDOM}=require('jsdom');
const paa=require('../lib/brand-paa.cjs'),catalog=require('../../products.json'),policy=require('../../assets/catalog-policy.js'),origin='https://www.perfumeregistry.com',read=p=>fs.readFileSync(p,'utf8');
function config(){const c={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(read('assets/config.js'),c);return c.window;}
const c=config(),generated=paa.generate(c.BRAND_HUBS,catalog),aliases={montblanc:'mont-blanc','dolce-gabbana':'dolce-and-gabbana'},routes={window:{}};vm.runInNewContext(read('assets/spanish-routes.js'),routes);
function nodes(x,t){return !x||typeof x!=='object'?[]:[...(x['@type']===t?[x]:[]),...Object.values(x).flatMap(v=>Array.isArray(v)?v.flatMap(y=>nodes(y,t)):nodes(v,t))];}
function schemas(d){return [...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>nodes(JSON.parse(s.textContent),'FAQPage'));}
function visible(d,es){return [...d.querySelectorAll((es?'.brand-collection-faq':'#brandFaq')+' details')].map(el=>[el.querySelector('summary').textContent,el.querySelector('p').textContent]);}

test('Cycle50 every catalog-backed EN hub renders 10 exact raw SSR Q&As, one matching FAQPage, indexable robots, native policy links and unchanged canonical pairs',async()=>{
 const mf=require('../audit-route-rendering.cjs').createWorker();let checked=0;
 try{for(const slug of Object.keys(generated.en)){
  const en='/brand/'+(aliases[slug]||slug),esPath=routes.window.englishRouteToSpanish(en);
  for(const es of [false]){const path=es?esPath:en,response=await mf.dispatchFetch(origin+path);assert.equal(response.status,200,path);const dom=new JSDOM(await response.text());try{
   const d=dom.window.document,pairs=visible(d,es),expected=(es?generated.es:generated.en)[slug];assert.deepEqual(pairs,expected,path);const faq=schemas(d);assert.equal(faq.length,1,path);assert.equal(faq[0].inLanguage,es?'es':'en');assert.deepEqual(faq[0].mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),pairs);
   const robots=d.querySelector('meta[name="robots"]').content.replace(/\s+/g,'');assert.match(robots,/^index,follow/);assert.match(robots,/max-image-preview:large/);assert.doesNotMatch(robots,/noindex/);assert.equal(d.querySelector('link[rel="canonical"]').href,origin+path);assert.equal(d.querySelector('link[hreflang="en"]').href,origin+en);assert.equal(d.querySelector('link[hreflang="es"]').href,origin+esPath);assert.ok(d.querySelector('[data-brand-policy-links] a[href="'+(es?'/es/envios-y-devoluciones':'/shipping-and-returns')+'"]'));assert.equal(d.querySelectorAll('footer').length,1);
   const snap=d.querySelectorAll('[data-brand-catalog-snapshot]');assert.equal(snap.length,1,path);const template=d.createElement('template');template.innerHTML=c.BRAND_FAQS.snapshots[slug][es?'es':'en'];assert.equal(snap[0].outerHTML,template.content.firstElementChild.outerHTML);assert.equal(snap[0].querySelectorAll('tr').length,5);assert.ok(snap[0].querySelector('[data-brand-entry-price] a[href]'));assert.ok(snap[0].querySelector('a[href*="/guides/"],a[href*="/guias/"]'));assert.equal(snap[0].querySelectorAll('[data-brand-order-links] p a').length,2);
   const value=snap[0].querySelector('[data-brand-value-summary]');assert.ok(value,path);assert.equal(snap[0].querySelectorAll('[data-brand-value-summary]').length,1);assert.ok(value.querySelector('[data-brand-packaging-summary]'));assert.ok(value.querySelector('[data-brand-stock-evidence]'));assert.ok(value.querySelector('[data-brand-unit-min] a[href]'));assert.ok(value.querySelector('[data-brand-order-terms] a[href]'));assert.equal(new Set(pairs.map(([q])=>q)).size,10);
   const selection=snap[0].querySelector('[data-brand-selection-path]');assert.ok(selection,path);const selectionRows=[...selection.querySelectorAll('[data-brand-selection-id]')];assert.ok(selectionRows.length>=1&&selectionRows.length<=3);assert.equal(new Set(selectionRows.map(el=>el.dataset.brandSelectionId)).size,selectionRows.length);for(const row of selectionRows)assert.ok(row.querySelector('a[href]'));
   checked++;
  }finally{dom.window.close();}}
 }
 assert.equal(checked,141);
 const query=await mf.dispatchFetch(origin+'/brand/chanel?sort=price');const html=await query.text();assert.match(html,/name="robots" content="noindex, follow|max-image-preview/);
 }finally{await mf.dispose();}
});

