'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createWorker}=require('../audit-route-rendering.cjs');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),origin='https://www.perfumeregistry.com',secret='mock-shared',admin='mock-admin';
const runtime=()=>import('../../workers/orders-api-integration.mjs');
async function fixture(options={}){let mailer;const hub=createWorker(undefined,{d1Databases:['CONTACTS_DB'],bindings:{CONTACTS_ENABLED:'true',REVIEW_TOKEN_SECRET:'mock-token',REVIEW_BRIDGE_SECRET:secret,ADMIN_PASSWORD:admin,...(options.mail?{REVIEW_EMAIL_ENABLED:'true',TRUSTPILOT_AFS_ENABLED:'true',ENVIRONMENT:'production'}:{})},...(options.mail?{serviceBindings:{REVIEW_MAILER:req=>mailer(req)}}:{})}),backend=createWorker(undefined,{d1Databases:['REVIEW_BRIDGE_DB']}),db=await backend.getD1Database('REVIEW_BRIDGE_DB'),contacts=await hub.getD1Database('CONTACTS_DB');for(const [database,files]of [[db,['0043_orders_api_review_receipts.sql','0046_orders_api_bridge_outbox.sql']],[contacts,['0042_contacts_reviews.sql']]])for(const f of files)for(const sql of read('migrations/'+f).split(';').filter(s=>s.trim()))await database.prepare(sql).run();
 const items=new Map(),store={put:async(k,v)=>items.set(k,v),get:async k=>items.get(k)||null,delete:async k=>items.delete(k),list:async({prefix,limit})=>({keys:[...items.keys()].filter(k=>k.startsWith(prefix)).slice(0,limit).map(name=>({name}))})},jobs=[],env={REVIEW_BRIDGE_ENABLED:'true',REVIEW_BRIDGE_SECRET:secret,REVIEW_BRIDGE_DB:db,ORDERS_KV:store,REVIEW_HUB:{fetch:async r=>hub.dispatchFetch(r.url,{method:r.method,headers:Object.fromEntries(r.headers),body:await r.text()})}},ctx={waitUntil:p=>jobs.push(p)};
 return {hub,backend,db,contacts,env,store,items,ctx,setMailer:fn=>{mailer=fn;},flush:async()=>{while(jobs.length)await Promise.all(jobs.splice(0));},close:async()=>{await hub.dispose();await backend.dispose();}};}
