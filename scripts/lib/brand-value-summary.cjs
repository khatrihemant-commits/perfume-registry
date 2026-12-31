'use strict';
// Build-time presentation only. Never imported by PDP startup or computed per request.
function condition(p,es){
 const flags=p.packaging||{},labels=[];
 if(p.condition)labels.push(p.condition);
 for(const [k,en,spanish]of [['boxed','explicitly boxed','caja explícita'],['tester','tester','tester'],['unboxed','unboxed','sin caja'],['set','set','set']])if(flags[k])labels.push(es?spanish:en);
 return [...new Set(labels)].join('; ')||(es?'condición no indicada; consulta la ficha':'condition not supplied; check listing');
}
function entryLabel(entry,inStock,es){
 if(inStock)return es?'Menor precio con existencias explícitas y precio verificable: ':'Lowest explicitly in-stock listing with a verified price: ';
 if(entry.stock==='outOfStock')return es?'Precio de entrada del catálogo; ficha marcada como agotada: ':'Catalog entry price; explicitly out of stock: ';
 if(entry.stock==='other')return es?'Precio de entrada del catálogo; estado distinto de disponible: ':'Catalog entry price; other availability status: ';
 return es?'Precio de entrada del catálogo; disponibilidad sin verificar: ':'Catalog entry price; availability unverified: ';
}
function summary(f,es,link,esc,price,entryHtml){
 const s=f.stock,counts=es?
  `${s.inStock} fichas con confirmación explícita de existencias; ${s.outOfStock} marcadas explícitamente como agotadas; ${s.other} con otro estado; ${s.unknown} sin verificar`:
  `${s.inStock} explicitly in-stock listings; ${s.outOfStock} explicitly out of stock; ${s.other} with another status; ${s.unknown} unverified`;
 const availability=es?'Estos datos de catálogo no garantizan cantidades de almacén en tiempo real; un estado desconocido no significa agotado.':'These catalog records do not guarantee live warehouse quantities; unknown status does not mean sold out.';
 const entry=f.lowestInStock||f.entry;
 const detail=entry?'<p data-brand-entry-detail>'+esc(entry.hub?(es?'No hay una ficha equivalente pedible; consulta el catálogo de la marca.':'No orderable matching listing; browse the brand catalog.'):[entry.type,entry.size,condition(entry,es)].filter(Boolean).join(' · '))+'</p>':'';
 const pack=f.pack,breakdown=es?`Caja explícita: ${pack.boxed}; tester: ${pack.tester}; sin caja: ${pack.unboxed}; sets: ${pack.set}; sin etiqueta de condición: ${pack.unknown}. Las etiquetas pueden coincidir; la ausencia de etiqueta no demuestra caja, tapón ni precinto.`:`Explicitly boxed: ${pack.boxed}; tester: ${pack.tester}; unboxed: ${pack.unboxed}; sets: ${pack.set}; no condition label: ${pack.unknown}. Labels can overlap; missing labels do not establish a box, cap or seal.`;
 const unit=f.lowestUnit,unitHtml=unit?(unit.hub?'<p data-brand-unit-min>'+link(unit.href,es?'Ver fichas de '+f.name:'Browse '+f.name+' listings')+'. '+esc(es?'No hay una ficha equivalente pedible para comparar el precio por onza.':'No orderable matching listing is available for the per-ounce comparison.')+'</p>':'<p data-brand-unit-min>'+esc(es?'Menor precio por onza calculable del catálogo (no garantiza existencias): ':'Lowest eligible catalog price per listed ounce (not a stock guarantee): ')+'<strong>'+esc(price(unit.perOunce))+'</strong> USD / '+esc(es?'oz indicada':'listed oz')+' · '+link('/products/'+unit.slug,unit.title)+'. '+esc(es?'Solo compara la misma versión, concentración y condición; excluye envío e impuestos y no convierte mililitros.':'Compare the same edition, concentration and condition only; excludes shipping and tax and does not convert milliliters.')+'</p>'):'<p data-brand-unit-min>'+esc(es?'No hay una comparación por onza verificable con las reglas de cálculo existentes.':'No verified per-ounce comparison meets the existing calculation rules.')+'</p>';
 const terms=es?'Garantía de autenticidad del 100%. Envío a Estados Unidos gratis desde $50; $7.95 por debajo. Devoluciones durante 30 días desde la entrega para artículos sin abrir y en condición original; el cliente paga el porte de devolución.':'100% authenticity guarantee. Free US shipping from $50; $7.95 below. Returns within 30 days of delivery for unopened items in original condition; the customer pays return postage.';
 return '<section data-brand-value-summary aria-label="'+esc(es?'Existencias y valor de '+f.name:f.name+' in-stock and value summary')+'"><h3>'+esc(es?'Resumen de existencias y valor':'In-stock & value summary')+'</h3><p data-brand-stock-evidence>'+esc(counts+'. '+availability)+'</p>'+entryHtml+detail+'<p data-brand-packaging-summary>'+esc(breakdown)+'</p>'+unitHtml+'<aside data-brand-order-terms><h4>'+esc(es?'Autenticidad y condiciones del pedido':'Authenticity and order terms')+'</h4><p>'+esc(terms)+'</p><p>'+link('/shipping-and-returns',es?'Leer condiciones de envío y devoluciones':'Read shipping and returns terms')+' · '+link('/faq',es?'Preguntas de la tienda':'Store FAQ')+'</p></aside></section>';
}
module.exports={summary,entryLabel,condition};
