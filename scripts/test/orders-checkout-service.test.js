'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{createWorker}=require('../audit-route-rendering.cjs');
test('server-priced checkout stores SKU lines before returning secret; verified event preserves them',async()=>{
 const mf=createWorker(undefined,{d1Databases:['ORDERS_DB']});try{
  const db=await mf.getD1Database('ORDERS_DB');for(const sql of fs.readFileSync('migrations/0047_orders_atomic.sql','utf8').split(';').map(s=>s.replace(/^--.*$/gm,'').trim()).filter(Boolean))await db.prepare(sql).run();
  const service=await import('../../workers/orders-checkout-service.mjs'),store=await import('../../workers/orders-atomic-store.mjs');
  const catalog=[{id:'123',slug:'fixture',name:'Fixture',brand:'Brand',price:20}],body={orderId:'PR-fixture',items:[{id:'123',quantity:2,price:0.01}],total:60};
  let call;const result=await service.prepareStripeOrder({db,body,catalog,createIntent:async x=>(call=x,{id:'pi_Example',client_secret:'pi_Example_secret_example'})});
  assert.equal(call.amountCents,6000);assert.equal(result.totalCents,6000);const before=await store.getOrder(db,body.orderId);assert.equal(before.order.items[0].id,'123');assert.equal(before.order.items[0].price,30);assert.equal(before.order.status,'pending');
  const event={type:'payment_intent.succeeded',data:{object:{id:'pi_Example',status:'succeeded',currency:'usd',amount:6000,amount_received:6000,metadata:{orderId:body.orderId},receipt_email:'buyer@example.invalid',shipping:{name:'Test Buyer',address:{line1:'1 Test',city:'Test',state:'NY',postal_code:'10000',country:'US'}}}}};
  const paid=await service.applyVerifiedStripeEvent({db,event});assert.equal(paid.order.status,'paid');assert.equal(paid.order.items[0].id,'123');assert.equal(paid.order.customer.name,'Test Buyer');assert.equal(paid.order.shippingAddress.line1,'1 Test');
  await assert.rejects(()=>service.applyVerifiedStripeEvent({db,event:{...event,data:{object:{...event.data.object,amount_received:1}}}}));
 }finally{await mf.dispose();}
});
test('failed storage or unvalidated promo never returns a client secret',async()=>{
 const service=await import('../../workers/orders-checkout-service.mjs'),body={orderId:'PR-fixture',items:[{id:'123',quantity:1}],total:37.95},catalog=[{id:'123',slug:'fixture',price:20}];let calls=0;
 await assert.rejects(()=>service.prepareStripeOrder({db:null,body,catalog,createIntent:async()=>{calls++;return {id:'pi_Test',client_secret:'pi_Test_secret_123'};}}));assert.equal(calls,1);
 await assert.rejects(()=>service.prepareStripeOrder({db:null,body:{...body,promo:'UNTRUSTED'},catalog,createIntent:async()=>{calls++;}}));assert.equal(calls,1);
});
test('retry after database failure uses the same order identity and returns no secret early',async()=>{
 const mf=createWorker(undefined,{d1Databases:['ORDERS_DB']});try{
  const db=await mf.getD1Database('ORDERS_DB');for(const sql of fs.readFileSync('migrations/0047_orders_atomic.sql','utf8').split(';').map(s=>s.replace(/^--.*$/gm,'').trim()).filter(Boolean))await db.prepare(sql).run();
  const {prepareStripeOrder}=await import('../../workers/orders-checkout-service.mjs');const request={body:{orderId:'PR-retry',items:[{id:'123',quantity:1}],total:37.95},catalog:[{id:'123',slug:'fixture',price:20}]};let calls=[];
  const createIntent=async input=>(calls.push(input),{id:'pi_Retry',client_secret:'pi_Retry_secret_test'});
  await assert.rejects(()=>prepareStripeOrder({...request,db:{prepare(){throw Error('database unavailable');}},createIntent}));
  const result=await prepareStripeOrder({...request,db,createIntent});assert.equal(result.clientSecret,'pi_Retry_secret_test');assert.deepEqual(calls[0],calls[1]);
 }finally{await mf.dispose();}
});
test('a changed displayed total stops checkout before contacting the provider',async()=>{
 const {prepareStripeOrder}=await import('../../workers/orders-checkout-service.mjs');let calls=0;
 await assert.rejects(()=>prepareStripeOrder({db:null,body:{orderId:'PR-price-change',items:[{id:'123',quantity:1}],total:0.01},catalog:[{id:'123',slug:'fixture',price:20}],createIntent:async()=>{calls++;}}),/refresh checkout/);assert.equal(calls,0);
});
