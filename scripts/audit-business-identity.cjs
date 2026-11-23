'use strict';
const fs=require('node:fs'),path=require('node:path');
const identity=require('./lib/business-identity.cjs');
const {isRetailer}=require('./normalize-business-identity.cjs');
const forbidden=/Outlet (?:Blvd|Bld|Boulevard)\.?|Registry Plaza|PerfumeRegistry LLC|(?:\+?1[\s()-]*)?800[\s()-]*555[\s-]*0199/i;
function inspect(text,file){
 const errors=[];if(forbidden.test(text))errors.push(file+': placeholder identity');
 function walk(value){
  if(!value||typeof value!=='object')return;
  if(isRetailer(value)){
   if(value.legalName)errors.push(file+': unverified retailer legalName');
   for(const contact of [].concat(value.contactPoint||[])){
    if(contact.telephone&&contact.telephone.replace(/\D/g,'')!==identity.telephone.replace(/\D/g,''))errors.push(file+': inconsistent contactPoint phone');
    if(contact.email&&![identity.email,identity.secondaryEmail].includes(contact.email))errors.push(file+': inconsistent contactPoint email');
   }
   if(value.name!==identity.name)errors.push(file+': inconsistent retailer name');
   if(value.telephone&&value.telephone.replace(/\D/g,'')!==identity.telephone.replace(/\D/g,''))errors.push(file+': inconsistent phone');
   if(value.email&&value.email!==identity.email)errors.push(file+': inconsistent email');
   if(value.address)for(const [key,expected]of Object.entries(identity.address))if(value.address[key]!==expected)errors.push(file+': inconsistent address '+key);
  }
  for(const child of Object.values(value))if(Array.isArray(child))child.forEach(walk);else walk(child);
 }
 if(file.endsWith('.html'))for(const match of text.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  try{walk(JSON.parse(match[1]));}catch(_){errors.push(file+': malformed JSON-LD');}
 }
 return errors;
}
function audit(dir){let checked=0;const errors=[];
 function visit(p){for(const e of fs.readdirSync(p,{withFileTypes:true})){const file=path.join(p,e.name);if(e.isDirectory())visit(file);else if(e.isFile()&&/\.(?:html|js|mjs|json|xml|txt|css)$/.test(file)){checked++;errors.push(...inspect(fs.readFileSync(file,'utf8'),file));}}}
 visit(dir);return {directory:dir,checked,errors};
}
module.exports={audit,inspect};
if(require.main===module){const result=audit(process.argv[2]||'public');console.log(JSON.stringify(result,null,2));if(result.errors.length)process.exitCode=1;}
