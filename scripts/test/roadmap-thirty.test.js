'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),lib=require('../integrate-roadmap-thirty.cjs'),base='https://www.perfumeregistry.com',read=f=>fs.readFileSync(path.join(root,f),'utf8'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');const hist=(lang,slug)=>{const rel='guide-content'+(lang==='es'?'-es':'')+'/'+slug+'.html';return require('../lib/brand-template-rewrite-retention.cjs').restoreGuide(rel,read('public/'+rel));};
test('ten new manuscripts and all904 prior articles, historical shards and current advances are verified',()=>{
 assert.equal(lib.validated(root).length,5);const retention=require('../../deliverables/buyer-roadmap-pairs-26-30/retention.json');assert.equal(retention.guideCount,904);assert.equal(retention.shardCount,256);for(const[p,h]of Object.entries(retention.files)){const expected=require('../lib/published-artifact-advance.cjs').expected(p,h);require('../lib/historical-guide-retention.cjs').verifyFile(root,p,expected);}for(const[p,h]of Object.entries(retention.sourcePins))if(/^assets\/spanish-seo\/[0-9a-f]{2}\.json$/.test(p))require('../lib/spanish-shard-retention.cjs').verify('source',path.basename(p),require('../lib/workflow-retention-boundary.cjs').expected(p,h),read(p));else assert.equal(sha(read(p)),require('../lib/workflow-retention-boundary.cjs').expected(p,h),p);assert.equal(lib.canonicalPairs(root).length,5);
});
test('exact ten routes, both hub entries and every internal link are direct local200 with correct head/schema',async()=>{
 const brandR=require('../lib/brand-template-rewrite-retention.cjs'),w=require('../audit-route-rendering.cjs').createWorker(),targets=new Set();try{
 for(const p of lib.rows)for(const lang of ['en','es']){
  const u=base+p[lang],r=await w.dispatchFetch(u,{redirect:'manual'});assert.equal(r.status,200,u);assert.equal(r.headers.get('location'),null);assert.doesNotMatch(r.headers.get('x-robots-tag'),/noindex/);const html=await r.text(),d=new JSDOM(html);try{
   const doc=d.window.document,rel='guide-content'+(lang==='es'?'-es':'')+'/'+p.en.slice(8)+'.html',raw=read('public/'+rel),rewritten=brandR.restoreGuide(rel,raw)!==raw;assert.equal(doc.documentElement.lang,lang);assert.equal(doc.querySelectorAll('h1').length,1);if(!rewritten)assert.equal(doc.querySelector('h1').textContent,p[lang==='en'?'titleEn':'titleEs']);assert.equal(doc.querySelectorAll('link[rel=canonical]').length,1);assert.equal(doc.querySelector('link[rel=canonical]').href,u);
   for(const l of ['en','es','x-default'])assert.equal(doc.querySelector('link[hreflang="'+l+'"]').href,base+p[l==='x-default'?'en':l]);
   assert.equal(doc.querySelector('[data-guide-slug]').getAttribute('data-guide-slug'),p.en.slice(8));const visible=doc.body.textContent+doc.title+doc.querySelector('meta[name=description]').content;if(!rewritten){assert.ok(!visible.includes('-'));for(const el of doc.querySelectorAll('[aria-label],[alt],[title]'))for(const attr of ['aria-label','alt','title'])assert.ok(!(el.getAttribute(attr)||'').includes('-'));}const schema=JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);assert.equal(schema['@type'],'Article');assert.equal(schema.description,doc.querySelector('meta[name=description]').content);assert.equal(schema.url,u);assert.equal(schema.headline,doc.querySelector('h1').textContent);assert.equal(schema.inLanguage,lang);if(!rewritten)assert.match(doc.body.textContent,lang==='en'?/Not verified/:/No verificadas/);
   for(const a of doc.querySelectorAll('a[href^="/"]'))targets.add(a.getAttribute('href'));
  }finally{d.window.close();}
  const head=await w.dispatchFetch(u,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');const q=await w.dispatchFetch(u+'?source=qa');assert.match(q.headers.get('x-robots-tag'),/noindex/);assert.match(await q.text(),/content="noindex,\s*follow"/);
 }
 for(const lang of ['en','es']){const r=await w.dispatchFetch(base+(lang==='en'?'/guides':'/es/guias'));assert.equal(r.status,200);const d=new JSDOM(await r.text());try{assert.equal(d.window.document.querySelectorAll('[data-guide-card]').length,491);for(const p of lib.rows)assert.equal(d.window.document.querySelectorAll('a[href="'+p[lang]+'"]').length,1);}finally{d.window.close();}}
 for(const p of targets){const r=await w.dispatchFetch(base+p,{redirect:'manual'});assert.equal(r.status,200,p);assert.equal(r.headers.get('location'),null,p);await r.arrayBuffer();}
 }finally{await w.dispose();}
});
test('historical sitemap stages, new routes and deployed shards remain preserved',()=>{for(const lang of ['en','es'])require('../lib/historical-sitemap-preservation.cjs').validate(root,lang,lib.rows);});
test('repeat collision rejects without any writes; old routing remains before/after code-identical outside exact new-only block',()=>{
 const file='public/assets/guide-manifest.json',before=read(file);assert.throws(()=>lib.integrate(root),/Existing roadmap-thirty integration/);assert.equal(read(file),before);
 const source=read('scripts/integrate-roadmap-thirty.cjs');assert.ok(!/writes\.set\([^\n]*spanish-seo/.test(source));
});
test('adapter boundary permits only the exact new-only block and rejects unrelated or duplicated edits',()=>{
 const boundary=require('../lib/roadmap-thirty-adapter-boundary.cjs'),s=read('scripts/seo-ssr/spanish-seo-adapter.js');assert.ok(boundary.restore(s));assert.throws(()=>boundary.restore(s+'\n// unrelated'));assert.throws(()=>boundary.restore(s.replace('roadmap-thirty-v1','changed')));
});
test('new Spanish routes fail closed for missing or mismatched assets and never fetch legacy buckets',async()=>{
 const vm=require('node:vm'),context={URL,Request,Response,module:{exports:{}}};vm.runInNewContext(read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g,'async function ')+'\nmodule.exports={handleSpanishSEO};',context);
 for(const reply of [()=>new Response('missing',{status:404}),()=>new Response('<html>Wrong page</html>',{headers:{'content-type':'text/html'}})]){const seen=[];const r=await context.module.exports.handleSpanishSEO(new Request(base+lib.rows[0].es),async req=>{seen.push(new URL(req.url).pathname);return reply();});assert.equal(r.status,503);assert.deepEqual(seen,['/guide-content-es/'+lib.rows[0].en.slice(8)+'.html']);}
});

