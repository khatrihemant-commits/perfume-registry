'use strict';
// Run from CI/another environment with production access, after deployment.
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const {routes,summarize}=require('./audit-route-rendering.cjs');
const origin='https://www.perfumeregistry.com';
async function audit(){
 const results=[],failures=[];
 for(const route of routes)for(const agent of ['Mozilla/5.0 PerfumeRegistry-Route-Audit/1.0','Googlebot']){
  const result={route,agent};
  try{
   const expected=route.includes('render-audit-nonexistent')?404:200;
   for(const method of ['GET','HEAD']){
    const response=await fetch(origin+route,{method,redirect:'manual',signal:AbortSignal.timeout(20000),headers:{accept:'text/html','user-agent':agent}});
    const html=await response.text();
    result[method]={status:response.status,headers:Object.fromEntries(['content-type','content-language','x-robots-tag','location'].map(h=>[h,response.headers.get(h)])),bodyBytes:Buffer.byteLength(html)};
    if(response.status!==expected)throw Error(method+' expected '+expected+', got '+response.status);
    if(method==='HEAD'&&html)throw Error('HEAD returned a body');
    if(method==='GET'&&expected===200){
     const dom=new JSDOM(html,{url:origin+route});
     try{result.initial=summarize(dom.window.document);}finally{dom.window.close();}
     if(result.initial.canonicals.length!==1||result.initial.canonicals[0]!==origin+route)throw Error('Incorrect initial canonical');
     if(result.initial.visibleH1.length!==1)throw Error('Expected one visible initial H1');
     const lang=route.startsWith('/es/')?'es':'en';
     if(result.initial.lang!==lang)throw Error('Incorrect HTML language');
     for(const code of ['en','es'])if(result.initial.alternates.filter(a=>a.lang===code).length!==1)throw Error('Missing/duplicate '+code+' alternate');
    }
   }
   for(const h of ['content-language','content-type','x-robots-tag'])if(result.GET.headers[h]!==result.HEAD.headers[h])throw Error('GET/HEAD header mismatch: '+h);
  }catch(error){result.error=error.message;failures.push({route,agent,error:error.message});}
  results.push(result);
 }
 return {origin,mode:'LIVE raw HTTP, no JavaScript; not Google URL Inspection',results,failures};
}
if(require.main===module)audit().then(report=>{const output=JSON.stringify(report,null,2)+'\n';if(process.argv[2])fs.writeFileSync(process.argv[2],output);else process.stdout.write(output);if(report.failures.length)process.exitCode=1;}).catch(error=>{console.error(error);process.exitCode=1;});
module.exports={audit};
