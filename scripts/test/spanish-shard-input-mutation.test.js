'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),guard=require('../lib/spanish-shard-retention.cjs'),workflow=require('../lib/workflow-retention-boundary.cjs'),retention=require('../../deliverables/buyer-roadmap-pairs-61-65/retention.json'),catalog=require('../../products.json'),translations=require('../../assets/spanish-catalog-progress.json');
test('record-level verification does not reuse cached product projections after catalog or translation changes',()=>{
 const name='00.json',file='assets/spanish-seo/'+name,h=workflow.expected(file,retention.sourcePins[file]),bytes=fs.readFileSync(file),data=JSON.parse(bytes),key=Object.keys(data).find(k=>k.startsWith('/products/')),product=catalog.find(p=>String(p.id)===String(data[key].schema.sku)),translation=translations.products[product.id];assert.ok(product&&translation);assert.ok(guard.verifyRecords('source',name,h,bytes));
 const price=product.price;try{product.price=price+100;assert.throws(()=>guard.verifyRecords('source',name,h,bytes),/current catalog projection/);}finally{product.price=price;}
 const sourceHash=translation.source_hash;try{translation.source_hash='0'.repeat(64);assert.throws(()=>guard.verifyRecords('source',name,h,bytes),/Missing or stale translation/);}finally{translation.source_hash=sourceHash;}
});
