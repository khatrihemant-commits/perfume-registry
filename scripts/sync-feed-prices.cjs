'use strict';
const fs=require('node:fs'),path=require('node:path');
const {productImage}=require('../assets/catalog-policy.js');
const {normalizeProduct,validBrand}=require('./lib/product-feed.cjs');
const {googleProductCategory}=require('./lib/google-product-category.cjs');
const root=path.resolve(__dirname,'..'),products=require('../products.json');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function item(p){if(!productImage(p)||!validBrand(p.brand))return '';const facts=normalizeProduct(p);
 // Active-feed orderability is the authorized listing policy. Explicit supplier
 // unavailable stock wins; unknown non-orderable records do not get invented stock.
 const fields={id:facts.id,title:facts.title,description:facts.description,link:facts.link,image_link:facts.image_link,price:facts.price,availability:facts.availability==='unknown'?undefined:facts.availability==='pre_order'?'preorder':facts.availability,brand:facts.brand,condition:'new',google_product_category:googleProductCategory(p)};
 if(facts.availability_date)fields.availability_date=facts.availability_date;
 // Missing identifiers are unknown, not proof they do not exist.
 if(p.gtin&&/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(String(p.gtin)))fields.gtin=p.gtin;
 if(p.mpn)fields.mpn=p.mpn;
 return '    <item>\n'+Object.entries(fields).filter(([,v])=>v!==undefined&&v!=='').map(([k,v])=>'      <g:'+k+'>'+esc(v)+'</g:'+k+'>').join('\n')+'\n    </item>';
}
function generate(){const included=products.filter(p=>productImage(p)&&validBrand(p.brand));const xml='<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n  <channel>\n    <title>PerfumeRegistry.com — Designer Fragrance Outlet</title>\n    <link>https://www.perfumeregistry.com</link>\n    <description>Designer fragrance catalog</description>\n'+included.map(item).join('\n')+'\n  </channel>\n</rss>\n';fs.writeFileSync(path.join(root,'feed.xml'),xml);console.log('Retail feed: '+included.length+' eligible products; '+(products.length-included.length)+' excluded without real photos or verified brands.');return {included:included.length,excluded:products.length-included.length};}
module.exports={generate,item};if(require.main===module)generate();
