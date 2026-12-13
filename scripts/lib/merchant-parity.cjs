'use strict';
// The same fact projection drives feed fields and the final EN/ES Product JSON-LD.
function createMerchantParity(merchantTitle,availability){
 const clean=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
 function facts(p,{spanish=false}={}){return {sku:clean(p.id),brand:clean(p.brand),title:merchantTitle(p,{spanish}),size:clean(p.size),gender:clean(p.gender),product_type:clean(p.category),condition:'new',availability:availability(p),
 // A generic catalog oz is not a supported Merchant Center volume/weight unit.
 // Keep the literal measure in JSON-LD; omit it from feeds unless unambiguous mL.
 unit_pricing_measure:/^\d+(?:\.\d+)?\s*ml$/i.test(clean(p.size))?clean(p.size).replace(/\s+/g,'').toLowerCase():''};}
 function apply(node,p,options){const f=facts(p,options);node.sku=f.sku;node.name=f.title;node.brand={'@type':'Brand',name:f.brand};if(f.size)node.size=f.size;if(f.product_type)node.category=f.product_type;if(f.gender)node.audience={'@type':'PeopleAudience',suggestedGender:f.gender};const props=node.additionalProperty||(node.additionalProperty=[]);for(const [name,value]of [['unit_pricing_measure',f.unit_pricing_measure]])if(value&&!props.some(x=>x.name===name))props.push({'@type':'PropertyValue',name,value});return node;}
 return {facts,apply};
}
const segments=require('./catalog-segments.cjs'),{availability}=require('./product-feed.cjs');
module.exports={createMerchantParity,...createMerchantParity(segments.merchantTitle,availability)};
