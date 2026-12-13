'use strict';
// This exact pure selector is embedded into the Worker and exhaustively tested.
function selectPdpBuyerGuides(product,path,data){
 if(!product||!/^\/(?:products|es\/productos)\/[a-z0-9-]+$/.test(path)||data.protectedPaths.includes(path))return [];
 if(path.split('/').pop()!==product.slug)return [];
 const exact=data.bySku[String(product.id)]||[],brand=data.byBrand[String(product.brand||'').toLowerCase().trim()]||[];
 return [...new Set([...exact,...brand])].slice(0,3);
}
module.exports={selectPdpBuyerGuides};
