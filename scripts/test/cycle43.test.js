'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom'),{createWorker}=require('../audit-route-rendering.cjs');
const catalog=require('../../products.json'),featured=require('../../assets/featured-picks.js'),policy=require('../../assets/catalog-policy.js'),unit=require('../../assets/product-unit-value.js');
const read=p=>fs.readFileSync(require('node:path').resolve(__dirname,'../..',p),'utf8');
const bridge=()=>import('../../workers/orders-api-review-bridge.mjs');
test('Cycle43 build generates real linked Featured Picks with exact catalog retail/unit values, never claims ratings',()=>{
 const d=new JSDOM(read('public/index.html')),cards=d.window.document.querySelectorAll('#featuredScroll .featured-card');assert.equal(cards.length,11);
 for(const card of cards){const p=catalog.find(p=>p.slug===card.dataset.slug);assert.ok(p);assert.equal(card.querySelector('a').getAttribute('href'),'/products/'+p.slug);assert.equal(card.querySelector('img').src,policy.productImage(p));assert.equal(card.querySelector('.price').textContent,'USD '+policy.retailPrice(p.price).toFixed(2));assert.ok(card.querySelector('h3').textContent.includes(p.name));assert.ok(!card.querySelector('.p-rating'));if(unit.facts(p,policy.retailPrice(p.price)))assert.ok(card.innerHTML.includes('Price per listed ounce'));}d.window.close();
});
test('Cycle43 local Worker EN and ES initial HTML exposes visible catalog cards and bilingual links before JS',async()=>{
 const worker=createWorker();try{for(const es of [false,true]){const r=await worker.dispatchFetch('https://www.perfumeregistry.com'+(es?'/es':'/'));assert.equal(r.status,200);const d=new JSDOM(await r.text()),doc=d.window.document,rail=doc.querySelector(es?'#spanishSeoContent #featuredSsrScroll':'#featuredScroll');assert.ok(rail);assert.equal(rail.querySelectorAll('.featured-card').length,11);for(const card of rail.children){assert.match(card.querySelector('a').getAttribute('href'),es?/^\/es\/productos\//:/^\/products\//);assert.ok(card.querySelector('img'));assert.notEqual(card.querySelector('.price').textContent,'USD NaN');}assert.equal(doc.documentElement.lang,es?'es':'en');d.window.close();}}finally{await worker.dispose();}
});
test('Cycle43 home hydration retains fallback on empty/failed catalog, refreshes valid EN/ES cards without double markup or double pricing',()=>{
 const d=new JSDOM(read('index.html'),{url:'https://www.perfumeregistry.com',runScripts:'outside-only'}),w=d.window;try{w.setInterval=()=>0;w.fetch=async()=>{throw Error('secondary request failed');};for(const f of ['config','catalog-policy','core','product-unit-value','featured-picks','view'])w.eval(read('assets/'+f+'.js'));
 const rail=w.document.getElementById('featuredScroll'),original=rail.innerHTML;w.state.all=[];w.renderHome();assert.equal(rail.innerHTML,original);
 w.catalogLoaded=true;for(const es of [false,true,false]){w.document.documentElement.lang=es?'es':'en';w.state.all=featured.select(catalog).map(p=>({...p,price:policy.retailPrice(p.price)}));w.renderHome();w.renderHome();assert.equal(rail.children.length,11);assert.match(rail.querySelector('a').getAttribute('href'),es?/^\/es\/productos\//:/^\/products\//);const p=w.state.all[0];assert.equal(rail.querySelector('.price').textContent,'USD '+p.price.toFixed(2));}
 const current=rail.innerHTML;w.state.all=[{name:'bad',price:NaN}];w.renderHome();assert.equal(rail.innerHTML,current);
 }finally{d.window.close();}
});
test('Cycle43 bridge wrapper preserves every existing route response/status and only matches exact normalized invitation pathname',async()=>{
 const {withReviewBridge}=await bridge(),calls=[],original={scheduled(){},fetch:async req=>{calls.push(req.url);return new Response('original-shape',{status:202,headers:{'X-Original':'yes'}});}},wrapped=withReviewBridge(original);
 assert.equal(wrapped.scheduled,original.scheduled);
 for(const path of ['/create-payment-intent','/stripe-webhook','/orders','/newsletter','/vouchers','/shorts-queue','/debug','/api/orders','/api/newsletter','/foo/api/review-invites','/api/review-invites-extra']){const r=await wrapped.fetch(new Request('https://orders.test'+path),{},{});assert.equal(r.status,202);assert.equal(await r.text(),'original-shape');assert.equal(r.headers.get('X-Original'),'yes');}
 assert.equal(calls.length,11);assert.equal((await wrapped.fetch(new Request('https://orders.test/api/review-invites///'),{},{})).status,405);
});
test('Cycle43 signed forwarding is background/failure isolated, rejects unsafe origins, gates consent and signs exact Cycle42 bytes',async()=>{
 const {enqueueBridge}=await bridge(),jobs=[],ctx={waitUntil:p=>jobs.push(p)},env={REVIEW_BRIDGE_ENABLED:'true',REVIEW_BRIDGE_SECRET:'local-only',REVIEW_HUB_ORIGIN:'https://www.perfumeregistry.com'},results=[],requests=[];
 const f=async req=>{requests.push(req);return new Response('{}');};const opts={fetcher:f,onResult:r=>results.push(r)};
 assert.equal(enqueueBridge(ctx,{},'newsletter',{},opts),false);
 assert.equal(enqueueBridge(ctx,env,'newsletter',{email:'test@example.test',consent:true},opts),true);assert.equal(results.length,0);await Promise.all(jobs.splice(0));assert.equal(results[0].ok,true);
 const req=requests[0],raw=await req.text(),ts=req.headers.get('X-Bridge-Timestamp');assert.equal(new URL(req.url).pathname,'/api/internal/newsletter-subscribe');assert.equal(req.headers.get('X-Bridge-Signature'),require('node:crypto').createHmac('sha256',env.REVIEW_BRIDGE_SECRET).update(ts+'\n/api/internal/newsletter-subscribe\n'+raw).digest('hex'));assert.equal(req.redirect,'manual');
 for(const [kind,payload,change] of [['order',{verified:false,status:'completed'},{}],['newsletter',{consent:false},{}],['newsletter',{consent:true},{REVIEW_HUB_ORIGIN:'http://unsafe.test'}]]){enqueueBridge(ctx,{...env,...change},kind,payload,opts);await Promise.all(jobs.splice(0));assert.equal(results.at(-1).ok,false);}assert.equal(requests.length,1);
 enqueueBridge(ctx,env,'newsletter',{consent:true},{fetcher:async()=>{throw Error('KV/Resend/network');},onResult:()=>{throw Error('outbox unavailable');}});await Promise.all(jobs);
});
test('Cycle43 invitation handler authenticates exact raw body, gates AFS independently and passes actual BCC/receipt without moderation',async()=>{
 const {signedRequest,withReviewBridge}=await bridge(),env={ENVIRONMENT:'production',REVIEW_BRIDGE_ENABLED:'true',REVIEW_EMAIL_ENABLED:'true',REVIEW_BRIDGE_SECRET:'local-only',TRUSTPILOT_AFS_ENABLED:'true'},deliveries=[];
 const wrapped=withReviewBridge({fetch:()=>new Response('original')},{deliverOnce:async p=>{deliveries.push(p);return {provider_id:'mock-accepted'};}});
 const p={order_id:'order-1',kind:'local',lease:'lease-1',to:'buyer@example.test',html:'<p>Share any opinion</p>',subject:'Share your experience',idempotency_key:'review-v1:local:order-1'};
 async function request(payload,changes={}){const r=await signedRequest('https://orders.test/api/review-invites',env.REVIEW_BRIDGE_SECRET,payload);r.headers.set('Idempotency-Key',payload.idempotency_key);for(const [k,v]of Object.entries(changes))r.headers.set(k,v);return r;}
 assert.equal((await wrapped.fetch(await request(p,{'X-Bridge-Signature':'0'.repeat(64)}),env,{})).status,401);
 let r=await wrapped.fetch(await request(p),env,{});assert.equal(r.status,200);assert.deepEqual(await r.json(),{provider_id:'mock-accepted'});
 const tp={...p,kind:'trustpilot',idempotency_key:'review-v1:trustpilot:order-1',bcc:'perfumeregistry.com+b575745ed8@invite.trustpilot.com',trustpilot:{recipientEmail:p.to,recipientName:'Buyer',referenceId:p.order_id}};tp.html+='<script type="application/json+trustpilot">'+JSON.stringify(tp.trustpilot)+'</script>';
 assert.equal((await wrapped.fetch(await request(tp),{...env,TRUSTPILOT_AFS_ENABLED:'false'},{})).status,503);
 assert.equal((await wrapped.fetch(await request(tp),env,{})).status,200);assert.equal(deliveries.at(-1).bcc,tp.bcc);assert.ok(!JSON.stringify(deliveries).includes('approved'));
 assert.equal((await wrapped.fetch(await request({...tp,html:'missing script'}),env,{})).status,400);
 assert.equal((await wrapped.fetch(await request(p),{...env,REVIEW_EMAIL_ENABLED:'false'},{})).status,503);
 const fail=withReviewBridge({},{deliverOnce:async()=>{throw Error('sender failure');}});assert.equal((await fail.fetch(await request(p),env,{})).status,502);
});
test('Cycle43 durable sender deduplicates concurrent requests and retains uncertain attempts; quota/opt-out fails closed',async()=>{
 const {durableDelivery}=await bridge(),mf=createWorker(undefined,{d1Databases:['REVIEW_BRIDGE_DB']});try{const db=await mf.getD1Database('REVIEW_BRIDGE_DB');await db.prepare(read('migrations/0043_orders_api_review_receipts.sql').replace(/^--.*$/gm,'').trim()).run();let sends=0;
 const deliver=durableDelivery({authorizeAndReserve:async()=>true,send:async message=>{sends++;assert.equal(message.bcc,'test@invite.trustpilot.com');return {provider_id:'mock-receipt'};}}),payload={order_id:'one',kind:'trustpilot',to:'a@example.test',bcc:'test@invite.trustpilot.com',html:'script',subject:'neutral'},context={signal:new AbortController().signal,idempotencyKey:'review-v1:trustpilot:one'},env={REVIEW_BRIDGE_DB:db};
 const results=await Promise.allSettled([deliver(payload,env,context),deliver(payload,env,context)]);assert.ok(results.some(r=>r.status==='fulfilled'));assert.equal(sends,1);assert.equal((await deliver(payload,env,context)).provider_id,'mock-receipt');assert.equal(sends,1);
 const uncertain=durableDelivery({authorizeAndReserve:async()=>true,send:async()=>{sends++;throw Error('unknown provider state');}}),other={...context,idempotencyKey:'review-v1:trustpilot:two'};await assert.rejects(uncertain({...payload,order_id:'two'},env,other));await assert.rejects(uncertain({...payload,order_id:'two'},env,other));assert.equal(sends,2);
 const suppressed=durableDelivery({authorizeAndReserve:async()=>false,send:async()=>{throw Error('must not send');}});await assert.rejects(suppressed(payload,env,{...context,idempotencyKey:'suppressed'}));assert.equal((await db.prepare("SELECT state FROM review_bridge_receipts WHERE idempotency_key='suppressed'").first()).state,'suppressed');
 }finally{await mf.dispose();}
});
test('Cycle43 adapter forwarding reaches the real local Cycle42 handler with verified order/newsletter contracts',async()=>{
 const {enqueueBridge}=await bridge(),jobs=[],mf=createWorker(undefined,{d1Databases:['CONTACTS_DB'],bindings:{CONTACTS_ENABLED:'true',REVIEW_TOKEN_SECRET:'local-token',REVIEW_BRIDGE_SECRET:'local-shared'}});
 try{const db=await mf.getD1Database('CONTACTS_DB');for(const sql of read('migrations/0042_contacts_reviews.sql').split(';').filter(s=>s.trim()))await db.prepare(sql).run();
 const results=[],env={REVIEW_BRIDGE_ENABLED:'true',REVIEW_BRIDGE_SECRET:'local-shared',REVIEW_HUB:{fetch:async req=>mf.dispatchFetch(req.url,{method:req.method,headers:Object.fromEntries(req.headers),body:await req.text(),redirect:'manual'})}},ctx={waitUntil:p=>jobs.push(p)};
 const payload={order_id:'adapter-order',customer_email:'BRIDGE@example.test',customer_name:'Buyer',locale:'es',status:'completed',verified:true,completed_at:'2026-11-01T00:00:00Z',product_slugs:[featured.select(catalog)[0].slug]};
 for(let i=0;i<2;i++){enqueueBridge(ctx,env,'order',payload,{onResult:r=>results.push(r)});await Promise.all(jobs.splice(0));}
 enqueueBridge(ctx,env,'newsletter',{email:'bridge@example.test',consent:true,locale:'es'},{onResult:r=>results.push(r)});await Promise.all(jobs.splice(0));assert.ok(results.every(r=>r.ok),JSON.stringify(results));
 const row=await db.prepare("SELECT * FROM subscribers WHERE email='bridge@example.test'").first();assert.equal(row.order_count,1);assert.equal(row.subscribed,1);assert.equal(row.locale,'es');const outbox=await db.prepare("SELECT * FROM review_outbox WHERE order_id='adapter-order'").all();assert.deepEqual(outbox.results.map(r=>r.kind).sort(),['local','trustpilot']);
 }finally{await mf.dispose();}
});
test('Cycle43 never-resolving bridge fetch times out without rejecting its background task or replacing a checkout response',async()=>{
 const {enqueueBridge}=await bridge(),jobs=[],results=[];let signal;
 const response=new Response('{"existing":true}',{status:201});
 enqueueBridge({waitUntil:p=>jobs.push(p)},{REVIEW_BRIDGE_ENABLED:'true',REVIEW_BRIDGE_SECRET:'local-only'},'newsletter',{consent:true},{fetcher:req=>{signal=req.signal;return new Promise(()=>{});},onResult:r=>results.push(r)});
 assert.equal(response.status,201);assert.equal(await response.text(),'{"existing":true}');await Promise.all(jobs);assert.equal(signal.aborted,true);assert.equal(results[0].ok,false);
});
