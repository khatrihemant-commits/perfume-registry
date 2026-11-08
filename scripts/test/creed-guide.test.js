'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM}=require('jsdom'),{load,render,slugs}=require('../generate-citation-guides.cjs'),{record}=require('../sync-guide-translations.cjs'),{config,audit}=require('../audit-guide-library.cjs');
const slug='creed-aventus-scent-price-and-buying-guide',g=load()[slug],products=require('../../products.json');
test('Creed has an original eight-question guide, manufacturer references and exact own catalog listings',()=>{
 assert.ok(slugs.includes(slug));assert.equal(g.items.length,8);assert.equal(g.sources.length,3);
 for(const source of g.sources)assert.ok(['creedboutique.com','www.creedfragrance.com'].includes(new URL(source.url).hostname));
 assert.match(g.items[0].body,/blackcurrant leaf accord/);assert.match(g.items[1].body,/no audited breakdown/);assert.match(g.items[4].body,/not standalone proof/);
 assert.doesNotMatch(JSON.stringify(g),/google\.com\/search|reddit\.com|fragrancex\.com|king of fragrances|6 to 10\+|90%/);
 for(const id of g.featuredSkus)assert.equal(products.find(p=>p.id===id).brand,'Creed');
 const html=render(g,products);for(const id of g.featuredSkus){const p=products.find(p=>p.id===id);assert.ok(html.includes('/products/'+p.slug));}
 assert.deepEqual(audit().crossPageQuestionDuplicates,[]);
 const faqs=JSON.stringify(config().BRAND_FAQS.creed);assert.doesNotMatch(faqs,/typically lasts 8|90%|every Creed bottle is genuine, sealed/);
});
test('Creed Spanish content preserves fragrance names and links to Spanish shopping and policy pages',()=>{
 const r=record(g),doc=new JSDOM(r.html).window.document;
 assert.equal(r.spanishPath,'/guias/perfumes-creed-aventus-aroma-precio-y-como-elegir');
 assert.equal(doc.querySelector('h1').textContent,'Perfumes Creed: aroma de Aventus, precio, duración y cómo elegir');
 assert.ok(r.html.includes('¿A qué huele Creed Aventus?'));assert.ok(r.html.includes('Green Irish Tweed'));assert.ok(r.html.includes('Silver Mountain Water'));
 for(const id of g.featuredSkus){const p=products.find(p=>p.id===id);assert.ok(r.html.includes('/es/productos/'+p.slug));}
 assert.ok(r.html.includes('href="/es/marca/creed"'));assert.ok(r.html.includes('href="/es/envios-y-devoluciones"'));
 const enText=new JSDOM(render(g,products)).window.document.querySelector('article').textContent;
 for(const item of g.items){assert.ok(enText.includes(item.body));assert.ok(!doc.querySelector('article').textContent.includes(item.body));}
 for(const file of ['sitemap.xml','sitemap-es.xml']){const xml=fs.readFileSync(require('path').resolve(__dirname,'../..',file),'utf8');assert.ok(xml.includes('<loc>https://www.perfumeregistry.com/guides/'+slug+'</loc>'));assert.ok(xml.includes('<loc>https://www.perfumeregistry.com/es'+r.spanishPath+'</loc>'));}
});
test('new Creed prose does not reuse another guide paragraph verbatim',()=>{
 const normalize=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
 const previous=new Set(Object.values(load()).filter(other=>other.slug!==slug).flatMap(other=>[...(other.intro||[]),...(other.items||[]).map(i=>i.body)]).map(normalize));
 for(const paragraph of [...g.intro,...g.items.map(i=>i.body)])assert.ok(!previous.has(normalize(paragraph)),'Copied guide paragraph detected');
});
