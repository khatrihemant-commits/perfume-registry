'use strict';
// Build-only literal catalog predicates: no scent equivalence, origin, rank or market-price claims.
const {retailPrice}=require('../../assets/catalog-policy.js'),unit=require('../../assets/product-unit-value.js'),depth=require('../../assets/pdp-depth.js'),seg=require('./catalog-segments.cjs');
const MINIMUM=12,normalize=s=>String(s||'').trim().toLowerCase();
const definitions=[
 ...[
 ['dior-sauvage','Christian Dior','Sauvage',/\bsauvage\b/i],
 ['armani-acqua-di-gio','Giorgio Armani','Acqua di Gio',/\bacqua di gio\b/i],
 ['ysl-libre','Yves Saint Laurent','Libre',/\blibre\b/i],
 ['jpg-scandal','Jean Paul Gaultier','Scandal',/\bscandal\b/i],
 ['valentino-born-in-roma','Valentino','Born in Roma',/\bborn in roma\b/i],
 ['prada-luna-rossa','Prada','Luna Rossa',/\bluna rossa\b/i],
 ['versace-eros','Versace','Eros',/\beros\b/i],
 ['versace-dylan','Versace','Dylan',/\bdylan\b/i],
 ['rabanne-invictus','Paco Rabanne','Invictus',/\binvictus\b/i],
 ['rabanne-one-million','Paco Rabanne','1 Million',/\b1 million\b/i],
 ['herrera-good-girl','Carolina Herrera','Good Girl',/\bgood girl\b/i],
 ['viktor-rolf-spicebomb','Viktor & Rolf','Spicebomb',/\bspicebomb\b/i],
 ['lattafa-yara','Lattafa','Yara',/\byara\b/i],
 ['rasasi-hawas','Rasasi','Hawas',/\bhawas\b/i],
 ['armaf-odyssey','Armaf','Odyssey',/\bodyssey\b/i],
 // Explicitly deferred when evidence is too small: never publish empty/thin hubs.
 ['afnan-9pm','Afnan','9PM',/\b9pm\b/i]
 ].map(([key,brand,line,re])=>({key,brand,line,en:brand+' '+line+' — sizes & formats',es:brand+' '+line+' — tamaños y formatos',test:p=>normalize(p.brand)===normalize(brand)&&re.test(p.name),basis:'line'})),
 ...[['lattafa-under-25','Lattafa',25],['armaf-under-35','Armaf',35],['mont-blanc-under-50','Mont Blanc',50]].map(([key,brand,limit])=>({key,brand,en:brand+' fragrances under $'+limit,es:brand+' por menos de '+limit+' USD',test:p=>normalize(p.brand)===normalize(brand)&&retailPrice(p.price)<limit,basis:'brand-price',limit})),
 {key:'edp-3-4-oz-under-50',en:'3.4 oz Eau de Parfum under $50',es:'Eau de Parfum de 3.4 oz por menos de 50 USD',test:p=>seg.concentration(p)==='edp'&&normalize(p.size)==='3.4 oz'&&retailPrice(p.price)<50,basis:'size-concentration-price'},
 {key:'unboxed-under-35',en:'Unboxed fragrance listings under $35',es:'Fragancias sin caja por menos de 35 USD',test:p=>depth.packaging(p,false)==='Unboxed'&&retailPrice(p.price)<35,basis:'packaging-price'},
 {key:'listed-oz-under-10',en:'Fragrances below $10 per listed oz',es:'Fragancias por menos de 10 USD por oz indicada',test:p=>{const value=unit.facts(p,retailPrice(p.price));return !!value&&value.perOunce<10;},basis:'unit-value'}
];
const signature=items=>items.map(p=>String(p.id)).sort().join('|');
function expand(products,existing,sourceBrands){
 const owners=new Map(existing.map(h=>[signature(h.items),h])),pages=[],rows=[],byProduct=new Map();
 for(const [offset,d]of definitions.entries()){
  const items=products.filter(d.test),same=owners.get(signature(items));let page=same;
  const state=items.length<MINIMUM?'deferred':same?'reuse':'active';
  if(state==='active'){const key='scale-intent-'+d.key;page={key,en:'/discover/'+key,es:'/es/descubrir/'+key,titleEn:d.en,titleEs:d.es,kind:'intent',items,intent:{basis:d.basis,brand:d.brand||null,line:d.line||null,parent:d.brand?sourceBrands.get(normalize(d.brand))||null:null}};pages.push(page);owners.set(signature(items),page);}
  rows.push({id:121+offset,key:d.key,enQuery:d.en,esQuery:d.es,state,count:items.length,en:state==='deferred'?null:page.en,es:state==='deferred'?null:page.es,basis:d.basis});
  if(state!=='deferred')for(const p of items)if(!byProduct.has(String(p.id)))byProduct.set(String(p.id),page);
 }
 return {pages,rows,byProduct};
}
function context(p,es,parent){const price=retailPrice(p.price),value=unit.facts(p,price),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),budget=[25,35,50].find(n=>price<n);
 const text=es?'Comprar la ficha exacta: '+(p.size||'No especificado')+'; '+depth.packaging(p,true)+'. Precio de la ficha: USD '+price.toFixed(2)+(budget?' (por menos de '+budget+' USD)':'')+'.':'Shop the exact listing: '+(p.size||'Unspecified')+'; '+depth.packaging(p,false)+'. Listing price: USD '+price.toFixed(2)+(budget?' (under $'+budget+')':'')+'.';
 return '<aside data-long-tail-context><p>'+esc(text)+'</p><p>'+esc(value?(es?'Compara el precio por oz indicada: USD ':'Compare price per listed oz: USD ')+value.perOunce.toFixed(2)+(es?'. No implica el mejor precio del mercado ni mide rendimiento.':'. Not a market-lowest-price claim or a performance measure.'):(es?'El precio por oz no está disponible para este formato; no inferimos el volumen de sets o paquetes.':'Price per oz is unavailable for this format; set or bundle volume is not inferred.'))+'</p>'+(parent?'<p><a href="'+(es?parent.es:parent.en)+'">'+esc(es?parent.titleEs:parent.titleEn)+'</a></p>':'')+'</aside>';
}
module.exports={MINIMUM,definitions,signature,expand,context};

