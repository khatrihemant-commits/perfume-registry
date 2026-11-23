'use strict';
// Existing destinations only; no synthetic note pages or inferred product membership.
const categories={mens:['mens-cologne',"Men’s cologne"],womens:['womens-perfume',"Women’s perfume"],unisex:['unisex-fragrances','Unisex fragrances'],'gift-sets':['gift-sets','Fragrance gift sets']};
const aliases={montblanc:'mont-blanc','dolce-gabbana':'dolce-and-gabbana',mfk:'maison-francis-kurkdjian'};
function shoppingLinks(guide,catalog,hubs,notes){
 const ids=new Set((guide.featuredSkus||[]).map(String));
 const products=catalog.filter(p=>ids.has(String(p.id)));
 const links=new Map();
 for(const p of products){
  const hub=Object.entries(hubs).find(([_,h])=>(h.matchers||[h.name]).some(n=>String(n).toLowerCase()===String(p.brand||'').toLowerCase()));
  if(hub){const [key,h]=hub;links.set('/brand/'+(aliases[key]||key),'Compare '+h.name+' fragrances');}
 }
 const result=[...links].slice(0,2).map(([href,label])=>({href,label}));
 const used=new Set();
 for(const p of products){const c=categories[p.category];if(c&&!used.has(c[0])&&used.size<2){used.add(c[0]);result.push({href:'/shop/'+c[0],label:c[1]});}}
 const title=String(guide.title||'').toLowerCase();
 if(Object.values(notes).some(n=>n.keywords.some(word=>new RegExp('\\b'+word+'\\b','i').test(title))))result.push({href:'/shop#noteFilterPills',label:'Explore scent-note filters in the shop'});
 return result;
}
module.exports={shoppingLinks};
