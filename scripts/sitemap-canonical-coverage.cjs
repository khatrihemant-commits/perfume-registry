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
 // These routes become eligible only after the normal build has materialized
 // and verified both approved batches, never from manuscripts alone.
 const integrated=path.join(root,'public/assets/approved-guide-pairs.json');
 if(fs.existsSync(integrated)){
 const approved=require('./lib/approved-guide-batches.cjs').pairs();
 if(JSON.stringify(JSON.parse(fs.readFileSync(integrated,'utf8')))!==JSON.stringify(approved))throw Error('Incomplete approved guide integration');
 for(const r of approved){
  if(pairs.has(r.en)&&pairs.get(r.en)!==r.es)throw Error('Approved guide canonical collision: '+r.en);
  if([...pairs].some(([en,es])=>es===r.es&&en!==r.en))throw Error('Approved Spanish guide canonical collision: '+r.es);
  pairs.set(r.en,r.es);
 }}
 const buyerMarker=path.join(root,'public/assets/buyer-qa-pairs.json');
 if(fs.existsSync(buyerMarker)){
  const qa=require('./lib/buyer-qa.cjs');
  if(JSON.stringify(JSON.parse(fs.readFileSync(buyerMarker,'utf8')))!==JSON.stringify(qa.marker()))throw Error('Incomplete buyer Q&A integration');
  for(const r of qa.pairs()){
   if(pairs.has(r.en)&&pairs.get(r.en)!==r.es)throw Error('Buyer guide canonical collision: '+r.en);
   if([...pairs].some(([en,es])=>es===r.es&&en!==r.en))throw Error('Buyer Spanish canonical collision: '+r.es);
   pairs.set(r.en,r.es);
  }
 }
 for(const [en,es]of require('./integrate-delivered-budget.cjs').canonicalPair(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Budget canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-buyer-intent.cjs').canonicalPairs(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Buyer-intent canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-comparison-release.cjs').canonicalPairs(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Buyer-intent canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-roadmap-five.cjs').canonicalPairs(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Buyer-intent canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-roadmap-ten.cjs').canonicalPairs(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Buyer-intent canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-roadmap-fifteen.cjs').canonicalPairs(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Buyer-intent canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-roadmap-twenty.cjs').canonicalPairs(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Buyer-intent canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-roadmap-twentyfive.cjs').canonicalPairs(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Buyer-intent canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-roadmap-thirty.cjs').canonicalPairs(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Buyer-intent canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-roadmap-thirtyfive.cjs').canonicalPairs(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Buyer-intent canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-roadmap-forty.cjs').canonicalPairs(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Buyer-intent canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-roadmap-fortyfive.cjs').canonicalPairs(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Buyer-intent canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-roadmap-fifty.cjs').canonicalPairs(root)){
  if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Buyer-intent canonical collision');
  pairs.set(en,es);
 }
 for(const [en,es]of require('./integrate-roadmap-fiftyfive.cjs').canonicalPairs(root)){if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Wave 7 canonical collision');pairs.set(en,es);}
 for(const [en,es]of require('./integrate-roadmap-sixty.cjs').canonicalPairs(root)){if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Wave 8 canonical collision');pairs.set(en,es);}
 for(const [en,es]of require('./integrate-roadmap-sixtyfive.cjs').canonicalPairs(root)){if(pairs.has(en)||[...pairs.values()].includes(es))throw Error('Wave 8 canonical collision');pairs.set(en,es);}
 return [...pairs].sort(([a],[b])=>a.localeCompare(b));
}
module.exports={canonicalPairs};
