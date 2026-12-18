'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{createWorker}=require('../audit-route-rendering.cjs');
test('verified order queues exactly once and dispatcher never retries ambiguous sends',async()=>{
 const mf=createWorker(undefined,{d1Databases:['ORDERS_DB']});try{
  const db=await mf.getD1Database('ORDERS_DB');for(const sql of fs.readFileSync('migrations/0047_orders_atomic.sql','utf8').split(';').map(s=>s.replace(/^--.*$/gm,'').trim()).filter(Boolean))await db.prepare(sql).run();
  const store=await import('../../workers/orders-atomic-store.mjs'),{dispatchConfirmation}=await import('../../workers/orders-notification-outbox.mjs');const id='PR-email';
  await store.createPending(db,{orderId:id,intentId:'pi_Email',amountCents:5000,items:[{id:'123',name:'<Fixture>',quantity:1}]});
  const payment={orderId:id,intentId:'pi_Email',amountCents:5000,currency:'usd',status:'succeeded',customer:{email:'fixture@example.invalid'}};
  await store.confirmPaid(db,payment);await store.confirmPaid(db,payment);
  assert.equal((await db.prepare('SELECT count(*) count FROM atomic_order_notifications').first()).count,1);
  let calls=0;const send=async(message,opts)=>{calls++;assert.match(message.html,/&lt;Fixture&gt;/);assert.equal(opts.idempotencyKey,'order-confirmation:'+id);return {provider_id:'mock-receipt'};};
  const r=await Promise.all([dispatchConfirmation(db,id,{send}),dispatchConfirmation(db,id,{send})]);assert.equal(r.filter(x=>x.state==='sent').length,1);assert.equal(calls,1);
  const id2='PR-uncertain';await store.createPending(db,{orderId:id2,intentId:'pi_Uncertain',amountCents:5000,items:[{id:'1',name:'fixture',quantity:1}]});await store.confirmPaid(db,{...payment,orderId:id2,intentId:'pi_Uncertain'});
  assert.equal((await dispatchConfirmation(db,id2,{send:async()=>{throw Error('timeout');}})).state,'uncertain');assert.equal((await dispatchConfirmation(db,id2,{send})).state,'not-queued');assert.equal(calls,1);
 }finally{await mf.dispose();}
});
