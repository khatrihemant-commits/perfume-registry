(function(root){
  'use strict';
  // Catalog input prices are USD supplier prices. Preserve the established storefront rule.
  function retailPrice(value){const n=Number(value);if(!Number.isFinite(n)||n<=0)throw new Error('Invalid catalog price');return Number((n*(n<30?1.5:1.35)).toFixed(2));}
  function productDescription(p, language='en') {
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
  const api={retailPrice,productDescription};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.CatalogPolicy=api;
})(typeof window==='object'?window:globalThis);
