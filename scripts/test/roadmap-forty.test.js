'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),lib=require('../integrate-roadmap-forty.cjs'),base='https://www.perfumeregistry.com',read=f=>fs.readFileSync(path.join(root,f),'utf8'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
test('ten new manuscripts and all924 prior articles and256 lookup shards retain exact hashes',()=>{
 assert.equal(lib.validated(root).length,5);const retention=require('../../deliverables/buyer-roadmap-pairs-36-40/retention.json');assert.equal(retention.guideCount,924);assert.equal(retention.shardCount,256);for(const[p,h]of Object.entries(retention.files))assert.equal(sha(read('public/'+p)),require('../lib/published-artifact-advance.cjs').expected(p,h),p);for(const[p,h]of Object.entries(retention.sourcePins))assert.equal(sha(read(p)),require('../lib/workflow-retention-boundary.cjs').expected(p,h),p);assert.equal(lib.canonicalPairs(root).length,5);
});
test('exact ten routes, both hub entries and every internal link are direct local200 with correct head/schema',async()=>{
 const w=require('../audit-route-rendering.cjs').createWorker(),targets=new Set();try{
 for(const p of lib.rows)for(const lang of ['en','es']){
  const u=base+p[lang],r=await w.dispatchFetch(u,{redirect:'manual'});assert.equal(r.status,200,u);assert.equal(r.headers.get('location'),null);assert.doesNotMatch(r.headers.get('x-robots-tag'),/noindex/);const html=await r.text(),d=new JSDOM(html);try{
   const doc=d.window.document;assert.equal(doc.documentElement.lang,lang);assert.equal(doc.querySelectorAll('h1').length,1);assert.equal(doc.querySelector('h1').textContent,p[lang==='en'?'titleEn':'titleEs']);assert.equal(doc.querySelectorAll('link[rel=canonical]').length,1);assert.equal(doc.querySelector('link[rel=canonical]').href,u);
   for(const l of ['en','es','x-default'])assert.equal(doc.querySelector('link[hreflang="'+l+'"]').href,base+p[l==='x-default'?'en':l]);
   assert.equal(doc.querySelector('[data-guide-slug]').getAttribute('data-guide-slug'),p.en.slice(8));const visible=doc.body.textContent+doc.title+doc.querySelector('meta[name=description]').content;assert.ok(!visible.includes('-'));for(const el of doc.querySelectorAll('[aria-label],[alt],[title]'))for(const attr of ['aria-label','alt','title'])assert.ok(!(el.getAttribute(attr)||'').includes('-'));const schema=JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);assert.equal(schema['@type'],'Article');assert.equal(schema.description,doc.querySelector('meta[name=description]').content);assert.equal(schema.url,u);assert.equal(schema.headline,doc.querySelector('h1').textContent);assert.equal(schema.inLanguage,lang);assert.match(doc.body.textContent,lang==='en'?/Not verified/:/No verificadas/);
   for(const a of doc.querySelectorAll('a[href^="/"]'))targets.add(a.getAttribute('href'));
  }finally{d.window.close();}
  const head=await w.dispatchFetch(u,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');const q=await w.dispatchFetch(u+'?source=qa');assert.match(q.headers.get('x-robots-tag'),/noindex/);assert.match(await q.text(),/content="noindex,\s*follow"/);
 }
 for(const lang of ['en','es']){const r=await w.dispatchFetch(base+(lang==='en'?'/guides':'/es/guias'));assert.equal(r.status,200);const d=new JSDOM(await r.text());try{assert.equal(d.window.document.querySelectorAll('[data-guide-card]').length,492);for(const p of lib.rows)assert.equal(d.window.document.querySelectorAll('a[href="'+p[lang]+'"]').length,1);}finally{d.window.close();}}
 for(const p of targets){const r=await w.dispatchFetch(base+p,{redirect:'manual'});assert.equal(r.status,200,p);assert.equal(r.headers.get('location'),null,p);await r.arrayBuffer();}
 }finally{await w.dispose();}
});
test('five additions retain exact main sitemap bytes and unique shard membership',()=>{
 const before=require('../../deliverables/buyer-roadmap-pairs-36-40/before.json');for(const[file,lang]of [['sitemap.xml','en'],['sitemap-es.xml','es']]){const xml=read(file),parse=require('../lib/sitemap-urlset.cjs').entries,locs=parse(xml,{serialize:false}).map(e=>e.location);assert.equal(locs.length,13870);assert.equal(new Set(locs).size,13870);assert.equal(locs.filter(u=>new URL(u).pathname.startsWith(lang==='en'?'/guides/':'/es/guias/')).length,492);assert.equal(sha(require('../lib/roadmap-forty-test-boundary.cjs').withoutNewEntries(xml,lang)),before[file]);const shards=[1,2].flatMap(i=>parse(read('public/sitemap-'+lang+'-'+i+'.xml'),{serialize:false}).map(e=>e.location));assert.equal(shards.length,13870);assert.equal(new Set(shards).size,13870);assert.deepEqual(new Set(shards),new Set(locs));}
});
test('repeat collision rejects without any writes; old routing remains before/after code-identical outside exact new-only block',()=>{
 const file='public/assets/guide-manifest.json',before=read(file);assert.throws(()=>lib.integrate(root),/Existing roadmap-forty integration/);assert.equal(read(file),before);
 const source=read('scripts/integrate-roadmap-forty.cjs');assert.ok(!/writes\.set\([^\n]*spanish-seo/.test(source));
});
test('adapter boundary permits only the exact new-only block and rejects unrelated or duplicated edits',()=>{
 const boundary=require('../lib/roadmap-forty-adapter-boundary.cjs'),s=read('scripts/seo-ssr/spanish-seo-adapter.js');assert.ok(boundary.restore(s));assert.throws(()=>boundary.restore(s+'\n// unrelated'));assert.throws(()=>boundary.restore(s.replace('roadmap-forty-v1','changed')));
});
test('new Spanish routes fail closed for missing or mismatched assets and never fetch legacy buckets',async()=>{
 const vm=require('node:vm'),context={URL,Request,Response,module:{exports:{}}};vm.runInNewContext(read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g,'async function ')+'\nmodule.exports={handleSpanishSEO};',context);
 for(const reply of [()=>new Response('missing',{status:404}),()=>new Response('<html>Wrong page</html>',{headers:{'content-type':'text/html'}})]){const seen=[];const r=await context.module.exports.handleSpanishSEO(new Request(base+lib.rows[0].es),async req=>{seen.push(new URL(req.url).pathname);return reply();});assert.equal(r.status,503);assert.deepEqual(seen,['/guide-content-es/'+lib.rows[0].en.slice(8)+'.html']);}
});

