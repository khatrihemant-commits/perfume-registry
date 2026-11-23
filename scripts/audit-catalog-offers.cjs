'use strict';
const fs=require('node:fs'),path=require('node:path');
const policy=require('../assets/catalog-policy.js'),{availabilityPresentation}=require('./lib/availability-presentation.cjs');
const identifiers=require('./lib/seo-presentation.cjs').createSeoPresentation().identifiers;
function inspect(schema,p){
 const errors=[];if(!p)return ['Unknown catalog SKU'];const offer=schema.offers||{},price=policy.retailPrice(p.price),ids=identifiers(p);
 if(schema.sku!==String(p.id))errors.push('SKU mismatch');
 if((typeof schema.brand==='string'?schema.brand:schema.brand?.name)!==p.brand)errors.push('Brand mismatch');
 for(const key of ['mpn','gtin','gtin8','gtin12','gtin13','gtin14'])if(schema[key]!==ids[key])errors.push('Identifier mismatch '+key);
 if(Number(offer.price)!==price||offer.priceCurrency!=='USD')errors.push('Retail price/currency mismatch');
 if(offer.availability!==availabilityPresentation(p).schema)errors.push('Availability mismatch');
 if(offer.itemCondition!=='https://schema.org/NewCondition')errors.push('Condition mismatch');
 const shipping=offer.shippingDetails||{},rate=shipping.shippingRate||{},time=shipping.deliveryTime||{},returns=offer.hasMerchantReturnPolicy||{};
 if(rate.currency!=='USD'||Number(rate.value)!==(price>=50?0:7.95)||shipping.shippingDestination?.addressCountry!=='US')errors.push('Shipping rate/destination mismatch');
 for(const [key,min,max]of [['handlingTime',1,2],['transitTime',3,5]])if(time[key]?.minValue!==min||time[key]?.maxValue!==max||time[key]?.unitCode!=='DAY')errors.push('Shipping time mismatch '+key);
 if(returns.applicableCountry!=='US'||returns.merchantReturnDays!==30||returns.returnPolicyCategory!=='https://schema.org/MerchantReturnFiniteReturnWindow'||returns.returnMethod!=='https://schema.org/ReturnByMail'||returns.returnFees!=='https://schema.org/ReturnFeesCustomerResponsibility')errors.push('Return policy mismatch');
 if(schema.review||schema.aggregateRating)errors.push('Unsupported review/rating');
 return errors;
}
function audit(dir='public',catalog=require('../products.json')){
 const byId=new Map(catalog.map(p=>[String(p.id),p])),errors=[],staticCoverage=new Map();let products=0,html=0,withheld=0;
 function walk(v,file){if(!v||typeof v!=='object')return;const types=[].concat(v['@type']||[]);if(Object.hasOwn(v,'review')||Object.hasOwn(v,'aggregateRating'))errors.push(file+': unsupported review/rating property');if(types.some(t=>['Review','AggregateRating'].includes(t)))errors.push(file+': unsupported review/rating');if(types.includes('Product')){products++;if(file.endsWith('.html')){if(!staticCoverage.has(file))staticCoverage.set(file,new Set());staticCoverage.get(file).add(String(v.sku));}errors.push(...inspect(v,byId.get(String(v.sku))).map(e=>file+': '+e));}for(const child of Object.values(v))if(Array.isArray(child))child.forEach(x=>walk(x,file));else walk(child,file);}
 function visit(folder){for(const e of fs.readdirSync(folder,{withFileTypes:true})){const file=path.join(folder,e.name);if(e.isDirectory())visit(file);else if(e.name.endsWith('.html')){html++;for(const m of fs.readFileSync(file,'utf8').matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi))try{walk(JSON.parse(m[1]),file);}catch(error){errors.push(file+': invalid JSON-LD');}}else if(file.includes(path.sep+'spanish-seo'+path.sep)&&e.name.endsWith('.json'))for(const [key,r]of Object.entries(JSON.parse(fs.readFileSync(file)))){if(r.merchantEligible===false){withheld++;continue;}if(r.schema)walk(r.schema,file+':'+key);}}}visit(dir);
 for(const p of catalog)if(policy.productImage(p)){const file=path.join(dir,'products',p.slug+'.html');if(!staticCoverage.get(file)?.has(String(p.id)))errors.push(file+': missing eligible exact Product schema');}
 return {scope:'Offline exact catalog/Offer policy parity, not Merchant Center approval or live inventory',htmlFiles:html,products,withheld,errorCount:errors.length,errors};
}
module.exports={inspect,audit};if(require.main===module){const r=audit(process.argv[2]||'public');if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify({...r,errors:r.errors.slice(0,12)},null,2));if(r.errorCount)process.exitCode=1;}
