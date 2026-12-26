'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {JSDOM}=require('jsdom');const {load,allSlugs,render}=require('../generate-citation-guides.cjs'),{blocked}=require('../guide-link-policy.cjs');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),routes=require('../spanish-route-map.json'),catalog=require('../../products.json');
const generatedHubs=new Map([
 ...require('../lib/catalog-hubs.cjs').hubs(catalog).map(h=>[h.es,'hub-content/es-'+h.key+'.html']),
 ...require('../lib/curated-collections.cjs').collections(catalog).map(h=>[h.es,'curated-content/es-'+h.key+'.html']),
 ...require('../lib/catalog-scale.cjs').plan(catalog).pages.map(h=>[h.es,'hub-content/es-'+h.key+'.html'])
]);
let records={};for(let i=0;i<256;i++)Object.assign(records,JSON.parse(read('assets/spanish-seo/'+i.toString(16).padStart(2,'0')+'.json')));
test('every guide has a canonical pair in its respective language sitemaps and reciprocal language metadata',()=>{
 const sitemapLocs=['sitemap.xml','sitemap-es.xml'].map(p=>new Set([...read(p).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])));
 for(const slug of require('./retired-guides.cjs').live(allSlugs())){
  const en='/guides/'+slug,es=routes[en];assert.ok(es?.startsWith('/es/guias/'),slug);
  assert.equal(records[en].spanishPath,es.slice(3));assert.equal(records[es.slice(3)].englishPath,en);
  assert.ok(records[en].html.includes('<h1>'));if(load()[slug].editorialWithdrawn){assert.equal(records[en].index,false);assert.equal(records[en].schema,null);}else if(load()[slug].catalogBuyingGuide){const list=records[en].schema['@graph'].find(x=>x['@type']==='ItemList');assert.ok(list);assert.equal(list.numberOfItems,require('../lib/catalog-buying-guides.cjs').items(load()[slug],catalog).length);}else assert.ok(records[en].schema['@graph'].some(x=>x['@type']==='Article'&&x.inLanguage==='es'));
  for(const [i,p] of [en,es].entries()){assert.equal(sitemapLocs[i].has('https://www.perfumeregistry.com'+p),!load()[slug].editorialWithdrawn,p);assert.ok(!sitemapLocs[1-i].has('https://www.perfumeregistry.com'+p),p);}
  const html=render(load()[slug],catalog);assert.ok(html.includes('hreflang="es" href="https://www.perfumeregistry.com'+es+'"'));
 }
 assert.ok(records['/guias'].html.includes(routes['/guides/calvin-klein-perfume-best-popular-beauty-guide']));
 assert.ok(records['/guias'].html.includes(routes['/guides/lattafa-ajayeb-dubai-scent-price-guide']));
});
test('English and Spanish guides have no competitor hyperlinks; own CK One and Beauty shopping links remain',()=>{
 for(const slug of require('./retired-guides.cjs').live(allSlugs()))for(const html of [render(load()[slug],catalog),records['/guides/'+slug].html]){
  // Scan actual href attributes: supplier image origins/catalog provenance are not public shopping backlinks.
  for(const m of html.matchAll(/\bhref=["']([^"']+)["']/g))assert.equal(blocked(m[1]),false,slug+': '+m[1]);
 }
 const slug='calvin-klein-perfume-best-popular-beauty-guide',g=load()[slug];
 const en=render(g,catalog),es=records['/guides/'+slug].html;
 for(const id of ['400500','476602','465186']){const p=catalog.find(p=>String(p.id)===id);assert.ok(en.includes('href="/products/'+p.slug+'"'));assert.ok(es.includes('href="/es/productos/'+p.slug+'"'));}
 assert.ok(!g.sources.some(s=>blocked(s.url)));
 const d=new JSDOM(es).window.document;assert.match(d.querySelector('h1').textContent,/Calvin Klein/);assert.notEqual(d.querySelector('h1').textContent,g.title);
});
test('Spanish guide generation fails closed instead of silently falling back to English',()=>{
 const {tr}=require('../sync-guide-translations.cjs');assert.throws(()=>tr('Untranslated future guide sentence that must block the build.'),/Missing Spanish guide translation/);
});
test('all Spanish guide internal links stay Spanish and resolve to existing destination records',()=>{
 let products=0;
 for(const slug of require('./retired-guides.cjs').live(allSlugs())){
  const en='/guides/'+slug;
  for(const match of records[en].html.matchAll(/<a\b([^>]*)\bhref="([^"]+)"([^>]*)>/g)){
   const url=new URL(match[2],'https://www.perfumeregistry.com'+routes[en]),attributes=match[1]+match[3];
   if(url.hostname!=='www.perfumeregistry.com')continue; // Primary external references keep their original URLs.
   if(/\blang="en"/.test(attributes)){assert.equal(url.pathname,en);continue;} // Explicit language switch only.
   assert.ok(url.pathname==='/es'||url.pathname.startsWith('/es/'),`${slug}: ${match[2]}`);
   const hub=generatedHubs.get(url.pathname);if(hub)assert.ok(fs.existsSync(path.join(root,'public',hub)),`Missing generated Spanish hub asset: ${hub}`);else assert.ok(records[url.pathname.slice(3)||'/'],`Missing Spanish destination: ${match[2]}`);
   if(url.pathname.startsWith('/es/productos/'))products++;
  }
 }
 assert.ok(products>0,'Spanish guides must retain localized product shopping links');
});
