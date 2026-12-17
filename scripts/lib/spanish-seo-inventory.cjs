'use strict';
// Compact, process-local route inventory. Never cache HTML/schema payloads or
// trust a stale file after it is rewritten. Full record reads remain explicit.
const fs=require('node:fs'),path=require('node:path');
const cache=new Map();
function shard(key){let h=2166136261;for(let i=0;i<key.length;i++){h^=key.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0').slice(0,2);}
function stamp(file){const s=fs.statSync(file,{bigint:true});return [s.dev,s.ino,s.size,s.mtimeNs,s.ctimeNs].join(':');}
function inventory(root=path.resolve(__dirname,'../..'),relative='public/assets/spanish-seo'){
 const dir=path.resolve(root,relative),keys=new Set(),targets=new Set(),records=[];
 for(let i=0;i<256;i++){
  const id=i.toString(16).padStart(2,'0'),file=path.join(dir,id+'.json'),signature=stamp(file),old=cache.get(file);
  let entry=old?.signature===signature?old:undefined;
  if(!entry){const data=JSON.parse(fs.readFileSync(file,'utf8'));entry={signature,rows:Object.entries(data).map(([key,r])=>({key,index:r.index,englishPath:r.englishPath,spanishPath:r.spanishPath,sku:r.schema?.['@type']==='Product'?r.schema.sku:undefined}))};cache.set(file,entry);}
  for(const r of entry.rows){keys.add(r.key);if(r.englishPath)targets.add(r.englishPath);if(r.spanishPath){targets.add('/es'+r.spanishPath);if(r.spanishPath==='/')targets.add('/es');}records.push(r);}
 }
 return {keys,targets,records};
}
function buckets(dir=path.resolve(__dirname,'../../public/assets/spanish-seo')){
 const loaded=new Map(),dirty=new Set();
 function getBucket(key){if(typeof key!=='string'||!key.startsWith('/'))throw Error('Invalid Spanish lookup key: '+key);const id=shard(key);if(!loaded.has(id)){const file=path.join(dir,id+'.json'),raw=fs.readFileSync(file,'utf8');loaded.set(id,{file,raw,value:JSON.parse(raw)});}return loaded.get(id);}
 function get(key){return getBucket(key).value[key];}
 function touch(key){getBucket(key);dirty.add(shard(key));}
 function write(){let changed=0;for(const id of [...dirty].sort()){const b=loaded.get(id),text=JSON.stringify(b.value)+'\n';if(text!==b.raw){fs.writeFileSync(b.file,text);b.raw=text;changed++;}}dirty.clear();return changed;}
 return {get,touch,write,shard};
}
module.exports={inventory,buckets,shard,stamp};
