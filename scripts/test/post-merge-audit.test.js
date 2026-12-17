'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');const {audit,inspectPage,robotsAllowed}=require('../audit-post-merge.cjs');
const origin='https://www.perfumeregistry.com';
const page=url=>'<link href="'+url+'" rel="canonical"><meta content="index,follow" name="robots">';
test('post-merge inspector rejects hidden noindex, wrong/duplicate canonical and redirects',()=>{
 const response=new Response('',{headers:{'content-type':'text/html'}});
 assert.deepEqual(inspectPage(origin+'/',response,page(origin+'/')),[]);
 for(const html of [page(origin+'/wrong'),page(origin+'/')+page(origin+'/'),page(origin+'/')+'<meta content="noindex,follow" name="googlebot">'])assert.ok(inspectPage(origin+'/',response,html).length);
 assert.ok(inspectPage(origin+'/',new Response('',{headers:{'content-type':'text/html','x-robots-tag':'noindex'}}),page(origin+'/')).length);
});
test('robots matching respects specific bot groups, wildcard paths and longest allow rules',()=>{
 const robots='User-agent: *\nAllow: /\nDisallow: /private/\nAllow: /private/public/\nUser-agent: GPTBot\nDisallow: /';
 assert.equal(robotsAllowed(robots,'Googlebot','/shop'),true);assert.equal(robotsAllowed(robots,'Bingbot','/private/x'),false);assert.equal(robotsAllowed(robots,'Bingbot','/private/public/x'),true);assert.equal(robotsAllowed(robots,'GPTBot','/shop'),false);
 assert.equal(robotsAllowed('User-agent: *\nDisallow: /*?*','ClaudeBot','/shop?q=x'),false);
});
test('full post-merge probe checks both sitemap bodies and never claims full coverage for sampling or network failure',async()=>{
 const fetcher=async(url,{method})=>{
  if(url==='https://perfumeregistry.com/')return new Response(null,{status:301,headers:{location:origin+'/'}});
  if(url.endsWith('/robots.txt'))return new Response('User-agent: *\nAllow: /',{headers:{'content-type':'text/plain'}});
  if(url.endsWith('.xml'))return new Response('<urlset><url><loc>'+origin+(url.endsWith('-es.xml')?'/es':'/')+'</loc></url></urlset>',{headers:{'content-type':'application/xml'}});
  return new Response(page(url),{headers:{'content-type':'text/html'}});
 };
 const full=await audit({full:true,fetcher});assert.equal(full.passed,true);assert.equal(full.zeroNoindexSitemapUrlsVerified,true);assert.equal(full.urlsChecked,2);
 const sampled=await audit({fetcher});assert.notEqual(sampled.zeroNoindexSitemapUrlsVerified,true);
 const failure=await audit({live:true,full:true,fetcher:async()=>{throw Error('network blocked');}});assert.equal(failure.passed,false);assert.equal(failure.unverified,true);
 const noindex=await audit({full:true,fetcher:async(u,o)=>u===origin+'/es'?new Response(page(u)+'<meta name="robots" content="noindex">',{headers:{'content-type':'text/html'}}):fetcher(u,o)});assert.equal(noindex.passed,false);assert.equal(noindex.zeroNoindexSitemapUrlsVerified,false);
});


test('post-merge audit follows language-organized sitemap indexes and rejects foreign shard targets',async()=>{
 const index=files=>'<sitemapindex>'+files.map(file=>'<sitemap><loc>'+file+'</loc></sitemap>').join('')+'</sitemapindex>';
 const fetcher=async(url)=>{
  if(url==='https://perfumeregistry.com/')return new Response(null,{status:301,headers:{location:origin+'/'}});
  if(url.endsWith('/robots.txt'))return new Response('User-agent: *\nAllow: /',{headers:{'content-type':'text/plain'}});
  if(url.endsWith('.xml')){const xml=url.endsWith('/sitemap.xml')?index([origin+'/sitemap-en-1.xml',origin+'/sitemap-es-1.xml']):url.endsWith('/sitemap-es.xml')?index([origin+'/sitemap-es-1.xml']):'<urlset><url><loc>'+origin+(url.endsWith('sitemap-es-1.xml')?'/es':'/')+'</loc></url></urlset>';return new Response(xml,{headers:{'content-type':'application/xml'}});}
  return new Response(page(url),{headers:{'content-type':'text/html'}});
 };
 const result=await audit({full:true,fetcher});assert.equal(result.passed,true);assert.equal(result.sitemapUrls,2);assert.equal(result.zeroNoindexSitemapUrlsVerified,true);
 const foreign=await audit({fetcher:async(u)=>u===origin+'/sitemap.xml'?new Response(index(['https://foreign.example/sitemap-en-1.xml']),{headers:{'content-type':'application/xml'}}):fetcher(u)});assert.equal(foreign.passed,false);assert.ok(foreign.errors.some(e=>e.includes('Unsafe sitemap')));
});
test('catalog probe samples only home and bilingual products and fails when either product inventory is absent',async()=>{
 const seen=[],index=files=>'<urlset>'+files.map(path=>'<url><loc>'+origin+path+'</loc></url>').join('')+'</urlset>';
 const fetcher=async(url,{method})=>{if(url==='https://perfumeregistry.com/')return new Response(null,{status:301,headers:{location:origin+'/'}});if(url.endsWith('/robots.txt'))return new Response('User-agent: *\nAllow: /',{headers:{'content-type':'text/plain'}});if(url.endsWith('/sitemap.xml'))return new Response(index(['/','/products/example','/guides/example','/brand/example']),{headers:{'content-type':'application/xml'}});if(url.endsWith('/sitemap-es.xml'))return new Response(index(['/es','/es/productos/example','/es/guias/example','/es/marca/example']),{headers:{'content-type':'application/xml'}});seen.push(url);return new Response(page(url),{headers:{'content-type':'text/html'}});};
 const result=await audit({catalog:true,fetcher});assert.equal(result.passed,true);assert.equal(result.urlsChecked,3);assert.ok(seen.includes(origin+'/products/example'));assert.ok(seen.includes(origin+'/es/productos/example'));assert.ok(!seen.some(url=>url.includes('/guides/')||url.includes('/brand/')));
 const missing=await audit({catalog:true,fetcher:async(u,o)=>u.endsWith('/sitemap-es.xml')?new Response(index(['/es']),{headers:{'content-type':'application/xml'}}):fetcher(u,o)});assert.equal(missing.passed,false);assert.ok(missing.errors.some(e=>e.includes('/es/productos/')));
});
test('local production-Worker fixture exposes real text/XML MIME types for discovery resources',async()=>{
 const worker=require('../audit-route-rendering.cjs').createWorker();try{for(const [path,type]of [['/robots.txt','text/plain'],['/sitemap.xml','application/xml'],['/sitemap-es.xml','application/xml']]){const response=await worker.dispatchFetch(origin+path);assert.equal(response.status,200);assert.match(response.headers.get('content-type'),new RegExp(type));await response.arrayBuffer();}}finally{await worker.dispose();}
});
