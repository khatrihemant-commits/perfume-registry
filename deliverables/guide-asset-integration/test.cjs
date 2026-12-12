'use strict';
// Usage: node test.cjs /absolute/isolated-source /absolute/publication-package
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {plan,apply,shard,addObjectKeys}=require('./integrate.cjs'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const source=path.resolve(process.argv[2]),packageDir=path.resolve(process.argv[3]),publicDir=path.join(source,'public');
function hashes(dir){const out={};function walk(p){for(const e of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,e.name);if(e.isDirectory())walk(f);else out[path.relative(dir,f)]=sha(fs.readFileSync(f));}}walk(dir);return out;}
async function main(){
 const before=hashes(publicDir),prepared=plan({publicDir,packageDir});assert.deepEqual(hashes(publicDir),before,'Dry-run wrote files');
 const tests=[{name:'dry-run is read-only',passed:true}];
 assert.throws(()=>addObjectKeys('{"taken":1}',{taken:2}));assert.deepEqual(JSON.parse(addObjectKeys('{}\n',{new:1})),{new:1});tests.push({name:'localized-key overwrite refused; empty shard insertion valid',passed:true});
 // Artificial collision with the last planned HTML must not leave earlier assets behind.
 const collision=prepared.changes.filter(c=>c.detail.kind==='new-guide').at(-1).file;fs.mkdirSync(path.dirname(collision),{recursive:true});fs.writeFileSync(collision,'sentinel');
 try{assert.throws(()=>plan({publicDir,packageDir}),/Existing guide asset/);assert.equal(fs.readFileSync(collision,'utf8'),'sentinel');}finally{fs.unlinkSync(collision);}assert.deepEqual(hashes(publicDir),before);tests.push({name:'late asset collision refuses entire plan without overwrites',passed:true});
 // A changed package is not silently accepted.
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'guide66-invalid-'));try{fs.writeFileSync(path.join(temp,'articles.json'),'{}');assert.throws(()=>plan({publicDir,packageDir:temp}),/Unapproved articles payload/);}finally{fs.rmSync(temp,{recursive:true,force:true});}tests.push({name:'unapproved content package rejected',passed:true});
 // A concurrent update must be detected under lock before the first write.
 const manifest=path.join(publicDir,'assets/guide-manifest.json'),original=fs.readFileSync(manifest);fs.appendFileSync(manifest,' ');try{assert.throws(()=>apply(prepared),/Asset changed after preflight/);}finally{fs.writeFileSync(manifest,original);}assert.deepEqual(hashes(publicDir),before);tests.push({name:'stale plan refuses write after concurrent update',passed:true});
 // Inject a mid-commit I/O error: successful earlier writes must be rolled back.
 const originalRename=fs.renameSync;let renameCalls=0;
 fs.renameSync=(...args)=>{if(++renameCalls===2)throw new Error('injected rename failure');return originalRename(...args);};
 try{assert.throws(()=>apply(plan({publicDir,packageDir})),/injected rename failure/);}finally{fs.renameSync=originalRename;}
 assert.deepEqual(hashes(publicDir),before);tests.push({name:'caught mid-write I/O failure restores prior bytes and removes new assets',passed:true});
 const key=JSON.parse(fs.readFileSync(path.join(packageDir,'articles.json'))).articles.find(a=>a.language==='en').url;
 const bucketFile=path.join(publicDir,'assets/spanish-seo',shard(key)+'.json'),bucketBefore=fs.readFileSync(bucketFile),bucketData=JSON.parse(bucketBefore);bucketData[key]={sentinel:true};fs.writeFileSync(bucketFile,JSON.stringify(bucketData));
 try{assert.throws(()=>plan({publicDir,packageDir}),/Existing Spanish lookup/);}finally{fs.writeFileSync(bucketFile,bucketBefore);}
 assert.deepEqual(hashes(publicDir),before);tests.push({name:'localized lookup collision refuses all writes',passed:true});
 const existing=[['/guides/how-to-spot-fake-perfume','/es/guias/como-detectar-perfumes-falsos'],['/guides/valentino-born-in-roma-vs-intense','/es/guias/valentino-born-in-roma-vs-intense'],['/guides/jean-paul-gaultier-le-male-vs-le-beau-elixir','/es/guias/jean-paul-gaultier-le-male-vs-le-beau-elixir']].flat();
 const create=require(path.join(source,'scripts/audit-route-rendering.cjs')).createWorker;const initialWorker=create(),baselineResponses={};
 try{for(const url of existing){const r=await initialWorker.dispatchFetch('https://www.perfumeregistry.com'+url,{redirect:'manual'});assert.equal(r.status,200,url);baselineResponses[url]={html:await r.text(),cacheControl:r.headers.get('cache-control')};}}finally{await initialWorker.dispose();}
 const applied=apply(plan({publicDir,packageDir}));fs.writeFileSync(path.join(__dirname,'applied-assets.json'),JSON.stringify(applied,null,2)+'\n');
 const after=hashes(publicDir),allowed=new Set(applied.changes.map(c=>c.file));for(const [f,h]of Object.entries(before))if(!allowed.has(f))assert.equal(after[f],h,'Unrelated built asset changed '+f);assert.equal(Object.keys(after).length-Object.keys(before).length,66);
 assert.throws(()=>plan({publicDir,packageDir}),/Existing English guide/);tests.push({name:'66 additive files; unrelated assets unchanged; rerun refuses overwrite',passed:true});
 const articles=JSON.parse(fs.readFileSync(path.join(packageDir,'articles.json'))).articles,worker=create(),rows=[],regressions=[];
 try{
  for(const a of articles){const slug=(a.language==='en'?a.url:a.pairedUrl).slice(8);const raw=fs.readFileSync(path.join(publicDir,a.language==='en'?'guide-content':'guide-content-es',slug+'.html'),'utf8');assert.ok(raw.includes('data-guide-slug="'+slug+'"'));if(a.language==='es')assert.ok(raw.includes('data-spanish-guide-path="'+a.url+'"'));
   for(const method of ['GET','HEAD'])for(let repeat=1;repeat<=2;repeat++){
    const response=await worker.dispatchFetch('https://www.perfumeregistry.com'+a.url,{method,redirect:'manual'}),body=await response.text();assert.equal(response.status,200,a.url);assert.match(response.headers.get('cache-control'),/no-store/);assert.equal(response.headers.get('location'),null);assert.match(response.headers.get('x-robots-tag'),/^index, follow$/);
    if(method==='HEAD')assert.equal(body,'');else{assert.equal(body,raw);assert.ok(body.includes(a.notesStatus));}
    rows.push({url:a.url,method,repeat,status:response.status,cacheControl:response.headers.get('cache-control'),cdnCacheControl:response.headers.get('cdn-cache-control'),cfCacheStatus:response.headers.get('cf-cache-status'),contentLanguage:response.headers.get('content-language'),servingMarkerPassed:true});
   }
   const q=await worker.dispatchFetch('https://www.perfumeregistry.com'+a.url+'?integration_check=1',{redirect:'manual'});assert.equal(q.status,200);assert.match(q.headers.get('x-robots-tag'),/noindex/);await q.arrayBuffer();
   if(a.language==='es'){const key=a.url.slice(3),bucket=JSON.parse(fs.readFileSync(path.join(publicDir,'assets/spanish-seo',shard(key)+'.json')));assert.equal(bucket[key].spanishPath,key);assert.equal(bucket[key].englishPath,a.pairedUrl);}
  }
  for(const url of existing){const r=await worker.dispatchFetch('https://www.perfumeregistry.com'+url,{redirect:'manual'});assert.equal(r.status,200);assert.equal(await r.text(),baselineResponses[url].html);assert.equal(r.headers.get('cache-control'),baselineResponses[url].cacheControl);regressions.push({url,status:200,HTMLByteIdentical:true,cacheControlUnchanged:true});}
  for(const url of ['/guides/not-a-real-guide66','/es/guias/not-a-real-guide66']){const r=await worker.dispatchFetch('https://www.perfumeregistry.com'+url,{redirect:'manual'});assert.equal(r.status,404);await r.arrayBuffer();}
 }finally{await worker.dispose();}
 tests.push({name:'unchanged Worker serves all 66 guides, HEAD, repeated requests, query noindex, existing guides and unknown404',passed:true});
 const report={passed:true,scope:'Scoped local Miniflare test using unmodified merged Worker and generated guide-only fixtures; not a full clean build, deployment or Cloudflare edge/Observability check.',tests,requests:rows.length,queryChecks:66,markers:66,existingGuideAssetFilesPreserved:Object.keys(before).filter(f=>/^guide-content(?:-es)?\/.*\.html$/.test(f)).length,existingGuideResponses:regressions,observedCacheControl:[...new Set(rows.map(r=>r.cacheControl))],observedCFCacheStatus:[...new Set(rows.map(r=>r.cfCacheStatus))],rows};
 fs.writeFileSync(path.join(__dirname,'verification.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({passed:true,tests:tests.length,requests:rows.length,queryChecks:66,observedCacheControl:report.observedCacheControl,observedCFCacheStatus:report.observedCFCacheStatus,existingGuideAssetFilesPreserved:report.existingGuideAssetFilesPreserved}));
}
main().catch(e=>{console.error(e.stack);process.exitCode=1;});
