'use strict';
// Preserve the ordered comparison links captured for specific protected Spanish
// product pages, but never retain a stale identity, unavailable item, or a
// different concentration. Supplier-missing peers are retained as explicitly
// labeled, nonorderable historical links only. Unknown status or an identity
// change falls back to live selection; the ranking audit still flags changes.
// No price or availability is frozen here.
const owners=require('../data/spanish-ranking-retained-peers.json').owners;
const {eligible}=require('../../assets/pdp-comparison.js');
const {concentration}=require('./catalog-segments.cjs');
function retainedPeers(product,byId){
 const row=owners[product.slug]||require('./protected-product-peers.cjs').owner(product);if(!row||String(product.id)!==row.ownerId)return null;
 const seen=new Set([String(product.id)]),peers=[];
 for(const saved of row.peers){const item=byId.get(saved.id);if(row.before&&['id','slug','name','type','size','brand'].some(key=>item?.[key]!==saved[key]))return null;if(!item||seen.has(saved.id)||!(eligible(item)||(item.catalog_status==='missing_from_supplier'&&item.orderable===false&&item.in_stock===false))||item.slug!==saved.slug||item.name!==saved.name||item.size!==saved.size||concentration(item)!==concentration(product))return null;seen.add(saved.id);peers.push(item);}
 return peers;
}
module.exports={retainedPeers};
