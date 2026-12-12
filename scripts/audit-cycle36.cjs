'use strict';
// Explicit local verification only. No origin flag, production request or scheduled job.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),base='https://www.perfumeregistry.com';
async function audit(){
 const report={scope:'LOCAL production Worker and build outputs only; not Merchant approval, production crawl, syndication or browser framing evidence',passed:false};
 report.merchant=await require('./audit-product-feeds.cjs').audit({worker:true});
 const summary=JSON.parse(fs.readFileSync(path.join(root,'public/assets/fragrance-price-index.json')));
 const merchantXML=new JSDOM(fs.readFileSync(path.join(root,'public/feed.xml'),'utf8'),{contentType:'application/xml'});try{const d=merchantXML.window.document,namespace='http://base.google.com/ns/1.0';report.identifierEvidence={gtin:d.getElementsByTagNameNS(namespace,'gtin').length,mpn:d.getElementsByTagNameNS(namespace,'mpn').length,identifierExistsFalse:[...d.getElementsByTagNameNS(namespace,'identifier_exists')].filter(e=>e.textContent==='false').length,scope:'Absent catalog identifiers remain unknown, not proof manufacturer identifiers do not exist'};}finally{merchantXML.window.close();}
 report.index={listings:summary.listings,brandCount:summary.brandCount,pricedListings:summary.pricedListings,excludedPrices:summary.excludedPrices,formats:summary.formats,tiers:summary.tiers,conditions:summary.conditions,snapshot:summary.snapshot};
 const expected=require('./generate-link-assets.cjs').summary(require('../products.json'));assert.deepEqual(summary,expected);
 const worker=require('./audit-route-rendering.cjs').createWorker();report.routes=[];
 try{for(const route of ['/fragrance-price-index','/es/indice-precios-perfumes','/embed/scent-quiz','/guides-feed.xml']){
  const get=await worker.dispatchFetch(base+route,{redirect:'manual'}),head=await worker.dispatchFetch(base+route,{method:'HEAD',redirect:'manual'}),text=await get.text();assert.equal(get.status,200);assert.equal(head.status,200);assert.equal(await head.text(),'');
  report.routes.push({route,get:get.status,head:head.status,type:get.headers.get('content-type'),bytes:Buffer.byteLength(text),robots:get.headers.get('x-robots-tag'),frameOptions:get.headers.get('x-frame-options')});
  if(route.endsWith('.xml')){const doc=new JSDOM(text,{contentType:'application/xml'});try{const d=doc.window.document,sitemap=require('./lib/deployed-sitemap.cjs').readFile(path.join(root,'public/sitemap.xml'));const links=[...d.querySelectorAll('item link')].map(e=>e.textContent);assert.ok(links.length>0);for(const link of links)assert.ok(sitemap.includes('<loc>'+link+'</loc>'));assert.equal(new Set(links).size,links.length);report.guideRSS={items:links.length,canonicalLinksInSitemap:true,excerptOnly:true};}finally{doc.window.close();}}
  else{const dom=new JSDOM(text);try{const d=dom.window.document;assert.equal(d.querySelectorAll('h1').length,1);if(route.includes('/embed/')){assert.equal(d.querySelector('footer a').href,base+'/');assert.equal(get.headers.get('x-frame-options'),null);assert.match(get.headers.get('content-security-policy'),/frame-ancestors \*/);assert.match(get.headers.get('x-robots-tag'),/noindex/);assert.ok(Buffer.byteLength(text)<20000);}else{assert.equal(d.querySelector('link[rel=canonical]').href,base+route);assert.equal(d.querySelectorAll('link[hreflang]').length,3);assert.ok(d.querySelector('textarea').textContent.includes(base+'/fragrance-price-index'));}}finally{dom.window.close();}}
 }
 const guides=await (await worker.dispatchFetch(base+'/guides')).text();assert.match(guides,/data-distribution-assets/);assert.match(guides,/application\/rss\+xml/);report.guidesDiscovery=true;
 }finally{await worker.dispose();}
 report.sitemaps=await require('./audit-sitemap-purity.cjs').audit();assert.deepEqual(report.sitemaps.errors,[]);report.passed=true;return report;
}
module.exports={audit};if(require.main===module)audit().then(r=>{if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify(r,null,2));}).catch(e=>{console.error(e);process.exitCode=1;});
