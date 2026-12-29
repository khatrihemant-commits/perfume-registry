'use strict';
// Preserve captured browsing links when a protected SKU leaves the supplier
// feed. A collection destination is not a claim of stock or an Offer.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict');
let owners;
function row(product){
 if(product?.catalog_status!=='missing_from_supplier'||product.orderable!==false||product.in_stock!==false)return null;
 if(!owners){
  const bytes=fs.readFileSync(path.join(__dirname,'../data/catalog-integration-historical.json.gz')),catalog=JSON.parse(zlib.gunzipSync(bytes));assert.equal(crypto.createHash('sha256').update(JSON.stringify(catalog)).digest('hex'),'0215785b0baf9f15c4f9b25ad4db080f64d7b1531e49f5538995a63b132c8ed0');
  const baseline=JSON.parse(require('./answer-first-pilot-retention.cjs').restoreBaseline('scripts/data/spanish-ranking-baseline.json',fs.readFileSync(path.join(__dirname,'../data/spanish-ranking-baseline.json')))),bySlug=new Map(catalog.map(p=>[p.slug,p]));owners=new Map();
  for(const captured of baseline.pages){const slug=new URL(captured.url).pathname.match(/^\/es\/productos\/([^/]+)$/)?.[1],before=bySlug.get(slug);if(!before)continue;const links=captured.observed.signature?.coreLinks.filter(([,href])=>/^\/es\/descubrir\/(?:concentration|price)-/.test(href))||[];if(links.length===2)owners.set(String(before.id),{...before,links});}
 }
 const before=owners.get(String(product.id));if(!before||['id','slug','name','brand','type','size'].some(key=>product[key]!==before[key]))return null;
 const segments=require('./catalog-segments.cjs');if(segments.concentration(product)!==segments.concentration(before)||segments.priceTier(product)!==segments.priceTier(before))return null;
 const concentration=segments.concentration(product),priceTier=segments.priceTier(product);if(!before.links.some(([,href])=>href==='/es/descubrir/concentration-'+concentration)||!before.links.some(([,href])=>href==='/es/descubrir/price-'+priceTier))return null;
 return {slug:before.slug,name:before.name,type:before.type,size:before.size,concentration,priceTier,links:before.links};
}
module.exports={row};
