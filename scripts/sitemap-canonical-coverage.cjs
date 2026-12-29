'use strict';
const fs=require('node:fs'),path=require('node:path');
// Spanish canonical records carry both routes, including normalized English brand aliases.
function canonicalPairs(root=path.resolve(__dirname,'..')){
 const pairs=new Map([['/fragrance-price-index','/es/indice-precios-perfumes']]);
 for(const r of require('./lib/spanish-seo-inventory.cjs').inventory(root,'assets/spanish-seo').records){
  const key=r.key;if(!r.index||r.spanishPath!==key)continue;
  if(!r.englishPath?.startsWith('/')||!key.startsWith('/'))throw Error('Invalid canonical record: '+key);
  const spanish='/es'+(key==='/'?'':key),prior=pairs.get(r.englishPath);
  if(prior&&prior!==spanish)throw Error('Conflicting canonical language pair: '+r.englishPath);
  pairs.set(r.englishPath,spanish);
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
 const dailyMarker=path.join(root,'public/assets/daily-guide-pairs.json');
 if(fs.existsSync(dailyMarker)){
  const dg=require('./generate-daily-guides.cjs');const daily=dg.pairsOf(dg.loadData());
  if(JSON.stringify(JSON.parse(fs.readFileSync(dailyMarker,'utf8')))!==JSON.stringify(daily))throw Error('Incomplete daily guide integration');
  for(const r of daily){
   if(pairs.has(r.en)&&pairs.get(r.en)!==r.es)throw Error('Daily guide canonical collision: '+r.en);
   if([...pairs].some(([en,es])=>es===r.es&&en!==r.en))throw Error('Daily Spanish guide canonical collision: '+r.es);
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
// Catalog-only publication can reuse verified shard pairs and reciprocal source
// sitemap links. If any source URL lacks a verified owner, the full planner is
// required; never guess a language route from a slug or a directory name.
function catalogPairs(root=path.resolve(__dirname,'..')){
 const assert=require('node:assert/strict'),base='https://www.perfumeregistry.com',pairs=new Map(),reverse=new Map();
 function add(en,es){for(const p of [en,es])assert.ok(p.startsWith('/')&&!p.startsWith('//'),'Unsafe catalog canonical path: '+p);if(pairs.has(en)&&pairs.get(en)!==es)throw Error('Conflicting catalog canonical pair: '+en);if(reverse.has(es)&&reverse.get(es)!==en)throw Error('Conflicting Spanish catalog canonical: '+es);pairs.set(en,es);reverse.set(es,en);}
 function routePath(url){const u=new URL(url);assert.equal(u.origin,base,'Foreign catalog sitemap URL');assert.equal(u.search,'');assert.equal(u.hash,'');return u.pathname;}
 add('/fragrance-price-index','/es/indice-precios-perfumes');
 for(const r of require('./lib/spanish-seo-inventory.cjs').inventory(root,'assets/spanish-seo').records)if(r.index&&r.spanishPath===r.key&&r.englishPath?.startsWith('/')&&r.key.startsWith('/'))add(r.englishPath,'/es'+(r.key==='/'?'':r.key));
 const sources=[];for(const file of ['sitemap.xml','sitemap-es.xml']){const xml=fs.readFileSync(path.join(root,file),'utf8'),entries=require('./lib/sitemap-urlset.cjs').entries(xml);for(const e of entries){const loc=routePath(e.location),links=new Map([...e.xml.matchAll(/hreflang="(en|es)" href="([^"]+)"/g)].map(m=>[m[1],routePath(m[2])]));const own=links.get(file==='sitemap.xml'?'en':'es');if(own)assert.equal(own,loc,'Conflicting source sitemap canonical: '+loc);if(links.has('en')&&links.has('es'))add(links.get('en'),links.get('es'));else if(file==='sitemap.xml'&&links.has('es'))add(loc,links.get('es'));else if(file==='sitemap-es.xml'&&links.has('en'))add(links.get('en'),loc);sources.push({loc,es:file==='sitemap-es.xml'});}}
 if(sources.some(({loc,es})=>es?!reverse.has(loc):!pairs.has(loc)))return null;
 return [...pairs].sort(([a],[b])=>a.localeCompare(b));
}
module.exports={canonicalPairs,catalogPairs};
