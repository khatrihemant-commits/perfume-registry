'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const input=`
function json(data,status=200){return Response.json(data,{status});}
function safeParseJSON(s,f=null){try{return JSON.parse(s)||f;}catch{return f;}}
const stripeWebhookGuard=async()=>null;
const OrdersReviewIntegration={scheduleVerifiedStripe(){}};
async function fetchAllOrders(store){return JSON.parse(await store.get('index:orders')||'[]');}
function normalizeOrder(o){return o;}
async function handleStripeWebhook(request, env, store, ctx) {
 const signatureFailure=await stripeWebhookGuard(request,env);if(signatureFailure)return signatureFailure;
 try {const body=await request.json();if(body.type==='payment_intent.succeeded'){
 const intent=body.data.object;const orderId=intent.metadata.orderId;
      const amountTotal = (intent.amount / 100);
      const orderData = normalizeOrder({
 orderId,total:amountTotal,
        status: 'paid',
        paymentGateway: 'stripe',
        shippingAddress: intent.shipping?.address || {},
        itemsTotal: amountTotal,
        shipping: 0,
        discount: 0
 });
 const orders=await fetchAllOrders(store);const updated=[orderData,...orders.filter(o=>o.orderId!==orderId)];
 await Promise.all([store.put(\x60order:\x24{orderId}\x60,JSON.stringify(orderData)),
          store.put('index:orders', JSON.stringify(updated)),
          store.delete(\x60pending_payment:\x24{intent.id}\x60).catch(() => null)
 ]);
 }return json({received:true});} catch(err){
    return json({ received: true, notice: err.message }, 200);
 }}
async function handleCreatePaymentIntent(request, env, store) {
 const body=await request.json();const orderId=body.orderId,totalCents=Math.round(body.total*100);
 const stripeSecretKey = env.STRIPE_SECRET_KEY || 'fixture-secret';
 if (!stripeSecretKey) return json({error:'missing'},503);
 const intent={id:'pi_fixture',client_secret:'fixture_secret'};
  if (intent.error) return json({ error: intent.error.message }, 400);
  return json({ success: true, clientSecret: intent.client_secret, orderId });
}
export {handleCreatePaymentIntent,handleStripeWebhook};`;
test('checkout snapshots items before returning client secret and webhook restores them',async()=>{
 const {patch}=await import('../prepare-orders-item-recovery.mjs');const source=patch(input);assert.throws(()=>patch(source),/Already patched/);const mod=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const data=new Map(),store={put:async(k,v)=>data.set(k,v),get:async k=>data.get(k)||null,delete:async k=>data.delete(k)};
 const call=(fn,body)=>fn(new Request('https://example.test',{method:'POST',body:JSON.stringify(body)}),{STRIPE_SECRET_KEY:'fixture'},store,{});
 const cart={orderId:'PR-example',total:31,subtotal:31,shipping:0,discount:0,items:[{id:'123',name:'Sample',price:31,quantity:1}]};
 assert.equal((await call(mod.handleCreatePaymentIntent,cart)).status,200);
 const event={type:'payment_intent.succeeded',data:{object:{id:'pi_fixture',amount:3100,metadata:{orderId:cart.orderId}}}};
 assert.equal((await call(mod.handleStripeWebhook,event)).status,200);assert.equal(JSON.parse(data.get('order:PR-example')).items[0].id,'123');
 assert.ok(data.has('pending_payment:pi_fixture'));const shipped=JSON.parse(data.get('order:PR-example'));shipped.status='shipped';shipped.trackingNumber='fixture-track';shipped.shippingAddress={line1:'fixture'};data.set('index:orders',JSON.stringify([shipped]));assert.equal((await call(mod.handleStripeWebhook,event)).status,200);const replay=JSON.parse(data.get('order:PR-example'));assert.equal(replay.status,'shipped');assert.equal(replay.trackingNumber,'fixture-track');assert.equal(replay.shippingAddress.line1,'fixture');
 data.delete('pending_payment:pi_fixture');assert.equal((await call(mod.handleStripeWebhook,event)).status,503);assert.equal(JSON.parse(data.get('order:PR-example')).items[0].id,'123');
});
test('checkout does not return client secret if item storage fails',async()=>{
 const {patch}=await import('../prepare-orders-item-recovery.mjs');const mod=await import('data:text/javascript;base64,'+Buffer.from(patch(input)).toString('base64'));
 const store={put:async()=>{throw Error('unavailable')}};
 const r=await mod.handleCreatePaymentIntent(new Request('https://example.test',{method:'POST',body:JSON.stringify({orderId:'PR-example',total:31,subtotal:31,shipping:0,discount:0,items:[{id:'123',quantity:1,price:31}]})}),{STRIPE_SECRET_KEY:'fixture'},store,{});
 assert.equal(r.status,503);assert.equal((await r.json()).clientSecret,undefined);
});

test('patch accepts Windows line endings',async()=>{const {patch}=await import('../prepare-orders-item-recovery.mjs');assert.ok(patch(input.replace(/\n/g,'\r\n')).includes('async function savePendingStripeItems('));});
