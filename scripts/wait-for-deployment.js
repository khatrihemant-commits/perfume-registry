'use strict';
const fetch = require('node-fetch');
const { sleep, log, fail } = require('./lib/common');
const { matchesDeployment } = require('./lib/deployment-marker.cjs');

async function waitForDeployment({env=process.env,fetcher=fetch,now=Date.now,delay=sleep,logger=log}={}) {
 const sha=env.GITHUB_SHA;
 if(!/^[a-f0-9]{40}$/.test(sha||''))throw Error('GITHUB_SHA is required (full 40-character SHA)');
 const base=new URL(env.DEPLOYMENT_MARKER_URL||'https://www.perfumeregistry.com/.well-known/indexing-deployment.txt');
 if(base.origin!=='https://www.perfumeregistry.com'||base.pathname!=='/.well-known/indexing-deployment.txt'||base.username||base.password||base.hash)throw Error('Deployment marker must use the canonical HTTPS root marker path');
 const seconds=Number(env.DEPLOYMENT_WAIT_SECONDS||600),interval=Number(env.DEPLOYMENT_POLL_SECONDS||15);
 if(!Number.isInteger(seconds)||seconds<1||seconds>900)throw Error('DEPLOYMENT_WAIT_SECONDS must be an integer from 1 to 900');
 if(!Number.isInteger(interval)||interval<1||interval>60)throw Error('DEPLOYMENT_POLL_SECONDS must be an integer from 1 to 60');
 const deadline=now()+seconds*1000;let attempts=0,last='No response';
 logger('Polling exact Cloudflare revision',`target=${sha}; budget=${seconds}s; interval=${interval}s`);
 while(now()<deadline){
  attempts++;const controller=new AbortController(),remaining=deadline-now(),timer=setTimeout(()=>controller.abort(),Math.min(20000,remaining));
  try{
   const url=new URL(base);url.searchParams.set('commit',sha);url.searchParams.set('ts',String(now()));url.searchParams.set('attempt',String(attempts));
   const r=await fetcher(url,{redirect:'manual',size:2048,signal:controller.signal,headers:{'User-Agent':'PerfumeRegistry-Deployment-Check/1.0','Cache-Control':'no-cache, no-store, must-revalidate',Pragma:'no-cache'}}),text=(await r.text()).trim();
   if(matchesDeployment(r.status,text,sha)){logger('Live deployment confirmed',`HTTP 200; exact SHA ${sha}; attempts=${attempts}`);return {sha,attempts,status:200};}
   const observed=/^[a-f0-9]{40}$/.test(text)?'observedSHA='+text:'body is not a commit marker (possible SPA/error response)';
   const safeHeader=name=>String(r.headers.get(name)||'absent').replace(/[^\w. :/-]/g,'').slice(0,80);
   last=`HTTP ${r.status}; ${observed}; CF-Cache-Status=${safeHeader('cf-cache-status')}; Age=${safeHeader('age')}; CF-Ray=${safeHeader('cf-ray')}`;
   logger('Revision not live yet',`attempt=${attempts}; remaining=${Math.max(0,Math.ceil((deadline-now())/1000))}s; ${last}`);
  }catch(err){last=err.name==='AbortError'?'Marker request exceeded its deadline':'Marker network/read failure';logger('Marker check pending',`attempt=${attempts}; ${last}`);}
  finally{clearTimeout(timer);}
  const rest=deadline-now();if(rest>0)await delay(Math.min(interval*1000,rest));
 }
 throw Error(`Deployment not confirmed within ${seconds} seconds (${attempts} attempts). Target ${sha}. Last check: ${last}. This does NOT establish that the Cloudflare build failed. Check that revision in Cloudflare Pages: failed/cancelled build, queued/in-progress build, wrong project/branch, superseded revision, or edge propagation lag. Fix deployment and rerun; no submission was authorized by this gate.`);
}
module.exports={waitForDeployment};
if(require.main===module)waitForDeployment().catch(fail);
