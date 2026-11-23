'use strict';
// Compare verified local rendered pages only after this build is live. The workflow
// persists state across runs; first run seeds a baseline without a bulk submission.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const fetch=require('node-fetch');
function eligible(value){try{const u=new URL(value);return u.origin==='https://www.perfumeregistry.com'&&!u.search&&!u.hash&&!u.username&&!u.password&&!/(?:^|\/)(?:api|track-order|track|cart|checkout|account|login|search|wishlist|quiz|admin|creator|creator-portal|scent-quiz|seguimiento-de-pedido|favoritos|carrito|pago|cuenta|iniciar-sesion|buscar)(?:\/|$)/i.test(u.pathname)&&! /\.[a-z0-9]+$/i.test(u.pathname)&&!/(?:^|\/)(?:null|undefined)(?:\/|$)/.test(u.pathname);}catch{return false;}}
function delta(previous,current){return [...new Set([...Object.keys(previous),...Object.keys(current)])].filter(u=>eligible(u)&&previous[u]!==current[u]).sort();}
async function main(){
 const state=process.env.INDEXNOW_STATE||'/tmp/indexnow-state/state.json',report=process.env.REPORT_DIR||'/tmp/indexing-reports';
 const snapshot=JSON.parse(fs.readFileSync(process.env.SITEMAP_SNAPSHOT||'/tmp/perfumeregistry-sitemap.json','utf8'));
 if(!Array.isArray(snapshot.urls)||!snapshot.urls.length)throw Error('Validated sitemap snapshot required');
 const {createWorker}=require('./audit-route-rendering.cjs'),worker=createWorker(),current={};
 try{for(const url of [...new Set(snapshot.urls)].filter(eligible)){
  const response=await worker.dispatchFetch(url,{redirect:'manual'}),html=await response.text();
  if(response.status!==200)throw Error('Non-200 sitemap page: '+url);
  const canonical=html.match(/<link\b(?=[^>]*rel=["']canonical["'])[^>]*href=["']([^"']+)/i)?.[1];
  if(canonical!==url||/<meta\b(?=[^>]*name=["']robots["'])[^>]*content=["'][^"']*noindex/i.test(html)||/noindex/i.test(response.headers.get('x-robots-tag')||''))throw Error('Non-indexable sitemap page: '+url);
  current[url]=crypto.createHash('sha256').update(html).digest('hex');
 }}finally{await worker.dispose();}
 const previous=fs.existsSync(state)?JSON.parse(fs.readFileSync(state,'utf8')):null;
 if(previous&&previous.version!==1)throw Error('Unrecognized baseline version');
 const urls=previous?delta(previous.pages,current):[];
 const key=process.env.INDEXNOW_KEY;if(urls.length&&!key)throw Error('INDEXNOW_KEY required');
 let submitted=0;
 for(let i=0;i<urls.length;i+=10000){const batch=urls.slice(i,i+10000),r=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({host:'www.perfumeregistry.com',key,keyLocation:`https://www.perfumeregistry.com/${key}.txt`,urlList:batch})});if(![200,202].includes(r.status))throw Error('IndexNow rejected batch: '+r.status);submitted+=batch.length;}
 fs.mkdirSync(path.dirname(state),{recursive:true});fs.writeFileSync(state+'.tmp',JSON.stringify({version:1,pages:current}));fs.renameSync(state+'.tmp',state);
 fs.mkdirSync(report,{recursive:true});fs.writeFileSync(path.join(report,'indexnow-status.json'),JSON.stringify({status:previous?'SUCCESS':'BASELINE_SEEDED',submittedUrls:submitted,indexablePages:Object.keys(current).length},null,2));
 console.log(`IndexNow: ${submitted} changed URLs; ${previous?'baseline updated':'initial baseline only'}`);
}
module.exports={eligible,delta};if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
