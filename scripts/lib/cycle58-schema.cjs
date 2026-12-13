'use strict';
// Validate complete entities, not legal @id-only references.
function inspect(value){const errors=[],breadcrumbs=[];
 function walk(n){if(!n||typeof n!=='object')return;const types=[].concat(n['@type']||[]);
  if(types.includes('BreadcrumbList')){breadcrumbs.push(n);const rows=n.itemListElement;if(!Array.isArray(rows)||rows.length<2)errors.push('BreadcrumbList requires at least two entries');else rows.forEach((row,i)=>{if(row['@type']!=='ListItem'||row.position!==i+1||typeof row.name!=='string'||!row.name.trim())errors.push('Malformed/sequenced breadcrumb '+i);if(i<rows.length-1||row.item!==undefined){try{const u=new URL(typeof row.item==='object'?row.item['@id']:row.item);if(u.protocol!=='https:'||u.hostname!=='www.perfumeregistry.com')throw Error();}catch(_){errors.push('Invalid breadcrumb item '+i);}}});}
  if(types.some(t=>['Organization','OnlineStore','Store','LocalBusiness'].includes(t))){if(!n.name?.trim())errors.push('Missing organization name');if(n.url){try{if(new URL(n.url).protocol!=='https:')throw Error();}catch(_){errors.push('Invalid organization URL');}}if(n.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n.email))errors.push('Invalid organization email');if(n.address?.addressCountry&&n.address.addressCountry!=='US')errors.push('Invalid ISO retailer country');if(n.sameAs&&(!Array.isArray(n.sameAs)||n.sameAs.some(x=>{try{return new URL(x).protocol!=='https:';}catch(_){return true;}})))errors.push('Invalid organization sameAs');}
  for(const child of Object.values(n))if(Array.isArray(child))child.forEach(walk);else walk(child);
 }walk(value);if(breadcrumbs.length>1)errors.push('Duplicate BreadcrumbList entities');return errors;
}
function htmlSchemas(html){return [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m=>JSON.parse(m[1]));}
module.exports={inspect,htmlSchemas};