const event=(id='evt_One')=>({id,livemode:true,created:Math.floor(Date.now()/1000),type:'payment_intent.succeeded',data:{object:{id:'pi_One',status:'succeeded',currency:'usd',receipt_email:'BUYER@example.test',amount_received:3456,metadata:{orderId:'real-order'},shipping:{name:'First Last'}}}});
test('Backend signed-event hook persists/forwards real buyer amounts once, no invented products; no browser/test/seed fallback eligibility',async()=>{
 const f=await fixture();try{const {scheduleVerifiedStripe,scheduleNewsletter}=await runtime();assert.equal(scheduleVerifiedStripe(f.ctx,f.env,event()),true);await f.flush();assert.equal(scheduleVerifiedStripe(f.ctx,f.env,event()),true);await f.flush();const c=await f.contacts.prepare('SELECT * FROM subscribers').first();assert.equal(c.email,'buyer@example.test');assert.equal(c.order_count,1);assert.equal((await f.contacts.prepare('SELECT total_paid_cents FROM contact_order_totals').first()).total_paid_cents,3456);assert.equal((await f.contacts.prepare('SELECT product_slugs_json FROM contact_orders').first()).product_slugs_json,'[]');assert.equal((await f.db.prepare('SELECT * FROM review_bridge_events').first()).payload,'{}');
 for(const e of [{...event(),livemode:false},{...event(),type:'paid'}])assert.equal(scheduleVerifiedStripe(f.ctx,f.env,e),false);
 assert.equal(scheduleVerifiedStripe(f.ctx,{...f.env,TEST_MODE:'true'},event()),false);assert.equal(scheduleNewsletter(f.ctx,f.env,{email:'buyer@example.test',consent:false}),false);assert.equal(scheduleNewsletter(f.ctx,f.env,{email:'buyer@example.test',locale:'es'}),true);await f.flush();assert.equal((await f.contacts.prepare('SELECT source FROM subscribers').first()).source,'both');
 }finally{await f.close();}
});
test('Backend durable forwarding retries transient hub failure and recovers a KV ingress journal after D1 failure',async()=>{
 const f=await fixture();try{const {scheduleVerifiedStripe,drainReviewBridge}=await runtime();const binding=f.env.REVIEW_HUB;f.env.REVIEW_HUB={fetch:async()=>new Response('unavailable',{status:503})};scheduleVerifiedStripe(f.ctx,f.env,event());await f.flush();let row=await f.db.prepare('SELECT * FROM review_bridge_events').first();assert.equal(row.state,'queued');assert.ok(row.attempts>=1);assert.ok(row.next_at>Date.now());f.env.REVIEW_HUB=binding;await f.db.prepare('UPDATE review_bridge_events SET next_at=0').run();await drainReviewBridge(f.env);assert.equal((await f.contacts.prepare('SELECT count(*) n FROM contact_orders').first()).n,1);
 const broken={prepare(){throw Error('D1 unavailable');}};scheduleVerifiedStripe(f.ctx,{...f.env,REVIEW_BRIDGE_DB:broken},event('evt_Two'));await f.flush();assert.equal(f.items.size,1);await drainReviewBridge(f.env);assert.equal(f.items.size,0);assert.equal((await f.db.prepare("SELECT state FROM review_bridge_events WHERE event_key='stripe:evt_Two'").first()).state,'sent');
 }finally{await f.close();}
});
test('Fresh signed delivery authorization requires the actual claimed lease and preserves unsubscribe independently of reviews',async()=>{
 const f=await fixture();try{const {scheduleVerifiedStripe}=await runtime(),{signedRequest}=await import('../../workers/orders-api-review-bridge.mjs');scheduleVerifiedStripe(f.ctx,f.env,event());await f.flush();await f.contacts.prepare("UPDATE review_outbox SET state='sending',lease='original-lease' WHERE kind='trustpilot'").run();const auth=async data=>{const r=await signedRequest(origin+'/api/internal/review-delivery-authorize',secret,data);return (await (await f.env.REVIEW_HUB.fetch(r)).json()).allowed;};const payload={kind:'trustpilot',order_id:'real-order',email:'buyer@example.test',lease:'original-lease'};assert.equal(await auth(payload),true);assert.equal(await auth({...payload,lease:'wrong'}),false);await f.contacts.prepare("UPDATE subscribers SET unsubscribed_at='2026-01-01',subscribed=0").run();assert.equal(await auth(payload),false);assert.equal((await f.contacts.prepare('SELECT count(*) n FROM product_reviews').first()).n,0);
 }finally{await f.close();}
});
test('Trusted item enrichment can supply delayed exact purchases without requeuing or replacing AFS identity',async()=>{
 const f=await fixture();try{const {scheduleVerifiedStripe}=await runtime(),hub=require('../../assets/review-hub.js');scheduleVerifiedStripe(f.ctx,f.env,event());await f.flush();await f.contacts.prepare("UPDATE review_outbox SET state='suppressed' WHERE kind='local'").run();await f.contacts.prepare("UPDATE review_outbox SET state='sent',lease='sent-once',provider_id='receipt' WHERE kind='trustpilot'").run();const slug=require('../../products.json')[0].slug,payload={order_id:'real-order',customer_email:'buyer@example.test',customer_name:'Buyer',locale:'en',status:'completed',verified:true,completed_at:new Date(event().created*1000).toISOString(),product_slugs:[slug]};await hub.importOrder(f.contacts,{REVIEW_TOKEN_SECRET:'mock-token'},payload);assert.equal((await f.contacts.prepare("SELECT state FROM review_outbox WHERE kind='local'").first()).state,'queued');assert.equal((await f.contacts.prepare("SELECT state FROM review_outbox WHERE kind='trustpilot'").first()).state,'sent');await assert.rejects(hub.importOrder(f.contacts,{REVIEW_TOKEN_SECRET:'mock-token'},{...payload,product_slugs:['different-product']}));
 }finally{await f.close();}
});
const baseline=`const json=(d,s=200)=>Response.json(d,{status:s});
export default {
  async scheduled(event, env, ctx) { ctx.waitUntil(Promise.resolve()); },
  async fetch(request, env, ctx){if(request.method==='OPTIONS')return new Response(null,{status:204});
    const store=env.ORDERS_KV;
    const url=new URL(request.url);
    const path=url.pathname.toLowerCase().replace(/\\/+$/,'');
    const method = request.method;
    if(path.includes('/debug'))return json({debug:true});
    if(path.includes('/create-payment-intent'))return handleCreatePaymentIntent();
    if (path.includes('/stripe-webhook')) { return handleStripeWebhook(request,env,store,ctx); }
    if(path.includes('/voucher'))return json({valid:false},200);
    if(path.includes('/vouchers'))return json({vouchers:[]});
    if(path.includes('/newsletter')||path.includes('/subscribers')||path.includes('/email'))return method==='POST'?handleAddSubscriber(request,store,env,ctx):json({subscribers:[]});
    if(path.includes('/orders')||path.includes('/order'))return json({orders:true},200);
    return json({fallback:true}); }
};
async function handleStripeWebhook(request, env, store, ctx) {
 const body=await request.json();
      // Auto-Send Order Confirmation Emails
 return json({received:true}); }
async function handleAddSubscriber(request,store,env,ctx){const body=await request.json();const email=body.email;
  return json({ success: true, email });
}
function handleCreatePaymentIntent(){return json({success:true,clientSecret:'mock-only',orderId:'fixture'});}
`;
test('Supplied router-shape integration preserves exact legacy responses, payment source, OPTIONS and aliases; no substring collisions',async()=>{
 const {patchIntegration,integrationSnippet}=await import('../prepare-orders-api-integration.mjs');const patched=patchIntegration(baseline),make=async src=>(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).default,original=await make(baseline),next=await make(patched);assert.ok(!/path\.includes\(/.test(patched));assert.ok(patched.includes('function handleCreatePaymentIntent(){return json({success:true,clientSecret:\'mock-only\',orderId:\'fixture\'});}'));assert.ok(integrationSnippet().includes('OrdersReviewIntegration'));
 for(const p of ['/debug','/api/debug','/vouchers','/api/vouchers','/newsletter','/api/subscribers','/email','/orders','/api/order','/create-payment-intent','/unknown']){const opts={method:p.includes('create-payment')?'POST':'GET'},a=await original.fetch(new Request('https://orders.test'+p,opts),{},{}),b=await next.fetch(new Request('https://orders.test'+p,opts),{},{});assert.equal(b.status,a.status,p);assert.equal(await b.text(),await a.text(),p);}
 assert.deepEqual(await (await next.fetch(new Request('https://orders.test/not/newsletter-extra'),{},{})).json(),{fallback:true});assert.equal((await next.fetch(new Request('https://orders.test/api/stripe-webhook',{method:'POST',body:'{}'}),{},{})).status,503);assert.equal((await next.fetch(new Request('https://orders.test/api/orders',{method:'OPTIONS'}),{},{})).status,204);assert.throws(()=>patchIntegration(patched),/Already/);
});
test('Signed retry route never exposes public drain and unknown review-like routes fall through',async()=>{
 const f=await fixture();try{const {integrationRoute}=await runtime();assert.equal(await integrationRoute(new Request('https://orders.test/foo/api/review-invites'),f.env,f.ctx),null);const req=new Request('https://orders.test/api/internal/review-bridge-drain',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal((await integrationRoute(req,f.env,f.ctx)).status,401);const {signedRequest}=await import('../../workers/orders-api-review-bridge.mjs');const signed=await signedRequest(req.url,secret,{});assert.equal((await integrationRoute(signed,f.env,f.ctx)).status,202);await f.flush();}finally{await f.close();}
});
test('Missing Stripe receipt email is resolved only via opt-in read-only provider lookup, never browser/seed fallbacks',async()=>{
 const f=await fixture(),old=global.fetch;try{const {scheduleVerifiedStripe,drainReviewBridge}=await runtime();const e=event();delete e.data.object.receipt_email;global.fetch=async()=>{throw Error('must not fetch with flag off');};scheduleVerifiedStripe(f.ctx,f.env,e);await f.flush();assert.equal((await f.contacts.prepare('SELECT count(*) n FROM subscribers').first()).n,0);assert.equal((await f.db.prepare('SELECT kind FROM review_bridge_events').first()).kind,'stripe');let calls=0;global.fetch=async(url,opts)=>{calls++;assert.match(url,/^https:\/\/api.stripe.com\/v1\/payment_intents\/pi_One\?/);assert.equal(opts.method,'GET');return Response.json({id:'pi_One',status:'succeeded',livemode:true,currency:'usd',amount_received:3456,latest_charge:{billing_details:{email:'verified@example.test'}}});};await f.db.prepare('UPDATE review_bridge_events SET next_at=0').run();await drainReviewBridge({...f.env,REVIEW_STRIPE_LOOKUP_ENABLED:'true',STRIPE_SECRET_KEY:'mock-only'});assert.equal(calls,1);assert.equal((await f.contacts.prepare('SELECT email FROM subscribers').first()).email,'verified@example.test');
 }finally{global.fetch=old;await f.close();}
});
test('Backend review quota reserves day/month atomically under concurrency and fails closed without account confirmation',async()=>{
 const f=await fixture();try{const {authorizeReviewDelivery}=await runtime(),env={...f.env,REVIEW_HUB:{fetch:async()=>Response.json({allowed:true})},REVIEW_ACCOUNT_FREE_QUOTA_CONFIRMED:'true',REVIEW_DAILY_SEND_LIMIT:'2',REVIEW_MONTHLY_SEND_LIMIT:'2'},p={order_id:'real-order',kind:'trustpilot',to:'buyer@example.test',lease:'lease'},opts={signal:new AbortController().signal};assert.deepEqual(await authorizeReviewDelivery(p,{...env,REVIEW_ACCOUNT_FREE_QUOTA_CONFIRMED:'false'},opts),{deferred:true});const results=await Promise.all(Array.from({length:5},()=>authorizeReviewDelivery(p,env,opts)));assert.equal(results.filter(r=>r===true).length,2);const q=await f.db.prepare('SELECT * FROM review_bridge_quota').first();assert.equal(q.day_attempts,2);assert.equal(q.month_attempts,2);
 }finally{await f.close();}
});
test('Service-bound AFS delivery checks real hub lease/opt-out, reserves budget, sends once with actual BCC/script and no local review',async()=>{
 const f=await fixture({mail:true}),old=global.fetch;try{const {scheduleVerifiedStripe,integrationRoute}=await runtime(),deliveries=[],env={...f.env,ENVIRONMENT:'production',REVIEW_EMAIL_ENABLED:'true',TRUSTPILOT_AFS_ENABLED:'true',REVIEW_ACCOUNT_FREE_QUOTA_CONFIRMED:'true',REVIEW_DAILY_SEND_LIMIT:'2',REVIEW_MONTHLY_SEND_LIMIT:'2',RESEND_API_KEY:'mock-key',REVIEW_FROM_EMAIL:'Reviews <reviews@example.test>'};
 f.setMailer(async request=>integrationRoute(new Request(request.url,{method:request.method,headers:Object.fromEntries(request.headers),body:await request.text()}),env,f.ctx));global.fetch=async(url,opts)=>{assert.equal(url,'https://api.resend.com/emails');deliveries.push(JSON.parse(opts.body));return Response.json({id:'mock-accepted'});};scheduleVerifiedStripe(f.ctx,f.env,event());await f.flush();const send=()=>f.hub.dispatchFetch(origin+'/api/admin/review-invites/send',{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Password':admin},body:JSON.stringify({limit:50,dry_run:false})});const result=await (await send()).json();assert.equal(result.sent,1,JSON.stringify(result));assert.equal(deliveries.length,1);assert.deepEqual(deliveries[0].bcc,['perfumeregistry.com+b575745ed8@invite.trustpilot.com']);assert.match(deliveries[0].html,/application\/json\+trustpilot/);assert.equal((await f.contacts.prepare('SELECT count(*) n FROM product_reviews').first()).n,0);await send();assert.equal(deliveries.length,1);assert.equal((await f.contacts.prepare("SELECT state FROM review_outbox WHERE kind='trustpilot'").first()).state,'sent');
 }finally{global.fetch=old;await f.close();}
});
test('Known pre-provider quota deferral releases only its unused receipt claim; ambiguous delivery remains non-retryable',async()=>{
 const f=await fixture();try{const {durableDelivery}=await import('../../workers/orders-api-review-bridge.mjs');let called=0;const send=durableDelivery({authorizeAndReserve:async()=>({deferred:true}),send:async()=>{called++;return {provider_id:'never'};}}),ctx={signal:new AbortController().signal,idempotencyKey:'review-v1:trustpilot:one'};await assert.rejects(send({order_id:'one',kind:'trustpilot',to:'buyer@example.test'},f.env,ctx),e=>e.code==='REVIEW_DEFERRED');assert.equal(called,0);assert.equal((await f.db.prepare('SELECT count(*) n FROM review_bridge_receipts').first()).n,0);}finally{await f.close();}
});
test('Signed diagnostics work with mail off, traverse actual hub authorization, never mutate claims or budgets or call provider',async()=>{
 const f=await fixture(),old=global.fetch;try{const {integrationRoute}=await runtime(),{signedRequest}=await import('../../workers/orders-api-review-bridge.mjs');let calls=0;global.fetch=async()=>{calls++;throw Error('provider forbidden');};
 await f.db.prepare("INSERT INTO review_bridge_receipts(idempotency_key,payload_hash,state) VALUES('original','hash','uncertain')").run();
 const env={...f.env,REVIEW_EMAIL_ENABLED:'false',TRUSTPILOT_AFS_ENABLED:'false',TEST_MODE:'true'},url=origin+'/api/internal/review-bridge-diagnostics';
 assert.equal((await integrationRoute(new Request(url,{method:'POST',body:'{}'}),env,f.ctx)).status,401);
 const invoke=async e=>(await (await integrationRoute(await signedRequest(url,secret,{}),e,f.ctx)).json());
 const result=await invoke(env);assert.equal(result.ok,true);assert.equal(result.no_send,true);assert.equal(result.transport,'service');assert.equal(result.checks.authorization.stage,'expected_denial');
 assert.equal((await f.db.prepare('SELECT count(*) n FROM review_bridge_quota').first()).n,0);assert.equal((await f.db.prepare("SELECT state FROM review_bridge_receipts WHERE idempotency_key='original'").first()).state,'uncertain');assert.equal(calls,0);
 const rejected=await invoke({...env,REVIEW_HUB:{fetch:async()=>new Response('private raw detail',{status:401})}});assert.deepEqual(rejected.checks.authorization,{stage:'http_rejected',status:401});assert.ok(!JSON.stringify(rejected).includes('private raw detail'));
 const broken=await invoke({...env,REVIEW_HUB:{fetch:async()=>{throw Error('secret PII');}}});assert.equal(broken.checks.authorization.stage,'transport_failed');assert.ok(!JSON.stringify(broken).includes('secret PII'));
 const invalid=await invoke({...env,REVIEW_HUB_ORIGIN:'http://invalid.test'});assert.equal(invalid.checks.origin,'invalid');
 }finally{global.fetch=old;await f.close();}
});
test('Actual workerd supports signed bridge Request construction without following redirects',async()=>{
 const {Miniflare}=require('miniflare');const source=read('workers/orders-api-review-bridge.mjs').replace(/\bexport /g,'');
 const mf=new Miniflare({modules:true,compatibilityDate:'2025-01-01',script:source+`\nexport default {async fetch(){const req=await signedRequest('https://example.test/api/internal/review-delivery-authorize','mock-secret',{});return Response.json({redirect:req.redirect,signature:req.headers.has('X-Bridge-Signature')});}};`,outboundService:()=>{throw Error('No outbound allowed');}});
 try{const response=await mf.dispatchFetch('https://local.test');assert.equal(response.status,200);assert.deepEqual(await response.json(),{redirect:'manual',signature:true});}finally{await mf.dispose();}
});
