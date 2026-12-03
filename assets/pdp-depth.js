/* Factual PDP presentation only: prices are supplied by existing policy/caller. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PdpDepth=factory();})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // Visible labels only; retained catalog/schema sentinel facts remain unchanged.
 function displayText(value){return String(value??'').replace(/<[^>]*>/g,' ').replace(/\b(?:unspecified|no especificado|unknown|n\/a)\b/gi,' ').replace(/\s+/g,' ').split(/\s*·\s*/).map(s=>s.trim()).filter(Boolean).join(' · ').trim();}
 function displayParts(parts){const result=[],norm=s=>s.toLowerCase().replace(/\s+/g,' ').trim(),contains=(a,b)=>(' '+norm(a)+' ').includes(' '+norm(b)+' ');for(const raw of parts)for(const part of displayText(raw).split(/\s*·\s*/).filter(Boolean)){if(!result.some(existing=>contains(existing,part)))result.push(part);}return result.join(' · ');}
 function variant(p){return displayParts([p.type,p.size]);}
 function packaging(p,es){const text=[p.condition,p.type,p.name].join(' ');return /\bunboxed\b|\bsin caja\b/i.test(text)?(es?'Sin caja':'Unboxed'):/\btester\b|\bprobador\b/i.test(text)?'Tester':/\bgift\s*set\b|\bcoffret\b/i.test(text)?(es?'Set de regalo':'Gift Set'):/\bretail[ -]box(?:ed)?\b|\bboxed\b/i.test(text)?(es?'Caja de venta':'Retail Box'):(es?'No especificado':'Unspecified');}
 function render(p,price,es,brandURL){return '<aside id="pdVerifiedCues" data-no-translation>'+ (displayText(packaging(p,es))?'<p data-packaging="'+esc(packaging(p,false).toLowerCase())+'">'+(es?'Embalaje: ':'Packaging: ')+esc(packaging(p,es))+'</p>':'')+'<p>'+esc(variant(p))+'</p><p>'+(price>=50?(es?'Este artículo alcanza el umbral de envío gratis de $50 en EE. UU.':'This item reaches the $50 free US shipping threshold.'):(es?'Añade USD ':'Add USD ')+(50-price).toFixed(2)+(es?' para alcanzar el umbral de envío gratis de $50.':' to reach the $50 free US shipping threshold.'))+'</p><p><a href="'+(es?'/es/envios-y-devoluciones':'/shipping-and-returns')+'">'+(es?'Envío EE. UU.: gratis desde $50; $7.95 por debajo. Devoluciones: sin abrir, 30 días desde la entrega; el cliente paga el envío de devolución.':'US shipping: free at $50+; $7.95 below. Returns: unopened, 30 days from delivery; customer pays return postage.')+'</a></p>'+(brandURL?'<p><a href="'+esc(brandURL)+'">'+(es?'Ver marca: ':'Shop brand: ')+esc(p.brand)+'</a></p>':'')+'</aside>';}
 function unitSpecification(p,price,es,facts){const value=facts?.(p,price);return value?{'@type':'UnitPriceSpecification',price:Number(value.perOunce.toFixed(2)),priceCurrency:'USD',referenceQuantity:{'@type':'QuantitativeValue',value:1,unitText:'catalog oz'},description:es?'Por oz indicada; sin conversión a mL ni inferencia de volumen o peso.':'Per listed oz; no mL conversion or volume/weight inference.'}:null;}
 function specificationRows(p,price,es,facts){
  const value=facts?.(p,price),unknown=es?'No especificado':'Unspecified';
  const concentration=String(p.type||'').match(/extrait(?: de parfum)?|eau de parfum|eau de toilette|eau de cologne|\b(?:EDP|EDT|EDC|parfum)\b/i)?.[0]||unknown;
  const rows=[
   [es?'Marca':'Brand',p.brand||unknown],
   [es?'Producto / línea':'Product / Line',p.name||p.title||unknown],
   [es?'Concentración':'Concentration',concentration],
   [es?'Oz indicadas':'Listed oz',p.size||unknown],
   [es?'Precio':'Price',Number.isFinite(price)?'USD '+price.toFixed(2):unknown],
   [es?'Precio por oz indicada':'Price per listed oz',value?'USD '+value.perOunce.toFixed(2):(es?'No disponible para esta ficha':'Unavailable for this listing')],
   [es?'Embalaje':'Packaging',packaging(p,es)],
   [es?'Envío en EE. UU.':'US shipping',es?'Gratis desde $50; $7.95 por debajo':'Free at $50+; $7.95 below'],
   [es?'Devoluciones':'Returns',es?'Sin abrir, 30 días desde la entrega; el cliente paga el envío de devolución':'Unopened, 30 days from delivery; customer pays return postage']
  ];
  return rows;
 }
 function specifications(p,price,es,facts){const rows=specificationRows(p,price,es,facts);return '<table data-product-specifications><caption>'+(es?'Especificaciones de la ficha':'Listing specifications')+'</caption><tbody>'+rows.map(([label,value])=>'<tr><th scope="row">'+esc(label)+'</th><td>'+esc(value)+'</td></tr>').join('')+'</tbody></table>';
 }
 return {displayText,displayParts,variant,packaging,render,unitSpecification,specifications,specificationRows};
});
