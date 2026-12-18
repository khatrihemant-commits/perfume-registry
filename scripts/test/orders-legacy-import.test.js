'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{createWorker}=require('../audit-route-rendering.cjs');
test('legacy import defaults to dry-run, is non-destructive and never claims verification',async()=>{
 const mf=createWorker(undefined,{d1Databases:['ORDERS_DB']});try{
  const db=await mf.getD1Database('ORDERS_DB');for(const sql of fs.readFileSync('migrations/0047_orders_atomic.sql','utf8').split(';').map(s=>s.replace(/^--.*$/gm,'').trim()).filter(Boolean))await db.prepare(sql).run();
  const {importLegacyOrders,listLegacyOrders}=await import('../../workers/orders-legacy-import.mjs'),orders=[{orderId:'PR-historical',status:'paid',items:[]}];
  assert.equal((await importLegacyOrders(db,orders)).newRecords,1);assert.equal((await listLegacyOrders(db)).orders.length,0);
  await importLegacyOrders(db,orders,{dryRun:false});const page=await listLegacyOrders(db);assert.equal(page.orders[0].paymentVerification,'not-verified');assert.deepEqual(page.orders[0].order.items,[]);
  assert.equal((await importLegacyOrders(db,orders,{dryRun:false})).newRecords,0);await assert.rejects(()=>importLegacyOrders(db,[{...orders[0],total:1}],{dryRun:false}));await assert.rejects(()=>importLegacyOrders(db,[orders[0],orders[0]],{dryRun:false}));
 }finally{await mf.dispose();}
});