test('all ten visible pages have zero ASCII hyphens and retain all mapped destinations and SKUs',()=>{const brandR=require('../lib/brand-template-rewrite-retention.cjs');for(const p of lib.rows)for(const lang of ['en','es']){const rel='guide-content'+(lang==='es'?'-es':'')+'/'+p.en.slice(8)+'.html',html=brandR.restoreGuide(rel,read('public/'+rel)),d=new JSDOM(html),doc=d.window.document;try{const visible=doc.body.textContent+doc.title+doc.querySelector('meta[name=description]').content;assert.ok(!visible.includes('-'));const targets=new Set([...doc.querySelectorAll('a')].map(a=>new URL(a.getAttribute('href'),base).href));for(const item of p.products){const k=lang==='en'?'En':'Es';assert.ok(targets.has(item['product'+k]));assert.ok(targets.has(item['brand'+k]));assert.ok(visible.includes(item.sku));}for(const type of ['collection','policy'])assert.ok(targets.has(base+p[type][lang]));}finally{d.window.close();}}});

test('Wave 2 uses exact catalog identities and never manufactures missing note evidence',()=>{
 assert.deepEqual(lib.rows.map(p=>p.pair),[26,27,28,29,30]);const catalog=new Map(require('../../products.json').map(p=>[String(p.id),p]));
 for(const row of lib.rows)for(const p of row.products){assert.equal(p.name,catalog.get(p.sku).name);assert.equal(p.size,catalog.get(p.sku).size);assert.equal(p.productEn,base+'/products/'+catalog.get(p.sku).slug);}
 assert.match(catalog.get('548459').desc,/sweet floral/i);assert.match(catalog.get('400148').desc,/honeysuckle, amber, nutmeg, vanilla/i);assert.match(catalog.get('458682').desc,/iris, cedar and vetiver/i);
 assert.equal(catalog.get('565548').desc,'Althair Perfume by Parfums De Marly');assert.equal(catalog.get('566344').desc,'Libre Intense Perfume by Yves Saint Laurent');
});
