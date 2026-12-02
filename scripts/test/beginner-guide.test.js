'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const {load,render,slugs}=require('../generate-citation-guides.cjs');const {record}=require('../sync-guide-translations.cjs');
const catalog=require('../../products.json'),slug='best-beginner-fragrances-for-men',g=load()[slug];
test('beginner guide matches five exact products and a useful search intent without fabricated rankings',()=>{
 assert.match(g.title,/Best Cologne for Beginners: 5 Entry Level Picks/);assert.equal(g.items.length,5);assert.ok(g.featuredSkus.length<=5);assert.equal(g.table.rows.length,5);assert.ok(slugs.includes(slug));
 assert.equal(g.publishDate,'2024-10-12T08:00:00+00:00');assert.equal(g.modifiedDate,'2026-11-07T00:00:00+00:00');
 const products=g.featuredSkus.map(id=>catalog.find(p=>String(p.id)===id));assert.ok(products.every(p=>p&&p.category==='mens'&&/Eau De Toilette Spray/.test(p.name)));assert.ok(!g.featuredSkus.includes('464383'));assert.ok(!g.featuredSkus.includes('400037'));
 for(const p of products)assert.ok(g.items.some(i=>i.name===p.name));
 const dom=new JSDOM(render(g,catalog));try{const d=dom.window.document;assert.equal(d.querySelectorAll('h1').length,1);assert.equal(d.querySelector('link[rel=canonical]').href,'https://www.perfumeregistry.com/guides/'+slug);assert.equal(d.querySelectorAll('tbody tr').length,5);
  for(const p of products)assert.ok(d.querySelector('a[href="/products/'+p.slug+'"]'));
  assert.doesNotMatch(d.body.textContent,/universally liked|impossible to offend\.|10 Best|best manual cologne/);assert.match(d.body.textContent,/2026/);assert.match(d.body.textContent,/not a tested ranking/);
  const schemas=[...d.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent));assert.equal(schemas[0].headline,g.title);assert.equal(schemas[0].dateModified,g.modifiedDate);assert.equal(schemas.find(s=>s['@type']==='FAQPage').mainEntity.length,g.faq.length);
 }finally{dom.window.close();}
});
test('Spanish article, comparison and FAQs stay in parity without untranslated buying advice',()=>{
 const r=record(g);assert.match(r.title,/principiantes/);assert.match(r.html,/pomelo/);assert.match(r.html,/2026/);assert.doesNotMatch(r.html,/What five fragrances|Check the full variant|A starting point for size comparisons/);const dom=new JSDOM(r.html);try{assert.equal(dom.window.document.querySelectorAll('tbody tr').length,5);}finally{dom.window.close();}
});
test('reviewed Worker candidate cannot preserve the old three-item beginner override',()=>{
 const source=fs.readFileSync(path.resolve(__dirname,'../seo-ssr/worker-with-current-guide.js'),'utf8');assert.doesNotMatch(source,/impossible to offend|The best beginner fragrances are universally liked/);
});

test('both complete language editions have 1000–1200 readable article words and reciprocal navigation',()=>{
 const routes=require('../spanish-route-map.json'),spanishURL=routes['/guides/'+slug];
 const esRecord=record(g),esPage=require('../generate-spanish-guide-pages.cjs').page(esRecord);
 const pages=[['en',render(g,catalog)],['es',esPage]];
 for(const [lang,html]of pages){const dom=new JSDOM(html);try{const d=dom.window.document;
  assert.equal(d.documentElement.lang,lang);
  // Count readable article blocks only: omit scripts/schema, shared nav and footer.
  // Keep the original reviewed article's no-dash/word-count contract separate
  // from the newer query-intent and contextual navigation components.
  const article=d.querySelector('article').cloneNode(true);for(const node of article.querySelectorAll('[data-query-intent],[data-buyer-decisions],[data-intent-pathways],[data-cycle71-answer]'))node.remove();
  const text=[...article.querySelectorAll('h1,h2,h3,p,th,td,li')].map(n=>n.textContent).join(' ');
  assert.doesNotMatch(text,/[-—–]/,lang+' article text has no dash punctuation');
  const words=text.trim().split(/\s+/u).filter(Boolean).length;
  assert.ok(words>=1000&&words<=1200,lang+': '+words+' readable article words');
  const other=lang==='en'?spanishURL:'/guides/'+slug;
  assert.ok(d.querySelector('a[href="'+other+'"]'),lang+' has a visible language switch');
  assert.equal(d.querySelector('link[rel="canonical"]').href,'https://www.perfumeregistry.com'+(lang==='en'?'/guides/'+slug:spanishURL));
  for(const language of ['en','es'])assert.ok(d.querySelector('link[hreflang="'+language+'"]'));
 }finally{dom.window.close();}}
});
