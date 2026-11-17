'use strict';
// Read-only, bounded raw HTTP checks. Records each failure, never retries it away.
const fs=require('node:fs');
const origin='https://www.perfumeregistry.com';
const routes=require('./data/semrush-reported-destinations.json');
const expectedNotFound=new Set([
 '/products/boucheron-miss-boucheron-eau-de-parfum-spray-unboxed-3-4-oz',
 '/products/calvin-klein-obsession-gift-set-3-4-oz-eau-de-parfum-spray-6-7-oz-body-lotion-5-oz-mini-edp-spray',
 '/products/hermes-caleche-eau-de-toilette-spray-unboxed-3-4-oz'
]);
async function audit({transport=fetch,rounds=2,timeout=8000}={}){
 if(!Number.isInteger(rounds)||rounds<1||rounds>5)throw Error('Choose 1 to 5 rounds');
 const results=[];
 // Sequential traffic avoids stressing the origin; this is not a load test.
 for(let round=1;round<=rounds;round++)for(const route of routes)for(const method of ['GET','HEAD']){
  const started=Date.now(),expectedStatus=expectedNotFound.has(route)?404:200,row={round,route,method,expectedStatus};
  try{
   const response=await transport(origin+route,{method,redirect:'manual',signal:AbortSignal.timeout(timeout),headers:{accept:'text/html','user-agent':'PerfumeRegistry-Availability-Audit/1.0'}});
   row.status=response.status;row.headers=Object.fromEntries(['content-type','location','cf-ray','cf-cache-status','retry-after','cache-control','cdn-cache-control','server'].map(h=>[h,response.headers.get(h)]));
   const html=await response.text();row.bodyBytes=Buffer.byteLength(html);row.title=html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]||null;
   row.ok=response.status===expectedStatus&&/text\/html/i.test(response.headers.get('content-type')||'')&&(method!=='HEAD'||!html);
   if(expectedStatus===200&&method==='GET'&&/Page Not Found|Temporarily Unavailable/i.test(row.title||''))row.ok=false;
  }catch(error){row.ok=false;row.error=error.message;if(error.cause?.code)row.errorCode=error.cause.code;}
  row.durationMs=Date.now()-started;results.push(row);
 }
 return {checkedAt:new Date().toISOString(),scope:'LIVE raw HTTP availability, no JavaScript or writes; no claims about historical cause, Google indexing or rankings.',origin,results,failures:results.filter(r=>!r.ok)};
}
if(require.main===module)audit().then(report=>{const json=JSON.stringify(report,null,2)+'\n';if(process.argv[2])fs.writeFileSync(process.argv[2],json);else process.stdout.write(json);console.log(`${report.results.length} requests; ${report.failures.length} failures`);if(report.failures.length)process.exitCode=1;}).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={audit,routes,expectedNotFound};
