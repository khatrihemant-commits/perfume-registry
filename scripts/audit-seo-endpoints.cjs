'use strict';
// Public read-only requests. Bot UA tokens do not authenticate provider traffic.
const fs=require('node:fs');
const {inspectResponse}=require('./audit-ai-live.cjs');
const origin='https://www.perfumeregistry.com';
const routes=['/ai','/ai.html','/ai/','/','/shop','/brand/dolce-gabbana','/brand/montblanc','/products/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz'];
async function follow(route,method,agent,fetcher=fetch){
 const chain=[],seen=new Set();let url=origin+route;
 for(let hop=0;hop<6;hop++){
  if(seen.has(url)){const error=Error('Redirect loop: '+chain.map(x=>x.url).join(' -> '));error.chain=chain;throw error;}seen.add(url);
  const r=await fetcher(url,{method,redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'User-Agent':agent}});
  const body=await r.text();chain.push({url,status:r.status,location:r.headers.get('location')});
  if([301,302,303,307,308].includes(r.status)){
   if(!r.headers.get('location'))throw Error('Redirect without Location');
   const next=new URL(r.headers.get('location'),url);if(next.origin!==origin)throw Error('Unexpected cross-origin redirect');url=next.href;continue;
  }
  return {url,status:r.status,headers:r.headers,body,chain};
 }
 throw Error('Too many redirects');
}
async function audit(fetcher=fetch){
 const results=[];
 for(const route of routes)for(const agent of ['Mozilla/5.0 PerfumeRegistry-SEOVerification/1.0','Googlebot','OAI-SearchBot']){
  const result={route,agent,errors:[]};
  try{
   const get=await follow(route,'GET',agent,fetcher),head=await follow(route,'HEAD',agent,fetcher);
   result.chain=get.chain;result.headChain=head.chain;result.final=get.url;
   result.errors.push(...inspectResponse(new URL(get.url).pathname,get.status,get.headers,get.body,origin));
   if(head.status!==get.status||head.body)result.errors.push('GET/HEAD status/body mismatch');
   const expected=({'/ai/':'/ai','/ai.html':'/ai','/brand/montblanc':'/brand/mont-blanc','/brand/dolce-gabbana':'/brand/dolce-and-gabbana'})[route];
   if(expected && (get.chain[0].status!==301||new URL(get.url).pathname!==expected))result.errors.push('Wrong alias redirect');
   for(const key of ['content-type','x-robots-tag'])if(head.headers.get(key)!==get.headers.get(key))result.errors.push('GET/HEAD '+key+' mismatch');
   result.routing=get.headers.get('x-pr-seo-routing');result.aiRoute=get.headers.get('x-pr-ai-route');
  }catch(e){result.errors.push(e.message);if(e.chain)result.chain=e.chain;result.unverified=true;}
  results.push(result);
 }
 return {checkedAt:new Date().toISOString(),scope:'Raw public GET/HEAD and spoofable UA-token variants; not Google Inspection or verified crawler traffic',results,passed:results.every(x=>!x.errors.length)};
}
module.exports={follow,audit};
if(require.main===module)audit().then(report=>{
 fs.writeFileSync(process.argv[2]||'seo-endpoints.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
 if(process.env.GITHUB_ACTIONS)for(let i=0;i<report.results.length;i+=3)console.log('::notice title=SEO endpoint summary '+(i/3+1)+'::'+JSON.stringify(report.results.slice(i,i+3)).replace(/%/g,'%25').replace(/\n/g,'%0A').replace(/\r/g,'%0D'));
 if(!report.passed)process.exitCode=1;
}).catch(e=>{console.error(e);process.exitCode=1;});
