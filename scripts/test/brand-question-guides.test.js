'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM}=require('jsdom'),{load,slugs,render}=require('../generate-citation-guides.cjs');
const {record,tr}=require('../sync-guide-translations.cjs'),{page}=require('../generate-spanish-guide-pages.cjs');
const manifest=require('../brand-question-guide-manifest.json'),products=require('../../products.json');
const {audit,config}=require('../audit-guide-library.cjs'),{blocked}=require('../guide-link-policy.cjs');
function schemas(d){return [...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>{const v=JSON.parse(s.textContent);return v['@graph']||[v]});}
for(const m of manifest)test(m.brand+' has eight original answers in separate English/Spanish HTML and localized purchase links',()=>{
 const g=load()[m.slug];assert.ok(slugs.includes(m.slug));assert.equal(g.faq.length,8);assert.equal(g.sources.length,m.sourceUrls.length);assert.ok(g.featuredSkus.length>=1);
 const en=new JSDOM(render(g,products)).window.document,es=new JSDOM(page(record(g))).window.document;
 for(const[d,spanish]of [[en,false],[es,true]]){
  assert.equal(d.documentElement.lang,spanish?'es':'en');assert.equal(d.querySelectorAll('h1').length,1);assert.equal(d.querySelector('h1').textContent,spanish?tr(g.title):g.title);assert.equal(d.querySelectorAll('script[src]').length,0);
  const graph=schemas(d),faq=graph.find(s=>s['@type']==='FAQPage');assert.equal(faq.mainEntity.length,8);assert.equal(graph.find(s=>s['@type']==='Article').inLanguage,spanish?'es':'en');
  for(const f of g.faq){const q=spanish?tr(f.q):f.q,a=spanish?tr(f.a):f.a;assert.ok([...d.querySelectorAll('h3')].some(n=>n.textContent===q));assert.ok([...d.querySelectorAll('p')].some(n=>n.textContent===a));assert.ok(faq.mainEntity.some(n=>n.name===q&&n.acceptedAnswer.text===a));if(spanish){assert.notEqual(q,f.q);assert.notEqual(a,f.a);}}
  for(const id of g.featuredSkus){const p=products.find(p=>String(p.id)===id);assert.ok(p);assert.equal(p.brand.toLowerCase(),m.catalogBrand.toLowerCase());assert.ok(d.querySelector('a[href="'+(spanish?'/es/productos/':'/products/')+p.slug+'"]'));}
  for(const a of d.querySelectorAll('a[href]')){const href=a.getAttribute('href');assert.equal(blocked(href),false);if(spanish&&href.startsWith('/')&&a.lang!=='en')assert.ok(href==='/es'||href.startsWith('/es/'),href);}
  for(const url of m.sourceUrls)assert.ok(d.querySelector('a[href="'+url+'"]'));
 }
 const c=config();if(m.shoppingPath.startsWith('/brand/'))assert.ok(c.BRAND_HUBS[m.shoppingPath.slice(7)]);else assert.equal(m.shoppingPath,'/shop');
});
test('27 requested brands have distinct authored prose, question ownership and canonical routes',()=>{
 assert.equal(manifest.length,27);assert.equal(new Set(manifest.map(m=>m.brand)).size,27);assert.equal(new Set(manifest.map(m=>m.spanishPath)).size,27);
 const all=load(),norm=s=>String(s).toLowerCase().replace(/\s+/g,' ').trim();
 for(const m of manifest){const g=all[m.slug],other=new Set(Object.values(all).filter(x=>x.slug!==m.slug).flatMap(x=>[...(x.intro||[]),...(x.faq||[]).map(f=>f.a)]).map(norm));for(const p of [...g.intro,...g.faq.map(f=>f.a)])assert.ok(!other.has(norm(p)),m.brand+': duplicated paragraph');
  assert.ok(g.faq.every(f=>f.a.length>95));assert.equal(record(g).spanishPath,'/guias/'+m.spanishPath.split('/').pop());
  for(const file of ['sitemap.xml','sitemap-es.xml']){const xml=fs.readFileSync(require('node:path').join(__dirname,'../..',file),'utf8');for(const route of ['/guides/'+m.slug,m.spanishPath])assert.ok(xml.includes('<loc>https://www.perfumeregistry.com'+route+'</loc>'));}
 }
 assert.deepEqual(audit().crossPageQuestionDuplicates,[]);assert.deepEqual(audit().withinPageDuplicates,[]);
});
test('edition, safety and stock boundaries remain explicit in the new articles',()=>{
 const all=load(),get=id=>all[id+'-perfume-questions-and-buying-guide'];
 assert.match(get('chanel').faq[2].a,/cannot certify|cannot|No\./);assert.match(get('chanel').faq[4].a,/compatibility/i);
 assert.match(get('carolina-herrera').faq[0].a,/Cherry-and-almond/);assert.match(get('dolce-gabbana').faq[1].a,/does not automatically match/);
 assert.match(get('afnan').faq[1].a,/does not establish a 9PM\/YSL Y equivalence/);assert.match(get('lancome').faq[5].a,/does not imply stock/);
 assert.match(get('montale').faq[2].a,/not independent evidence.*heat-proof/);assert.match(get('jo-malone').faq[7].a,/not make it suitable for skin/);
 assert.match(get('mancera').faq[5].a,/not an ingredient certification/);
});
test('existing requested hub owners retain five questions and translated qualified answers',()=>{
 const c=config(),overrides=require('../../assets/spanish-ui-overrides.json');let owners=0,answers=0;
 for(const m of manifest){const id=m.shoppingPath.replace('/brand/','');if(!m.shoppingPath.startsWith('/brand/'))continue;owners++;assert.equal(c.BRAND_FAQS[id].length,5);for(const[q,a]of c.BRAND_FAQS[id]){assert.ok(q.length>5);assert.ok(Object.hasOwn(overrides,a));assert.notEqual(overrides[a],a);answers++;}}
 assert.equal(owners,19);assert.equal(answers,95);assert.equal(Object.values(c.BRAND_FAQS).reduce((n,rows)=>n+rows.length,0),120);
});
