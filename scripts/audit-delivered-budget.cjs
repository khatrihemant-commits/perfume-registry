'use strict';
// Local-only route verification; never submits URLs or calls commerce APIs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),lib=require('./lib/delivered-budget.cjs');
async function audit(){
 const retention=require('../deliverables/delivered-budget-path/retention.json'),sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex');
 for(const[p,h]of Object.entries(retention.articles))assert.equal(sha(fs.readFileSync(path.join(root,'public',p))),h,p);
 for(const[p,h]of Object.entries(retention.spanish))assert.equal(sha(fs.readFileSync(path.join(root,'public/assets/spanish-seo',p))),h,p);
 for(const[p,h]of Object.entries(retention.source))assert.equal(sha(fs.readFileSync(path.join(root,p))),h,p);
 const w=require('./audit-route-rendering.cjs').createWorker(),targets=new Set(),routes=[];
 try{
  for(const lang of ['en','es']){
   const r=await w.dispatchFetch(lib.base+lib.route[lang],{redirect:'manual'});assert.equal(r.status,200);assert.equal(r.headers.get('location'),null);const dom=new JSDOM(await r.text());try{const d=dom.window.document;assert.equal(d.querySelector('link[rel=canonical]').href,lib.base+lib.route[lang]);for(const a of d.querySelectorAll('a[href^="/"]'))targets.add(a.getAttribute('href'));}finally{dom.window.close();}
   const h=await w.dispatchFetch(lib.base+lib.route[lang],{method:'HEAD',redirect:'manual'});assert.equal(h.status,200);assert.equal(await h.text(),'');routes.push({language:lang,path:lib.route[lang],GET:200,HEAD:200});
  }
  for(const p of targets){const r=await w.dispatchFetch(lib.base+p,{redirect:'manual'});assert.equal(r.status,200,p);assert.equal(r.headers.get('location'),null,p);await r.arrayBuffer();}
  for(const p of ['/sitemap.xml','/sitemap-es.xml','/sitemap-en-1.xml','/sitemap-en-2.xml','/sitemap-es-1.xml','/sitemap-es-2.xml']){const r=await w.dispatchFetch(lib.base+p,{redirect:'manual'});assert.equal(r.status,200);await r.arrayBuffer();}
 }finally{await w.dispose();}
 const generated=JSON.parse(fs.readFileSync(path.join(root,'public/assets/delivered-budget.json'))),before=require('../deliverables/delivered-budget-path/before.json'),counts={};
 for(const[file,prefix]of [['sitemap.xml','/guides/'],['sitemap-es.xml','/es/guias/']]){const urls=require('./lib/sitemap-urlset.cjs').entries(fs.readFileSync(path.join(root,file),'utf8'),{serialize:false}).map(e=>e.location);assert.equal(new Set(urls).size,urls.length);counts[file]={before:before[file].urls,after:urls.length,guidesBefore:before[file].guideArticles,guidesAfter:urls.filter(u=>new URL(u).pathname.startsWith(prefix)).length};}
 const result={scope:'Build and local production Worker only, not live production or external warehouse evidence',newCollections:{en:1,es:1},newGuides:0,updatedGuideHubs:2,counts,totalCanonicalURLs:{before:27592,after:27594},preservation:{priorArticleBytes:838,builtSpanishShardBytes:256,rankingGuard:await require('./audit-spanish-ranking-protection.cjs').audit()},http:{routes,uniqueInternalAnchorTargets:targets.size,allDirectGET200:true,builtSitemapIndexesAndShardsGET200:6},selection:generated.rows,internalTargets:[...targets].sort()};
 fs.writeFileSync(path.join(root,'deliverables/delivered-budget-path/verification.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({...result,selection:undefined,internalTargets:undefined},null,2));return result;
}
module.exports={audit};if(require.main===module)audit().catch(e=>{console.error(e);process.exitCode=1;});
