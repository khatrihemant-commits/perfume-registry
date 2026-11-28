'use strict';
// Owner-selected expansion only. Facts come from products.json; policy wording is owner verified.
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const definitions=require('./data/priority-brand-pages.json');
const key=s=>String(s||'').normalize('NFKC').replace(/[’‘]/g,"'").trim().toLowerCase();
function entries(catalog){
 const hubs={},faqs={},dictionary={};const pair=(en,es)=>(dictionary[en]=es,en);
 for(const {slug,name,catalogBrand}of definitions){
  const items=catalog.filter(p=>key(p.brand)===key(catalogBrand));if(!items.length)throw Error('Missing verified catalog brand '+slug);
  const sizes=[...new Set(items.map(p=>p.size).filter(Boolean))].sort().slice(0,8),formats=[...new Set(items.map(p=>p.type).filter(Boolean))].sort().slice(0,3),spanishType=require('../assets/spanish-product-title.js').type;
  const context=pair('The '+name+' catalog contains '+items.length+' listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.','El catálogo '+name+' contiene '+items.length+' fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.');
  hubs[slug]={name,matchers:[...new Set([catalogBrand.toLowerCase(),catalogBrand.replace(/'/g,'’').toLowerCase()])],priorityRollout:true,spanishPath:'/es/brand/'+slug,color:'#293b35',heading:pair(name+' Fragrances', 'Fragancias '+name),tagline:pair('Compare '+name+' catalog sizes and formats','Compara tamaños y presentaciones '+name),metaTitle:name+' Fragrances | Sizes & Formats',metaDescription:'Compare '+name+' listings by labeled size, format and packaging. Check each product for current price and catalog availability.',catalogContext:context,catalogContextEs:dictionary[context],introHtml:'<p>'+context+'</p>'};
  faqs[slug]=[
   [pair('Which '+name+' sizes appear in this catalog?','¿Qué tamaños '+name+' aparecen en este catálogo?'),pair(name+' listed sizes include '+sizes.join(', ')+'. These are supplied catalog labels; check the exact product and packaging before choosing.','Los tamaños indicados de '+name+' incluyen '+sizes.join(', ')+'. Son etiquetas del catálogo; comprueba el producto y el embalaje exactos antes de elegir.')],
   [pair('Which '+name+' formats can I compare here?','¿Qué presentaciones '+name+' puedo comparar aquí?'),pair('Examples of supplied '+name+' format labels are: '+formats.join('; ')+'. Sizes and formats identify different listings; consult the linked product details.','Ejemplos de presentaciones indicadas de '+name+': '+formats.map(spanishType).join('; ')+'. Tamaños y presentaciones identifican fichas distintas; consulta los detalles del producto enlazado.')],
   [pair('Where do I check '+name+' price and availability?','¿Dónde consulto el precio y la disponibilidad de '+name+'?'),pair('Check the exact '+name+' product page for its current USD price and catalog-qualified availability. A price per listed ounce is shown only where the supplied format and size support that calculation; it excludes shipping and applicable tax.','Consulta la ficha exacta '+name+' para ver el precio actual en USD y la disponibilidad según el catálogo. El precio por onza indicada solo se muestra cuando tamaño y presentación permiten calcularlo; no incluye envío ni impuestos aplicables.')],
   [pair('What authenticity, shipping and return policies apply to '+name+' orders?','¿Qué políticas de autenticidad, envío y devolución se aplican a pedidos '+name+'?'),pair('PerfumeRegistry offers its 100% authenticity guarantee for '+name+' purchases. US shipping is free on orders of $50 or more and $7.95 below $50. Unopened items in original condition may be returned within 30 days of delivery; the customer pays return postage.','PerfumeRegistry ofrece su garantía de autenticidad del 100% para compras '+name+'. El envío en EE. UU. es gratis desde $50 y cuesta $7.95 por debajo de $50. Los artículos sin abrir y en su condición original pueden devolverse dentro de los 30 días desde la entrega; el cliente paga el envío de devolución.')]
  ];
 }
 return {hubs,faqs,dictionary};
}
// Reconstruct repeated text templates synchronously; keep every runtime config value
// identical while avoiding 25 copies of policy paragraphs in PDP startup config.
function compactBlock(hubs,faqs,catalog){
 const rows=definitions.map(d=>{const items=catalog.filter(p=>key(p.brand)===key(d.catalogBrand));return {slug:d.slug,name:d.name,count:String(items.length),sizes:[...new Set(items.map(p=>p.size).filter(Boolean))].sort().slice(0,8).join(', '),formats:[...new Set(items.map(p=>p.type).filter(Boolean))].sort().slice(0,3).join('; '),matchers:hubs[d.slug].matchers};});
 const first=rows[0],template=JSON.parse(JSON.stringify({hub:hubs[first.slug],faq:faqs[first.slug]})),tokens=['sizes','formats','name','slug','count'];
 function encode(x){if(typeof x==='string'){for(const k of tokens)x=x.split(first[k]).join('{'+k+'}');return x;}if(Array.isArray(x))return x.map(encode);if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,encode(v)]));return x;}
 return '(function(){const template='+JSON.stringify(encode(template))+',rows='+JSON.stringify(rows)+';function fill(x,row){if(typeof x==="string")return x.replace(/\\{(sizes|formats|name|slug|count)\\}/g,(_,k)=>row[k]);if(Array.isArray(x))return x.map(v=>fill(v,row));if(x&&typeof x==="object")return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,fill(v,row)]));return x;}for(const row of rows){const x=fill(template,row);x.hub.matchers=row.matchers;window.BRAND_HUBS[row.slug]=x.hub;window.BRAND_FAQS[row.slug]=x.faq;}})();';
}
function apply(){
 const {hubs,faqs,dictionary}=entries(JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8'))),config=path.join(root,'assets/config.js');let source=fs.readFileSync(config,'utf8').replace(/\n\/\/ priority-brand-pages:start[\s\S]*?\/\/ priority-brand-pages:end\n?/g,'');
 source+='\n// priority-brand-pages:start\n'+compactBlock(hubs,faqs,JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8')))+'\n// priority-brand-pages:end\n';fs.writeFileSync(config,source);
 const file=path.join(root,'assets/spanish-ui-overrides.json'),dict=JSON.parse(fs.readFileSync(file,'utf8'));Object.assign(dict,dictionary);fs.writeFileSync(file,JSON.stringify(dict,null,2)+'\n');
 const routeFile=path.join(__dirname,'spanish-route-map.json'),routes=JSON.parse(fs.readFileSync(routeFile,'utf8'));for(const d of definitions)routes['/brand/'+d.slug]='/es/brand/'+d.slug;fs.writeFileSync(routeFile,JSON.stringify(routes,null,2)+'\n');require('./generate-spanish-routes.js');
 console.log('Priority brand pages: '+definitions.length+' catalog-backed bilingual additions.');
}
module.exports={definitions,key,entries,apply};if(require.main===module)apply();
