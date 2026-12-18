'use strict';
const depth=require('../../assets/pdp-depth.js'),spanish=require('../../assets/spanish-product-title.js');
const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function identity(p,es=false){
 const brand=depth.displayText(p.brand);
 let name=depth.displayText(es?spanish.title(p.name||p.title,p.type):p.name||p.title);
 const type=depth.displayText(p.type),size=depth.displayText(p.size),concentration=(type.match(/extrait(?: de parfum)?|eau de parfum|eau de toilette|eau de cologne|\b(?:EDP|EDT|EDC|parfum)\b/i)||[])[0]||'';
 if(brand&&!name.toLowerCase().startsWith(brand.toLowerCase()))name=brand+' '+name;
 name=depth.displayParts([name,concentration,size,depth.packaging(p,es)])||(es?'Producto':'Product');
 name=depth.quickName(p)||name;
 return {name,sku:String(p.id),title:(depth.quickName(p)?'':(es?'Comprar ':'Buy '))+depth.englishTitle(name)+(es&&depth.quickName(p)?' · Ficha':'')+' · SKU '+p.id,variant:depth.variant(p)};
}
module.exports={identity};
