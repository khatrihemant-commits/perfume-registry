'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {retired,liveSlugs}=require('./live-guide-slugs.cjs');
const {JSDOM}=require('jsdom'),{allSlugs}=require('../generate-citation-guides.cjs'),routes=require('../spanish-route-map.json');
const root=path.resolve(__dirname,'../..'),base='https://www.perfumeregistry.com';let canonical;function pairs(){return canonical||(canonical=require('../sitemap-canonical-coverage.cjs').canonicalPairs(root));}
for(const [lang,file]of [['en','sitemap.xml'],['es','sitemap-es.xml']])test(file+' contains every canonical '+lang+' guide exactly once with reciprocal alternates',()=>{
 const xml=fs.readFileSync(path.join(root,file),'utf8'),doc=new JSDOM(xml,{contentType:'application/xml'}).window.document;
 assert.equal(doc.documentElement.namespaceURI,'http://www.sitemaps.org/schemas/sitemap/0.9');
 const guideNodes=[...doc.getElementsByTagNameNS('http://www.sitemaps.org/schemas/sitemap/0.9','url')].filter(n=>/^https:\/\/www\.perfumeregistry\.com\/(?:guides\/|es\/(?:guias|guides)\/)/.test(n.getElementsByTagName('loc')[0]?.textContent||''));
 const guidePairs=pairs().filter(([en,es])=>en.startsWith('/guides/')&&/^\/es\/(?:guias|guides)\//.test(es)),expected=guidePairs.map(pair=>base+pair[lang==='en'?0:1]).sort();
 for(const slug of liveSlugs().filter(s=>!require('../withdrawn-guide-manifest.json').includes(s)))assert.ok(expected.includes(base+(lang==='en'?'/guides/'+slug:routes['/guides/'+slug])),slug);
 const actual=guideNodes.map(n=>n.getElementsByTagName('loc')[0].textContent).sort();assert.deepEqual(actual,expected);assert.equal(new Set(actual).size,expected.length);
 for(const n of guideNodes){const loc=n.getElementsByTagName('loc')[0].textContent,pair=guidePairs.find(p=>loc===base+p[lang==='en'?0:1]);assert.ok(pair,loc);
  const links=[...n.getElementsByTagNameNS('http://www.w3.org/1999/xhtml','link')];assert.equal(links.length,3);
  for(const [language,url]of [['en',base+pair[0]],['es',base+pair[1]],['x-default',base+pair[0]]])assert.ok(links.some(l=>l.getAttribute('rel')==='alternate'&&l.getAttribute('hreflang')===language&&l.getAttribute('href')===url));
 }
 const robots=fs.readFileSync(path.join(root,'robots.txt'),'utf8');assert.ok(robots.includes('Sitemap: '+base+'/'+file));
});
test('both sitemaps cover every indexable canonical route and all catalog products in their respective languages',()=>{
 const canonical=pairs(),policy=require('../lib/product-indexing-policy.cjs'),products=require('../../products.json'),bySlug=new Map(products.map(p=>[p.slug,p]));
 const locations=file=>new Set([...fs.readFileSync(path.join(root,file),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
 const en=locations('sitemap.xml'),es=locations('sitemap-es.xml');assert.ok(canonical.length>11000);
 for(const [english,spanish]of canonical){const match=/^\/products\/([a-z0-9-]+)$/.exec(english),product=match?bySlug.get(match[1]):null;
  if(product&&!policy.inSitemap(product)){assert.ok(!en.has(base+english),'Pruned product must leave English sitemap: '+english);assert.ok(!es.has(base+spanish),'Pruned product must leave Spanish sitemap: '+spanish);continue;}
  assert.ok(en.has(base+english),'English canonical missing: '+english);assert.ok(es.has(base+spanish),'Spanish canonical missing: '+spanish);}
 assert.ok(products.length>11000);assert.equal(new Set(products.map(p=>p.slug)).size,products.length);
 for(const p of products){const listed=policy.inSitemap(p);assert.equal(en.has(base+'/products/'+p.slug),listed,'English product sitemap policy mismatch: '+p.slug);assert.equal(es.has(base+'/es/productos/'+p.slug),listed,'Spanish product sitemap policy mismatch: '+p.slug);}
 for(const route of ['/guides','/privacy','/terms','/brand/dolce-and-gabbana','/brand/mont-blanc'])assert.ok(en.has(base+route));
});
