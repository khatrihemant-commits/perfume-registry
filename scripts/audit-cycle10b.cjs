'use strict';
// Offline release-output integrity, not Google validation or live inventory evidence.
const fs=require('node:fs'),path=require('node:path');
const identity=require('./lib/business-identity.cjs'),{availabilityPresentation}=require('./lib/availability-presentation.cjs');
const catalog=new Map(require('../products.json').map(p=>[String(p.id),p]));
function audit(dir='public'){
 let products=0,retailers=0;const errors=[];
 function inspect(v,file){
  if(!v||typeof v!=='object')return;const types=[].concat(v['@type']||[]);
  if(types.includes('Review')||types.includes('AggregateRating'))errors.push(file+': unsupported reviews');
  if(types.includes('Product')){products++;const p=catalog.get(String(v.sku));if(!v.offers)errors.push(file+': missing offers');if(![].concat(v.image||[]).some(i=>typeof i==='string'&&/^https:\/\//.test(i)))errors.push(file+': missing image');if(!v.name||v.name.length>150)errors.push(file+': unbounded name');if(!v.offers?.validFrom)errors.push(file+': missing validFrom');if(p&&v.offers?.availability!==availabilityPresentation(p).schema)errors.push(file+': availability mismatch');}
  if(types.some(t=>['Store','Organization','OnlineStore','LocalBusiness'].includes(t))&&/perfume\s*registry/i.test(v.name||'')){
   retailers++;if(JSON.stringify(v.sameAs)!==JSON.stringify(identity.sameAs))errors.push(file+': sameAs');if(v.address?.streetAddress!==identity.address.streetAddress)errors.push(file+': retailer address');
  }
  for(const child of Object.values(v))if(Array.isArray(child))child.forEach(n=>inspect(n,file));else if(child&&typeof child==='object')inspect(child,file);
 }
 function visit(folder){for(const e of fs.readdirSync(folder,{withFileTypes:true})){const file=path.join(folder,e.name);if(e.isDirectory())visit(file);else if(file.endsWith('.html')){
  const html=fs.readFileSync(file,'utf8');if(/100 Outlet Blvd|555-0199|New York, NY 10001|Juicy Pomegranate|Yuzu Citrus|verified reviews|100% Genuine Retail Packaging & Original Cap/i.test(html))errors.push(file+': unsafe legacy copy');
  for(const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){try{inspect(JSON.parse(m[1]),file);}catch(e){errors.push(file+': invalid JSON-LD');}}
 }else if(file.includes(path.sep+'spanish-seo'+path.sep)&&file.endsWith('.json'))for(const [url,r]of Object.entries(JSON.parse(fs.readFileSync(file))))if(r.schema&&r.merchantEligible!==false)inspect(r.schema,file+':'+url);
 }}visit(dir);return {scope:'Offline built-output integrity only',products,retailers,errorCount:errors.length,errors};
}
module.exports={audit};if(require.main===module){const result=audit(process.argv[2]||'public');console.log(JSON.stringify(result,null,2));if(result.errors.length)process.exitCode=1;}
