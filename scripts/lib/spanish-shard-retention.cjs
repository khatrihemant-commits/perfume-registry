'use strict';
// Exact historical lookup-shard retention with an explicit, bounded advance.
// Historical bytes and the schema-id intermediate are authenticated against
// the original pins. Current product records must be the complete deterministic
// projection of the live catalog (including aliases). Non-product changes are
// either exact business-identity normalization or individually pinned advances;
// retained guide advances additionally pass the existing historical guide guard.
// No historical hash is updated and no arbitrary new editorial change is allowed.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const manifestBytes=fs.readFileSync(path.join(root,'scripts/data/spanish-shard-advance.json.gz'));
assert.equal(sha(manifestBytes),'985fe095b4709942510e59bb7ad97564112530577b8ebbf0f799919d1495167e','Spanish shard advance evidence changed');
const integrationBytes=fs.readFileSync(path.join(root,'scripts/data/catalog-integration-spanish.json.gz'));
assert.equal(sha(integrationBytes),'fd331a074ea52efd3cac49404fda43cdec5cd38349760451e2ab1b01ab89b057','Catalog integration evidence changed');
const integration=JSON.parse(zlib.gunzipSync(integrationBytes));
assert.equal(sha(JSON.stringify(JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(root,'scripts/data/catalog-integration-historical.json.gz')))))),integration.catalogAfter,'Historical catalog integration evidence changed');
const evidence=JSON.parse(zlib.gunzipSync(manifestBytes)),archive=fs.readFileSync(path.join(root,'scripts/data/historical-spanish-shards.bin'));
assert.equal(sha(archive),evidence.archiveSHA256,'Historical Spanish shard archive changed');
const shard=require('./catalog-refresh-spanish.cjs').shard,originalPins=require('../../deliverables/buyer-roadmap-pairs-61-65/retention.json'),business=require('../normalize-business-identity.cjs'),rewrite=require('../refresh-spanish-schema-ids.cjs').rewrite;
let productBuckets,productCatalogHash;
function products(catalogHash){if(productBuckets&&productCatalogHash===catalogHash)return productBuckets;const catalog=require('../../products.json'),translations=require('../../assets/spanish-catalog-progress.json'),generated=require('./catalog-spanish-products.cjs').records(catalog,translations),buckets=Array.from({length:256},()=>new Map());assert.equal(generated.size,catalog.length,'Spanish product projection count changed');for(const [en,record] of generated){assert.ok(en.startsWith('/products/'));const es='/productos/'+en.slice('/products/'.length);for(const key of [en,es]){const bucket=buckets[parseInt(shard(key),16)];assert.ok(!bucket.has(key),'Duplicate Spanish product projection: '+key);bucket.set(key,JSON.stringify(record));}}productCatalogHash=catalogHash;return productBuckets=buckets;}
function original(stage,name,intermediate){const k='assets/spanish-seo/'+name,pins=stage==='source'?originalPins.sourcePins:originalPins.files,pin=stage==='source'?require('../data/workflow-retention-boundary.json')[k]:require('../data/published-artifact-advance.json')[k],loc=evidence.index[stage+'/'+name];assert.ok(loc&&pin&&pins[k],'Missing historical shard evidence: '+stage+'/'+name);assert.equal(pin.beforeSHA256,pins[k],'Historical shard pin changed: '+k);assert.equal(pin.afterSHA256,intermediate,'Unexpected schema-id intermediate: '+k);const [offset,length]=loc;assert.ok(Number.isSafeInteger(offset)&&Number.isSafeInteger(length)&&offset>=0&&length>0&&offset+length<=archive.length,'Invalid historical archive index');const bytes=zlib.gunzipSync(archive.subarray(offset,offset+length));assert.equal(sha(bytes),pins[k],'Historical shard bytes changed: '+k);assert.equal(sha(rewrite(bytes.toString('utf8'))),intermediate,'Historical schema-id advance changed: '+k);return JSON.parse(bytes);}
function verifyGuide(record,context){const en=record?.englishPath;assert.ok(typeof en==='string'&&en.startsWith('/guides/'),'Invalid historical guide identity');const slug=en.slice('/guides/'.length),file='guide-content-es/'+slug+'.html',pin=originalPins.files[file];assert.ok(pin,'Changed guide has no independent historical pin: '+file);const actual=fs.readFileSync(path.join(root,'public',file)),cacheKey=sha(actual)+':'+pin;if(context.guides.get(file)!==cacheKey){require('./historical-guide-retention.cjs').verifyFile(root,file,pin);context.guides.set(file,cacheKey);}}
function verifyRetired(key){const r=require('../data/retired-guide-routes.json').find(r=>key===r.en||'/es'+key===r.es);assert.ok(r&&r.slug==='difference-between-edt-edp-parfum','Unreviewed retired Spanish guide: '+key);const redirects=fs.readFileSync(path.join(root,'_redirects'),'utf8').split('\n'),worker=fs.readFileSync(path.join(root,'_worker.js'),'utf8');for(const [from,to] of [[r.en,r.targetEn],[r.es,r.targetEs]]){assert.ok(redirects.includes(from+' '+to+' 301'),'Missing retired guide redirect: '+from);assert.ok(worker.includes("'"+from+"':'"+to+"'"),'Missing Worker retired guide redirect: '+from);}for(const dir of ['guide-content','guide-content-es']){const file=dir+'/'+r.slug+'.html',pin=originalPins.files[file];assert.ok(pin,'Missing retired-guide historical pin: '+file);require('./historical-guide-retention.cjs').verifyFile(root,file,pin);}}
function header(stage,name,intermediate){
 assert.ok(['source','published'].includes(stage));assert.match(name,/^[0-9a-f]{2}\.json$/);
 const key='assets/spanish-seo/'+name,row=evidence.shards[stage+'/'+name],pins=stage==='source'?originalPins.sourcePins:originalPins.files,boundary=stage==='source'?require('../data/workflow-retention-boundary.json')[key]:require('../data/published-artifact-advance.json')[key];
 assert.ok(row&&boundary&&pins[key],'Missing shard pin: '+key);assert.equal(row.before,pins[key]);assert.equal(boundary.beforeSHA256,row.before);assert.equal(row.intermediate,boundary.afterSHA256);assert.equal(intermediate,row.intermediate,'Unexpected schema-id intermediate: '+key);
 const advance=integration.shards[stage+'/'+name];if(advance)assert.equal(advance.before,row.current,'Catalog shard advance has wrong parent');return advance?advance.after:row.current;
}
function context(){const catalogHash=sha(JSON.stringify(require('../../products.json'))+'\n'+JSON.stringify(require('../../assets/spanish-catalog-progress.json')));return {buckets:products(catalogHash),guides:new Map()};}
function sourceBefore(name,state){if(state.sourceName!==name){state.sourceName=name;state.sourceBefore=original('source',name,require('../data/workflow-retention-boundary.json')['assets/spanish-seo/'+name].afterSHA256);}return state.sourceBefore;}
function currentAdvance(stage,name,key,before,after,state){
 if(/^\/(?:guides|guias)\//.test(key)){
  const slug=after?.englishPath?.slice('/guides/'.length),guide=require('../generate-citation-guides.cjs').load()[slug];assert.ok(guide,'Unrecognized current guide: '+key);
  const generated=require('../sync-guide-translations.cjs').record(guide);verifyGuide(after,state);
  if(stage==='published')require('./published-spanish-guide-record.cjs').verify(after,before,generated);
  else assert.equal(sha(JSON.stringify(after)),sha(JSON.stringify(generated)),'Current guide differs from source projection: '+key);
 }else{
  state.editorial||=require('./catalog-spanish-editorial-projection.cjs').records();assert.ok(Object.hasOwn(state.editorial,key),'Unrecognized editorial record: '+key);
  const projected=structuredClone(state.editorial[key]),replay=require('./retained-spanish-brand-overlays.cjs');
  if(stage==='published'&&/^\/(?:brand|marca)\//.test(key))projected.html=replay.html(sourceBefore(name,state)[key].html,before.html,projected.html,key===after.spanishPath,state.editorial[after.spanishPath]?.html||projected.html);
  const normalized=structuredClone(after);normalized.html=replay.canonical(normalized.html);projected.html=replay.canonical(projected.html);
  assert.equal(sha(JSON.stringify(normalized)),sha(JSON.stringify(projected)),'Current editorial record differs from source projection: '+key);
 }
}
function records(stage,name,intermediate,bytes,state){
 header(stage,name,intermediate);
 const old=original(stage,name,intermediate),restored=require('./brand-template-rewrite-retention.cjs').restoreShard(stage,name,bytes),text=require('./answer-first-pilot-retention.cjs').restoreShard(stage,name,restored).toString(),now=JSON.parse(text);
 assert.equal(text,JSON.stringify(now)+'\n','Noncanonical Spanish shard serialization: '+name);
 const approved=evidence.deltas[stage+'/'+name];assert.ok(approved);const observed=new Set(),expectedProducts=state.buckets[parseInt(name,16)],seenProducts=new Set();let bad=false;
 for(const key of new Set([...Object.keys(old),...Object.keys(now)])){
  try{
   const before=old[key],after=now[key],wasProduct=before?.schema?.['@type']==='Product',isProduct=after?.schema?.['@type']==='Product';assert.equal(shard(key),name.slice(0,2),'Spanish route in wrong shard: '+key);
   if(wasProduct||isProduct){assert.ok(isProduct,'Historical product removed: '+key);if(wasProduct)assert.equal(String(after.schema.sku),String(before.schema.sku),'Historical product identity changed');assert.ok(expectedProducts.has(key),'Unrecognized Spanish product: '+key);assert.equal(JSON.stringify(after),expectedProducts.get(key),'Spanish product differs from current catalog projection: '+key);seenProducts.add(key);continue;}
   if(before&&after){if(JSON.stringify(before)===JSON.stringify(after))continue;const normalized=structuredClone(before);if(normalized.schema)business.normalizeData(normalized.schema);if(JSON.stringify(normalized)===JSON.stringify(after))continue;}
   if(stage==='published'&&/^\/(?:guides|guias)\//.test(key)){state.daily||=require('./daily-guide-retention.cjs').records();if(Object.hasOwn(state.daily,key)){assert.ok(!before,'Daily guide overwrote historical record');assert.equal(sha(JSON.stringify(after)),sha(JSON.stringify(state.daily[key])),'Daily record differs from queued manuscript: '+key);if(approved[key])observed.add(key);continue;}}
   const delta=approved[key];assert.ok(delta,'Unreviewed Spanish editorial change: '+key);observed.add(key);assert.equal(before?sha(JSON.stringify(before)):null,delta.before,'Historical editorial record changed: '+key);
   const advance=integration.editorial[stage+'/'+name]?.[key];if(advance)assert.equal(advance.before,delta.after);const expected=advance?advance.after:delta.after;
   if((after?sha(JSON.stringify(after)):null)!==expected)currentAdvance(stage,name,key,before,after,state);
   const type=/^\/(brand|marca)\//.test(key)?'brand':/^\/(guides|guias)\//.test(key)?'guide':'other',action=!before?'added':!after?'removed':'changed';assert.equal(type,delta.type);assert.equal(action,delta.action);
   if(type==='guide'&&action==='changed')verifyGuide(after,state);if(action==='removed')verifyRetired(key);
   if(type==='guide'&&action==='added'){assert.equal(after.englishPath,'/guides/coco-mademoiselle-buying-guide');assert.ok(fs.existsSync(path.join(root,'public/guide-content-es/coco-mademoiselle-buying-guide.html')));}
  }catch(error){if(!state.errors)throw error;bad=true;state.errors.push({stage,name,key,error:error.message.split('\n')[0]});}
 }
 if(!bad){assert.deepEqual(seenProducts,new Set(expectedProducts.keys()),'Spanish product membership changed: '+name);assert.deepEqual(observed,new Set(Object.keys(approved)),'Editorial advance inventory changed: '+name);}return !bad;
}
function verify(stage,name,intermediate,bytes){
 const historical=header(stage,name,intermediate);
 // A successful, input-bound audit can be reused across the sixteen historical
 // suites. This is only a cache of complete validation, not a new baseline.
 if(require('./spanish-retention-cache.cjs').accept(stage,name,intermediate,bytes))return true;
 assert.equal(sha(bytes),historical,'Unreviewed current Spanish shard change: '+name+'; run the complete record audit');return true;
}
function verifyRecords(stage,name,intermediate,bytes){return records(stage,name,intermediate,bytes,context());}
function verifyDetailed(stage,name,intermediate,bytes){return verifyRecords(stage,name,intermediate,bytes);}
function verifyBatch(stage,rows){assert.ok(Array.isArray(rows)&&rows.length===256,'Expected all 256 shards');const seen=new Set();for(const row of rows){assert.ok(!seen.has(row.name));seen.add(row.name);verify(stage,row.name,row.intermediate,row.bytes);}assert.equal(seen.size,256);return true;}
async function audit(){
 const state=context();state.errors=[];const checked=[];
 for(const stage of ['source','published'])for(let i=0;i<256;i++){
  const name=i.toString(16).padStart(2,'0')+'.json',key='assets/spanish-seo/'+name,intermediate=require(stage==='source'?'../data/workflow-retention-boundary.json':'../data/published-artifact-advance.json')[key].afterSHA256,bytes=fs.readFileSync(path.join(root,stage==='published'?'public/'+key:key));
  try{records(stage,name,intermediate,bytes,state);checked.push({stage,name,intermediate,SHA256:sha(bytes)});}catch(error){state.errors.push({stage,name,error:error.message.split('\n')[0]});}
  await new Promise(resolve=>setImmediate(resolve));
 }
 return {passed:state.errors.length===0,errors:state.errors,checked};
}
module.exports={verify,verifyDetailed,verifyRecords,verifyBatch,audit};
