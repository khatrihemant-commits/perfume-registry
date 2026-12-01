'use strict';
const fs=require('node:fs'),path=require('node:path');
// Spanish canonical records carry both routes, including normalized English brand aliases.
function canonicalPairs(root=path.resolve(__dirname,'..')){
 const pairs=new Map([['/fragrance-price-index','/es/indice-precios-perfumes']]);
 for(let i=0;i<256;i++){
  const records=JSON.parse(fs.readFileSync(path.join(root,'assets/spanish-seo',i.toString(16).padStart(2,'0')+'.json'),'utf8'));
  for(const [key,r]of Object.entries(records)){
   if(!r.index||r.spanishPath!==key)continue;
   if(!r.englishPath?.startsWith('/')||!key.startsWith('/'))throw Error('Invalid canonical record: '+key);
   const spanish='/es'+(key==='/'?'':key),prior=pairs.get(r.englishPath);
   if(prior&&prior!==spanish)throw Error('Conflicting canonical language pair: '+r.englishPath);
   pairs.set(r.englishPath,spanish);
  }
 }
 for(const h of require('./lib/catalog-hubs.cjs').hubs(require(path.join(root,'products.json'))))pairs.set(h.en,h.es);
 for(const h of require('./lib/curated-collections.cjs').definitions)pairs.set(h.en,h.es);
 for(const pair of require('./lib/catalog-scale.cjs').pairs(require(path.join(root,'products.json'))))pairs.set(...pair);
 return [...pairs].sort(([a],[b])=>a.localeCompare(b));
}
module.exports={canonicalPairs};
