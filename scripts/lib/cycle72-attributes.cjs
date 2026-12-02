'use strict';
// Literal supplier-catalog fields only. Never interpret prose as a note pyramid or convert ounces.
const seg=require('./catalog-segments.cjs');
function attributes(p){
 const text=[p.name,p.type,p.size].filter(Boolean).join(' '),gender=String(p.gender||'').trim().toLowerCase();
 const volume=/\b(\d+(?:\.\d+)?)\s*ml\b/ig,ml=[...text.matchAll(volume)].map(m=>Number(m[1]));
 const gift=/\bgift\s*set\b|\b\d+\s*(?:piece|pc)\b/i.test(text),tester=/\btester\b/i.test(text),unboxed=/\bunboxed\b/i.test(text);
 return {sku:String(p.id),gender:['men','women','unisex'].includes(gender)?gender:null,concentration:seg.concentration(p),literalSize:p.size||null,explicitMl:!gift&&new Set(ml).size===1?ml[0]:null,packaging:{gift_set:gift,tester,unboxed},notes:null,accords:null,provenance:{gender:'gender (case normalized)',concentration:'literal type/name label',explicitMl:'explicit ml token in name/type/size; sets and conflicting values excluded',packaging:'positive literal name/type/size label only; false means no positive evidence, not verified retail packaging',notes:'No structured supplier field; description prose is not note verification',accords:'No structured supplier field'}};
}
module.exports={attributes};
