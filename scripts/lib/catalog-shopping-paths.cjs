'use strict';
// Only generated, eligible hubs containing an exact selected SKU are linked.
const {hubs}=require('./catalog-hubs.cjs');
const cache=new WeakMap();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function relatedHubs(selected,catalog,current=''){
 let all=cache.get(catalog);if(!all){all=hubs(catalog);cache.set(catalog,all);}
 const ids=new Set(selected.map(p=>String(p.id)));
 return all.filter(h=>h.en!==current&&h.es!==current&&h.items.some(p=>ids.has(String(p.id))));
}
function navigation(selected,catalog,spanish=false,current=''){
 const matches=relatedHubs(selected,catalog,current);if(!matches.length)return '';
 return '<nav data-shopping-paths aria-label="'+(spanish?'Colecciones de estas fichas':'Collections containing these listings')+'"><h2>'+(spanish?'Explora las concentraciones y precios de estas fichas':'Explore these listings by concentration and price')+'</h2><ul>'+matches.map(h=>'<li><a href="'+esc(spanish?h.es:h.en)+'">'+esc(spanish?h.titleEs:h.titleEn)+'</a></li>').join('')+'</ul></nav>';
}
function guideNavigation(spanish=false){const {definitions}=require('./catalog-buying-guides.cjs');return '<nav data-buying-resources aria-label="'+(spanish?'Guías antes de comprar':'Buying resources')+'">'+definitions.map(g=>'<p><a href="'+esc(spanish?g.es:'/guides/'+g.slug)+'">'+esc(spanish?g.titleEs:g.title)+'</a></p>').join('')+'</nav>';}
module.exports={relatedHubs,navigation,guideNavigation};
