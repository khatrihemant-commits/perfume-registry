'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {guideDate,lastmod}=require('../guide-sitemap-date.cjs');
const {normalize}=require('../normalize-sitemap-dates.cjs');
const {load}=require('../generate-citation-guides.cjs');
const routes=require('../spanish-route-map.json');
const root=require('node:path').resolve(__dirname,'../..');
test('guide dates use explicit modification metadata only, not rebuild/publication dates',()=>{
 assert.equal(guideDate({modifiedDate:'2025-03-20'}),'2025-03-20');
 assert.equal(guideDate({modifiedDate:'2026-10-18T08:00:00+00:00'}),'2026-10-18');
 for(const modifiedDate of [undefined,null,'','not-a-date','2025-02-30','2025-13-01',42])assert.equal(guideDate({modifiedDate}),null);
 assert.equal(lastmod({publishDate:'2025-01-01'}),'');
});
test('normalization replaces stale dates and is idempotent; unknown modification dates are omitted',()=>{
 const url='https://www.perfumeregistry.com/guides/best-date-night-colognes-men';
 const xml=`<urlset><url><loc>${url}</loc><lastmod>2099-01-01</lastmod></url><url><loc>https://www.perfumeregistry.com/products/example</loc><lastmod>2099-01-01</lastmod></url></urlset>`;
 const guides={'best-date-night-colognes-men':{modifiedDate:'2025-03-20'}};
 const once=normalize(xml,guides);assert.equal((once.match(/<lastmod>/g)||[]).length,1);assert.ok(once.includes('<lastmod>2025-03-20</lastmod>'));assert.equal(normalize(once,guides),once);assert.doesNotMatch(normalize(xml,{}),/<lastmod>/);
});
test('generated sitemaps contain only same-host locations in their own language and authored guide dates',()=>{
 const guides=load();
 for(const [lang,file]of [['en','sitemap.xml'],['es','sitemap-es.xml']]){
  const xml=fs.readFileSync(require('node:path').join(root,file),'utf8');
  const dates=new Map(Object.entries(guides).map(([slug,g])=>['https://www.perfumeregistry.com'+(lang==='en'?'/guides/'+slug:routes['/guides/'+slug]),guideDate(g)]));
  const seen=new Set();
  for(const match of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)){
   const loc=match[1].match(/<loc>([^<]+)<\/loc>/)[1],url=new URL(loc);
   assert.equal(url.origin,'https://www.perfumeregistry.com');assert.equal(/^\/es(?:\/|$)/.test(url.pathname),lang==='es',loc);assert.ok(!seen.has(loc),loc);seen.add(loc);
   assert.equal(match[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]||null,dates.get(loc)||null,loc);
  }
 }
});
