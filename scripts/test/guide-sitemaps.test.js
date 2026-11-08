'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom'),{allSlugs}=require('../generate-citation-guides.cjs'),routes=require('../spanish-route-map.json');
const root=path.resolve(__dirname,'../..'),base='https://www.perfumeregistry.com';
for(const [lang,file]of [['en','sitemap.xml'],['es','sitemap-es.xml']])test(file+' contains every canonical '+lang+' guide exactly once with reciprocal alternates',()=>{
 const xml=fs.readFileSync(path.join(root,file),'utf8'),doc=new JSDOM(xml,{contentType:'application/xml'}).window.document;
 assert.equal(doc.documentElement.namespaceURI,'http://www.sitemaps.org/schemas/sitemap/0.9');
 const guideNodes=[...doc.getElementsByTagNameNS('http://www.sitemaps.org/schemas/sitemap/0.9','url')].filter(n=>/^https:\/\/www\.perfumeregistry\.com\/(?:guides\/|es\/(?:guias|guides)\/)/.test(n.getElementsByTagName('loc')[0]?.textContent||''));
 const expected=allSlugs().map(slug=>base+(lang==='en'?'/guides/'+slug:routes['/guides/'+slug])).sort();
 const actual=guideNodes.map(n=>n.getElementsByTagName('loc')[0].textContent).sort();assert.deepEqual(actual,expected);assert.equal(new Set(actual).size,expected.length);
 for(const n of guideNodes){const loc=n.getElementsByTagName('loc')[0].textContent;const slug=allSlugs().find(s=>loc===base+(lang==='en'?'/guides/'+s:routes['/guides/'+s]));
  const links=[...n.getElementsByTagNameNS('http://www.w3.org/1999/xhtml','link')];assert.equal(links.length,2);
  for(const [language,url]of [['en',base+'/guides/'+slug],['es',base+routes['/guides/'+slug]]])assert.ok(links.some(l=>l.getAttribute('rel')==='alternate'&&l.getAttribute('hreflang')===language&&l.getAttribute('href')===url));
 }
 const robots=fs.readFileSync(path.join(root,'robots.txt'),'utf8');assert.ok(robots.includes('Sitemap: '+base+'/'+file));
});
