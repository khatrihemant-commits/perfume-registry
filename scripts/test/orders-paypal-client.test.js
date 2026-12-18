'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('PayPal client uses explicit environment, provider idempotency and authenticated readback',async()=>{
 const {createPayPalClient}=await import('../../workers/orders-paypal-client.mjs');let calls=[];
 const fetcher=async(url,opts)=>{calls.push({url,opts});if(url.endsWith('/oauth2/token'))return Response.json({access_token:'test-token'});return Response.json({id:'PAYPAL12345'});};
 const client=createPayPalClient({clientId:'test-id',clientSecret:'test-secret',mode:'sandbox',fetcher});
 await client.createOrder({orderId:'PR-test',totalCents:6000});await client.getOrder('PAYPAL12345');
 const create=calls.find(c=>c.url.endsWith('/v2/checkout/orders'));assert.match(create.url,/sandbox/);assert.equal(create.opts.headers['PayPal-Request-Id'],'pr-order-PR-test');assert.equal(JSON.parse(create.opts.body).purchase_units[0].amount.value,'60.00');assert.ok(calls.at(-1).url.endsWith('/PAYPAL12345'));
 await assert.rejects(()=>client.getOrder('../bad'));assert.throws(()=>createPayPalClient({clientId:'x',clientSecret:'y',mode:'unknown',fetcher}));
});
