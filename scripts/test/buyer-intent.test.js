'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),lib=require('../integrate-buyer-intent.cjs'),base='https://www.perfumeregistry.com',read=f=>fs.readFileSync(path.join(root,f),'utf8'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
test('four new manuscripts, prior838 articles and all256 built lookup baselines are exact',()=>{
 assert.equal(lib.validated(root).length,2);const retention=require('../../deliverables/delivered-budget-path/retention.json');assert.equal(Object.keys(retention.articles).length,838);assert.equal(Object.keys(retention.spanish).length,256);
 for(const[p,h]of Object.entries(retention.articles))assert.equal(sha(read('public/'+p)),h,p);
 for(const[p,h]of Object.entries(retention.spanish))assert.equal(sha(read('public/assets/spanish-seo/'+p)),require('../lib/published-artifact-advance.cjs').expected(p,h),p);
 for(const[p,h]of Object.entries(retention.source))assert.equal(sha(p==='_worker.js'?require('../lib/organic-growth-worker-boundary.cjs').restore(read(p)):read(p)),require('../lib/workflow-retention-boundary.cjs').expected(p,h),p);
 assert.equal(lib.canonicalPairs(root).length,2);
});
test('exact four routes, both hub entries and every internal link are direct local200 with correct head/schema',async()=>{
 const w=require('../audit-route-rendering.cjs').createWorker(),targets=new Set();try{
 for(const p of lib.rows)for(const lang of ['en','es']){
  const u=base+p[lang],r=await w.dispatchFetch(u,{redirect:'manual'});assert.equal(r.status,200,u);assert.equal(r.headers.get('location'),null);assert.doesNotMatch(r.headers.get('x-robots-tag'),/noindex/);const html=await r.text(),d=new JSDOM(html);try{
   const doc=d.window.document;assert.equal(doc.documentElement.lang,lang);assert.equal(doc.querySelectorAll('h1').length,1);assert.equal(doc.querySelector('h1').textContent,p[lang==='en'?'titleEn':'titleEs']);assert.equal(doc.querySelectorAll('link[rel=canonical]').length,1);assert.equal(doc.querySelector('link[rel=canonical]').href,u);
   for(const l of ['en','es','x-default'])assert.equal(doc.querySelector('link[hreflang="'+l+'"]').href,base+p[l==='x-default'?'en':l]);
   const schema=JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);assert.equal(schema['@type'],'Article');assert.equal(schema.url,u);assert.equal(schema.headline,doc.querySelector('h1').textContent);assert.equal(schema.inLanguage,lang);assert.match(doc.body.textContent,lang==='en'?/Not verified/:/No verificadas/);
   for(const a of doc.querySelectorAll('a[href^="/"]'))targets.add(a.getAttribute('href'));
  }finally{d.window.close();}
  const head=await w.dispatchFetch(u,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');const q=await w.dispatchFetch(u+'?source=qa');assert.match(q.headers.get('x-robots-tag'),/noindex/);assert.match(await q.text(),/content="noindex,\s*follow"/);
 }
 for(const lang of ['en','es']){const r=await w.dispatchFetch(base+(lang==='en'?'/guides':'/es/guias'));assert.equal(r.status,200);const d=new JSDOM(await r.text());try{assert.equal(d.window.document.querySelectorAll('[data-guide-card]').length,491);for(const p of lib.rows)assert.equal(d.window.document.querySelectorAll('a[href="'+p[lang]+'"]').length,1);}finally{d.window.close();}}
 for(const p of targets){const r=await w.dispatchFetch(base+p,{redirect:'manual'});assert.equal(r.status,200,p);assert.equal(r.headers.get('location'),null,p);await r.arrayBuffer();}
 }finally{await w.dispose();}
});
test('two additions per language retain every prior sitemap byte; four unique shards have exact counts and alternates',()=>{
 const before=require('../../deliverables/buyer-intent-next-batch/before.json');
 for(const[file,lang]of [['sitemap.xml','en'],['sitemap-es.xml','es']]){let xml=read(file);const entries=require('../lib/sitemap-urlset.cjs').entries(xml,{serialize:false}),locs=entries.map(e=>e.location);assert.equal(locs.length,13870);assert.equal(new Set(locs).size,13870);assert.equal(locs.filter(u=>new URL(u).pathname.startsWith(lang==='en'?'/guides/':'/es/guias/')).length,491);
  for(const p of lib.rows){const entry='<url><loc>'+base+p[lang]+'</loc>'+['en','es','x-default'].map(l=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+base+p[l==='x-default'?'en':l]+'"/>').join('')+'</url>\n';assert.equal(xml.split(entry).length,2);xml=xml.replace(entry,'');}assert.equal(sha(require('../lib/comparison-release-test-boundary.cjs').withoutNewEntries(xml,lang)),before[file].sha256);
  const shards=[1,2].flatMap(i=>require('../lib/sitemap-urlset.cjs').entries(read('public/sitemap-'+lang+'-'+i+'.xml'),{serialize:false}).map(e=>e.location));assert.equal(shards.length,13870);assert.equal(new Set(shards).size,13870);assert.deepEqual(new Set(shards),new Set(locs));
 }
});
test('repeat collision rejects without any writes; old routing remains before/after code-identical outside exact new-only block',()=>{
 const file='public/assets/guide-manifest.json',before=read(file);assert.throws(()=>lib.integrate(root),/Existing buyer-intent integration/);assert.equal(read(file),before);
 const source=read('scripts/integrate-buyer-intent.cjs');assert.ok(!/writes\.set\([^\n]*spanish-seo/.test(source));
});
test('adapter boundary permits only the exact new-only block and rejects unrelated or duplicated edits',()=>{
 const boundary=require('../lib/buyer-intent-adapter-boundary.cjs'),s=read('scripts/seo-ssr/spanish-seo-adapter.js');assert.ok(boundary.restore(s));assert.throws(()=>boundary.restore(s+'\n// unrelated'));assert.throws(()=>boundary.restore(s.replace('buyer-intent-v1','changed')));
});
test('new Spanish routes fail closed for missing or mismatched assets and never fetch legacy buckets',async()=>{
 const vm=require('node:vm'),context={URL,Request,Response,module:{exports:{}}};vm.runInNewContext(read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g,'async function ')+'\nmodule.exports={handleSpanishSEO};',context);
 for(const reply of [()=>new Response('missing',{status:404}),()=>new Response('<html>Wrong page</html>',{headers:{'content-type':'text/html'}})]){const seen=[];const r=await context.module.exports.handleSpanishSEO(new Request(base+lib.rows[0].es),async req=>{seen.push(new URL(req.url).pathname);return reply();});assert.equal(r.status,503);assert.deepEqual(seen,['/guide-content-es/'+lib.rows[0].en.slice(8)+'.html']);}
});
