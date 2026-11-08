'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),os=require('node:os'),{Miniflare}=require('miniflare');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('staging SEO Worker uses isolated bound assets and blocks production hosts, submissions and indexing',async()=>{
 const outgoing=[];const mf=new Miniflare({modules:true,script:read('SEO-SSR-staging.js'),compatibilityDate:'2025-01-01',bindings:{SPANISH_STAGING_HOST:'seo-staging.example.workers.dev'},outboundService:async()=>{throw Error('Unexpected external fetch')},serviceBindings:{ASSETS:async req=>{
  const url=new URL(req.url);outgoing.push({host:url.hostname,path:url.pathname,cookie:req.headers.get('cookie'),method:req.method});
  if(/^\/assets\/spanish-seo\/[a-f0-9]{2}\.json$/.test(url.pathname))return new Response(read(url.pathname.slice(1)),{headers:{'content-type':'application/json'}});
  if(url.pathname.startsWith('/guide-content-es/')){const slug=url.pathname.split('/').pop();const {page}=require('../generate-spanish-guide-pages.cjs');return new Response(page(require('../sync-guide-translations.cjs').record(require('../generate-citation-guides.cjs').load()[slug])),{headers:{'content-type':'text/html'}});}
  if(url.pathname==='/products.json')return new Response(read('products.json'),{headers:{'content-type':'application/json'}});
  return new Response(read('index.html'),{headers:{'content-type':'text/html'}});
 }}});
 try{
  const base='https://seo-staging.example.workers.dev',path='/es/guias/mejores-colonias-para-oficina-para-hombre';
  let r=await mf.dispatchFetch(base+path,{headers:{cookie:'secret=never-forward'}}),html=await r.text();assert.equal(r.status,200);assert.match(html,/colonias.*oficina/i);assert.match(html,/TEST PREVIEW/);assert.match(html,/hreflang="en"/);assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow, noarchive');assert.equal(r.headers.get('cache-control'),'no-store');assert.match(r.headers.get('content-security-policy'),/connect-src 'self'/);
  r=await mf.dispatchFetch(base+'/faq',{headers:{'user-agent':'Googlebot'}});assert.equal(r.status,200);assert.match(await r.text(),/hreflang="es"/);
  r=await mf.dispatchFetch(base+'/robots.txt');assert.match(await r.text(),/Disallow: \//);r=await mf.dispatchFetch(base+'/assets/checkout-gateways.js');assert.match(await r.text(),/Checkout disabled/);r=await mf.dispatchFetch(base+'/api/orders');assert.equal(r.status,403);r=await mf.dispatchFetch(base+'/',{method:'POST'});assert.equal(r.status,403);
  r=await mf.dispatchFetch('https://www.perfumeregistry.com/es/faq');assert.equal(r.status,403);
  r=await mf.dispatchFetch(base+'/brand/montblanc',{redirect:'manual'});assert.equal(r.status,301);assert.equal(new URL(r.headers.get('location')).hostname,'seo-staging.example.workers.dev');
  r=await mf.dispatchFetch(base+'/es/unknown');assert.equal(r.status,404);assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow, noarchive');
  assert.ok(outgoing.length>0);for(const req of outgoing){assert.equal(req.host,'seo-staging.example.workers.dev');assert.equal(req.cookie,null);assert.ok(['GET','HEAD'].includes(req.method));}
 }finally{await mf.dispose()}
});
test('staging Worker is reproducible from the complete reviewed candidate',()=>{
 const before=read('SEO-SSR-staging.js');execFileSync(process.execPath,[path.join(root,'scripts/seo-ssr/build-staging-worker.cjs')],{cwd:root});assert.equal(read('SEO-SSR-staging.js'),before);
});
