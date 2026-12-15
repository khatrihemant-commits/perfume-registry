'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const load=()=>import('../../workers/stripe-webhook-verification.mjs'),secret='whsec_local_signature_fixture_only',now=Date.now(),timestamp=String(Math.floor(now/1000));
const raw='{ "type": "payment_intent.succeeded", "label": "Comprá 🧪" }\n';
const sign=(body=raw,t=timestamp,key=secret)=>crypto.createHmac('sha256',key).update(t+'.').update(body).digest('hex');
const request=(body=raw,header='t='+timestamp+',v1='+sign(body))=>new Request('https://orders.test/stripe-webhook',{method:'POST',headers:{'Stripe-Signature':header,'Content-Type':'application/json'},body});
test('Stripe guard verifies original UTF-8 bytes and leaves body readable by the unchanged handler',async()=>{
 const {stripeWebhookGuard}=await load(),r=request();assert.equal(await stripeWebhookGuard(r,{STRIPE_WEBHOOK_SECRET:secret},now),null);assert.equal(await r.text(),raw);
 assert.equal((await stripeWebhookGuard(request(raw.trim(),'t='+timestamp+',v1='+sign(raw)),{STRIPE_WEBHOOK_SECRET:secret},now)).status,400);
});
test('Stripe guard rejects unsigned/forged/stale/future/malformed/duplicate-timestamp requests; no credential or body leak',async()=>{
 const {stripeWebhookGuard}=await load();
 for(const header of ['', 't='+timestamp+',v1='+sign(raw,timestamp,'wrong'), 't='+(+timestamp-301)+',v1='+sign(raw,String(+timestamp-301)), 't='+(+timestamp+301)+',v1='+sign(raw,String(+timestamp+301)), 't='+timestamp+',t='+timestamp+',v1='+sign(), 't='+timestamp+',v1=bad','t=NaN,v1='+sign(),'t='+timestamp+',v0='+sign()]){
  const response=await stripeWebhookGuard(request(raw,header),{STRIPE_WEBHOOK_SECRET:secret},now);assert.equal(response.status,400);const text=await response.text();assert.ok(!text.includes(secret));assert.ok(!text.includes('payment_intent'));}
 assert.equal((await stripeWebhookGuard(request(),{},now)).status,503);
 assert.equal((await stripeWebhookGuard(new Request('https://orders.test/stripe-webhook'),{STRIPE_WEBHOOK_SECRET:secret},now)).status,405);
});
test('Stripe guard supports rotating v1 signatures and rejects oversized bodies',async()=>{
 const {stripeWebhookGuard}=await load();assert.equal(await stripeWebhookGuard(request(raw,'t='+timestamp+',v0=ignored,v1='+'0'.repeat(64)+',v1='+sign()),{STRIPE_WEBHOOK_SECRET:secret},now),null);
 const huge='a'.repeat(1024*1024+1);assert.equal((await stripeWebhookGuard(request(huge),{STRIPE_WEBHOOK_SECRET:secret},now)).status,400);
});
const baseline=`const CORS_HEADERS={'Access-Control-Allow-Origin':'*'};
function json(data,status=200){return Response.json(data,{status});}
export default {async fetch(request,env,ctx){const url=new URL(request.url);const path=url.pathname.toLowerCase().replace(/\\/+$/,'');
 if (path.includes('/create-payment-intent')) return handleCreatePaymentIntent(request,env);
 if (path.includes('/stripe-webhook')) {return await handleStripeWebhook(request,env,env.ORDERS_KV,ctx);}
 return json({original:true});}};
async function handleStripeWebhook(request, env, store, ctx) {
 const body=await request.json();await store.put('event',JSON.stringify(body));ctx.waitUntil(Promise.resolve());return json({received:true});}
async function handleCreatePaymentIntent(request,env){return json({success:true,clientSecret:'mock-only',orderId:'fixture'});}
`;
test('Offline patch preserves payment handler and other source bytes; invalid signatures never reach KV/ctx effects, signed requests keep response',async()=>{
 const {patchOrdersWorker}=await import('../prepare-orders-api-webhook-guard.mjs'),patched=patchOrdersWorker(baseline);
 const unpatched=patched.slice(patched.indexOf('// stripe-webhook-verification:end\n\n')+'// stripe-webhook-verification:end\n\n'.length).replace("if (new Set(['/stripe-webhook', '/api/stripe-webhook']).has(path || '/'))","if (path.includes('/stripe-webhook'))").replace('\n  const signatureFailure = await stripeWebhookGuard(request, env);\n  if (signatureFailure) return signatureFailure;','');assert.equal(unpatched,baseline);
 const worker=(await import('data:text/javascript;base64,'+Buffer.from(patched).toString('base64'))).default;let writes=0,background=0;const env={STRIPE_WEBHOOK_SECRET:secret,ORDERS_KV:{put:async()=>{writes++;}}},ctx={waitUntil:()=>{background++;}};
 assert.equal((await worker.fetch(request(raw,''),env,ctx)).status,400);assert.equal(writes,0);assert.equal(background,0);
 for(const p of ['/stripe-webhook','/api/stripe-webhook/']){const r=request();const response=await worker.fetch(new Request('https://orders.test'+p,r),env,ctx);assert.deepEqual(await response.json(),{received:true});}assert.equal(writes,2);assert.equal(background,2);
 const collision=await worker.fetch(new Request('https://orders.test/foo/stripe-webhook-extra',{method:'POST',body:raw}),env,ctx);assert.deepEqual(await collision.json(),{original:true});assert.equal(writes,2);
 const pay=await worker.fetch(new Request('https://orders.test/create-payment-intent',{method:'POST',body:'{}'}),env,ctx);assert.deepEqual(await pay.json(),{success:true,clientSecret:'mock-only',orderId:'fixture'});
 assert.throws(()=>patchOrdersWorker(patched),/Already guarded/);assert.throws(()=>patchOrdersWorker('export default {}'),/Unexpected/);
});
test('Offline preparation validates syntax and never overwrites input/output or prints private source',async()=>{
 const {prepare}=await import('../prepare-orders-api-webhook-guard.mjs'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'stripe-guard-fixture-'));try{const input=path.join(dir,'input.js'),output=path.join(dir,'output.mjs');fs.writeFileSync(input,baseline);const result=prepare(input,output);assert.equal(result.deployed,false);assert.equal(result.sourceSha256.length,64);assert.equal(fs.readFileSync(input,'utf8'),baseline);assert.throws(()=>prepare(input,output),/never overwritten/);fs.writeFileSync(input,'not valid source PRIVATE_DATA');assert.throws(()=>prepare(input,path.join(dir,'bad.mjs')),e=>e.message.includes('not valid')&&!e.message.includes('PRIVATE_DATA'));assert.ok(!fs.existsSync(path.join(dir,'bad.mjs')));}finally{fs.rmSync(dir,{recursive:true,force:true});}
});
