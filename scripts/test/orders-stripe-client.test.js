'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('Stripe intent requests use stable idempotency, verified amount and no secret leakage',async()=>{
 const {createStripeIntentClient}=await import('../../workers/orders-stripe-client.mjs');let calls=[];
 const client=createStripeIntentClient({secretKey:'fixture-only',fetcher:async(url,opts)=>{calls.push({url,opts});const p=new URLSearchParams(opts.body);return Response.json({id:'pi_Test',client_secret:'pi_Test_secret_test',amount:Number(p.get('amount')),currency:p.get('currency'),metadata:{orderId:p.get('metadata[orderId]')}});}});
 const request={orderId:'PR-test',amountCents:5000,currency:'usd'};await client(request);await client(request);
 assert.equal(calls[0].opts.headers['Idempotency-Key'],calls[1].opts.headers['Idempotency-Key']);assert.equal(new URLSearchParams(calls[0].opts.body).get('amount'),'5000');
 const invalid=createStripeIntentClient({secretKey:'fixture-only',fetcher:async()=>Response.json({error:'private mock failure'},{status:400})});await assert.rejects(()=>invalid(request),e=>!e.message.includes('fixture-only')&&!e.message.includes('private mock failure'));
 const mismatch=createStripeIntentClient({secretKey:'fixture-only',fetcher:async()=>Response.json({id:'pi_Test',client_secret:'pi_Test_secret_test',amount:1,currency:'usd',metadata:{orderId:'PR-test'}})});await assert.rejects(()=>mismatch(request),/mismatch/);
});
