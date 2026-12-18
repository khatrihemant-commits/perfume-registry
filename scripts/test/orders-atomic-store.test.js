'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{createWorker}=require('../audit-route-rendering.cjs');
test('atomic store retains items and tracking on webhook retries and rejects stale updates',async()=>{
 const mf=createWorker(undefined,{d1Databases:['ORDERS_DB']});try{
  const db=await mf.getD1Database('ORDERS_DB');for(const sql of fs.readFileSync('migrations/0047_orders_atomic.sql','utf8').split(';').map(s=>s.replace(/^--.*$/gm,'').trim()).filter(Boolean))await db.prepare(sql).run();
  const x=await import('../../workers/orders-atomic-store.mjs'),id='PR-fixture',intent='pi_fixture',items=[{id:'123',quantity:2}];
  const initial=await x.createPending(db,{orderId:id,intentId:intent,amountCents:5000,items});assert.equal(initial.version,1);await assert.rejects(()=>x.updateAdmin(db,id,initial.version,{status:'paid',trackingNumber:'',carrier:'USPS'}));
  await assert.rejects(()=>x.confirmPaid(db,{orderId:id,intentId:intent,amountCents:4999,currency:'usd',status:'succeeded'}));
  const paid=await x.confirmPaid(db,{orderId:id,intentId:intent,amountCents:5000,currency:'usd',status:'succeeded'});assert.equal(paid.order.status,'paid');
  const shipped=await x.updateAdmin(db,id,paid.version,{status:'shipped',trackingNumber:'TEST',carrier:'USPS'});
  await assert.rejects(()=>x.updateAdmin(db,id,paid.version,{status:'paid',trackingNumber:'',carrier:'USPS'}));
  const replay=await x.confirmPaid(db,{orderId:id,intentId:intent,amountCents:5000,currency:'usd',status:'succeeded'});assert.equal(replay.order.status,'shipped');assert.equal(replay.order.trackingNumber,'TEST');assert.deepEqual(replay.order.items,items);assert.equal(replay.version,shipped.version);
  const updates=await Promise.allSettled([x.updateAdmin(db,id,replay.version,{status:'shipped',trackingNumber:'A',carrier:'USPS'}),x.updateAdmin(db,id,replay.version,{status:'shipped',trackingNumber:'B',carrier:'USPS'})]);assert.equal(updates.filter(r=>r.status==='fulfilled').length,1);
  await assert.rejects(()=>x.createPending(db,{orderId:id,intentId:intent,amountCents:5000,items:[{id:'other',quantity:1}]}));
  await assert.rejects(()=>x.createPending(db,{orderId:id,intentId:intent,amountCents:5000,items,shipping:9}));
 }finally{await mf.dispose();}
});
test('order admin authentication fails closed and accepts only matching server credential',async()=>{
 const {authorizedOrdersAdmin}=await import('../../workers/orders-admin-auth.mjs');const req=value=>new Request('https://worker.test/api/orders',{headers:value?{'X-Admin-Password':value}:{}});
 assert.equal(await authorizedOrdersAdmin(req('secret'),{}),false);assert.equal(await authorizedOrdersAdmin(req(),{ORDERS_ADMIN_PASSWORD:'secret'}),false);assert.equal(await authorizedOrdersAdmin(req('wrong'),{ORDERS_ADMIN_PASSWORD:'secret'}),false);assert.equal(await authorizedOrdersAdmin(req('secret'),{ORDERS_ADMIN_PASSWORD:'secret'}),true);
});
