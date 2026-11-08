'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Miniflare}=require('miniflare');
const {inspect}=require('../audit-business-identity.cjs');
const {normalizeHtml}=require('../normalize-business-identity.cjs');
const root=path.resolve(__dirname,'../..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const identity=require('../lib/business-identity.cjs');
test('separate SEO response layer cleans stale upstream identities for human, bot-token and Spanish paths',async()=>{
 const legacy=read('index.html').replaceAll('25 Hillcrest Ave','100 Outlet Blvd Suite 400').replaceAll('Iselin','New York').replaceAll('08830','10001').replaceAll('+1-732-630-7166','+1-800-555-0199').replaceAll('(732) 630-7166','1-800-555-0199').replaceAll('tel:+17326307166','tel:+18005550199');
 const mf=new Miniflare({modules:true,script:read('SEO-SSR-spanish.js'),compatibilityDate:'2025-01-01',outboundService:async()=>{throw Error('Unexpected external request')},serviceBindings:{ASSETS:async request=>{
  const p=new URL(request.url).pathname;
  if(p.startsWith('/assets/spanish-seo/'))return new Response(read(p.slice(1)),{headers:{'content-type':'application/json'}});
  if(p==='/products.json')return Response.json(JSON.parse(read('products.json')).slice(0,3));
  return new Response(legacy,{headers:{'content-type':'text/html','etag':'stale','cache-control':'public, max-age=86400'}});
 }}});
 try{
  for(const route of ['/shop','/shop?identity_trace=test','/es/tienda'])for(const agent of ['Mozilla/5.0','Googlebot']){
   const r=await mf.dispatchFetch('https://www.perfumeregistry.com'+route,{headers:{'user-agent':agent}});
   assert.equal(r.status,200,route);assert.equal(r.headers.get('x-pr-seo-identity'),'nj-08830-v1');
   assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('cdn-cache-control'),'no-store');assert.equal(r.headers.get('etag'),null);
   const html=await r.text();assert.deepEqual(inspect(html,route+'.html'),[],route+' '+agent);
   assert.ok(html.includes(identity.address.streetAddress));assert.doesNotMatch(html,/40\.7527|-73\.9961|100 Outlet|555-0199/);
  }
  const head=await mf.dispatchFetch('https://www.perfumeregistry.com/shop',{method:'HEAD'});
  assert.equal(await head.text(),'');assert.equal(head.headers.get('x-pr-seo-identity'),'nj-08830-v1');
 }finally{await mf.dispose();}
});
test('retailer normalization removes unverified NY geo coordinates without changing other entities',()=>{
 const html='<script type="application/ld+json">'+JSON.stringify({'@graph':[{'@type':'Organization',name:'PerfumeRegistry',geo:{latitude:40.7527,longitude:-73.9961}},{'@type':'Organization',name:'New York Manufacturer',geo:{latitude:40}}]})+'</script>';
 const result=JSON.parse(normalizeHtml(html).match(/>(.*)<\/script>/)[1]);
 assert.equal(result['@graph'][0].geo,undefined);assert.equal(result['@graph'][1].geo.latitude,40);
});
