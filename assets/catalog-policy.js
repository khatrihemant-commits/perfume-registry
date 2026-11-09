(function(root){
  'use strict';
  // Catalog input prices are USD supplier prices. Preserve the established storefront rule.
  function retailPrice(value){const n=Number(value);if(!Number.isFinite(n)||n<=0)throw new Error('Invalid catalog price');return Number((n*(n<30?1.5:1.35)).toFixed(2));}
  function productDescription(p){const text=String(p.desc||p.description||'').trim();return text&&!/…|\.\.\.$/.test(text)?text:`${p.name || 'Fragrance'}${p.size?' — '+p.size:''}. Check the listed concentration and packaging condition before ordering. Performance varies by wearer and conditions.`;}
  const api={retailPrice,productDescription};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.CatalogPolicy=api;
})(typeof window==='object'?window:globalThis);
