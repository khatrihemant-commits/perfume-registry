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
    const text=String(p.desc||p.description||'').trim();
    const spanish=language==='es';
    const pilot=['calvin-klein-obsession-eau-de-toilette-spray-6-7-oz','calvin-klein-obsession-body-spray-5-4-oz','fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz','calvin-klein-obsession-eau-de-parfum-spray-tester-3-4-oz'].includes(p.slug);
    if(text&&!/…|\.\.\.$/.test(text)&&!pilot)return text;
    const name=String(p.name||'Fragrance');
    const size=p.size&&!name.toLowerCase().includes(String(p.size).toLowerCase())?' — '+p.size:'';
    const facts=pilot&&p.type&&!name.toLowerCase().includes(String(p.type).toLowerCase())?(spanish?' Presentación indicada en el catálogo: ':'Catalog-listed format: ')+p.type+'. ':'';
    const guidance=spanish?'Consulta el tamaño, la concentración y el estado del embalaje antes de comprar. La duración y la proyección varían según la persona y las condiciones.':'Check the listed concentration and packaging condition before ordering. Performance varies by wearer and conditions.';
    const compare=pilot?(spanish?' Compara la presentación y el tamaño exactos: los aerosoles corporales, los perfumes y los sets no son productos equivalentes.':' Compare the exact format and size: body sprays, fragrances and gift sets are not interchangeable listings.'):'';
    const isTester=/tester/i.test(p.name||''),isBody=/body spray/i.test(p.name||'');
    const specific=pilot?(isTester?(spanish?' Esta ficha corresponde a un tester. No presupongas una caja de regalo o un precinto; comprueba el embalaje indicado antes de regalarlo.':' This listing is a tester. Do not assume gift-box presentation or a seal; check the listed packaging before choosing it as a gift.'):
      isBody?(spanish?' Esta ficha es de un espray corporal, no del eau de toilette o eau de parfum con el mismo nombre. Compara la misma presentación y el mismo tamaño.':' This is a body spray listing, not the eau de toilette or eau de parfum with the same name. Compare prices for the same format and size.'):
      (spanish?' El tamaño y la presentación del título identifican esta variante. Las versiones tester, sin caja y los sets pueden tener fichas y condiciones distintas.':' The title identifies this size and format. Tester versions, unboxed listings and gift sets may have separate pages and different conditions.')):'';
    return name+size+'. '+facts+guidance+(specific||compare);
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
