(function(root){
  'use strict';
  // Catalog input prices are USD supplier prices. Preserve the established storefront rule.
  function retailPrice(value){const n=Number(value);if(!Number.isFinite(n)||n<=0)throw new Error('Invalid catalog price');return Number((n*(n<30?1.5:1.35)).toFixed(2));}
  // Exact reviewed original-9PM EDP listings only; never match Elixir or other flankers.
  function reviewedProduct(p, language='en') {
    const variants={
      'afnan-9pm-eau-de-parfum-spray-unisex-3-4-oz':{id:'560304',size:'3.4 oz'},
      'afnan-9pm-eau-de-parfum-spray-unisex-5-07-oz':{id:'568063',size:'5.07 oz'}
    };
    const v=variants[p.slug];if(!v||String(p.id)!==v.id)return null;
    const es=language==='es';
    const description=es?
      'Afnan 9PM Eau de Parfum, '+v.size+'. Esta ficha corresponde al 9PM original en espray EDP, no a 9PM Elixir Intense ni a un set. Afnan describe su perfil como especiado y frutal. Su lista de notas indica bergamota, lavandín, canela y manzana en la salida; muguete y flor de azahar en el corazón; y pachulí, ámbar, vainilla y haba tonka en el fondo. Son notas publicadas por la marca, no un análisis de ingredientes ni una prueba de uso nuestra. La página de referencia del fabricante presenta el frasco de 100 ml; la cantidad de esta compra es la indicada en este título: '+v.size+'. Compara el tamaño y el precio de la versión exacta. Afnan presenta 9PM como Pour Homme, mientras nuestro catálogo clasifica estas fichas como unisex; esa etiqueta comercial no determina quién puede disfrutarlo. Si te atraen las descripciones de fruta, especias y vainilla, puede ser una opción para probar, sin garantizar duración, proyección ni cumplidos. No hemos realizado pruebas comparativas de uso. Consulta el estado del envase en la ficha y no presupongas precinto, tapón ni extras de regalo. Revisa el total, los gastos de envío y las condiciones de devolución antes de pedir.':
      'Afnan 9PM Eau de Parfum, '+v.size+'. This listing is the original 9PM EDP spray, not 9PM Elixir Intense or a gift set. Afnan describes its profile as spicy and fruity. The brand’s published note list names bergamot, lavandin, cinnamon and apple at the top; muguet and orange blossom in the heart; and patchouli, amber, vanilla and tonka bean in the base. These are manufacturer-described notes, not an ingredient analysis or our own wear-test results. The manufacturer reference presents a 100 ml bottle; the quantity purchased here is the size stated in this listing: '+v.size+'. Compare the exact size and price rather than assuming every 9PM offer is the same bottle. Afnan presents 9PM as Pour Homme, while our catalog classifies these listings as unisex; that shopping label does not determine who can enjoy the fragrance. If fruit, spice and vanilla descriptions appeal, it may be worth trying, without a promise of longevity, projection or compliments. We have not conducted comparative wear tests. Check the listed packaging condition rather than assuming a seal, cap or gift extras. Review your total, delivery charges and return terms before ordering.';
    return {description,sourceUrl:'https://my.afnan.com/products/9-pm',sourceLabel:es?'Fuente: Afnan, 9 PM; lista de notas del fabricante, no pruebas de duración':'Source: Afnan, 9 PM; manufacturer note list, not wear-time evidence'};
  }
  function productDescription(p, language='en') {
    const reviewed=reviewedProduct(p,language);if(reviewed)return reviewed.description;
    const text=String(p.desc||p.description||'').trim(),es=language==='es';
    const pilot=['calvin-klein-obsession-eau-de-toilette-spray-6-7-oz','calvin-klein-obsession-body-spray-5-4-oz','fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz','calvin-klein-obsession-eau-de-parfum-spray-tester-3-4-oz'].includes(p.slug);
    const substantive=text.split(/\s+/).length>=25&&!/…|\.\.\.$/.test(text)&&!pilot;
    const name=String(p.name||p.title||(es?'Fragancia':'Fragrance'));
    const identity=String(p.slug||'')+' '+String(p.type||'')+' '+name;
    const parts=[name+'.'];
    if(p.brand)parts.push((es?'Marca indicada en el catálogo: ':'Catalog-listed brand: ')+p.brand+'.');
    if(p.size&&!name.toLowerCase().includes(String(p.size).toLowerCase()))parts.push((es?'Cantidad indicada para esta variante: ':'Listed quantity for this variant: ')+p.size+'.');
    if(p.type)parts.push((es?'Presentación de esta ficha: ':'This listing’s format: ')+p.type+'.');
    if(/tester|probador/i.test(identity))parts.push(es?'Esta ficha corresponde a un tester. No presupongas caja de regalo, precinto ni tapón; comprueba el embalaje de la oferta seleccionada.':'This listing is a tester. Do not assume a gift box, seal or cap; check the selected offer’s packaging.');
    else if(/unboxed|sin-caja|sin caja/i.test(identity))parts.push(es?'Esta variante se indica sin caja. Tenlo en cuenta si buscas una presentación para regalo.':'This variant is listed as unboxed. Consider that condition when choosing a gift.');
    else if(/gift.set|set-de-regalo|estuche/i.test(identity))parts.push(es?'Esta ficha corresponde a un set. Los componentes y cantidades son los del título; no presupongas productos adicionales.':'This is a set listing. Its components and quantities are those stated in the title; do not assume additional items are included.');
    else if(/body.spray|body.mist|fragrance.mist|espray.corporal|bruma/i.test(identity))parts.push(es?'Esta presentación es un espray o bruma corporal, no debe compararse como si fuera un eau de parfum o un eau de toilette del mismo nombre.':'This format is a body spray or mist. It should not be compared as though it were an eau de parfum or eau de toilette of the same name.');
    else if(/refill|recarga/i.test(identity))parts.push(es?'La ficha indica una recarga. Comprueba el formato y la compatibilidad antes de comprar; no presupongas que incluye un frasco independiente.':'The listing identifies a refill. Check the format and compatibility before buying; do not assume a separate bottle is included.');
    else parts.push(es?'Compara esta presentación y cantidad exactas con otras ofertas. Las versiones con nombres parecidos pueden tener distinta concentración, tamaño o embalaje.':'Compare this exact format and quantity with other offers. Similarly named versions may differ in concentration, size or packaging.');
    if(substantive)parts.push((es?'Descripción del proveedor, no verificada de forma independiente: ':'Supplier description, not independently verified: ')+text);
    parts.push(es?'Esta descripción se basa en los datos de la ficha del proveedor, no en pruebas de uso nuestras. No tenemos notas olfativas verificadas para añadir a esta variante. Consulta el tamaño, la concentración y las condiciones de envío y devolución antes de pedir.':'This description uses supplier listing details, not our own wear tests. We do not have verified scent notes to add for this variant. Review shipping and return terms before ordering.');
    return parts.join(' ');
  }
  // Numeric values are accepted only when actually supplied; never synthesize reviews.
  function reviewSummary(p){
    const rating=Number(p?.rating), count=Number(p?.reviews??p?.reviewCount);
    if(!Number.isFinite(rating)||rating<1||rating>5||!Number.isInteger(count)||count<=0)return {rating:'',reviews:'',count:''};
    return {rating:rating.toFixed(1),reviews:String(count),count:String(count)};
  }
  function productImage(p){
    const value=typeof p?.image==='string'?p.image.trim():'';
    if(!value||/noimage|placeholder|\/assets\/logo/i.test(value))return '';
    try{const url=new URL(value,'https://www.perfumeregistry.com');return /^https?:$/.test(url.protocol)?url.href:'';}catch{return '';}
  }
  const api={retailPrice,reviewedProduct,productDescription,reviewSummary,productImage};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.CatalogPolicy=api;
})(typeof window==='object'?window:globalThis);
