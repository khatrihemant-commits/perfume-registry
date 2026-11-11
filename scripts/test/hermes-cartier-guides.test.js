'use strict';
const test=require('node:test'),assert=require('node:assert/strict');const {JSDOM}=require('jsdom');
const {load,slugs,render}=require('../generate-citation-guides.cjs'),{record,tr}=require('../sync-guide-translations.cjs'),{page}=require('../generate-spanish-guide-pages.cjs');
const {audit}=require('../audit-guide-library.cjs'),products=require('../../products.json'),{blocked}=require('../guide-link-policy.cjs');
const cases=[['hermes-perfume-terre-h24-barenia-buying-guide','Hermes','hermes.com',7],['cartier-perfume-la-panthere-declaration-buying-guide','Cartier','cartier.com',8]];
function schema(doc,type){return [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>{const v=JSON.parse(s.textContent);return v['@graph']||[v]}).find(s=>s['@type']===type);}
for(const [slug,brand,host,count]of cases)test(brand+' has separate full English/Spanish HTML with matching visible FAQ schema and own shopping links',()=>{
 const g=load()[slug],r=record(g);assert.ok(slugs.includes(slug));assert.equal(g.faq.length,8);assert.equal(g.featuredSkus.length,count);assert.equal(g.englishOnly,false);
 const en=new JSDOM(render(g,products)).window.document,es=new JSDOM(page(r)).window.document;
 assert.equal(en.documentElement.lang,'en');assert.equal(es.documentElement.lang,'es');assert.equal(es.querySelector('h1').textContent,tr(g.title));assert.notEqual(en.querySelector('h1').textContent,es.querySelector('h1').textContent);
 for(const [doc,spanish]of [[en,false],[es,true]]){
  assert.equal(doc.querySelectorAll('h1').length,1);assert.equal(doc.querySelectorAll('script[src]').length,0);
  const faq=schema(doc,'FAQPage');assert.equal(faq.mainEntity.length,8);assert.equal(schema(doc,'Article').inLanguage,spanish?'es':'en');
  for(const f of g.faq){const q=spanish?tr(f.q):f.q,a=spanish?tr(f.a):f.a;assert.ok([...doc.querySelectorAll('h3')].some(n=>n.textContent===q));assert.ok([...doc.querySelectorAll('p')].some(n=>n.textContent===a));assert.ok(faq.mainEntity.some(n=>n.name===q&&n.acceptedAnswer.text===a));}
  for(const id of g.featuredSkus){const p=products.find(p=>p.id===id);assert.equal(p.brand,brand);assert.ok(doc.querySelector('a[href="'+(spanish?'/es/productos/':'/products/')+p.slug+'"]'));}
  if(brand==='Hermes')assert.ok(doc.querySelector('a[href="'+(spanish?'/es/marca/hermes':'/brand/hermes')+'"]'));
  if(brand==='Cartier')assert.ok(doc.querySelector('a[href="'+(spanish?'/es/marca/cartier':'/brand/cartier')+'"]'));
  for(const a of doc.querySelectorAll('a[href]'))assert.equal(blocked(a.getAttribute('href')),false);
 }
 assert.ok(g.sources.length>=6);for(const s of g.sources)assert.ok(new URL(s.url).hostname.endsWith('.'+host));
});
test('new guide answers are not pasted from each other or another guide; source scope remains qualified',()=>{
 const normalize=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();const all=load();
 for(const[slug]of cases){const other=new Set(Object.values(all).filter(g=>g.slug!==slug).flatMap(g=>[...(g.intro||[]),...(g.items||[]).map(i=>i.body),...(g.faq||[]).map(f=>f.a)]).map(normalize));for(const s of [...all[slug].intro,...all[slug].faq.map(f=>f.a)])assert.ok(!other.has(normalize(s)));}
 const h=all[cases[0][0]],c=all[cases[1][0]];
 assert.match(h.faq[1].a,/grapefruit, cedar and flint/);assert.match(h.faq[5].a,/EDT through clary sage, narcissus, rosewood and sclarene/);assert.match(h.faq[5].a,/EDP reference instead/);
 assert.match(c.faq[3].a,/have not measured platform/);assert.match(c.faq[4].a,/packaging statement does not establish/);assert.match(c.faq[6].a,/do not have/);
 assert.deepEqual(audit().crossPageQuestionDuplicates,[]);assert.deepEqual(audit().withinPageDuplicates,[]);
});
