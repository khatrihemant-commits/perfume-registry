'use strict';
const fs=require('node:fs'),path=require('node:path');
const identity=require('./lib/business-identity.cjs');
const retailerTypes=new Set(['Organization','Store','OnlineStore','LocalBusiness']);
function isRetailer(value){return value&&typeof value==='object'&&[].concat(value['@type']||[]).some(t=>retailerTypes.has(t))&&(/perfume\s*registry/i.test(value.name||value.legalName||'')||/^https:\/\/(?:www\.)?perfumeregistry\.com\/(?:#|$)/i.test(value['@id']||''));}
function normalizeData(value){
 if(!value||typeof value!=='object')return;
 if(isRetailer(value)){
  value.name=identity.name;value.url=identity.url;value['@id']=identity.url+'#store';delete value.legalName;delete value.geo;
  value.telephone=identity.telephone;value.email=identity.email;
  value.address={...identity.address};value.sameAs=[...identity.sameAs];
  value.openingHoursSpecification={'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'09:00',closes:'18:00',description:identity.hours};
  value.contactPoint=[{'@type':'ContactPoint',name:identity.contactName,telephone:identity.telephone,email:identity.email,contactType:'Customer Service',description:identity.hours},{'@type':'ContactPoint',name:identity.contactName,email:identity.secondaryEmail,contactType:'Customer Service',description:'24/7 Email'}];
  value.image=identity.image;value.logo=identity.logo;Object.assign(value,require('./lib/store-policy-schema.cjs').policies());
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
 const spanish=/<html\b[^>]*\blang=["']es["']/i.test(html);
 const contactName=spanish?'Hannah Khatri, atención al cliente':identity.contactName;
 const contactHours=spanish?'Correo 24/7 · Teléfono de lunes a viernes, 9:00–18:00 EST':identity.hours;
 const contact='<address data-canonical-contact class="footer-contact-grid" itemscope itemtype="https://schema.org/OnlineStore" style="font-style:normal"><span class="footer-contact-block"><strong itemprop="name">'+identity.name+'</strong><span itemprop="address" itemscope itemtype="https://schema.org/PostalAddress"><span itemprop="streetAddress">25 Hillcrest Ave</span>, <span itemprop="addressLocality">Iselin</span>, <span itemprop="addressRegion">NJ</span>, <span itemprop="postalCode">08830</span>, <meta itemprop="addressCountry" content="US"><span data-no-translation>US</span></span></span><span class="footer-contact-block"><strong>'+contactName+'</strong><a itemprop="email" href="mailto:'+identity.email+'">'+identity.email+'</a><a href="mailto:'+identity.secondaryEmail+'">'+identity.secondaryEmail+'</a></span><span class="footer-contact-block"><a itemprop="telephone" href="'+identity.phoneHref+'">'+identity.phoneDisplay+'</a><span>'+contactHours+'</span></span><span class="footer-contact-block"><a href="'+identity.sameAs[0]+'">YouTube @PerfumeRegistry</a></span></address>';
 // Replace legacy NAP blocks with the single canonical, microdata-bearing address.
 html=html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi,footer=>{
  const start=footer.search(/<div\b[^>]*class=["']business-nap["'][^>]*>/i);if(start<0)return footer;
  const tags=/<\/?div\b[^>]*>/gi;tags.lastIndex=start;let depth=0,match;
  while((match=tags.exec(footer))){depth+=/^<\//.test(match[0])?-1:1;if(depth===0)return footer.slice(0,start)+footer.slice(tags.lastIndex);}
  return footer;
 });
 // Remove only legacy footer contact columns; preserve policy/navigation links.
 html=html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi,footer=>footer.replace(/<div><div class="(?:filter-title|footer-col-title)"[^>]*>(?:Contact|Contacto)<\/div><ul>[\s\S]*?<\/ul><\/div>/gi,''));
 html=html.replace(/<address\b[^>]*data-canonical-contact[^>]*>[\s\S]*?<\/address>/gi,'');
 html=html.replace(/<p data-trustpilot-link>[\s\S]*?<\/p>/gi,'');
 const trustpilot='<p data-trustpilot-link><a href="https://www.trustpilot.com/review/perfumeregistry.com" rel="noopener">'+(spanish?'Lee reseñas en Trustpilot':'Read reviews on Trustpilot')+'</a></p>';
 html=html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi,()=>require('./lib/storefront-footer.cjs').footer(spanish,contact,trustpilot));
 if(html.includes('data-storefront-footer')&&!html.includes('data-storefront-chrome'))html=html.replace(/<\/head>/i,'<link rel="stylesheet" href="/assets/storefront-chrome.css" data-storefront-chrome></head>');
 return html.replace(/(?:\+?1[\s()-]*)?800[\s()-]*555[\s-]*0199/g,identity.phoneDisplay)
  .replace(/tel:\(732\) 630-7166/g,identity.phoneHref)
  .replace(/PerfumeRegistry LLC/g,identity.name)
  .replace(/(<(?:strong|span)\b[^>]*itemprop=["'])legalName(["'][^>]*>)(?:Perfume Registry|PerfumeRegistry)(<\/[^>]+>)/g,(_,a,b,c)=>a+'name'+b+identity.name+c);
}
function files(dir){const result=[];for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())result.push(...files(p));else if(entry.isFile()&&p.endsWith('.html'))result.push(p);}return result;}
function normalizeDirectory(dir){let changed=0;const list=files(dir);for(const file of list){const before=fs.readFileSync(file,'utf8'),after=normalizeHtml(before);if(before!==after){fs.writeFileSync(file,after);changed++;}}return {htmlFiles:list.length,changed};}
module.exports={normalizeHtml,normalizeData,normalizeDirectory,isRetailer,retailerTypes};
if(require.main===module){const dir=process.argv[2];if(!dir)throw Error('Specify directory to normalize');console.log(JSON.stringify({directory:dir,...normalizeDirectory(dir)}));}
