'use strict';
// Local generated-route eligibility and optional exhaustive local Worker HTTP check.
// Never labels local responses as live production evidence.
const fs=require('node:fs'),path=require('node:path');
const base='https://www.perfumeregistry.com',root=path.resolve(__dirname,'..');
function inspect(xml,allowed){
 const errors=[],locations=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 if(!locations.length)errors.push('Empty sitemap');
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))errors.push('DTD/entity declarations are forbidden');
 const entries=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
 if(entries.length!==locations.length||entries.some(m=>(m[1].match(/<loc>/g)||[]).length!==1))errors.push('Each URL entry must contain exactly one location');
 const seen=new Set();
 for(const value of locations){
  let u;try{u=new URL(value);}catch(_){errors.push('Invalid URL: '+value);continue;}
  if(u.href!==value||u.username||u.password||u.origin!==base||u.search||u.hash)errors.push('Noncanonical origin/query: '+value);
  if(u.pathname!=='/'&&u.pathname.endsWith('/'))errors.push('Trailing slash: '+value);
  if(seen.has(value))errors.push('Duplicate URL: '+value);seen.add(value);
  if(!allowed.has(value))errors.push('Not a known indexable canonical route: '+value);
 }
 return {locations,errors};
}
async function audit({worker=false}={}){
 const pairs=require('./sitemap-canonical-coverage.cjs').canonicalPairs(root);
 const en=new Set(pairs.map(p=>base+p[0])),es=new Set(pairs.map(p=>base+p[1]));en.add(base+'/ai');
 const reports={};
 for(const [file,allowed]of [['sitemap.xml',en],['sitemap-es.xml',es]]){
  reports[file]=inspect(fs.readFileSync(path.join(root,file),'utf8'),allowed);
 }
 const errors=Object.entries(reports).flatMap(([f,r])=>r.errors.map(e=>f+': '+e));
 const urls=[...new Set(Object.values(reports).flatMap(r=>r.locations))];
 let checked=0;
 if(worker&&!errors.length){
  const mf=require('./audit-route-rendering.cjs').createWorker();
  let next=0;
  try{await Promise.all(Array.from({length:4},async()=>{
   while(next<urls.length){const url=urls[next++];
    try{const r=await mf.dispatchFetch(url,{method:'HEAD',redirect:'manual'});
     if(r.status!==200)errors.push(url+': HTTP '+r.status);
     if(/noindex/i.test(r.headers.get('x-robots-tag')||''))errors.push(url+': noindex');
     if(r.headers.get('location'))errors.push(url+': redirect');
     await r.arrayBuffer();checked++;
    }catch(e){errors.push(url+': '+e.message);}
   }
  }));}finally{await mf.dispose();}
 }
 return {scope:worker?'Exhaustive local production-Worker HEAD checks, not live HTTP':'Generated canonical/indexable route inventory, not HTTP evidence',
  counts:Object.fromEntries(Object.entries(reports).map(([f,r])=>[f,r.locations.length])),rootSlashException:'https://www.perfumeregistry.com/ is the canonical root, not a trailing-slash alias',httpChecked:checked,errors};
}
module.exports={inspect,audit};
if(require.main===module)audit({worker:process.argv.includes('--worker')}).then(r=>{console.log(JSON.stringify(r,null,2));if(r.errors.length)process.exitCode=1;}).catch(e=>{console.error(e);process.exitCode=1;});
