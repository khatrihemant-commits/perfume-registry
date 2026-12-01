'use strict';
// Read-only, bounded raw HTTP checks. Records each failure, never retries it away.
const fs=require('node:fs');
const origin='https://www.perfumeregistry.com';
const routes=require('./data/semrush-reported-destinations.json');
// Only this reported identity is still unverified. Never guess a replacement.
const expectedNotFound=new Set([
 '/products/boucheron-miss-boucheron-eau-de-parfum-spray-unboxed-3-4-oz'
]);
const expectedArchives=new Map([
 ['/products/calvin-klein-obsession-gift-set-3-4-oz-eau-de-parfum-spray-6-7-oz-body-lotion-5-oz-mini-edp-spray','/products/archived-sku-446330'],
 ['/products/hermes-caleche-eau-de-toilette-spray-unboxed-3-4-oz','/products/archived-sku-501787']
]);
const expectedRetired=new Set([...expectedNotFound,...expectedArchives.keys()]);
async function audit({transport=fetch,rounds=2,timeout=8000}={}){
 if(!Number.isInteger(rounds)||rounds<1||rounds>5)throw Error('Choose 1 to 5 rounds');
 const results=[];
 // Sequential traffic avoids stressing the origin; this is not a load test.
 for(let round=1;round<=rounds;round++)for(const route of routes)for(const method of ['GET','HEAD']){
  const started=Date.now(),expectedStatus=expectedNotFound.has(route)?404:expectedArchives.has(route)?301:200,row={round,route,method,expectedStatus};
  try{
   const response=await transport(origin+route,{method,redirect:'manual',signal:AbortSignal.timeout(timeout),headers:{accept:'text/html','user-agent':'PerfumeRegistry-Availability-Audit/1.0'}});
   row.status=response.status;row.headers=Object.fromEntries(['content-type','location','cf-ray','cf-cache-status','retry-after','cache-control','cdn-cache-control','server'].map(h=>[h,response.headers.get(h)]));
   const html=await response.text();row.bodyBytes=Buffer.byteLength(html);row.title=html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]||null;
   row.ok=response.status===expectedStatus&&(expectedStatus===301||/text\/html/i.test(response.headers.get('content-type')||''))&&(method!=='HEAD'||!html);
   if(expectedStatus===301&&row.ok){
    const target=origin+expectedArchives.get(route);row.ok=row.headers.location===target;
    if(row.ok){const final=await transport(target,{method,redirect:'manual',signal:AbortSignal.timeout(timeout),headers:{accept:'text/html','user-agent':'PerfumeRegistry-Availability-Audit/1.0'}}),body=await final.text();row.destination={url:target,status:final.status,location:final.headers.get('location'),xRobotsTag:final.headers.get('x-robots-tag')};row.ok=final.status===200&&!row.destination.location&&/text\/html/i.test(final.headers.get('content-type')||'')&&/noindex/i.test(row.destination.xRobotsTag||'')&&(method==='HEAD'?!body:body.includes('href="'+target+'"')&&/data-historical-reference/.test(body)&&!/@type.{0,5}Product|"offers"|id="pdAddToCart"/.test(body));}
   }
   if(expectedStatus===200&&method==='GET'&&/Page Not Found|Temporarily Unavailable/i.test(row.title||''))row.ok=false;
  }catch(error){row.ok=false;row.error=error.message;if(error.cause?.code)row.errorCode=error.cause.code;}
  row.durationMs=Date.now()-started;results.push(row);
 }
 return {checkedAt:new Date().toISOString(),scope:'LIVE raw HTTP availability, no JavaScript or writes; no claims about historical cause, Google indexing or rankings.',origin,results,failures:results.filter(r=>!r.ok)};
}
if(require.main===module)audit().then(report=>{const json=JSON.stringify(report,null,2)+'\n';if(process.argv[2])fs.writeFileSync(process.argv[2],json);else process.stdout.write(json);console.log(`${report.results.length} requests; ${report.failures.length} failures`);if(report.failures.length)process.exitCode=1;}).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={audit,routes,expectedNotFound,expectedRetired,expectedArchives};