test('all ten visible pages have zero ASCII hyphens and retain all mapped destinations and SKUs',()=>{for(const p of lib.rows)for(const lang of ['en','es']){const d=new JSDOM(read('public/guide-content'+(lang==='es'?'-es':'')+'/'+p.en.slice(8)+'.html')),doc=d.window.document;try{const visible=doc.body.textContent+doc.title+doc.querySelector('meta[name=description]').content;assert.ok(!visible.includes('-'));const targets=new Set([...doc.querySelectorAll('a')].map(a=>new URL(a.getAttribute('href'),base).href));for(const item of p.products){const k=lang==='en'?'En':'Es';assert.ok(targets.has(item['product'+k]));assert.ok(targets.has(item['brand'+k]));assert.ok(visible.includes(item.sku));}for(const type of ['collection','policy'])assert.ok(targets.has(base+p[type][lang]));}finally{d.window.close();}}});

test('Wave 4 exact identities and attributed descriptions never manufacture missing notes',()=>{
 assert.deepEqual(lib.rows.map(p=>p.pair),[36,37,38,39,40]);const catalog=new Map(require('../../products.json').map(p=>[String(p.id),p]));for(const row of lib.rows)for(const p of row.products){assert.equal(require('../lib/product-feed.cjs').availability(catalog.get(p.sku)),'in_stock');assert.equal(p.name,catalog.get(p.sku).name);assert.equal(p.size,catalog.get(p.sku).size);assert.equal(p.productEn,base+'/products/'+catalog.get(p.sku).slug);}
 assert.match(catalog.get('532708').desc,/bergamot, mandarin orange/i);assert.match(catalog.get('425075').desc,/green leaf and fresh cut apple/i);assert.match(catalog.get('535900').desc,/fruity smoky/i);assert.match(catalog.get('400148').desc,/honeysuckle, amber, nutmeg, vanilla/i);assert.equal(catalog.get('561667').desc,'Lady Way Perfume by Arabiyat Prestige');
 for(const p of lib.rows)for(const lang of ['en','es']){const d=new JSDOM(read('public/guide-content'+(lang==='es'?'-es':'')+'/'+p.en.slice(8)+'.html'));try{const targets=new Set([...d.window.document.querySelectorAll('[data-research-paths] a')].map(a=>a.getAttribute('href')));for(const q of p.research)assert.ok(targets.has(q[lang]));}finally{d.window.close();}}
});