function detail(h,es){if(!h.items.length)return '<section data-intent-evidence><p>'+(es?'No hay coincidencias actuales para los criterios de esta selección. Los enlaces publicados se conservan como referencias.':'No listings currently match this selection’s criteria. Published links are retained as references.')+'</p></section>';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),prices=h.items.map(p=>retailPrice(p.price)),counts=get=>{const m=new Map();for(const p of h.items){const key=get(p);m.set(key,(m.get(key)||0)+1);}return [...m].sort(([a],[b])=>String(a).localeCompare(String(b)));},unknown=es?'No especificado':'Unspecified';
 const table=(title,rows)=>'<table><caption>'+esc(title)+'</caption><thead><tr><th scope="col">'+(es?'Etiqueta indicada':'Supplied label')+'</th><th scope="col">'+(es?'Fichas':'Listings')+'</th></tr></thead><tbody>'+rows.map(([label,n])=>'<tr><th scope="row">'+esc(label)+'</th><td>'+n+'</td></tr>').join('')+'</tbody></table>';
 const name=es?h.titleEs:h.titleEn;
 const copy=es?name+': '+h.items.length+' fichas del catálogo. Precios publicados entre USD '+Math.min(...prices).toFixed(2)+' y USD '+Math.max(...prices).toFixed(2)+'. La selección usa únicamente la marca, las palabras de la línea o los atributos y límites de precio indicados; no agrupa por similitud aromática.':name+': '+h.items.length+' catalog listings. Listed prices range from USD '+Math.min(...prices).toFixed(2)+' to USD '+Math.max(...prices).toFixed(2)+'. Selection uses only the indicated brand, literal line words or attribute and price limits; it does not group by scent similarity.';
 const parent=h.intent.parent;
 return '<section data-intent-evidence><h2>'+(es?'Comparar las variantes indicadas':'Compare the labeled variants')+'</h2><p>'+esc(copy)+'</p><p>'+(es?'Comprueba la concentración, las oz literales y el embalaje de cada ficha antes de comprar. Tester, sin caja y set de regalo solo se muestran cuando existe evidencia explícita; no especificado no significa caja de venta. El catálogo no es un recuento de unidades de almacén.':'Check each listing’s concentration, literal oz and packaging before buying. Tester, Unboxed and Gift Set appear only with explicit evidence; unspecified does not mean retail box. Catalog listings are not warehouse-unit counts.')+'</p>'+table(es?'Concentraciones indicadas':'Labeled concentrations',counts(p=>seg.display[seg.concentration(p)]||unknown))+table(es?'Tamaños literales indicados':'Literal listed sizes',counts(p=>p.size||unknown))+table(es?'Embalajes indicados':'Labeled packaging',counts(p=>depth.packaging(p,es)))+'<h2>'+(es?'¿Cómo comparar para buscar un mejor precio por onza?':'How can I compare value per listed ounce?')+'</h2><p>'+(es?'Compara las fichas de la misma edición y concentración. Solo calculamos USD por oz para formatos individuales elegibles; no sumamos volúmenes de sets, no convertimos a mL y no prometemos el precio más bajo frente a otros comercios. El precio por oz no mide duración ni rendimiento.':'Compare the same edition and concentration. USD per oz is calculated only for eligible single-container formats; set volumes are not added, oz is not converted to mL, and no lowest-price claim against other retailers is made. Price per oz does not measure longevity or performance.')+'</p><p><a href="'+(es?'/es/envios-y-devoluciones':'/shipping-and-returns')+'">'+(es?'Envío gratis en EE. UU. desde $50.00; $7.95 por debajo. Devoluciones de artículos sin abrir, 30 días; el cliente paga el envío de devolución.':'Free US shipping at $50.00+; $7.95 below $50.00. Unopened returns within 30 days; customer pays return postage.')+'</a></p>'+(parent?'<p><a data-intent-parent href="'+(es?parent.es:parent.en)+'">'+esc((/^scale-cycle(?:6[89]|7[01])-/.test(h.key)||h.key.startsWith('cycle73-'))?(es?'Ver colección principal':'View parent collection'):(es?'Ver marca: '+parent.name:'Shop brand: '+parent.name))+'</a></p>':'')+'</section>';
}
module.exports.detail=detail;
