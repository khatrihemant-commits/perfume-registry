'use strict';
// Restore only the exact Brand Topic Pages projection to its reviewed
// predecessor bytes before historical retention verification runs.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const raw=fs.readFileSync(path.join(__dirname,'../data/brand-template-rewrite-predecessors.json.gz'));
assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),'ea673baa1cff98c3384fd21c5f4ecfc53867e7e1ba12e6a5ad17a793a1074b1d','Brand rewrite predecessor archive changed');
const evidence=JSON.parse(zlib.gunzipSync(raw)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
function restoreGuide(file,source){
 const row=evidence.guides[file];if(!row)return source;
 source=String(source);if(source===row.before)return source;
 assert.equal(sha(source),row.afterSHA256,'Brand rewrite page differs outside exact approved transformation: '+file);
 return row.before;
}
const retired=require('../data/retired-guide-routes.json'),isRetiredKey=key=>retired.some(r=>key===r.en||'/es'+key===r.es||key==='/guias/'+r.slug);
function restoreShard(stage,name,bytes){
 const entries=evidence.records[stage]?.[name];if(!entries)return bytes;
 const text=typeof bytes==='string'?bytes:bytes.toString(),records=JSON.parse(text);let changed=false;
 for(const [key,row] of Object.entries(entries)){
  const current=records[key];
  if(!current&&isRetiredKey(key))continue;
  assert.ok(current,'Brand rewrite alias differs outside exact approved projection: missing '+key);
  if(JSON.stringify(current)===JSON.stringify(row.before))continue;
  
  assert.equal(sha(JSON.stringify(current)),row.afterSHA256,'Brand rewrite alias differs outside exact approved projection: '+key);
  records[key]=row.before;changed=true;
 }
 return changed?Buffer.from(JSON.stringify(records)+'\n'):bytes;
}
function restoreBaseline(file,source){
 if(file!=='scripts/data/spanish-ranking-baseline.json')return source;
 const pin=require('../data/brand-template-rewrite-baseline-advance.json');source=source.toString();
 if(sha(source)===pin.beforeSHA256)return source;
 if(sha(source)!==pin.afterSHA256)return source;
 const data=JSON.parse(source);assert.ok(pin.pages.length>=1);assert.equal(new Set(pin.pages.map(r=>r.index)).size,pin.pages.length);
 for(const row of pin.pages){assert.deepEqual(data.pages[row.index],row.after);assert.equal(row.before.url,row.after.url);assert.ok(row.before.url.startsWith('https://www.perfumeregistry.com/es/guias/'));data.pages[row.index]=row.before;}
 const restored=JSON.stringify(data,null,2)+'\n';assert.equal(sha(restored),pin.beforeSHA256,'Historical observation baseline differs outside approved brand rewrite page');return restored;
}
function isRewritten(file,source){const row=evidence.guides[file];if(!row)return false;return sha(String(source))===row.afterSHA256;}
module.exports={evidence,restoreGuide,restoreShard,restoreBaseline,isRewritten};
