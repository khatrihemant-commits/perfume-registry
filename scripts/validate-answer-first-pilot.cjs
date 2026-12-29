'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const {data}=require('./lib/answer-first-pilot.cjs'),protection=require('./lib/spanish-ranking-protection.cjs');
const origin='https://www.perfumeregistry.com';
function metadata(d){return {title:d.title,canonical:[...d.querySelectorAll('link[rel=canonical]')].map(n=>n.outerHTML),hreflang:[...d.querySelectorAll('link[hreflang]')].map(n=>n.outerHTML)};}
function readable(d){return [...d.querySelectorAll('main h1,main h2,main h3,main p,main li,main caption,main tr')].filter(n=>!n.closest('nav')).map(n=>n.textContent.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n\n');}
function articles(d){return [...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>{const v=JSON.parse(n.textContent);return v['@graph']||[v];}).filter(n=>n['@type']==='Article');}
async function validate(baseline,candidate){
 const pilotFiles=new Set(Object.values(data.pages).map(p=>(p.language==='es'?'guide-content-es/':'guide-content/')+p.slug+'.html'));let unchangedFiles=0;
 for(const dir of ['guide-content','guide-content-es']){
  const names=fs.readdirSync(path.join(baseline,'public',dir)).filter(n=>n.endsWith('.html'));
  assert.deepEqual(fs.readdirSync(path.join(candidate,'public',dir)).filter(n=>n.endsWith('.html')).sort(),names.sort());
  for(const name of names)if(!pilotFiles.has(dir+'/'+name)){assert.equal(fs.readFileSync(path.join(candidate,'public',dir,name),'utf8'),fs.readFileSync(path.join(baseline,'public',dir,name),'utf8'),'Nonpilot HTML changed '+dir+'/'+name);unchangedFiles++;}
 }
 const beforeWorker=require(path.join(baseline,'scripts/audit-route-rendering.cjs')).createWorker();
 const afterWorker=require(path.join(candidate,'scripts/audit-route-rendering.cjs')).createWorker();
 const snapshots=[],captured=[];let protectedUnchanged=0;
 try{
  for(const [route,p]of Object.entries(data.pages)){
   const a=await beforeWorker.dispatchFetch(origin+route),b=await afterWorker.dispatchFetch(origin+route);assert.equal(a.status,200);assert.equal(b.status,200);
   const before=new JSDOM(await a.text()),after=new JSDOM(await b.text());try{const x=before.window.document,y=after.window.document;
    assert.deepEqual(metadata(y),metadata(x),route+' identity');assert.equal(y.documentElement.lang,p.language);
    assert.equal(y.querySelectorAll('h1').length,1);assert.equal(y.querySelector('article').children[1].textContent,p.answer);
    assert.equal(y.querySelectorAll('main table').length,0);assert.ok(y.querySelector('[data-pilot-review]'));
    for(const n of x.querySelectorAll('p'))if(/Editorial review status:|Revisión pendiente:/.test(n.textContent))assert.ok(y.body.textContent.includes(n.textContent),'Review notice lost');
    for(const key of ['datePublished','dateModified'])assert.deepEqual(articles(y).map(n=>n[key]),articles(x).map(n=>n[key]),route+' '+key);
    snapshots.push({route,before:readable(x),after:readable(y),answer:p.answer,unverified:p.unverified});
   }finally{before.window.close();after.window.close();}
  }
  for(const row of require('./data/spanish-ranking-baseline.json').pages){
   const a=await protection.observe(beforeWorker,row.url),b=await protection.observe(afterWorker,row.url);
   if(data.pages[new URL(row.url).pathname]){
    assert.deepEqual(b.chain,a.chain);assert.deepEqual(b.signature.canonicals,a.signature.canonicals);assert.deepEqual(b.signature.hreflang,a.signature.hreflang);captured.push({url:row.url,observed:b});
   }else{assert.deepEqual(b,a,'Unapproved protected page changed '+row.url);protectedUnchanged++;}
  }
 }finally{await beforeWorker.dispose();await afterWorker.dispose();}
 let lookupChanges=0;
 const allowed=new Set(Object.values(data.pages).filter(p=>p.language==='es').map(p=>'/guides/'+p.slug));
 for(let i=0;i<256;i++){
  const f='public/assets/spanish-seo/'+i.toString(16).padStart(2,'0')+'.json',a=JSON.parse(fs.readFileSync(path.join(baseline,f))),b=JSON.parse(fs.readFileSync(path.join(candidate,f)));
  assert.deepEqual(Object.keys(b).sort(),Object.keys(a).sort());for(const key of Object.keys(a))if(JSON.stringify(a[key])!==JSON.stringify(b[key])){assert.ok(allowed.has(a[key].englishPath),'Unapproved lookup owner '+key);assert.equal(a[key].spanishPath,b[key].spanishPath);assert.equal(a[key].englishPath,b[key].englishPath);lookupChanges++;}
 }
 assert.equal(captured.length,3);
 return {scope:'Pilot only, local clean HEAD Worker comparison; no live indexing conclusion',pilotPagesChecked:5,unchangedNonpilotHtmlFiles:unchangedFiles,protectedUnchanged,protectedUpdates:captured,lookupShardsCompared:256,lookupRecordsChanged:lookupChanges,snapshots,passed:true};
}
module.exports={validate};if(require.main===module)validate(path.resolve(process.argv[2]),path.resolve(process.argv[3])).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1;});
