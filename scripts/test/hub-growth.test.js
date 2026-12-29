'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const rows=require('../../assets/organic-growth-hubs.json'),base='https://www.perfumeregistry.com';
test('growth hub allowlist excludes every protected chain; exact SKU links use the active catalog',()=>{
 const protectedPaths=new Set(require('../data/spanish-ranking-baseline.json').pages.flatMap(p=>p.observed.chain.map(h=>new URL(h.url).pathname)));
 assert.equal(Object.keys(rows).length,39);assert.ok(!rows['/es/brand/valentino']);
 for(const [path,p]of Object.entries(rows)){assert.ok(!protectedPaths.has(path));assert.ok(p.title.length<=60);assert.ok(p.description.length<=155);for(const link of p.links.filter(l=>l.sku)){const product=require('../../products.json').find(p=>String(p.id)===link.sku);assert.ok(product);assert.equal(link.href,(path.startsWith('/es/')?'/es/productos/':'/products/')+product.slug);}}
});
test('eligible hub metadata and contextual discovery render; all mapped destinations are direct 200',async()=>{
 const {CATALOG_BRAND_HUBS}=await import('../../assets/catalog-brand-data.mjs'),seo=require('../lib/seo-presentation.cjs').createSeoPresentation();
 const mf=require('../audit-route-rendering.cjs').createWorker(),targets=new Set();try{
 for(const [path,p]of Object.entries(rows)){
  const r=await mf.dispatchFetch(base+path,{redirect:'manual'});assert.equal(r.status,200,path);const dom=new JSDOM(await r.text());try{const d=dom.window.document;
   const planned=require('../../deliverables/buyer-roadmap-pairs-61-65/hub-plan.json').hubs[path];
   // The later brand-head presentation layer intentionally owns brand metadata.
   const brand=path.match(/^\/(?:brand|es\/(?:brand|marca))\/([^/]+)$/),hub=brand&&CATALOG_BRAND_HUBS[brand[1]];
   const meta=hub?seo.brandMeta(hub.name,path.startsWith('/es/')):(planned||p);
   assert.equal(d.title,meta.title,path);assert.equal(d.querySelector('meta[name=description]').content,meta.description,path);assert.equal(d.querySelector('link[rel=canonical]').href,base+path);
   const nav=d.querySelector('[data-organic-growth]');assert.ok(nav,path);assert.ok(!nav.textContent.includes('-'));assert.ok([...d.querySelectorAll('h1')].some(el=>el.textContent===p.heading),path+' H1');
   assert.deepEqual(JSON.parse(d.querySelector('[data-organic-growth-schema]').textContent),p.schema);
   for(const l of p.links){assert.ok(nav.querySelector('a[href="'+l.href+'"]'));targets.add(l.href);}
  }finally{dom.window.close();}
 }
 for(const path of targets){const r=await mf.dispatchFetch(base+path,{redirect:'manual'});assert.equal(r.status,200,path);assert.equal(r.headers.get('location'),null,path);await r.arrayBuffer();}
 }finally{await mf.dispose();}
});
test('eligible hub data outages stay 503 while protected pages do not request the growth asset',async()=>{
 const assets=require('../audit-route-rendering.cjs').assets;let calls=0;const mf=require('../audit-route-rendering.cjs').createWorker(req=>{if(new URL(req.url).pathname==='/assets/organic-growth-hubs.json'){calls++;return new Response('',{status:503});}return assets(req);});try{
 const p=await mf.dispatchFetch(base+'/es/brand/valentino');assert.equal(p.status,200);await p.arrayBuffer();assert.equal(calls,0);
 const e=await mf.dispatchFetch(base+'/brand/prada');assert.equal(e.status,503);
 }finally{await mf.dispose();}
});
test('exact Worker delta restores all historic bytes and rejects any unrelated change',()=>{
 const source=fs.readFileSync(require('node:path').join(__dirname,'../../_worker.js'),'utf8'),boundary=require('../lib/organic-growth-worker-boundary.cjs');assert.ok(boundary.restore(source));assert.throws(()=>boundary.restore(source+'\n// unrelated'));assert.throws(()=>boundary.restore(source.replace('withOrganicGrowthHubs','changedGrowthHook')));
});
test('malformed or incomplete eligible hub assets return 503, never a fabricated 404',async()=>{
 for(const data of [null,{}, {'/brand/prada':{title:'incomplete'}}]){const assets=require('../audit-route-rendering.cjs').assets,mf=require('../audit-route-rendering.cjs').createWorker(req=>new URL(req.url).pathname==='/assets/organic-growth-hubs.json'?Response.json(data):assets(req));try{const r=await mf.dispatchFetch(base+'/brand/prada');assert.equal(r.status,503);}finally{await mf.dispose();}}
});
test('conversion authorization reverses only the exact index expectation, rejecting unrelated test edits',()=>{
 const file='scripts/test/cycle76-conversion.test.js',source=fs.readFileSync(require('node:path').join(__dirname,'../..',file),'utf8'),lib=require('../lib/release-conversion-boundary.cjs'),crypto=require('node:crypto'),pin=require('../data/release-conversion-boundary.json');assert.equal(crypto.createHash('sha256').update(lib.historicalSource(file,source)).digest('hex'),pin.beforeSHA256);assert.throws(()=>lib.historicalSource(file,source+'\n// other change'));assert.throws(()=>lib.historicalSource(file,source.replace('03a2f523','00000000')));
});
