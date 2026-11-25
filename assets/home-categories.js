/* Catalog category counts only; no prices, stock mutations or secondary requests. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.HomeCategories=factory();})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const groups=[['mens',"Men's",'Hombre','mens-cologne','colonias-para-hombre','👔'],['womens',"Women's",'Mujer','womens-perfume','perfumes-para-mujer','💐'],['unisex','Unisex','Unisex','unisex-fragrances','fragancias-unisex','✨'],['gift-sets','Gift Sets','Sets de regalo','gift-sets','sets-de-regalo','🎁']];
 function counts(catalog){const result=Object.fromEntries(groups.map(g=>[g[0],0])),seen=new Set();for(const p of catalog||[]){if(!p||!p.id||!p.slug||p.active===false||p.orderable===false||p.status==='archived'||!Object.hasOwn(result,p.category)||seen.has(String(p.id)))continue;seen.add(String(p.id));result[p.category]++;}return result;}
 function cards(catalog,spanish=false){const totals=counts(catalog);return groups.map(([key,en,es,path,pathEs,icon])=>'<a class="cat-card" data-cat="'+key+'" href="'+(spanish?'/es/tienda/'+pathEs:'/shop/'+path)+'"><span class="emoji" aria-hidden="true">'+icon+'</span><h3>'+(spanish?es:en)+'</h3><span class="count" data-count="'+totals[key]+'">'+totals[key].toLocaleString(spanish?'es-US':'en-US')+' '+(spanish?'fichas del catálogo':'catalog listings')+'</span></a>').join('');}
 function hydrate(w){if(!w.catalogLoaded||!Array.isArray(w.state?.all)||!w.state.all.length)return;const es=w.document.documentElement.lang==='es';for(const id of ['categoryGrid','categorySsrGrid']){const el=w.document.getElementById(id);if(el){const html=cards(w.state.all,es);if(el.innerHTML!==html)el.innerHTML=html;}}}
 return {groups,counts,cards,hydrate};
});
