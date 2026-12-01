/* Display-only comparison: supplier price rules, offers and checkout are not modified. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ProductUnitValue=factory();})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function facts(p,displayPrice){
  if(!p||typeof displayPrice!=='number'||!Number.isFinite(displayPrice)||displayPrice<=0)return null;
  const identity=[p.name,p.type,p.slug].join(' ');
  // Reject non-fragrance formats, fractional/compound sizes, bundles and multiple containers.
  if(/gift|\bset\b|\bbundle\b|\bpair\b|\d\s*[- ]?piece|refill|\bpack\b|\bduo\b|\btrio\b|\b(two|three|four|five|six)\b|\d\s*[x×+]\s*\d|lotion|balm|deodorant|soap|shower|body|after.?shave|candle|diffuser|\boil\b|cream|powder/i.test(identity))return null;
  if(!/eau\s+de\s+(parfum|toilette|cologne)|\b(parfum|extrait|edp|edt|edc|cologne)\b/i.test(p.type||''))return null;
  const match=String(p.size||'').trim().match(/^(\d+(?:\.\d+)?)\s+oz$/i);if(!match)return null;
  const ounces=Number(match[1]);if(!Number.isFinite(ounces)||ounces<=0||ounces>34)return null;
  // Size must agree with the exact supplied format suffix; no slug/name guessing.
  const typeSizes=[...String(p.type).matchAll(/(\d+(?:\.\d+)?)\s+oz\b/gi)];
  if(typeSizes.length!==1||Number(typeSizes[0][1])!==ounces||/\d\s*\/\s*\d/.test(p.type))return null;
  return {size:String(p.size).trim(),ounces,price:displayPrice,perOunce:displayPrice/ounces};
 }
 function property(p,price,language='en'){const f=facts(p,price);return f?{'@type':'PropertyValue',name:language==='es'?'Precio por onza indicada':'Price per listed ounce',value:Number(f.perOunce.toFixed(2)),unitText:'USD/catalog oz',description:language==='es'?'Precio del artículo dividido por las onzas indicadas; no es una conversión a mL.':'Item price divided by listed ounces; not an mL conversion.'}:null;}
 function html(p,price,language='en'){
  const f=facts(p,price);if(!f)return '';const es=language==='es';
  return '<aside id="pdUnitValue" data-no-translation aria-label="'+(es?'Comparación por tamaño':'Size-based value comparison')+'" style="font-size:14px;line-height:1.6;margin:12px 0;padding:12px;border:1px solid #dedbd5;border-radius:8px;overflow-wrap:anywhere"><dl style="margin:0"><dt>'+(es?'Precio por onza indicada':'Price per listed ounce')+'</dt><dd style="margin:0;font-weight:600">USD '+f.perOunce.toFixed(2)+' / '+(es?'oz indicada':'listed oz')+'</dd><dt>'+(es?'Cálculo para esta ficha':'Calculation for this listing')+'</dt><dd style="margin:0">USD '+f.price.toFixed(2)+' ÷ '+esc(f.size)+'</dd></dl><p style="margin:8px 0">'+(es?'Compara solo la misma fragancia, concentración y condición. No incluye envío ni impuestos aplicables; no prueba ahorro frente a otra tienda. La unidad del catálogo es «oz»: no inferimos mL ni si se refiere a volumen o peso.':'Compare only the same fragrance, concentration and condition. Excludes shipping and applicable tax; not evidence of savings against another store. The catalog unit is “oz”: we do not infer mL or whether it denotes volume or weight.')+'</p><a href="'+(es?'/es/indice-precios-perfumes':'/fragrance-price-index')+'">'+(es?'Método del índice del catálogo':'Catalog index methodology')+'</a></aside>';
 }
 function compact(p,price,language='en'){const f=facts(p,price);return f?'<p class="card-unit-value" data-no-translation><a href="#card-unit-methodology" aria-label="'+(language==='es'?'Precio por onza indicada':'Price per listed ounce')+'">USD '+f.perOunce.toFixed(2)+' / '+(language==='es'?'oz indicada':'listed oz')+'</a></p>':'';}
 function methodology(language='en'){return '<aside id="card-unit-methodology" data-no-translation><h2>'+(language==='es'?'Método de comparación por tamaño':'Size comparison methodology')+'</h2><p>'+(language==='es'?'Precio del artículo dividido por las oz indicadas, solo para frascos de fragancia individuales elegibles. Compara la misma edición, concentración y condición. Excluye envío e impuestos; no demuestra ahorro ni rendimiento. No convertimos a mL ni inferimos volumen o peso.':'Item price divided by listed oz, only for eligible single fragrance bottles. Compare the same edition, concentration and condition. Excludes shipping and tax; not evidence of savings or performance. No mL conversion or volume/weight inference.')+'</p></aside>';}
 return {facts,property,html,compact,methodology};
});
