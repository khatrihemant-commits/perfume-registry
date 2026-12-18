'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{createWorker}=require('../audit-route-rendering.cjs');
test('isolated route composes server pricing, signature checks, storage, and admin authorization',async()=>{
 const mf=createWorker(undefined,{d1Databases:['ORDERS_DB']});try{
  const db=await mf.getD1Database('ORDERS_DB');for(const sql of fs.readFileSync('migrations/0047_orders_atomic.sql','utf8').split(';').map(s=>s.replace(/^--.*$/gm,'').trim()).filter(Boolean))await db.prepare(sql).run();
  const {createOrdersSecureApi}=await import('../../workers/orders-secure-api.mjs');let amount;
  const api=createOrdersSecureApi({providerFetch:async(url,opts)=>{const p=new URLSearchParams(opts.body);amount=Number(p.get('amount'));return Response.json({id:'pi_Test',client_secret:'pi_Test_secret_mock',amount,currency:'usd',metadata:{orderId:p.get('metadata[orderId]')}});}});
  const env={ORDERS_DB:db,ORDERS_ADMIN_PASSWORD:'fixture-admin',STRIPE_SECRET_KEY:'fixture-stripe',STRIPE_WEBHOOK_SECRET:'fixture-webhook',CATALOG_SERVICE:{fetch:async()=>Response.json([{id:'123',slug:'fixture',price:20}])}};
  const req=(path,options)=>new Request('https://orders.invalid'+path,options);
  let res=await api.fetch(req('/checkout/stripe',{method:'POST',body:JSON.stringify({orderId:'PR-test',items:[{id:'123',quantity:2,price:0.01}],total:60})}),env);assert.equal(res.status,200);assert.equal(amount,6000);
  assert.equal((await api.fetch(req('/admin/order?id=PR-test'),env)).status,401);
  const raw=JSON.stringify({type:'payment_intent.succeeded',data:{object:{id:'pi_Test',status:'succeeded',currency:'usd',amount:6000,amount_received:6000,metadata:{orderId:'PR-test'}}}}),t=Math.floor(Date.now()/1000),sig=crypto.createHmac('sha256',env.STRIPE_WEBHOOK_SECRET).update(t+'.'+raw).digest('hex');
  res=await api.fetch(req('/stripe-webhook',{method:'POST',headers:{'Stripe-Signature':`t=${t},v1=${'0'.repeat(64)}`},body:raw}),env);assert.equal(res.status,400);
  res=await api.fetch(req('/stripe-webhook',{method:'POST',headers:{'Stripe-Signature':`t=${t},v1=${sig}`},body:raw}),env);assert.equal(res.status,200);
  res=await api.fetch(req('/admin/order?id=PR-test',{headers:{'X-Admin-Password':'fixture-admin'}}),env);const data=await res.json();assert.equal(data.order.status,'paid');assert.equal(data.order.items[0].id,'123');assert.equal(data.order.items[0].price,30);
  assert.equal((await api.fetch(req('/admin/orders'),env)).status,401);const listing=await api.fetch(req('/admin/orders',{headers:{'X-Admin-Password':'fixture-admin'}}),env);const page=await listing.json();assert.equal(page.orders.length,1);assert.equal(page.orders[0].order.items[0].id,'123');
 }finally{await mf.dispose();}
});
test('isolated PayPal routes verify payment via provider readback rather than browser claims',async()=>{
 const mf=createWorker(undefined,{d1Databases:['ORDERS_DB']});try{
  const db=await mf.getD1Database('ORDERS_DB');for(const sql of fs.readFileSync('migrations/0047_orders_atomic.sql','utf8').split(';').map(s=>s.replace(/^--.*$/gm,'').trim()).filter(Boolean))await db.prepare(sql).run();
  const {createOrdersSecureApi}=await import('../../workers/orders-secure-api.mjs');let providerCalls=[];
  const paypalOrder={id:'PAYPAL12345',status:'COMPLETED',purchase_units:[{invoice_id:'PR-paypal',payments:{captures:[{id:'CAPTURE123',status:'COMPLETED',amount:{currency_code:'USD',value:'60.00'}}]}}]};
  const api=createOrdersSecureApi({providerFetch:async(url,opts)=>{providerCalls.push(url);if(url.endsWith('/oauth2/token'))return Response.json({access_token:'test-token'});if(opts.method==='POST')return Response.json({id:JSON.parse(opts.body).purchase_units[0].invoice_id==='PR-promo'?'PAYPAL67890':'PAYPAL12345'});return Response.json(paypalOrder);}});
  const env={ORDERS_DB:db,ORDERS_ADMIN_PASSWORD:'fixture',PAYPAL_CLIENT_ID:'fixture',PAYPAL_CLIENT_SECRET:'fixture',PAYPAL_MODE:'sandbox',CATALOG_SERVICE:{fetch:async()=>Response.json([{id:'123',slug:'fixture',price:20}])}};
  const req=(path,body)=>new Request('https://orders.invalid'+path,{method:'POST',body:JSON.stringify(body)});
  let response=await api.fetch(req('/checkout/paypal',{orderId:'PR-paypal',items:[{id:'123',quantity:2,price:0.01}],total:60}),env);assert.equal(response.status,200);assert.equal((await response.json()).totalCents,6000);
  response=await api.fetch(req('/checkout/paypal/verify',{paypalOrderId:'PAYPAL12345',status:'paid',total:0.01}),env);assert.equal(response.status,200);assert.ok(providerCalls.some(url=>url.endsWith('/PAYPAL12345')));
  const {getOrder}=await import('../../workers/orders-atomic-store.mjs');const order=await getOrder(db,'PR-paypal');assert.equal(order.order.status,'paid');assert.equal(order.order.items[0].id,'123');
  response=await api.fetch(req('/checkout/paypal',{orderId:'PR-promo',items:[{id:'123',quantity:1}],total:37.95,promo:'INVALID'}),env);assert.equal(response.status,400);
  response=await api.fetch(req('/checkout/paypal',{orderId:'PR-promo',items:[{id:'123',quantity:1}],total:34.95,promo:{code:'WELCOME10',value:99}}),env);assert.equal(response.status,200);assert.equal((await response.json()).totalCents,3495);
 }finally{await mf.dispose();}
});
