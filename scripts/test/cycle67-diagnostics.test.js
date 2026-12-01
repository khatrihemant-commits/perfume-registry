'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const base='https://www.perfumeregistry.com',catalog=require('../../products.json');
test('brand directory separates canonical href from immutable legacy configuration key',()=>{
 const {brands,directory}=require('../lib/brand-directory.cjs'),en=new JSDOM(directory()).window,es=new JSDOM(directory(true)).window;
 try{for(const [key,target,spanish]of [['montblanc','mont-blanc','/es/marca/montblanc'],['dolce-gabbana','dolce-and-gabbana','/es/marca/dolce-gabbana']]){assert.equal(brands().find(b=>b.slug===key).canonicalSlug,target);assert.ok(en.document.querySelector('a[href="/brand/'+target+'"]'));assert.equal(en.document.querySelector('a[href="/brand/'+key+'"]'),null);assert.ok(es.document.querySelector('a[href="'+spanish+'"]'));}}finally{en.close();es.close();}
});
test('initial-link diagnostics decode entities, ignore scripts/external/fragments, and expose redirect chains',async()=>{
 const d=require('../lib/cycle67-link-diagnostics.cjs').create();d.observe(base+'/',`<script>const x='<a href="/not-real">';</script><a href="#main">Skip</a><a href="https://example.org">External</a><a href="/shop?q=a&amp;b=c">Query</a><a href="/brand/montblanc">Alias</a><a href="/shop">Shop</a>`);
 const calls=[],r=await d.finish({inventory:{pages:{[base+'/shop']:{}}},request:async(u,m)=>{calls.push([u,m]);return u.endsWith('/brand/montblanc')?new Response(null,{status:301,headers:{location:base+'/brand/mont-blanc'}}):new Response(null,{status:200});}});assert.equal(r.anchors,3);assert.equal(r.knownCanonicalTargets,1);assert.ok(calls.some(([u])=>u===base+'/shop?q=a&b=c'));assert.equal(r.otherTargets.find(x=>x.classification==='internal redirect').destinationStatus,200);
});
test('malformed or missing generated PDP dependencies fail closed with retryable503, not invented product200',async()=>{
 const {createWorker,assets}=require('../audit-route-rendering.cjs'),p=catalog[0];
 for(const fault of [()=>new Response('missing',{status:404}),()=>Response.json({version:54,records:null}),()=>new Response('{malformed'),()=>{throw Error('simulated asset transport failure');}]){
  const w=createWorker(req=>new URL(req.url).pathname.startsWith('/assets/pdp-depth/')?fault():assets(req));
  try{for(const prefix of ['/products/','/es/productos/']){const r=await w.dispatchFetch(base+prefix+p.slug,{redirect:'manual'});assert.equal(r.status,503);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('retry-after'),'60');await r.arrayBuffer();}}finally{await w.dispose();}
 }
});
test('unknown encoding/unicode edges do not become uncaught5xx; known slash aliases preserve queries',async()=>{
 const w=require('../audit-route-rendering.cjs').createWorker();try{
 for(const route of ['/products/%','/products/%E0%A4%A','/products/caf%C3%A9-cycle67-unknown','/es/productos/%F0%9F%8C%B9-cycle67-unknown','/guides/%E0%A4%A','/sitemap-cycle67-unknown.xml']){const r=await w.dispatchFetch(base+route,{redirect:'manual'});assert.ok([400,404].includes(r.status),route+': '+r.status);await r.arrayBuffer();}
 for(const route of ['/brand/montblanc/','/brand/dolce-gabbana/']){const r=await w.dispatchFetch(base+route+'?sort=price',{redirect:'manual'});assert.equal(r.status,301);assert.ok(r.headers.get('location').endsWith('?sort=price'));const final=await w.dispatchFetch(r.headers.get('location'),{redirect:'manual'});assert.equal(final.status,200);await final.arrayBuffer();}
 }finally{await w.dispose();}
});
test('availability monitor separates unverified404 from exact archived301 identities',()=>{
 const {expectedNotFound,expectedArchives}=require('../audit-crawl-availability.cjs');assert.equal(expectedNotFound.size,1);assert.ok([...expectedNotFound][0].includes('boucheron'));assert.equal(expectedArchives.size,2);assert.deepEqual([...expectedArchives.values()],['/products/archived-sku-446330','/products/archived-sku-501787']);const registry=JSON.parse(fs.readFileSync('public/assets/product-url-aliases.json'));for(const [route,target]of expectedArchives){const id=registry.aliases[route.split('/').pop()];assert.equal(target,'/products/'+registry.archives[id]);}
});
