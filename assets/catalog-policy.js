(function(root){
  'use strict';
  // Catalog input prices are USD supplier prices. Preserve the established storefront rule.
  function retailPrice(value){const n=Number(value);if(!Number.isFinite(n)||n<=0)throw new Error('Invalid catalog price');return Number((n*(n<30?1.5:1.35)).toFixed(2));}
  function productDescription(p, language='en') {
    const text=String(p.desc||p.description||'').trim();
    const spanish=language==='es';
    const pilot=['calvin-klein-obsession-eau-de-toilette-spray-6-7-oz','calvin-klein-obsession-body-spray-5-4-oz','fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz'].includes(p.slug);
    if(text&&!/…|\.\.\.$/.test(text)&&!pilot)return text;
    const name=String(p.name||'Fragrance');
    const size=p.size&&!name.toLowerCase().includes(String(p.size).toLowerCase())?' — '+p.size:'';
    const facts=pilot&&p.type?(spanish?' Presentación indicada en el catálogo: ':'Catalog-listed format: ')+p.type+'. ':'';
    const guidance=spanish?'Consulta el tamaño, la concentración y el estado del embalaje antes de comprar. La duración y la proyección varían según la persona y las condiciones.':'Check the listed concentration and packaging condition before ordering. Performance varies by wearer and conditions.';
    const compare=pilot?(spanish?' Compara la presentación y el tamaño exactos: los aerosoles corporales, los perfumes y los sets no son productos equivalentes.':' Compare the exact format and size: body sprays, fragrances and gift sets are not interchangeable listings.'):'';
    return name+size+'. '+facts+guidance+compare;
  }
  const api={retailPrice,productDescription};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.CatalogPolicy=api;
})(typeof window==='object'?window:globalThis);
