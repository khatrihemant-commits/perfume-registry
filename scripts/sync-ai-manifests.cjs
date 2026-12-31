'use strict';
// Existing resource identities remain stable; sync mirrors and reject stale links.
const fs=require('node:fs'),path=require('node:path');
function sync(root=path.resolve(__dirname,'..')){
 const canonical='https://www.perfumeregistry.com';
 const routes=new Set();for(const file of ['sitemap.xml','sitemap-es.xml'])for(const m of fs.readFileSync(path.join(root,file),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g))routes.add(m[1]);
 // Product pages remain live even when the index-bloat policy removes them from a sitemap.
 const productsFile=path.join(root,'products.json');
 if(fs.existsSync(productsFile))for(const product of JSON.parse(fs.readFileSync(productsFile,'utf8')))if(product&&product.slug){routes.add(canonical+'/products/'+product.slug);routes.add(canonical+'/es/productos/'+product.slug);}
 const resources=['/feed.xml','/feed-es.xml','/guides-feed.xml','/guides-es-feed.xml','/wishlist','/track-order','/ai','/ai-catalog.json','/.well-known/ai-catalog.json','/.well-known/ard.json','/products.json','/robots.txt','/sitemap.xml','/sitemap-es.xml','/llms.txt','/llms-full.txt','/catalog/page/1'];resources.forEach(p=>routes.add(canonical+p));
 const files=['ai-catalog.json','.well-known/ard.json'];let checked=0;
 for(const file of files){const manifest=JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));for(const entry of manifest.entries||[]){if(!routes.has(entry.url))throw Error(file+': stale/unknown resource URL '+entry.url);checked++;}}
 for(const file of ['llms.txt','llms-full.txt']){const text=fs.readFileSync(path.join(root,file),'utf8');for(const m of text.matchAll(/https:\/\/www\.perfumeregistry\.com[^\s<>"`|)\]]*/g)){const url=new URL(m[0].replace(/[.,;]+$/,'')).href;if(!routes.has(url))throw Error(file+': stale/unknown citation URL '+url);checked++;}}
 fs.copyFileSync(path.join(root,'ai-catalog.json'),path.join(root,'.well-known/ai-catalog.json'));
 return {checked,mirrorsIdentical:true,scope:'Build inventory/link validation, not live HTTP or AI indexing'};
}
module.exports={sync};if(require.main===module)console.log(JSON.stringify(sync()));
