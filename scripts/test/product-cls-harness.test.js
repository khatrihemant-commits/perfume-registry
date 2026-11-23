'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {cls,waitForInitialProduct,releaseCatalogForAudit}=require('../audit-product-cls.cjs');
test('CLS audit waits for visible SSR identity before releasing catalog with a real search focus',async()=>{
 const calls=[];
 const page={async waitForFunction(predicate,name){calls.push({kind:'wait',predicate:predicate.toString(),name});},locator(selector){assert.ok(['#searchToggle','#navSearchInput'].includes(selector));return {async click(){assert.equal(selector,'#searchToggle');calls.push({kind:'click'});},async waitFor(options){assert.deepEqual(options,{state:'visible'});calls.push({kind:'visible'});},async focus(){calls.push({kind:'focus'});}};}};
 await waitForInitialProduct(page,'Fragluxe');
 assert.equal(calls.length,1);assert.match(calls[0].predicate,/getBoundingClientRect/);assert.doesNotMatch(calls[0].predicate,/catalogLoaded/);assert.equal(calls[0].name,'Fragluxe');
 await releaseCatalogForAudit(page,'Fragluxe');assert.deepEqual(calls.map(c=>c.kind),['wait','click','visible','focus','wait']);assert.match(calls[4].predicate,/catalogLoaded/);
});
test('CLS session-window calculation retains the 0.1 gate and checks idle and interaction phases',()=>{
 assert.equal(cls([]),0);assert.equal(cls([{time:100,value:0.06},{time:900,value:0.06}]),0.12);
 assert.equal(cls([{time:100,value:0.06},{time:1200,value:0.06}]),0.06);
 const source=fs.readFileSync(path.resolve(__dirname,'../audit-product-cls.cjs'),'utf8');
 assert.match(source,/r\.initialCls>0\.1\|\|r\.cls>0\.1/);assert.match(source,/catalogRequests\.length\|\|initial\.catalogLoaded/);assert.match(source,/catalogRequests\.length!==1/);
});
test('product browser workflow builds current fixtures before any CLS measurement',()=>{
 const source=fs.readFileSync(path.resolve(__dirname,'../../.github/workflows/regression-checks.yml'),'utf8').split('  product-cls:')[1];
 assert.ok(source.indexOf('Build production route fixtures')<source.indexOf('Check mobile and desktop product CLS'));
 assert.equal((source.match(/run: bash build.sh/g)||[]).length,1);
});
