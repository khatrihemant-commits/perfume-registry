'use strict';
const depth=require('../../assets/pdp-depth.js'),spanish=require('../../assets/spanish-product-title.js');
const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function identity(p,es=false){
 const unknown=es?'No especificado':'Unspecified',brand=clean(p.brand)||unknown;
 let name=clean(es?spanish.title(p.name||p.title,p.type):p.name||p.title)||unknown;
 const type=clean(p.type),size=clean(p.size),concentration=(type.match(/extrait(?: de parfum)?|eau de parfum|eau de toilette|eau de cologne|\b(?:EDP|EDT|EDC|parfum)\b/i)||[])[0]||unknown;
 // Keep the exact supplied product name; explicit labeled attributes follow it.
 if(name.toLowerCase().startsWith(brand.toLowerCase()))name=brand+name.slice(brand.length);else name=brand+' '+name;
 return {name:[name,concentration,size||unknown,depth.packaging(p,es)].join(' · '),sku:String(p.id),title:(es?'Comprar ':'Buy ')+[name,concentration,size||unknown,depth.packaging(p,es),'SKU '+p.id].join(' · ')};
}
module.exports={identity};
