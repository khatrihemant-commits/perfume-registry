'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {assertRestored}=require('../lib/merged-spanish-adapter-boundary.cjs');
const pin=require('../data/merged-spanish-adapter-boundary.json');
const root=path.resolve(__dirname,'../..'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
test('merged adapter stages are exact and preserve the original branch pins',()=>{
 let source=fs.readFileSync(path.join(root,'scripts/seo-ssr/spanish-seo-adapter.js'),'utf8');
 for(const [stage,expected] of Object.entries(pin.stages)){
  const block=fs.readFileSync(path.join(root,'scripts/data',stage+'-adapter-block.txt'),'utf8');
  const original=require('../data/'+stage+'-adapter-boundary.json');
  assert.equal(sha(block),original.blockSHA256,stage);assert.equal(source.split(block).length,2,stage);
  source=source.replace(block,'');assert.equal(sha(source),expected,stage);
  assert.doesNotThrow(()=>assertRestored(stage,expected,original.beforeSHA256));
  assert.doesNotThrow(()=>assertRestored(stage,original.beforeSHA256,original.beforeSHA256));
  assert.throws(()=>assertRestored(stage,sha(source+'\n// unreviewed'),original.beforeSHA256));
 }
 assert.throws(()=>assertRestored('unknown','x','x'));
});
