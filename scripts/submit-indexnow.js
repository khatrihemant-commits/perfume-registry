'use strict';
// Compare verified local rendered pages only after this build is live. The workflow
// persists state across runs; first run seeds a baseline without a bulk submission.
const fs=require('node:fs'),path=require('node:path');
const fetch=require('node-fetch');
const {fingerprint,indexable}=require('./lib/indexnow-fingerprint.cjs');
function eligible(value){try{const u=new URL(value);return !/[?#]/.test(value)&&u.href===value&&u.origin==='https://www.perfumeregistry.com'&&!u.search&&!u.hash&&!u.username&&!u.password&&/^\/(?:products|brand|guides|es\/(?:productos|marca|brand|guias))\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(u.pathname)&&!/(?:^|\/)(?:null|undefined|archived-sku-[0-9]+)$/.test(u.pathname);}catch{return false;}}
// Removed URLs are not currently indexable and must not be submitted under Cycle19.
function delta(previous,current){return Object.keys(current).filter(u=>eligible(u)&&previous[u]!==current[u]).sort();}
// All submission traffic is fixed to the free IndexNow protocol endpoint.
async function submitBatches(urls,key,fetcher=fetch){
 if(!urls.length)return 0;
 if(!/^[A-Za-z0-9-]{8,128}$/.test(key||''))throw Error('Valid public INDEXNOW_KEY required');
 if(urls.some(u=>!eligible(u)))throw Error('Noncanonical/ineligible IndexNow URL');
 const keyLocation=`https://www.perfumeregistry.com/${key}.txt`,verification=await fetcher(keyLocation,{redirect:'manual',timeout:15000,size:2048});
 if(verification.status!==200||!(verification.headers.get('content-type')||'').includes('text/plain')||(await verification.text()).trim()!==key)throw Error('IndexNow root key-file verification failed; no URLs submitted');
 let submitted=0;
 for(let i=0;i<urls.length;i+=10000){const batch=urls.slice(i,i+10000),r=await fetcher('https://api.indexnow.org/indexnow',{method:'POST',redirect:'manual',timeout:20000,headers:{'Content-Type':'application/json'},body:JSON.stringify({host:'www.perfumeregistry.com',key,keyLocation,urlList:batch})});if(![200,202].includes(r.status))throw Error('IndexNow rejected batch: '+r.status);submitted+=batch.length;}
 return submitted;
}
async function main(){
 const state=process.env.INDEXNOW_STATE||'/tmp/indexnow-state/state.json',report=process.env.REPORT_DIR||'/tmp/indexing-reports';
 const snapshot=JSON.parse(fs.readFileSync(process.env.SITEMAP_SNAPSHOT||'/tmp/perfumeregistry-sitemap.json','utf8'));
 if(!Array.isArray(snapshot.urls)||!snapshot.urls.length)throw Error('Validated sitemap snapshot required');
 const {createWorker}=require('./audit-route-rendering.cjs'),worker=createWorker(),current={};
 try{for(const url of [...new Set(snapshot.urls)].filter(eligible)){
  const response=await worker.dispatchFetch(url,{redirect:'manual'}),html=await response.text();
  if(response.status!==200)throw Error('Non-200 sitemap page: '+url);
  if(!indexable(html,response.headers,url))throw Error('Non-indexable sitemap page: '+url);
  current[url]=fingerprint(html,url);
 }}finally{await worker.dispose();}
 const saved=fs.existsSync(state)?JSON.parse(fs.readFileSync(state,'utf8')):null;
 if(saved&&![1,2].includes(saved.version))throw Error('Unrecognized baseline version');
 const previous=saved?.version===2?saved:null; // v1 raw-HTML hashes seed safely, never bulk-resubmit.
 const urls=previous?delta(previous.pages,current):[];
 const key=process.env.INDEXNOW_KEY;if(urls.length&&!key)throw Error('INDEXNOW_KEY required');
 const submitted=await submitBatches(urls,key);
 fs.mkdirSync(path.dirname(state),{recursive:true});fs.writeFileSync(state+'.tmp',JSON.stringify({version:2,pages:current}));fs.renameSync(state+'.tmp',state);
 fs.mkdirSync(report,{recursive:true});fs.writeFileSync(path.join(report,'indexnow-status.json'),JSON.stringify({status:previous?'SUCCESS':'BASELINE_SEEDED',submittedUrls:submitted,indexablePages:Object.keys(current).length,baselineVersion:2,migratedLegacyBaseline:saved?.version===1,scope:'Only current canonical product/brand/guide URLs; semantic content/price/stock delta'},null,2));
 console.log(`IndexNow: ${submitted} changed URLs; ${previous?'baseline updated':'initial baseline only'}`);
}
module.exports={eligible,delta,submitBatches};if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
