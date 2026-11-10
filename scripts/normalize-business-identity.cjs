'use strict';
const fs=require('node:fs'),path=require('node:path');
const identity=require('./lib/business-identity.cjs');
const retailerTypes=new Set(['Organization','Store','OnlineStore','LocalBusiness']);
function isRetailer(value){return value&&typeof value==='object'&&[].concat(value['@type']||[]).some(t=>retailerTypes.has(t))&&(/perfume\s*registry/i.test(value.name||value.legalName||'')||/^https:\/\/(?:www\.)?perfumeregistry\.com\/(?:#|$)/i.test(value['@id']||''));}
function normalizeData(value){
 if(!value||typeof value!=='object')return;
 if(isRetailer(value)){
  value.name=identity.name;value.url=identity.url;delete value.legalName;delete value.geo;
  value.telephone=identity.telephone;value.email=identity.email;
  value.address={...identity.address};
  value.image=identity.image;value.logo=identity.logo;
  for(const contact of [].concat(value.contactPoint||[])){
   if(contact&&typeof contact==='object'){contact.telephone=identity.telephone;contact.email=identity.email;}
  }
 }
 for(const child of Object.values(value))if(Array.isArray(child))child.forEach(normalizeData);else normalizeData(child);
}
function normalizeHtml(html){
 html=html.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi,(all,start,body,end)=>{
  let data;try{data=JSON.parse(body);}catch(_){return all;}const before=JSON.stringify(data);normalizeData(data);
  return JSON.stringify(data)===before?all:start+JSON.stringify(data)+end;
 });
 // Match address microdata blocks only: never replace New York/N.Y. in product names.
 html=html.replace(/(<div\b[^>]*itemprop=["']address["'][^>]*>)([\s\S]*?)(<\/div>)/gi,(all,start,body,end)=>{
  if(!/Outlet (?:Blvd|Bld|Boulevard)\.?|Registry Plaza|25 Hillcrest Ave/.test(body))return all;
  for(const field of ['streetAddress','addressLocality','addressRegion','postalCode']){
   body=body.replace(new RegExp('(<[^>]+itemprop=["\\\']'+field+'["\\\'][^>]*>)[^<]*(<\\/[^>]+>)','gi'),(_,open,close)=>open+identity.address[field]+close);
  }
  return start+body+end;
 });
 return html.replace(/(?:\+?1[\s()-]*)?800[\s()-]*555[\s-]*0199/g,identity.phoneDisplay)
  .replace(/tel:\(732\) 630-7166/g,identity.phoneHref)
  .replace(/PerfumeRegistry LLC/g,identity.name)
  .replace(/(<(?:strong|span)\b[^>]*itemprop=["'])legalName(["'][^>]*>)(?:Perfume Registry|PerfumeRegistry)(<\/[^>]+>)/g,(_,a,b,c)=>a+'name'+b+identity.name+c);
}
function files(dir){const result=[];for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())result.push(...files(p));else if(entry.isFile()&&p.endsWith('.html'))result.push(p);}return result;}
function normalizeDirectory(dir){let changed=0;const list=files(dir);for(const file of list){const before=fs.readFileSync(file,'utf8'),after=normalizeHtml(before);if(before!==after){fs.writeFileSync(file,after);changed++;}}return {htmlFiles:list.length,changed};}
module.exports={normalizeHtml,normalizeData,normalizeDirectory,isRetailer,retailerTypes};
if(require.main===module){const dir=process.argv[2];if(!dir)throw Error('Specify directory to normalize');console.log(JSON.stringify({directory:dir,...normalizeDirectory(dir)}));}
