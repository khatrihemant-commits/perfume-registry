'use strict';
const valueSummary=require('./brand-value-summary.cjs');
const selectionPath=require('./brand-selection-path.cjs');
const productLinks=require('./brand-product-links.cjs');
const price=n=>n==null?'—':'$'+n.toFixed(2);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const category={mens:['/shop/mens-cologne',"Men's cologne",'Colonias para hombre'],womens:['/shop/womens-perfume',"Women's perfume",'Perfumes para mujer'],unisex:['/shop/unisex-fragrances','Unisex fragrances','Fragancias unisex'],'gift-sets':['/shop/gift-sets','Gift sets','Sets de regalo']};
function render(slug,f,all,hubs,es,toSpanish){
 const translate=x=>es?toSpanish(x):x,aliases={montblanc:'mont-blanc','dolce-gabbana':'dolce-and-gabbana'},hubSlug=aliases[slug]||slug,hubHref='/brand/'+hubSlug,hubName=(hubs[slug]&&hubs[slug].name)||f.name;
 f=productLinks.resolveFacts(f,{hubHref,hubName});
 const hubLabel=es?'Ver fichas de '+hubName:'Browse '+hubName+' listings',rows=[
  [es?'Total de fichas':'Total listings',String(f.count)],
  [es?'Existencias confirmadas explícitamente':'Explicitly confirmed in stock',f.stock.inStock+(es?' confirmadas; ':' confirmed; ')+f.stock.unknown+(es?' sin verificar':' unverified')],
  [es?'Concentraciones y formatos':'Concentrations and formats',Object.entries(f.formatCounts).map(([s,n])=>s+': '+n).join('; ')],
  [es?'Intervalos de tamaños indicados':'Supplied size ranges',Object.entries(f.ranges).map(([u,[a,b]])=>a+'–'+b+' '+u).join('; ')||(es?'No verificables':'Not verified')],
  [es?'Intervalo de precios de catálogo':'Catalog price range',f.price?price(f.price[0])+'–'+price(f.price[1])+' USD':es?'No verificable':'Not verified']
 ];
 const shared=Object.entries(all).filter(([s])=>s!==slug).map(([s,v])=>({slug:s,count:Object.keys(f.categories).filter(k=>f.categories[k]&&v.categories[k]).length})).filter(v=>v.count).sort((a,b)=>b.count-a.count||hubs[a.slug].name.localeCompare(hubs[b.slug].name)).slice(0,2);
 const selected=(f.topInStock.length?f.topInStock:(f.entry?[f.entry]:[])).filter(p=>!p.hub),link=(path,label)=>'<a href="'+esc(translate(path))+'">'+esc(label)+'</a>',entry=f.lowestInStock||f.entry;
 const intent=entry?(entry.hub?'<p data-brand-entry-price>'+link(entry.href,hubLabel)+'</p>':'<p data-brand-entry-price>'+esc(valueSummary.entryLabel(entry,!!f.lowestInStock,es))+'<strong>'+esc(price(entry.price)+' USD')+'</strong> · '+link('/products/'+entry.slug,entry.title)+'</p>'):'<p>'+(es?'No hay un precio de entrada verificable.':'No verified catalog entry price.')+'</p>';
 return '<section data-brand-catalog-snapshot data-no-translation aria-label="'+esc(es?'Resumen del catálogo '+f.name:f.name+' catalog snapshot')+'"><h2>'+esc(es?'Resumen del catálogo '+f.name:f.name+' catalog snapshot')+'</h2><div style="overflow:auto"><table><caption>'+esc(es?'Datos de las fichas; no son cantidades de almacén.':'Listing facts, not warehouse quantities.')+'</caption><tbody>'+rows.map(([a,b])=>'<tr><th scope="row">'+esc(a)+'</th><td>'+esc(b)+'</td></tr>').join('')+'</tbody></table></div>'+ valueSummary.summary(f,es,link,esc,price,intent)+require('./brand-decision-block.cjs').render(f,es,link,esc,price)+selectionPath.render(f,es,link,esc,price,{hubHref,hubName,brandSlug:hubSlug})+'<nav data-brand-order-links aria-label="'+esc(es?'Explorar fichas y categorías':'Explore listings and categories')+'"><ul>'+Object.keys(f.categories).filter(k=>category[k]).map(k=>'<li>'+link(category[k][0],category[k][es?2:1])+'</li>').join('')+'<li>'+link('/guides/edt-vs-edp-vs-parfum',es?'Guía de concentración y formatos':'Concentration and format guide')+'</li><li>'+link('/guides/bottle-size-tester-gift-set-buying-checklist',es?'Guía de tamaños, testers y sets':'Size, tester and set checklist')+'</li>'+selected.filter(p=>!require('./brand-paa.cjs').prohibited.test(p.title)).map(p=>'<li>'+link('/products/'+p.slug,p.title)+'</li>').join('')+(selected.length?'':'<li>'+link(hubHref,hubLabel)+'</li>')+'</ul><p>'+esc(es?'Otras marcas con categorías de catálogo compartidas: ':'Other brands with shared catalog categories: ')+shared.map(x=>link('/brand/'+(aliases[x.slug]||x.slug),hubs[x.slug].name)).join(' · ')+'</p></nav></section>';
}
function snapshots(all,hubs,toSpanish){return Object.fromEntries(Object.entries(all).map(([s,f])=>[s,{en:render(s,f,all,hubs,false,toSpanish),es:render(s,f,all,hubs,true,toSpanish)}]));}
module.exports={snapshots,render};
