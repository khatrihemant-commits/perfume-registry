'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {Miniflare}=require('miniflare');const {JSDOM}=require('jsdom');
const {allSlugs,load}=require('../generate-citation-guides.cjs'),{generate}=require('../generate-spanish-guide-pages.cjs');
const root=path.resolve(__dirname,'../..'),routes=require('../spanish-route-map.json'),aliases=require('../spanish-guide-aliases.json');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('all generated Spanish articles survive real Worker GET/HEAD without SPA hydration; broken assets fail closed',async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'spanish-guide-assets-'));generate(temp);
 const adapter=read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g,'async function ');
 const script=require('../lib/catalog-worker-source.cjs').inlineCatalogData(read('_worker.js'),root).replace("import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';",read('assets/brand-faqs-worker.mjs').replace('export const','const')).replace("import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';",()=>adapter);
 let fault='';const mf=new Miniflare({modules:true,script,compatibilityDate:'2025-01-01',outboundService:async()=>{throw Error('Unexpected network access')},serviceBindings:{ASSETS:async req=>{
  const p=new URL(req.url).pathname;
  if(p.startsWith('/assets/spanish-seo/'))return new Response(read(p.slice(1)),{headers:{'Content-Type':'application/json'}});
  if(p.startsWith('/guide-content-es/')){
   if(fault==='missing')return new Response('missing',{status:404});
   if(fault==='spa')return new Response('<html lang="es"><body>SPA fallback</body></html>',{headers:{'Content-Type':'text/html'}});
   let file=path.join(temp,(p.split('/').pop()||'index')+'.html');if(fault==='wrong-guide')file=path.join(temp,'index.html');
   return new Response(fs.readFileSync(file),{headers:{'Content-Type':'text/html'}});
  }
  throw Error('Unexpected shell/SPA fetch: '+p);
 }}});
 try{
  for(const slug of allSlugs()){
   const gone=require('../data/retired-guide-routes.json').find(r=>r.slug===slug);
   if(gone){for(const [from,to]of [[gone.en,gone.targetEn],[gone.es,gone.targetEs]]){const moved=await mf.dispatchFetch('https://www.perfumeregistry.com'+from,{redirect:'manual'});assert.equal(moved.status,301,from);assert.equal(new URL(moved.headers.get('location')).pathname,to);}continue;}
   const canonical=routes['/guides/'+slug];assert.ok(canonical,slug);
   for(const method of ['GET','HEAD']){
    const response=await mf.dispatchFetch('https://www.perfumeregistry.com'+canonical,{method,redirect:'manual'});if(require('../retired-guide-redirects.json')[canonical]){assert.equal(response.status,301);assert.equal(new URL(response.headers.get('location')).pathname,require('../retired-guide-redirects.json')[canonical]);continue;}assert.equal(response.status,200,canonical);assert.equal(response.headers.get('content-language'),'es');assert.equal(response.headers.get('x-guide-content'),'spanish-static-v1');
    const html=await response.text();if(method==='HEAD'){assert.equal(html,'');continue;}
    const doc=new JSDOM(html).window.document;assert.equal(doc.documentElement.lang,'es');assert.equal(doc.querySelectorAll('h1').length,1);assert.equal(doc.querySelector('link[rel="canonical"]').href,'https://www.perfumeregistry.com'+canonical);
    assert.equal(doc.querySelectorAll('script[src]').length,0);assert.equal(doc.querySelectorAll('script:not([type="application/ld+json"])').length,0);
    for(const anchor of doc.querySelectorAll('a[href]')){const href=anchor.getAttribute('href');if(href.startsWith('/')&&anchor.lang!=='en')assert.ok(href==='/es'||href.startsWith('/es/'),slug+': '+href);}
    assert.ok(!html.includes('id="view-home"'));
   }
  }
  let response=await mf.dispatchFetch('https://www.perfumeregistry.com/es/guias');assert.equal(response.status,200);assert.match(await response.text(),/Guías de fragancias/);
  for(const [alias,en]of Object.entries(aliases)){response=await mf.dispatchFetch('https://www.perfumeregistry.com/es'+alias,{redirect:'manual'});assert.equal(response.status,301);assert.equal(new URL(response.headers.get('location')).pathname,routes[en]);}
  const target='https://www.perfumeregistry.com'+routes['/guides/creed-aventus-scent-price-and-buying-guide'];
  for(fault of ['missing','spa','wrong-guide']){response=await mf.dispatchFetch(target);assert.equal(response.status,503,fault);assert.equal(response.headers.get('x-robots-tag'),'noindex');assert.match(response.headers.get('cache-control'),/no-store/);}
  fault='';response=await mf.dispatchFetch('https://www.perfumeregistry.com/es/guias/not-a-real-guide');assert.equal(response.status,404);
 }finally{await mf.dispose();fs.rmSync(temp,{recursive:true,force:true});}
});
test('deployment audit rejects shell fallbacks, untranslated pages and wrong canonicals',()=>{
 const {validate}=require('../audit-guide-routes.cjs');const {page}=require('../generate-spanish-guide-pages.cjs'),{record}=require('../sync-guide-translations.cjs');
 const slug='creed-aventus-scent-price-and-buying-guide',url=routes['/guides/'+slug],html=page(record(load()[slug]));
 assert.doesNotThrow(()=>validate(html,url,'es'));
 assert.throws(()=>validate('<html lang="es"><h1>Home</h1></html>',url,'es'));
 assert.throws(()=>validate(html.replace('<html lang="es"','<html lang="en"'),url,'es'));
 assert.throws(()=>validate(html.replace('</head>','<script src="/assets/app-v2.js"></script></head>'),url,'es'),/SPA/);
 assert.throws(()=>validate(html,'/es/guias/wrong','es'));
});
