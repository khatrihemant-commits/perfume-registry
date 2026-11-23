'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const {createWorker,assets}=require('../audit-route-rendering.cjs'),origin='https://www.perfumeregistry.com';
test('Cycle26 matrices/checklists are bilingual, bounded to existing owners and distinguish tester from concentration',()=>{
 const buyer=require('../lib/buyer-decisions.cjs'),library=require('../generate-citation-guides.cjs').load();let n=0;
 for(const group of Object.values(buyer.groups))for(const slug of group.slugs){const g=library[slug];assert.ok(g&&!g.editorialWithdrawn);for(const es of [false,true]){const dom=new JSDOM(buyer.render(g,es));try{const d=dom.window.document;assert.equal(d.querySelectorAll('table').length,1);assert.ok(d.querySelector('caption'));assert.equal(d.querySelectorAll('tbody tr').length,group.rows.length);assert.equal(d.querySelectorAll('ul li').length,3);for(const a of d.querySelectorAll('a')){const u=new URL(a.href,origin);assert.equal(u.searchParams.get('availability'),'in_stock');assert.ok(u.pathname.startsWith(es?'/es/tienda/':'/shop/'));}assert.doesNotMatch(d.body.textContent,/\d+[–-]\d+ hours|\d+%|guaranteed winner/);}finally{dom.window.close();}}n++;}
 assert.equal(n,11);assert.match(buyer.render(library['edt-vs-edp-vs-parfum']),/not a fourth concentration/);assert.equal(buyer.render({slug:'unrelated'}),'');
});
test('Cycle26 inspected legacy copy removes contradicted hours/savings/skin claims while retaining publication evidence and FAQ owners',()=>{
 const library=require('../generate-citation-guides.cjs').load();for(const entry of require('../data/cycle26-guide-copy.json')){const g=library[entry.slug];assert.equal(g.content,'');assert.ok(g.publishDate);assert.equal(g.intro[0],entry.intro[0]);const text=JSON.stringify([g.intro,g.items,g.tips,g.faq]);assert.doesNotMatch(text,/\d+[–-]\d+\+? [Hh]ours|5–15%|15–20%|30–50%|same batch|gentler on sensitive skin|safest premium option|12\+ hour sillage/);if(entry.answers)assert.equal(g.faq.length,entry.answers.length);}
 assert.equal(library['best-office-colognes-for-men'].content,'');
});
test('Cycle26 real category query filters honor exact format, explicit stock, retail budget and empty/error states',async()=>{
 const make=(id,type,extra={})=>({id,slug:'fixture-'+id,name:'Fixture '+type,type,category:'unisex',brand:'Fixture',size:'1 oz',price:20,...extra});
 const products=[make('edt','Eau De Toilette Spray'),make('edp','Eau De Parfum Spray'),make('parfum','Extrait De Parfum Spray'),make('tester','Eau De Parfum Spray (Tester)'),make('out','Eau De Toilette Spray',{availability:'out_of_stock'}),make('false','Eau De Toilette Spray',{in_stock:false}),make('pre','Eau De Toilette Spray',{availability:'pre_order'}),make('expensive','Eau De Toilette Spray',{price:100}),make('gift','Gift Set',{category:'gift-sets'})];
 const w=createWorker(req=>new URL(req.url).pathname==='/products.json'?Response.json(products):assets(req));
 try{for(const [base,clean]of [['/shop/unisex-fragrances','/shop/unisex-fragrances'],['/es/tienda/fragancias-unisex','/es/tienda/fragancias-unisex']])for(const [format,ids]of [['edt',['edt','expensive']],['edp',['edp','tester']],['parfum',['parfum']],['tester',['tester']]]){
  const route=base+'?availability=in_stock&format='+format,r=await w.dispatchFetch(origin+route,{redirect:'manual'});assert.equal(r.status,200);assert.match(r.headers.get('x-robots-tag'),/noindex/);const d=new JSDOM(await r.text());try{assert.deepEqual([...d.window.document.querySelectorAll('[data-filtered-sku]')].map(x=>x.dataset.filteredSku),ids);assert.equal(d.window.document.querySelector('link[rel=canonical]').href,origin+clean);assert.equal(d.window.document.querySelectorAll('script').length,0);}finally{d.window.close();}
  const head=await w.dispatchFetch(origin+route,{method:'HEAD',redirect:'manual'});assert.equal(head.status,200);assert.equal(await head.text(),'');
 }
 for(const [suffix,status]of [['&format=invalid',400],['&page=0',400],['&max_price=-1',400],['&format=edt&format=edp',400],['&page=999',404]])assert.equal((await w.dispatchFetch(origin+'/shop/unisex-fragrances?availability=in_stock'+suffix,{redirect:'manual'})).status,status);
 const price=require('../../assets/catalog-policy.js').retailPrice(20);const r=await w.dispatchFetch(origin+'/shop/unisex-fragrances?availability=in_stock&format=edt&max_price='+price);const html=await r.text();assert.match(html,/data-filtered-sku="edt"/);assert.doesNotMatch(html,/data-filtered-sku="expensive"/);
 const empty=await w.dispatchFetch(origin+'/es/tienda/sets-de-regalo?availability=in_stock&max_price=1');assert.match(await empty.text(),/No hay fichas coincidentes/);
 }finally{await w.dispose();}
});
test('Cycle27 shared Spanish chrome is localized on brands/categories/PDPs; English shell is unchanged',async()=>{
 const w=createWorker(),{inspectSpanish}=require('../audit-cycles26-28.cjs');try{for(const route of ['/es/marca/kilian','/es/tienda','/es/tienda/sets-de-regalo','/es/productos/'+require('../../products.json')[0].slug]){const r=await w.dispatchFetch(origin+route);assert.equal(r.status,200);const html=await r.text();assert.deepEqual(inspectSpanish(html,origin+route),[]);const dom=new JSDOM(html);try{const d=dom.window.document;assert.match(d.querySelector('header').textContent,/Guías de fragancias/);assert.match(d.querySelector('footer').textContent,/Envíos y devoluciones/);assert.doesNotMatch(d.querySelector('footer').textContent,/&amp;|&nbsp;/);assert.equal(d.querySelector('#navSearchInput').getAttribute('aria-label'),'Buscar productos');assert.equal(d.querySelector('header a[href="/es/tienda"]').textContent,'Ver todo');}finally{dom.window.close();}}
 const en=await w.dispatchFetch(origin+'/brand/kilian'),d=new JSDOM(await en.text());try{assert.match(d.window.document.querySelector('header').textContent,/Shop All/);}finally{d.window.close();}
 }finally{await w.dispose();}
});
test('Cycle27 language audit rejects visible/meta/accessibility boilerplate but permits explicit language switches',()=>{
 const {inspectSpanish}=require('../audit-cycles26-28.cjs'),head='<html lang="es"><head><link rel="canonical" href="'+origin+'/es"><link rel="alternate" hreflang="es" href="'+origin+'/es"><link rel="alternate" hreflang="en" href="'+origin+'/"><link rel="alternate" hreflang="x-default" href="'+origin+'/"></head>';
 assert.deepEqual(inspectSpanish(head+'<body><p>Contenido</p><a href="/" lang="en">Read in English</a></body></html>',origin+'/es'),[]);
 for(const content of ['<p>Shop All</p>','<input aria-label="Search products">','<header><a href="/shop">Tienda</a></header>'])assert.ok(inspectSpanish(head+'<body>'+content+'</body></html>',origin+'/es').length);
 const {normalizeHtml}=require('../normalize-business-identity.cjs');const localized=normalizeHtml('<html lang="es"><body><footer></footer></body></html>');assert.match(localized,/Hannah Khatri, atención al cliente/);assert.match(localized,/Correo 24\/7/);assert.equal(normalizeHtml(localized),localized);
});
