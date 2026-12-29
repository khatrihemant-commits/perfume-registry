'use strict';
// Existing destinations only; no synthetic note pages or inferred product membership.
const categories={mens:['mens-cologne',"Men’s cologne"],womens:['womens-perfume',"Women’s perfume"],unisex:['unisex-fragrances','Unisex fragrances'],'gift-sets':['gift-sets','Fragrance gift sets']};
const retained=require('../data/historical-shopping-guide-links.json').owners;
const aliases={montblanc:'mont-blanc','dolce-gabbana':'dolce-and-gabbana',mfk:'maison-francis-kurkdjian'};
function shoppingLinks(guide,catalog,hubs,notes){
 const ids=new Set((guide.featuredSkus||[]).map(String));
 const products=catalog.filter(p=>ids.has(String(p.id)));
 const links=new Map();
 for(const p of products){
  const hub=Object.entries(hubs).find(([_,h])=>(h.matchers||[h.name]).some(n=>String(n).toLowerCase()===String(p.brand||'').toLowerCase()));
  if(hub){const [key,h]=hub;links.set('/brand/'+(aliases[key]||key),'Compare '+h.name+' fragrances');}
 }
 const historical=retained[guide.slug];
 if(historical){const available=new Map(links);for(const p of products){const c=categories[p.category];if(c)available.set('/shop/'+c[0],c[1]);}if(historical.links.every(({href,label})=>available.get(href)===label))return historical.links.map(x=>({...x}));}
 const result=[...links].map(([href,label])=>({href,label}));
 const used=new Set();
 for(const p of products){const c=categories[p.category];if(c&&!used.has(c[0])&&used.size<2){used.add(c[0]);result.push({href:'/shop/'+c[0],label:c[1]});}}
 const title=String(guide.title||'').toLowerCase();
 return result;
}
module.exports={shoppingLinks};
