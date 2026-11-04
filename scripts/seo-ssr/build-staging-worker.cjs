#!/usr/bin/env node
/* Generate a separate, fail-closed staging Worker. Never deploy this to production. */
'use strict';
const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'../..');
const candidate=fs.readFileSync(path.join(root,'SEO-SSR-spanish.js'),'utf8');
if((candidate.match(/\bexport\s+default\s*\{/g)||[]).length!==1)throw Error('Unexpected candidate structure');
const origin='https://arena-05ff8eab-perfume-registry-perfume-registry-engine.khatrihemant.workers.dev';
const wrapper=`

// STAGING ONLY: no production routes, no orders, no production asset fetching.
const STAGING_PREVIEW_ORIGIN = ${JSON.stringify(origin)};
const STAGING_CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; connect-src 'self'; img-src 'self' https: data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; frame-src 'none'; object-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'self'";
function stagingSecure(resp,request) {
 const headers=new Headers(resp.headers);headers.set('X-Robots-Tag','noindex, nofollow, noarchive');headers.set('Cache-Control','no-store');headers.set('Content-Security-Policy',STAGING_CSP);headers.set('X-Content-Type-Options','nosniff');headers.delete('Set-Cookie');
 const location=headers.get('Location');if(location){const dest=new URL(location,request.url);if(dest.hostname==='www.perfumeregistry.com'||dest.hostname==='perfumeregistry.com'){const here=new URL(request.url);dest.protocol=here.protocol;dest.host=here.host;headers.set('Location',dest.toString())}}
 return new Response(resp.body,{status:resp.status,statusText:resp.statusText,headers});
}
export default {
 async fetch(request,env,ctx){
  const url=new URL(request.url),host=String(env?.SPANISH_STAGING_HOST||'').trim().toLowerCase();
  if(!host||host!==url.hostname||!host.endsWith('.workers.dev')||host===new URL(STAGING_PREVIEW_ORIGIN).hostname)return stagingSecure(new Response('Staging hostname is not configured or does not match.',{status:403}),request);
  if(!['GET','HEAD'].includes(request.method)||/^\\/(?:api|checkout|orders?)(?:\\/|$)/i.test(url.pathname))return stagingSecure(new Response('Staging: orders and submissions are disabled.',{status:403}),request);
  const previewAssets={async fetch(input){const original=new URL(input.url);const target=new URL(original.pathname+original.search,STAGING_PREVIEW_ORIGIN);const method=input.method||'GET';if(!['GET','HEAD'].includes(method))return new Response('Blocked',{status:403});return fetch(new Request(target.toString(),{method,redirect:'manual',headers:{'Accept':input.headers.get('Accept')||'*/*','User-Agent':input.headers.get('User-Agent')||''}}));}};
  try {const safeEnv={...env,ASSETS:previewAssets,SPANISH_STAGING_HOST:host};return stagingSecure(await spanishCandidateForStaging.fetch(request,safeEnv,ctx),request)}
  catch(error){console.error('Staging Worker failed',error);return stagingSecure(new Response('Staging temporarily unavailable.',{status:503}),request)}
 }
};
`;
const result=candidate.replace(/\bexport\s+default\s*\{/,'const spanishCandidateForStaging = {')+wrapper;
fs.writeFileSync(path.join(root,'SEO-SSR-staging.js'),result);console.log('Generated staging-only Worker (no deploy).');
