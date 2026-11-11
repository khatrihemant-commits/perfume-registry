'use strict';
// Offline completeness audit, NOT Google Rich Results validation or image fetch verification.
const fs=require('node:fs'),path=require('node:path');
function products(value){if(!value||typeof value!=='object')return [];return [...([].concat(value['@type']||[]).includes('Product')?[value]:[]),...Object.values(value).flatMap(v=>Array.isArray(v)?v.flatMap(products):products(v))];}
function inspect(product){
 const errors=[],warnings=[];
 const images=[].concat(product.image||[]).map(i=>typeof i==='string'?i:i?.url||i?.contentUrl||'');
 if(!images.some(i=>/^https?:\/\//.test(i)))errors.push('Missing usable image URL');
 if(images.some(i=>/noimage|placeholder|\/assets\/logo/i.test(i)))warnings.push('Placeholder/logo image: requires an actual product photo');
 if(!String(product.description||'').trim())errors.push('Missing description');
 if(!String(typeof product.brand==='string'?product.brand:product.brand?.name||'').trim())errors.push('Missing brand; do not invent a GTIN');
 const offers=[].concat(product.offers||[]);if(!offers.length)errors.push('Missing offers');
 for(const offer of offers){
  if(!(Number(offer.price)>0)||offer.priceCurrency!=='USD')errors.push('Missing positive USD offer price');
  const shipping=offer.shippingDetails,returns=offer.hasMerchantReturnPolicy;
  if(!shipping?.shippingRate||!shipping?.shippingDestination||!shipping?.deliveryTime)errors.push('Missing shippingDetails rate/destination/deliveryTime');
  if(!returns?.returnPolicyCategory||returns.merchantReturnDays!==30||!returns.returnFees)errors.push('Missing hasMerchantReturnPolicy details');
 }
 return {errors,warnings};
}
function audit(dir){let htmlFiles=0,productCount=0,withheldSchemaRecords=0;const findings=[];
 function record(data,file){for(const p of products(data)){productCount++;const result=inspect(p);if(result.errors.length||result.warnings.length)findings.push({file,name:p.name,...result});}}
 function visit(folder){for(const ent of fs.readdirSync(folder,{withFileTypes:true})){const file=path.join(folder,ent.name);if(ent.isDirectory())visit(file);else if(ent.name.endsWith('.html')){htmlFiles++;const text=fs.readFileSync(file,'utf8');for(const match of text.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){try{record(JSON.parse(match[1]),path.relative(dir,file));}catch(error){findings.push({file:path.relative(dir,file),errors:['Invalid JSON-LD: '+error.message],warnings:[]});}}}else if(file.includes(path.sep+'spanish-seo'+path.sep)&&ent.name.endsWith('.json')){const records=JSON.parse(fs.readFileSync(file,'utf8'));for(const [route,r]of Object.entries(records)){if(r.merchantEligible===false){withheldSchemaRecords++;if(r.schema?.image)throw Error('Excluded product unexpectedly has photo: '+route);continue;}if(r.schema)record(r.schema,path.relative(dir,file)+':'+route);}}}}visit(dir);
 return {scope:'Offline schema completeness; not Google validation, image accessibility or crawl evidence',htmlFiles,productCount,withheldSchemaRecords,errorCount:findings.reduce((n,r)=>n+r.errors.length,0),warningCount:findings.reduce((n,r)=>n+r.warnings.length,0),findings};
}
module.exports={products,inspect,audit};
if(require.main===module){const report=audit(path.resolve(process.argv[2]||'public'));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,2));console.log(JSON.stringify({htmlFiles:report.htmlFiles,productCount:report.productCount,withheldSchemaRecords:report.withheldSchemaRecords,errorCount:report.errorCount,warningCount:report.warningCount}));if(report.errorCount){console.error(JSON.stringify(report.findings.filter(r=>r.errors.length).slice(0,10)));process.exitCode=1;}}
