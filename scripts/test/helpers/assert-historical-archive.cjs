'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
module.exports=async function(worker,route,method='GET',expectedId){
 const base='https://www.perfumeregistry.com',registry=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../../public/assets/product-url-aliases.json'),'utf8')),token=route.split('/').pop(),id=registry.aliases[token];
 if(!id){assert.equal(token,'boucheron-miss-boucheron-eau-de-parfum-spray-unboxed-3-4-oz','Only the independently unverified old report remains 404');assert.equal(expectedId,undefined);const missing=await worker.dispatchFetch(base+route,{method,redirect:'manual'});assert.equal(missing.status,404);assert.equal(missing.headers.get('location'),null);await missing.arrayBuffer();return;}
 assert.ok(id,'Historical route requires exact registered identity: '+route);if(expectedId)assert.equal(String(id),String(expectedId));assert.equal(registry.archives[id],'archived-sku-'+id,'Must be an archive, never a replacement SKU');
 const target=base+(route.startsWith('/es/')?'/es/productos/':'/products/')+'archived-sku-'+id,r=await worker.dispatchFetch(base+route,{method,redirect:'manual'});assert.equal(r.status,301);assert.equal(r.headers.get('location'),target);assert.equal(await r.text(),'');
 const final=await worker.dispatchFetch(target,{method,redirect:'manual'});assert.equal(final.status,200);assert.equal(final.headers.get('location'),null);assert.match(final.headers.get('x-robots-tag'),/noindex/);const html=await final.text();if(method==='HEAD')assert.equal(html,'');else{assert.ok(html.includes('<link rel="canonical" href="'+target+'"'));assert.doesNotMatch(html,/"@type"\s*:\s*"Offer"|id="pdAddToCart"/);assert.match(html,/archiv|discontinu|unavailable/i);}
};
