'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {Miniflare}=require('miniflare');const root=path.resolve(__dirname,'../..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
function shard(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0').slice(0,2)}
test('Cloudflare workerd renders Spanish routes and reciprocal English hreflang',async()=>{
 const routes=['/preguntas-frecuentes','/guias/mejores-fragancias-para-principiantes-hombre','/productos/givenchy-oblique-rwd-two-2-3-oz-eau-de-toilette-spray-refills-2-3-oz'],shards={};for(const route of [...routes,'/faq']){const id=shard(route);shards[id]=JSON.parse(read(`assets/spanish-seo/${id}.json`))}
 const staticGuide=require('../generate-spanish-guide-pages.cjs').page(require('../sync-guide-translations.cjs').record(require('../generate-citation-guides.cjs').load()['best-beginner-fragrances-for-men']));
 const script=read('scripts/seo-ssr/spanish-seo-adapter.js')+`\nconst shell=${JSON.stringify(read('index.html'))}; const shards=${JSON.stringify(shards)};\nasync function assets(request){let p=new URL(request.url).pathname;if(p==='/guide-content-es/best-beginner-fragrances-for-men')return new Response(${JSON.stringify(staticGuide)},{headers:{'content-type':'text/html'}});if(p==='/index.html')return new Response(shell,{headers:{'content-type':'text/html; charset=utf-8'}});let m=p.match(/\\/assets\\/spanish-seo\\/([a-f0-9]{2})\\.json/);if(m&&shards[m[1]])return Response.json(shards[m[1]]);return new Response('missing',{status:404})} export default {async fetch(request){let r=await handleSpanishSEO(request,assets);if(r)return r;return addEnglishSpanishAlternates(request,new Response(shell,{headers:{'content-type':'text/html; charset=utf-8'}}),assets)}}`;
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2025-01-01'});try{
  for(const route of routes){const response=await mf.dispatchFetch('https://www.perfumeregistry.com/es'+route),html=await response.text();assert.equal(response.status,200);assert.match(html,/hreflang="es"/);assert.match(html,/hreflang="en"/);if(route.startsWith('/productos/')){assert.match(html,/<section[^>]*id="view-product"[^>]*>/);assert.doesNotMatch(html,/<section[^>]*id="view-product"[^>]*hidden/);assert.match(html,/id="pdImage"[^>]*src=/);}else if(!route.startsWith('/guias/'))assert.match(html,/id="spanishSeoContent"/);if(!route.startsWith('/guias/'))assert.match(html,/data-spanish-ssr/);assert.match(html,/<html[^>]*lang="es"/);assert.ok(html.includes('rel="canonical" href="https://www.perfumeregistry.com/es'+route+'"'));}
  const english=await mf.dispatchFetch('https://www.perfumeregistry.com/faq'),html=await english.text();assert.match(html,/hreflang="es"/);assert.match(html,/hreflang="en"/);assert.doesNotMatch(html,/id="spanishSeoContent"/);
 }finally{await mf.dispose()}
});
test('wrapped repository Worker handles Spanish, English and French routes in workerd',async()=>{
 const os=require('node:os'),{execFileSync}=require('node:child_process');const temp=fs.mkdtempSync(path.join(os.tmpdir(),'spanish-test-')),worker=path.join(temp,'worker.mjs');
 execFileSync(process.execPath,[path.join(root,'scripts/seo-ssr/wrap-spanish-worker.cjs'),path.join(root,'scripts/seo-ssr/worker-with-current-guide.js'),worker]);
 const script=fs.readFileSync(worker,'utf8');assert.doesNotMatch(script,/\brequire\(/,'review-only Worker must not retain build-time CommonJS dependencies');
 const rawAssets=async req=>{const p=new URL(req.url).pathname;
  if(/^\/assets\/(?:pdp-depth|brand-pages)\//.test(p))return require('../audit-route-rendering.cjs').assets(req);
  if(/^\/assets\/spanish-seo\/[a-f0-9]{2}\.json$/.test(p))return new Response(read(p.slice(1)),{headers:{'content-type':'application/json'}});
  if(p==='/products.json')return new Response(read('products.json'),{headers:{'content-type':'application/json'}});
  if(p==='/assets/guide-manifest.json')return Response.json({version:1,slugs:['best-beginner-fragrances-for-men'],auditedSlugs:[]});
  if(p==='/guide-content/best-beginner-fragrances-for-men'){const g=require('../generate-citation-guides.cjs');return new Response(g.render(g.load()['best-beginner-fragrances-for-men'],JSON.parse(read('products.json'))),{headers:{'content-type':'text/html'}});}
  return new Response(read('index.html'),{headers:{'content-type':'text/html'}});
 };
 const originWorker=require('../audit-route-rendering.cjs').createWorker(rawAssets);
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2025-01-01',bindings:{SPANISH_STAGING_HOST:'staging.example.test'},serviceBindings:{ASSETS:async req=>{
  const u=new URL(req.url);
  if(u.hostname==='www.perfumeregistry.com' && /^\/(?:faq|brand|es|guides)(?:\/|$)/.test(u.pathname))return originWorker.dispatchFetch(req.url,{method:req.method,headers:req.headers,redirect:'manual'});
  return rawAssets(req);
 }}});
 try{
  for(const agent of ['Mozilla/5.0','Googlebot']){
   const es=await mf.dispatchFetch('https://www.perfumeregistry.com/es/preguntas-frecuentes',{headers:{'user-agent':agent}}),text=await es.text();assert.equal(es.status,200);assert.match(text,/<title>Preguntas frecuentes<\/title>/);assert.match(text,/rel="canonical" href="https:\/\/www.perfumeregistry.com\/es\/preguntas-frecuentes"/);assert.match(text,/id="spanishSeoContent"/);
   const en=await mf.dispatchFetch('https://www.perfumeregistry.com/faq',{headers:{'user-agent':agent}}),english=await en.text();assert.equal(en.status,200);assert.match(english,/hreflang="es"/);assert.doesNotMatch(english,/id="spanishSeoContent"/);
  }
  for(const [alias,english] of [['montblanc','mont-blanc'],['dolce-gabbana','dolce-and-gabbana']]){
   const original=await mf.dispatchFetch('https://www.perfumeregistry.com/brand/'+alias,{redirect:'manual'});assert.equal(original.status,301);assert.equal(new URL(original.headers.get('location')).pathname,'/brand/'+english);
   const canonical=await mf.dispatchFetch('https://www.perfumeregistry.com/brand/'+english,{redirect:'manual'}),canonicalHtml=await canonical.text();assert.equal(canonical.status,200);assert.ok(canonicalHtml.includes('hreflang="es" href="https://www.perfumeregistry.com/es/marca/'+alias+'"'));
   const spanish=await mf.dispatchFetch('https://www.perfumeregistry.com/es/marca/'+alias,{redirect:'manual'}),spanishHtml=await spanish.text();assert.equal(spanish.status,200);assert.ok(spanishHtml.includes('hreflang="en" href="https://www.perfumeregistry.com/brand/'+english+'"'));
  }
  const staging=await mf.dispatchFetch('https://staging.example.test/es/preguntas-frecuentes'),stagingHtml=await staging.text();assert.equal(staging.status,200);assert.equal(staging.headers.get('x-robots-tag'),'noindex, nofollow');assert.equal(staging.headers.get('cache-control'),'no-store');assert.match(stagingHtml,/id="spanishSeoContent"/);
  const pilot=await mf.dispatchFetch('https://www.perfumeregistry.com/guides/best-beginner-fragrances-for-men',{headers:{'user-agent':'Googlebot'}}),pilotHtml=await pilot.text();assert.equal(pilot.status,200);assert.match(pilotHtml,/data-guide-slug="best-beginner-fragrances-for-men"/);assert.match(pilotHtml,/rel="canonical" href="https:\/\/www.perfumeregistry.com\/guides\/best-beginner-fragrances-for-men"/);
  const unknown=await mf.dispatchFetch('https://www.perfumeregistry.com/es/not-found');assert.equal(unknown.status,404);const french=await mf.dispatchFetch('https://www.perfumeregistry.com/fr/faq');const frenchText=await french.text();assert.equal(french.status,200);assert.doesNotMatch(frenchText,/id="spanishSeoContent"/);
 }finally{await mf.dispose();await originWorker.dispose();fs.rmSync(temp,{recursive:true,force:true})}
});
test('checked-in complete Worker candidate is reproducible with the supplied guide pilot',()=>{
 const os=require('node:os'),{execFileSync}=require('node:child_process'),temp=fs.mkdtempSync(path.join(os.tmpdir(),'worker-build-')),out=path.join(temp,'candidate.mjs');try{execFileSync(process.execPath,[path.join(root,'scripts/seo-ssr/wrap-spanish-worker.cjs'),path.join(root,'scripts/seo-ssr/worker-with-current-guide.js'),out]);assert.equal(fs.readFileSync(out,'utf8'),read('SEO-SSR-spanish.js'))}finally{fs.rmSync(temp,{recursive:true,force:true})}
});
test('Spanish office guide has its own translated canonical and legacy URL redirects',async()=>{
 const script=read('scripts/seo-ssr/spanish-seo-adapter.js')+`\nconst shell=${JSON.stringify(read('index.html'))}; export default {async fetch(request,env){return await handleSpanishSEO(request,req=>env.ASSETS.fetch(req))}}`;
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2025-01-01',serviceBindings:{ASSETS:async req=>{const p=new URL(req.url).pathname;if(p.startsWith('/guide-content-es/')){const slug=p.split('/').pop();return new Response(require('../generate-spanish-guide-pages.cjs').page(require('../sync-guide-translations.cjs').record(require('../generate-citation-guides.cjs').load()[slug])),{headers:{'content-type':'text/html'}});}if(/^\/assets\/spanish-seo\/[a-f0-9]{2}\.json$/.test(p))return Response.json(JSON.parse(read(p.slice(1))));return new Response(read('index.html'),{headers:{'content-type':'text/html'}})}}});
 try{
  const target='/es/guias/mejores-colonias-para-oficina-para-hombre';const r=await mf.dispatchFetch('https://www.perfumeregistry.com'+target),html=await r.text();assert.equal(r.status,200);assert.ok(html.includes('rel="canonical" href="https://www.perfumeregistry.com'+target+'"'));assert.ok(html.includes('hreflang="en" href="https://www.perfumeregistry.com/guides/best-office-colognes-for-men"'));assert.match(html,/colonias.*oficina/i);
  const old=await mf.dispatchFetch('https://staging.example.test/es/guides/best-office-colognes-for-men',{redirect:'manual'});assert.equal(old.status,301);assert.equal(old.headers.get('location'),'https://staging.example.test'+target);
 }finally{await mf.dispose()}
});
