'use strict';
// Historic editorial examples are not offers. Keep reviewed, supplier-missing
// products as links only when the guide explicitly tells readers to check stock
// and the current catalog keeps the exact published identity nonorderable.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const availability=require('./product-feed.cjs').availability;
function check(row,item,product,root){
 const status=availability(product);
 if(status==='in_stock')return false;
 assert.equal(status,'out_of_stock',item.sku);
 assert.equal(product.catalog_status,'missing_from_supplier',item.sku);
 assert.equal(product.in_stock,false,item.sku);assert.equal(product.orderable,false,item.sku);
 assert.equal(String(item.sku),String(product.id),'Retained SKU mismatch');assert.equal(item.productEn,'https://www.perfumeregistry.com/products/'+product.slug,'Retained published product identity mismatch');
 for(const lang of ['en','es']){
  const rel='guide-content'+(lang==='es'?'-es':'')+'/'+row.en.slice(8)+'.html',file=path.join(root,'public',rel),raw=fs.readFileSync(file,'utf8'),html=require('./brand-template-rewrite-retention.cjs').restoreGuide(rel,raw),dom=new JSDOM(html);
  try{const doc=dom.window.document,article=doc.querySelector('article'),href=(lang==='es'?'/es/productos/':'/products/')+product.slug;assert.ok(article,'Missing editorial article');assert.ok([...article.querySelectorAll('a[href]')].some(a=>a.getAttribute('href')===href),'Retained product link missing');assert.match(article.textContent,lang==='es'?/\b(?:confirma|verifica)\b[^.!?]{0,100}\bdisponibilidad/i:/\b(?:confirm|verify)\b[^.!?]{0,100}\bavailability/i,'Visible availability qualification missing');assert.match(require('./availability-presentation.cjs').availabilityPresentation(product,lang==='es').text,lang==='es'?/Agotado/:/out of stock/);}finally{dom.window.close();}
 }
 return true;
}
module.exports={check};
