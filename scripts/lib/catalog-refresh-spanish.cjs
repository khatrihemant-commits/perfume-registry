'use strict';
// Catalog-only publication: update product records and append missing product
// URLs without rebuilding/replacing existing editorial shards or sitemap entries.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base='https://www.perfumeregistry.com';
const shard=key=>{let h=2166136261;for(let i=0;i<key.length;i++){h^=key.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0').slice(0,2);};
function productURL(slug,language='en'){assert.match(slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/,'Unsafe catalog slug');return base+(language==='es'?'/es/productos/':'/products/')+slug;}
function links(slug){const en=productURL(slug),es=productURL(slug,'es');return [['en',en],['es',es],['x-default',en]].map(([lang,url])=>'<xhtml:link rel="alternate" hreflang="'+lang+'" href="'+url+'"/>').join('');}
function sitemap(xml,products,language='en',{enhance=new Set()}={}){
 assert.ok(['en','es'].includes(language),'Unknown sitemap language');
 const entries=require('./sitemap-urlset.cjs').entries(xml,{serialize:false}),seen=new Set();
 for(const e of entries){assert.ok(!seen.has(e.location),'Duplicate sitemap URL: '+e.location);seen.add(e.location);}
 let enhanced=0;const slugs=new Set(),byURL=new Map();for(const p of products){assert.ok(!slugs.has(p.slug),'Duplicate sitemap product slug: '+p.slug);slugs.add(p.slug);if(enhance.has(p.slug))byURL.set(productURL(p.slug,language),p.slug);}
 if(byURL.size)xml=xml.replace(/<url(?:\s[^>]*)?>[\s\S]*?<\/url>/g,entry=>{const loc=entry.match(/<loc>([^<]+)<\/loc>/)?.[1],slug=byURL.get(loc);if(!slug)return entry;const missing=links(slug).match(/<xhtml:link\b[^>]*\/>/g).filter(tag=>{const language=tag.match(/hreflang="([^"]+)"/)[1],href=tag.match(/href="([^"]+)"/)[1],prior=entry.match(new RegExp('hreflang="'+language+'" href="([^"]+)"'));if(prior)assert.equal(prior[1],href,'Conflicting product alternate: '+slug+' '+language);return !prior;});if(!missing.length)return entry;enhanced++;return entry.replace('</url>',()=>missing.join('')+'</url>');});
 const additions=[];for(const p of products){const url=productURL(p.slug,language);if(seen.has(url))continue;seen.add(url);additions.push('<url><loc>'+url+'</loc>'+links(p.slug)+'</url>');}
 if(!additions.length&&!enhanced)return {xml,added:0,enhanced};
 assert.equal(xml.split('</urlset>').length,2,'Ambiguous sitemap closing tag');
 assert.ok(xml.includes('xmlns:xhtml='),'Missing xhtml namespace');
 if(!additions.length)return {xml,added:0,enhanced};
 return {xml:xml.replace('</urlset>',()=>additions.join('\n')+'\n</urlset>'),added:additions.length,enhanced};
}
function member(raw,key){
 let i=raw.search(/\S/);assert.equal(raw[i],'{','Spanish shard is not an object');i++;let depth=1,quoted=false,escape=false,start=-1,keyStart=-1,expect=true,found=null,close=-1;
 for(;i<raw.length;i++){const c=raw[i];if(quoted){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"'){quoted=false;if(depth===1&&expect&&keyStart>=0){const token=raw.slice(keyStart,i+1);if(JSON.parse(token)===key)found={key:token};keyStart=-1;expect=false;}}continue;}
  if(c==='"'){quoted=true;if(depth===1&&expect)keyStart=i;continue;}
  if(depth===1&&c===':'&&found&&!Object.hasOwn(found,'start')){let j=i+1;while(/\s/.test(raw[j]||'')&&j<raw.length)j++;found.start=j;start=j;continue;}
  if(c==='{'||c==='['){depth++;continue;}
  if(c==='}'||c===']'){if(depth===1&&c==='}'){if(found&&Object.hasOwn(found,'start')&&!Object.hasOwn(found,'end')){let j=i-1;while(j>=start&&/\s/.test(raw[j]))j--;found.end=j+1;}close=i;break;}depth--;continue;}
  if(depth===1&&c===','){if(found&&Object.hasOwn(found,'start')&&!Object.hasOwn(found,'end')){let j=i-1;while(j>=start&&/\s/.test(raw[j]))j--;found.end=j+1;}if(found)break;expect=true;}
 }
 assert.ok(close>=0||found?.end!==undefined,'Unterminated Spanish shard');return {found,close};
}
function replaceRecord(raw,key,value){
 const {found,close}=member(raw,key),encoded=JSON.stringify(value);if(found?.start!==undefined){assert.ok(found.end>found.start,'Missing Spanish record boundary: '+key);return raw.slice(0,found.start)+encoded+raw.slice(found.end);}
 assert.ok(close>=0,'Missing Spanish shard closing boundary');const empty=Object.keys(JSON.parse(raw)).length===0;return raw.slice(0,close)+(empty?'':',')+JSON.stringify(key)+':'+encoded+raw.slice(close);
}
function mergeShards(directory,products,generated,{write=true,fallback}={}){
 const desired=new Map(),ids=new Set();for(const p of products){const id=String(p.id);assert.ok(id&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug),'Invalid Spanish product identity: '+id);assert.ok(!ids.has(id),'Duplicate Spanish product ID: '+id);ids.add(id);const en='/products/'+p.slug,es='/productos/'+p.slug;for(const key of [en,es])assert.ok(!desired.has(key),'Duplicate Spanish product key: '+key);const record=generated.get(en);assert.ok(record,'Missing generated Spanish product: '+en);assert.equal(record.englishPath,en);assert.equal(record.spanishPath,es);assert.equal(record.schema?.sku,id);assert.equal(record.index,true);for(const key of [en,es])desired.set(key,{key,record});}
 const changed=new Map(),newSlugs=new Set();let updated=0,added=0,retained=0;
 for(let n=0;n<256;n++){
  const id=n.toString(16).padStart(2,'0'),file=path.join(directory,id+'.json'),missing=!fs.existsSync(file),raw=fs.readFileSync(missing&&fallback?path.join(fallback,id+'.json'):file,'utf8'),data=JSON.parse(raw);let next=raw;const targets=new Map();
  for(const [key,value] of Object.entries(data))if(key.startsWith('/products/')||key.startsWith('/productos/')){
   assert.equal(shard(key),id,'Misfiled Spanish product key: '+key);
   const target=desired.get(key);
   if(!target){assert.ok(value?.englishPath?.startsWith('/products/')&&[value.englishPath,value.spanishPath].includes(key),'Unexpected historical Spanish product: '+key);retained++;continue;}
   if(value?.englishPath!==target.record.englishPath||value?.spanishPath!==target.record.spanishPath||value?.schema?.sku!==target.record.schema.sku)throw Error('Spanish product identity collision: '+key);
   if(JSON.stringify(value)!==JSON.stringify(target.record)){next=replaceRecord(next,key,target.record);targets.set(key,target.record);updated++;}
   desired.delete(key);
  }
  if(next!==raw||missing)changed.set(id,{id,file,raw,next,targets,missing});
 }
 // All historical/current keys are checked before writing. New keys are only
 // allowed into empty slots; never overwrite an unrelated editorial route.
 for(const [key,{record}] of desired){const id=shard(key),file=path.join(directory,id+'.json');let change=changed.get(id);if(!change){const missing=!fs.existsSync(file),raw=fs.readFileSync(missing&&fallback?path.join(fallback,id+'.json'):file,'utf8');change={id,file,raw,next:raw,targets:new Map(),missing};changed.set(id,change);}assert.ok(!Object.hasOwn(JSON.parse(change.next),key),'Spanish key collision: '+key);change.next=replaceRecord(change.next,key,record);change.targets.set(key,record);newSlugs.add(key.startsWith('/products/')?key.slice('/products/'.length):key.slice('/productos/'.length));added++;}
 const writes=[...changed.values()].filter(c=>c.raw!==c.next||c.missing);for(const change of writes){const parsed=JSON.parse(change.next);for(const [key,value]of change.targets)assert.deepEqual(parsed[key],value,'Spanish surgical update mismatch: '+key);if(write){fs.mkdirSync(path.dirname(change.file),{recursive:true});fs.writeFileSync(change.file,change.next);}}
 return {changed:writes.length,updated,added,retained,writes,newSlugs};
}
function publish(root,products,generated){
 const source=path.join(root,'assets/spanish-seo'),report=mergeShards(source,products,generated,{write:false}),publicDir=path.join(root,'public/assets/spanish-seo'),exists=fs.existsSync(publicDir),publicReport=exists?mergeShards(publicDir,products,generated,{write:false,fallback:source}):null;
 const file=path.join(root,'sitemap-es.xml'),raw=fs.readFileSync(file,'utf8'),result=sitemap(raw,products,'es',{enhance:new Set(products.map(p=>p.slug))});
 for(const change of [...report.writes,...(publicReport?.writes||[])]){fs.mkdirSync(path.dirname(change.file),{recursive:true});fs.writeFileSync(change.file,change.next);}
 if(!exists){fs.mkdirSync(path.dirname(publicDir),{recursive:true});fs.cpSync(source,publicDir,{recursive:true});}
 if(result.xml!==raw)fs.writeFileSync(file,result.xml);
 const summary=r=>({changed:r.changed,updated:r.updated,added:r.added,retained:r.retained});
 return {...summary(report),newSlugs:[...report.newSlugs],public:publicReport?summary(publicReport):{copied:256},sitemapAdded:result.added,sitemapEnhanced:result.enhanced};
}
module.exports={shard,productURL,links,sitemap,member,replaceRecord,mergeShards,publish};
