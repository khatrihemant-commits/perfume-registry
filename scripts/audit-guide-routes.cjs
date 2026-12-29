'use strict';
// Build verification is offline. --origin additionally checks every deployed GET/HEAD.
const fs=require('node:fs'),path=require('node:path');
const {allSlugs}=require('./generate-citation-guides.cjs'),routes=require('./spanish-route-map.json');
const retiredTargets=require('./retired-guide-redirects.json');
const root=path.resolve(__dirname,'..'),domain='https://www.perfumeregistry.com';
let deployedRequests=[];
function validate(html,url,lang){if(!html.includes(`<html lang="${lang}"`)||!html.includes(`rel="canonical" href="${domain}${url}"`)||!/<h1\b/.test(html))throw Error('Invalid guide HTML: '+url);if(lang==='es'&&(!html.includes(`data-spanish-guide-path="${url}"`)||/<script\b[^>]*\bsrc=/i.test(html)))throw Error('Spanish guide fell back to SPA: '+url);}
async function audit({dir=path.join(root,'public'),origin}={}){
 deployedRequests=[];
 const files=['sitemap.xml','sitemap-es.xml'].map(f=>new Set([...fs.readFileSync(path.join(dir,f),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])));
 const records={};for(let i=0;i<256;i++)Object.assign(records,JSON.parse(fs.readFileSync(path.join(dir,'assets/spanish-seo',i.toString(16).padStart(2,'0')+'.json'),'utf8')));
 const catalogHubRoutes=new Set(JSON.parse(fs.readFileSync(path.join(dir,'hub-content/manifest.json'),'utf8')).hubs.filter(h=>h.count>=12).map(h=>h.es));
 for(const h of require('./lib/curated-collections.cjs').definitions)catalogHubRoutes.add(h.es);
 let checked=0;const retiredSlugsAudit=new Set(Object.keys(retiredTargets).filter(k=>k.startsWith('/guides/')).map(k=>k.slice(8)));
 for(const slug of allSlugs())for(const lang of ['en','es']){
  if(retiredSlugsAudit.has(slug)){
   const rdata=require('./data/retired-guide-routes.json').find(r=>r.slug===slug);
   const rurl=lang==='en'?rdata.en:rdata.es,rtarget=retiredTargets[rurl];
   if(files[lang==='en'?0:1].has(domain+rurl))throw Error('Retired guide still in sitemap: '+rurl);
   if(origin)for(const method of ['GET','HEAD']){
    const attempt={url:new URL(rurl,origin).href,method};deployedRequests.push(attempt);
    const response=await fetch(new URL(rurl,origin),{method,redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'User-Agent':'PerfumeRegistry-Guide-Deployment-Audit/1.0'}});
    attempt.status=response.status;attempt.contentType=response.headers.get('content-type');attempt.contentLanguage=response.headers.get('content-language');
    if(response.status!==301||response.headers.get('location')!==new URL(rtarget,origin).href)throw Error('Incorrect retired guide redirect: '+rurl);
    if(method==='HEAD'&&(await response.text())!=='')throw Error('Redirect HEAD returned a body: '+rurl);
   }
   checked++;continue;
  }
  const url=lang==='en'?'/guides/'+slug:routes['/guides/'+slug];if(!url)throw Error('Missing route: '+slug);
  const own=files[lang==='en'?0:1],other=files[lang==='en'?1:0];
  const withdrawn=require('./withdrawn-guide-manifest.json').includes(slug);
  if(withdrawn?own.has(domain+url):!own.has(domain+url))throw Error('Incorrect sitemap eligibility: '+url);
  if(other.has(domain+url))throw Error('Guide in wrong language sitemap: '+url);
  const html=fs.readFileSync(path.join(dir,lang==='en'?'guide-content':'guide-content-es',slug+'.html'),'utf8');validate(html,url,lang);
  if(lang==='es')for(const m of html.matchAll(/<a\b([^>]*)href="([^"]+)"([^>]*)>/g)){
   const target=new URL(m[2],domain+url);if(target.origin!==domain||/\blang="en"/.test(m[1]+m[3]))continue;
   if(!/^\/es(?:\/|$)/.test(target.pathname)||(!records[target.pathname.slice(3)||'/']&&!catalogHubRoutes.has(target.pathname)))throw Error('Invalid Spanish internal destination: '+url+' -> '+m[2]);
  }
  if(origin)for(const method of ['GET','HEAD']){
   const attempt={url:new URL(url,origin).href,method};deployedRequests.push(attempt);
   const response=await fetch(new URL(url,origin),{method,redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'User-Agent':'PerfumeRegistry-Guide-Deployment-Audit/1.0'}});
   attempt.status=response.status;attempt.contentType=response.headers.get('content-type');attempt.contentLanguage=response.headers.get('content-language');
   if(retiredTargets[url]){
    if(response.status!==301||response.headers.get('location')!==new URL(retiredTargets[url],origin).href)throw Error('Incorrect retired guide redirect: '+url);
    if(method==='HEAD'&&(await response.text())!=='')throw Error('Redirect HEAD returned a body: '+url);
    continue;
   }
   if(response.status!==200)throw Error(`${method} ${url}: HTTP ${response.status}`);
   if(!(response.headers.get('content-type')||'').includes('text/html'))throw Error('Non-HTML response: '+url);
   if(lang==='es'&&response.headers.get('content-language')!=='es')throw Error('Missing Spanish language header: '+url);
   if(method==='GET')validate(await response.text(),url,lang);else if((await response.text())!=='')throw Error('HEAD returned a body: '+url);
  }
  checked++;
 }
 const result={guidesPerLanguage:allSlugs().length,canonicalRoutes:checked,sitemapFiles:2,mode:origin?'deployment':'build',origin:origin||null};console.log(JSON.stringify(result));return result;
}
function saveEvidence(report){if(!process.env.REPORT_DIR)return;fs.mkdirSync(process.env.REPORT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.REPORT_DIR,'guide-route-audit.json'),JSON.stringify({...report,requests:deployedRequests},null,2)+'\n');}
module.exports={audit,validate};if(require.main===module){const i=process.argv.indexOf('--origin');audit({origin:i<0?undefined:process.argv[i+1]}).then(result=>saveEvidence({status:'PASS',...result}),e=>{saveEvidence({status:'FAIL',error:e.message});console.error(e.message);process.exitCode=1;});}
