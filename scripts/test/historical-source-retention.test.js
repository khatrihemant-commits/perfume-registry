'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
test('retired routes and reviewed guide source reverse to the exact historical pins only',()=>{
 const r=require('../../deliverables/delivered-budget-path/retention.json'),worker=fs.readFileSync('_worker.js','utf8'),route=fs.readFileSync('scripts/spanish-route-map.json','utf8'),config=fs.readFileSync('assets/config.js','utf8'),w=require('../lib/historical-retired-worker-boundary.cjs'),s=require('../lib/release-conversion-boundary.cjs');
 assert.equal(sha(w.restore(worker)),r.source['_worker.js']);assert.equal(sha(s.historicalSource('scripts/spanish-route-map.json',route)),r.source['scripts/spanish-route-map.json']);assert.equal(sha(s.historicalSource('assets/config.js',config)),r.source['assets/config.js']);
 for(const value of [worker+'\n// unrelated',worker.replace("'/guides/difference-between-edt-edp-parfum'","'/guides/unreviewed'")])assert.throws(()=>w.restore(value));
 assert.throws(()=>s.historicalSource('scripts/spanish-route-map.json',route+'\n '),/Unreviewed/);assert.throws(()=>s.historicalSource('assets/config.js',config+'\n '),/Unreviewed/);
});
