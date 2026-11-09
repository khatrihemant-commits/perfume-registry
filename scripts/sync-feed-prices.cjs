'use strict';
// Keep the existing Merchant fields, but derive prices from the same source as the storefront.
const fs=require('node:fs'),path=require('node:path');
const {retailPrice,productDescription}=require('../assets/catalog-policy.js');
const root=path.resolve(__dirname,'..');
const products=new Map(JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8')).map(p=>[String(p.id),p]));
const file=path.join(root,'feed.xml');let count=0;
const xml=fs.readFileSync(file,'utf8').replace(/<item>[\s\S]*?<\/item>/g,item=>{
 const id=item.match(/<g:id>([^<]+)<\/g:id>/)?.[1],p=products.get(id);
 if(!p)throw Error('Feed product not in active catalog: '+id);
 const description=productDescription(p).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 count++;return item.replace(/<g:description>[\s\S]*?<\/g:description>/,'<g:description>'+description+'</g:description>').replace(/<g:price>[^<]+<\/g:price>/, '<g:price>'+retailPrice(p.price).toFixed(2)+' USD</g:price>');
});
if(count!==products.size)throw Error('Feed/catalog item count mismatch');
fs.writeFileSync(file,xml);console.log('Synchronized retail feed prices: '+count);
