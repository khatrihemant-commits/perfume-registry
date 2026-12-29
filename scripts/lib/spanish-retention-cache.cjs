'use strict';
// Ephemeral reuse of a successful complete record audit. No tracked baseline
// or public artifact is written. Pin/intermediate checks still run on every call.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
function fingerprint(){
 const hash=crypto.createHash('sha256');
 function add(file){hash.update(file+'\0');hash.update(fs.readFileSync(path.join(root,file)));}
 for(const file of ['products.json','index.html','_worker.js','_redirects','sitemap.xml','sitemap-es.xml'])add(file);
 for(const dir of ['scripts','scripts/lib','scripts/data','assets','reports','public/guide-content','public/guide-content-es','public/assets/brand-pages'])for(const name of fs.readdirSync(path.join(root,dir)).sort()){
  const file=dir+'/'+name;if(fs.statSync(path.join(root,file)).isFile()&&/\.(?:js|cjs|mjs|json|gz|bin|html)$/.test(name))add(file);
 }
 return hash.digest('hex');
}
let memo;
function accept(stage,name,intermediate,bytes){
 if(!process.env.SPANISH_RETENTION_CACHE_FILE||!process.env.SPANISH_RETENTION_CACHE_SHA256)return false;
 if(!memo){try{
  const raw=fs.readFileSync(process.env.SPANISH_RETENTION_CACHE_FILE);if(sha(raw)!==process.env.SPANISH_RETENTION_CACHE_SHA256)return false;
  const proof=JSON.parse(raw);if(!proof.passed||proof.errors.length||proof.inputSHA256!==fingerprint()||proof.checked.length!==512)return false;
  const rows=new Map(proof.checked.map(r=>[r.stage+'/'+r.name,r]));if(rows.size!==512)return false;memo=rows;
 }catch{return false;}}
 const row=memo.get(stage+'/'+name);return !!row&&row.intermediate===intermediate&&row.SHA256===sha(bytes);
}
module.exports={fingerprint,accept};
