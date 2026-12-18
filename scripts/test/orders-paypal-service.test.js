'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{createWorker}=require('../audit-route-rendering.cjs');
test('PayPal server-priced cart persists before approval and provider-verified capture preserves SKU',async()=>{
 const mf=createWorker(undefined,{d1Databases:['ORDERS_DB']});try{
  const db=await mf.getD1Database('ORDERS_DB');for(const sql of fs.readFileSync('migrations/0047_orders_atomic.sql','utf8').split(';').map(s=>s.replace(/^--.*$/gm,'').trim()).filter(Boolean))await db.prepare(sql).run();
  const x=await import('../../workers/orders-checkout-service.mjs');const cart={body:{orderId:'PR-paypal',items:[{id:'123',quantity:2,price:0.01}],total:60},catalog:[{id:'123',slug:'fixture',price:20}],createOrder:async args=>{assert.equal(args.totalCents,6000);return {id:'PAYPAL12345'};}};
  const pending=await x.preparePayPalOrder({db,...cart});assert.equal(pending.totalCents,6000);
  const order={id:'PAYPAL12345',status:'COMPLETED',payer:{email_address:'buyer@example.invalid'},purchase_units:[{invoice_id:'PR-paypal',shipping:{name:{full_name:'Test Buyer'},address:{address_line_1:'1 Test',country_code:'US'}},payments:{captures:[{id:'CAPTURE123',status:'COMPLETED',amount:{currency_code:'USD',value:'60.00'}}]}}]};
  const paid=await x.applyVerifiedPayPalOrder({db,providerOrder:order});assert.equal(paid.order.status,'paid');assert.equal(paid.order.items[0].id,'123');assert.equal(paid.order.shippingAddress.line1,'1 Test');
  const mismatch=structuredClone(order);mismatch.purchase_units[0].payments.captures[0].amount.value='1.00';await assert.rejects(()=>x.applyVerifiedPayPalOrder({db,providerOrder:mismatch}));
  const incomplete=structuredClone(order);incomplete.status='APPROVED';await assert.rejects(()=>x.applyVerifiedPayPalOrder({db,providerOrder:incomplete}));
 }finally{await mf.dispose();}
});
