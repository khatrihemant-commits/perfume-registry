'use strict';
const {condition}=require('./brand-value-summary.cjs');
const {prohibited}=require('./brand-paa.cjs');
const links=require('./brand-product-links.cjs');
// Bounded build-time selection, not a bestseller/scent recommendation or stock inference.
function choices(f){
 const view=links.resolveFacts(f,{}),confirmed=view.topInStock.filter(p=>p.stock==='inStock'),pool=confirmed.length?confirmed:[view.entry,view.lowestUnit].filter(Boolean),seen=new Set();
 return pool.filter(p=>{if(p.hub||!p.slug||!Number.isFinite(p.price)||p.price<=0||prohibited.test(p.title)||seen.has(p.id))return false;seen.add(p.id);return true;}).slice(0,3);
}
function render(f,es,link,esc,price,opts={}){
 const rows=opts.rows||choices(f),heading=es?'Compara fichas concretas de '+f.name:'Compare exact '+f.name+' listings';
 const note=es?'Referencias de precio de entrada y valor por onza del catálogo, no recomendaciones con existencias verificadas; compara la misma versión, formato y condición.':'Catalog entry-price and per-ounce reference listings, not verified in-stock recommendations; compare the same edition, format and condition.';
 if(!rows.length){
  if(!opts.hubHref)return '';
  return '<section data-brand-selection-path aria-label="'+esc(heading)+'"><h3>'+esc(heading)+'</h3><p>'+esc(note)+'</p><ul><li data-brand-selection-id="'+esc('hub-'+(opts.brandSlug||f.name))+'">'+link(opts.hubHref,es?'Ver fichas de '+f.name:'Browse '+f.name+' listings')+'</li></ul></section>';
 }
 const confirmed=rows.every(p=>p.stock==='inStock');
 const labels=es?{inStock:'existencias indicadas explícitamente',outOfStock:'ficha marcada como agotada',other:'otro estado de disponibilidad',unknown:'disponibilidad sin verificar'}:{inStock:'explicitly in stock',outOfStock:'explicitly out of stock',other:'other availability status',unknown:'availability unverified'};
 return '<section data-brand-selection-path aria-label="'+esc(heading)+'"><h3>'+esc(heading)+'</h3><p>'+esc(confirmed?(es?'Fichas con confirmación explícita, ordenadas por precio de catálogo; vuelve a comprobar la disponibilidad antes de pedir.':'Explicitly confirmed records, ordered by catalog price; check availability again before ordering.'):note)+'</p><ul>'+rows.map(p=>'<li data-brand-selection-id="'+esc(p.id)+'">'+link('/products/'+p.slug,p.title)+'<p>'+esc([price(p.price)+' USD',p.type,p.size,condition(p,es),labels[p.stock]||labels.unknown].filter(Boolean).join(' · '))+'</p></li>').join('')+'</ul></section>';
}
module.exports={choices,render};
