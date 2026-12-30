'use strict';
// Restore only the exact five page transformation, never arbitrary pilot markup.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const raw=fs.readFileSync(path.join(__dirname,'../data/answer-first-pilot-predecessors.json.gz'));
assert.equal(require('node:crypto').createHash('sha256').update(raw).digest('hex'),'d7523574e7a979cec97a2188209322344a12884377e576955a35962160f841f8','Pilot predecessor archive changed');
const evidence=JSON.parse(zlib.gunzipSync(raw));
const pilot=require('./answer-first-pilot.cjs');
function specFor(file){return Object.values(pilot.data.pages).find(s=>file==='guide-content'+(s.language==='es'?'-es':'')+'/'+s.slug+'.html');}
function restoreGuide(file,source){
 const prior=evidence.guides[file];if(!prior||source===prior)return source;
 const spec=specFor(file);assert.ok(spec,'Unrecognized pilot predecessor');
 assert.equal(source,pilot.apply(prior,spec.slug,spec.language),'Pilot page differs outside exact approved transformation: '+file);return prior;
}
let projections;
function published(){if(projections)return projections;projections={};const {JSDOM}=require('jsdom');for(const [file,prior]of Object.entries(evidence.guides)){const spec=specFor(file);if(spec.language!=='es')continue;const dom=new JSDOM(pilot.apply(prior,spec.slug,spec.language));try{const d=dom.window.document;projections['/guides/'+spec.slug]={html:d.querySelector('main').innerHTML,description:d.querySelector('meta[name="description"]').content,schema:{'@context':'https://schema.org','@graph':[...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>{const v=JSON.parse(n.textContent);return v['@graph']||[v];})}};}finally{dom.window.close();}}return projections;}
function restoreShard(stage,name,bytes){
 const entries=evidence.records[stage]?.[name];if(!entries)return bytes;
 const records=JSON.parse(bytes);let changed=false;
 for(const [key,prior]of Object.entries(entries)){
  const current=records[key];if(JSON.stringify(current)===JSON.stringify(prior))continue;
  assert.equal(stage,'published','Unexpected source pilot change: '+key);
  const projection=published()[prior.englishPath];assert.ok(projection);
  assert.deepEqual(current,{...prior,...projection},'Pilot alias differs outside exact approved projection: '+key);
  records[key]=prior;changed=true;
 }
 return changed?Buffer.from(JSON.stringify(records)+'\n'):bytes;
}
function restoreBaseline(file,source){
 if(file!=='scripts/data/spanish-ranking-baseline.json')return source;
 source=require('./brand-template-rewrite-retention.cjs').restoreBaseline(file,source);
 const pin=require('../data/answer-first-pilot-baseline-advance.json'),sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');source=source.toString();if(sha(source)===pin.beforeSHA256)return source;assert.equal(sha(source),pin.afterSHA256,'Unreviewed pilot observation baseline change');const data=JSON.parse(source);assert.equal(pin.pages.length,3);for(const row of pin.pages){assert.deepEqual(data.pages[row.index],row.after);assert.equal(row.before.url,row.after.url);assert.ok(pilot.data.pages[new URL(row.before.url).pathname]);data.pages[row.index]=row.before;}const restored=JSON.stringify(data,null,2)+'\n';assert.equal(sha(restored),pin.beforeSHA256,'Historical observation baseline differs outside three approved pages');return restored;
}
module.exports={restoreGuide,restoreShard,restoreBaseline};
