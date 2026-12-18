'use strict';
// Reproducible ES schema @id parity: every Product record in the Spanish SEO
// source shards carries the same stable #product entity @id as its English
// page (intentional EN parity), so indexed URLs stay canonical and unique
// across languages. Idempotent: records that already carry the exact @id are
// left byte-identical.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'assets','spanish-seo');
const DOMAIN='https://www.perfumeregistry.com';
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function rewrite(text){
 const data=JSON.parse(text);
 let changed=false;
 for(const [key,record] of Object.entries(data)){
  const schema=record&&record.schema;
  if(!schema||schema['@type']!=='Product')continue;
  const id=DOMAIN+String(record.englishPath||key)+'#product';
  if(schema['@id']===id)continue;
  const next={};
  for(const [k,v] of Object.entries(schema)){
   if(k==='@id')continue;
   next[k]=v;
   if(k==='@type')next['@id']=id;
  }
  if(!next['@id'])next['@id']=id;
  record.schema=next;
  changed=true;
 }
 return changed?JSON.stringify(data)+'\n':text;
}
function run(){
 const files=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort();
 let rewritten=0,bytes=0;
 for(const file of files){
  const p=path.join(dir,file),before=fs.readFileSync(p,'utf8'),after=rewrite(before);
  if(after!==before){fs.writeFileSync(p,after);rewritten++;bytes+=Buffer.byteLength(after);}
  else bytes+=Buffer.byteLength(before);
 }
 const ledger=Object.fromEntries(files.map(f=>[f,sha(fs.readFileSync(path.join(dir,f),'utf8'))]));
 console.log(JSON.stringify({files:files.length,rewritten,bytes,ledger}));
 return ledger;
}
if(require.main===module)run();
module.exports={run,rewrite,DOMAIN,sha};
