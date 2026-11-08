'use strict';
const test=require('node:test'),assert=require('node:assert/strict');const {JSDOM}=require('jsdom');
const {load,slugs,render}=require('../generate-citation-guides.cjs'),{record,tr}=require('../sync-guide-translations.cjs'),{page}=require('../generate-spanish-guide-pages.cjs');
const {audit,config}=require('../audit-guide-library.cjs'),products=require('../../products.json'),{blocked}=require('../guide-link-policy.cjs');
const cases=[['dior-perfume-miss-dior-versions-and-buying-guide','Christian Dior','dior.com',8,'/es/marca/dior'],['tom-ford-perfume-scents-value-and-buying-guide','Tom Ford','tomfordbeauty.com',7,'/es/marca/tom-ford']];
function schema(doc,type){return [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>{const v=JSON.parse(s.textContent);return v['@graph']||[v]}).find(s=>s['@type']===type);}
for(const[slug,brand,host,count,hub]of cases)test(brand+' has complete separate English/Spanish HTML, localized own products and matching FAQ schema',()=>{
 const g=load()[slug],r=record(g);assert.ok(slugs.includes(slug));assert.equal(g.faq.length,8);assert.equal(g.featuredSkus.length,count);
 const en=new JSDOM(render(g,products)).window.document,es=new JSDOM(page(r)).window.document;
 for(const[doc,spanish]of [[en,false],[es,true]]){
  assert.equal(doc.documentElement.lang,spanish?'es':'en');assert.equal(doc.querySelectorAll('h1').length,1);assert.equal(doc.querySelector('h1').textContent,spanish?tr(g.title):g.title);assert.equal(doc.querySelectorAll('script[src]').length,0);
  const faq=schema(doc,'FAQPage');assert.equal(faq.mainEntity.length,8);assert.equal(schema(doc,'Article').inLanguage,spanish?'es':'en');
  for(const f of g.faq){const q=spanish?tr(f.q):f.q,a=spanish?tr(f.a):f.a;assert.ok([...doc.querySelectorAll('h3')].some(n=>n.textContent===q));assert.ok([...doc.querySelectorAll('p')].some(n=>n.textContent===a));assert.ok(faq.mainEntity.some(n=>n.name===q&&n.acceptedAnswer.text===a));}
  for(const id of g.featuredSkus){const p=products.find(p=>p.id===id);assert.equal(p.brand,brand);assert.ok(doc.querySelector('a[href="'+(spanish?'/es/productos/':'/products/')+p.slug+'"]'));}
  for(const a of doc.querySelectorAll('a[href]'))assert.equal(blocked(a.getAttribute('href')),false);
 }
 assert.ok(es.querySelector('a[href="'+hub+'"]'));for(const s of g.sources)assert.ok(new URL(s.url).hostname.endsWith('.'+host));
});
test('Dior/Tom Ford prose is not pasted from other guides and avoids unverified edition, safety and sales claims',()=>{
 const all=load(),normalize=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
 for(const[slug]of cases){const other=new Set(Object.values(all).filter(g=>g.slug!==slug).flatMap(g=>[...(g.intro||[]),...(g.items||[]).map(i=>i.body),...(g.faq||[]).map(f=>f.a)]).map(normalize));for(const p of [...all[slug].intro,...all[slug].faq.map(f=>f.a)])assert.ok(!other.has(normalize(p)));}
 const d=all[cases[0][0]],f=all[cases[1][0]];
 assert.match(d.faq[0].a,/Miss Dior Cherie/);assert.match(d.faq[3].a,/supplier-process traces cannot be excluded/);assert.match(d.faq[4].a,/not an independent certification/);assert.match(d.faq[7].a,/application format/);
 assert.ok(d.faqReferences.some(x=>x.url==='/guides/how-to-spot-fake-perfume'));
 assert.match(f.faq[4].a,/No bottle can guarantee/);assert.match(f.intro.join(' '),/Tobacco Vanille/);
 const c=config();assert.equal(c.BRAND_FAQS.dior.length,5);assert.equal(c.BRAND_FAQS['tom-ford'].length,5);assert.doesNotMatch(JSON.stringify([c.BRAND_FAQS.dior,c.BRAND_FAQS['tom-ford']]),/6–10 hours|runs 8\+ hours|30–50%|are our bestsellers|Go EDP/);
 assert.deepEqual(audit().crossPageQuestionDuplicates,[]);assert.deepEqual(audit().withinPageDuplicates,[]);
});
