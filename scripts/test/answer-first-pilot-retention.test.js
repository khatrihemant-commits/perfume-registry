'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const evidence=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'../data/answer-first-pilot-predecessors.json.gz')))),retention=require('../lib/answer-first-pilot-retention.cjs'),pilot=require('../lib/answer-first-pilot.cjs');
test('five exact approved transformations restore while unrelated page mutations fail',()=>{
 assert.equal(Object.keys(evidence.guides).length,5);
 for(const [file,before]of Object.entries(evidence.guides)){
  const spec=Object.values(pilot.data.pages).find(s=>file==='guide-content'+(s.language==='es'?'-es':'')+'/'+s.slug+'.html');assert.ok(spec);
  const after=pilot.apply(before,spec.slug,spec.language);assert.notEqual(before,after);
  assert.equal(retention.restoreGuide(file,before),before);assert.equal(retention.restoreGuide(file,after),before);
  assert.throws(()=>retention.restoreGuide(file,after+'<!-- unapproved -->'),/outside exact approved/);
 }
 assert.equal(retention.restoreGuide('guide-content/other.html','unchanged'),'unchanged');
});
test('nine published aliases reject missing records and unrelated field changes',()=>{
 let count=0;
 for(const [name,entries]of Object.entries(evidence.records.published)){
  count+=Object.keys(entries).length;const bytes=Buffer.from(JSON.stringify(entries)+'\n');assert.deepEqual(retention.restoreShard('published',name,bytes),bytes);
  for(const key of Object.keys(entries)){
   const changed=structuredClone(entries);changed[key].title+=' unapproved';assert.throws(()=>retention.restoreShard('published',name,Buffer.from(JSON.stringify(changed)+'\n')),/outside exact approved/);
   const missing=structuredClone(entries);delete missing[key];assert.throws(()=>retention.restoreShard('published',name,Buffer.from(JSON.stringify(missing)+'\n')),/outside exact approved/);
  }
 }
 assert.equal(count,9);
});
test('only approved observation entries can restore to the original complete baseline',()=>{
 const file='scripts/data/spanish-ranking-baseline.json',source=fs.readFileSync(path.join(__dirname,'../..',file),'utf8'),restored=retention.restoreBaseline(file,source),before=JSON.parse(restored),after=JSON.parse(source);
 assert.equal(before.pages.length,205);assert.equal(after.pages.length,205);
 const approved=new Set([...require('../data/answer-first-pilot-baseline-advance.json').pages,...require('../data/brand-template-rewrite-baseline-advance.json').pages].map(r=>r.index));
 assert.equal(before.pages.filter((r,i)=>JSON.stringify(r)!==JSON.stringify(after.pages[i])).length,approved.size);
 assert.equal(retention.restoreBaseline(file,restored),restored);
 assert.throws(()=>retention.restoreBaseline(file,source+' '),/Unreviewed .* observation baseline change/);
 const bad=JSON.parse(source);bad.pages[3].observed={};assert.throws(()=>retention.restoreBaseline(file,JSON.stringify(bad,null,2)+'\n'),/Unreviewed .* observation baseline change/);
});
