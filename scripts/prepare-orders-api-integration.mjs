#!/usr/bin/env node
/* Offline integration compiler/patcher. Private baseline is never committed. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {patchOrdersWorker} from './prepare-orders-api-webhook-guard.mjs';
function integrationSource(file){return fs.readFileSync(new URL('../workers/'+file,import.meta.url),'utf8');}
export function integrationSnippet(){
 const bridge=integrationSource('orders-api-review-bridge.mjs').replace(/\bexport /g,'');
 const runtime=integrationSource('orders-api-integration.mjs').replace(/^import .*;\n/m,'').replace(/\bexport /g,'');
 return '// orders-review-integration:start\nconst OrdersReviewIntegration=(()=>{\n'+bridge+'\n'+runtime+'\nreturn {integrationRoute,scheduleVerifiedStripe,scheduleNewsletter,scheduleDrain};\n})();\n// orders-review-integration:end\n';
}
function once(source,anchor,replacement){if(source.split(anchor).length!==2)throw Error('Unexpected backend source anchors. No output written.');return source.replace(anchor,replacement);}
export function patchIntegration(source){
 if(source.includes('orders-review-integration:start'))throw Error('Already integrated');
 let output=source.includes('// stripe-webhook-verification:start')?source:patchOrdersWorker(source);
 if(!output.includes('const signatureFailure = await stripeWebhookGuard(request, env);'))throw Error('Expected webhook guard missing');
 // Expand only named legacy aliases, preserving their former first-match behavior.
 // Example: legacy /vouchers was caught by /voucher; keep that response shape.
 const literals=[...new Set([...output.matchAll(/path\.includes\('(\/[a-z-]+)'\)/g)].map(m=>m[1]))];
 output=output.replace(/path\.includes\('(\/[a-z-]+)'\)/g,(_,literal)=>{
  const aliases=[...new Set(literals.filter(candidate=>candidate.includes(literal)).flatMap(candidate=>[candidate,'/api'+candidate]))];
  return 'new Set('+JSON.stringify(aliases)+").has(path || '/')";
 });
 output=once(output,'    const method = request.method;',`    const method = request.method;
    const reviewBridgeResponse = await OrdersReviewIntegration.integrationRoute(request, env, ctx);
    if (reviewBridgeResponse) return reviewBridgeResponse;`);
 output=once(output,'      // Auto-Send Order Confirmation Emails',`      try { OrdersReviewIntegration.scheduleVerifiedStripe(ctx, env, body); } catch (_) {}
      // Auto-Send Order Confirmation Emails`);
 output=once(output,'  return json({ success: true, email });',`  try { OrdersReviewIntegration.scheduleNewsletter(ctx, env, body); } catch (_) {}
  return json({ success: true, email });`);
 output=once(output,'  async scheduled(event, env, ctx) {',`  async scheduled(event, env, ctx) {
    try { OrdersReviewIntegration.scheduleDrain(ctx, env); } catch (_) {}`);
 return integrationSnippet()+'\n'+output;
}
export function prepareIntegration(input,output){
 if(!input||!output||path.resolve(input)===path.resolve(output)||fs.existsSync(output))throw Error('Use private input and NEW distinct output paths; never overwrite a backup');
 const source=fs.readFileSync(input,'utf8'),patched=patchIntegration(source),dir=fs.mkdtempSync(path.join(os.tmpdir(),'integration-check-'));
 try{for(const [label,text]of [['Input',source],['Output',patched]]){const f=path.join(dir,label+'.mjs');fs.writeFileSync(f,text,{mode:0o600});if(spawnSync(process.execPath,['--check',f],{stdio:'ignore'}).status!==0)throw Error(label+' syntax invalid; no output written. Preserve exact string escaping from Cloudflare.');}
 fs.writeFileSync(output,patched,{mode:0o600,flag:'wx'});return {ok:true,deployed:false};}finally{fs.rmSync(dir,{recursive:true,force:true});}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{if(process.argv.length!==4)throw Error('Usage: node scripts/prepare-orders-api-integration.mjs PRIVATE_ORIGINAL.js PRIVATE_NEW_OUTPUT.mjs');console.log(JSON.stringify(prepareIntegration(process.argv[2],process.argv[3])));}catch(e){console.error(e.message);process.exitCode=1;}
}
