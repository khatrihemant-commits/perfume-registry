'use strict';
// Owner-authorized active-feed listing policy; explicit supplier stock wins.
// This is not a real-time warehouse quantity guarantee.
function availabilityPresentation(product, spanish=false) {
 let status=product.availability;
 if(!status||status==='unknown')status=product.in_stock===true?'in_stock':product.in_stock===false?'out_of_stock':
  product.orderable!==false&&product.active!==false&&product.status!=='archived'&&product.id&&product.slug&&Number(product.price)>0?'in_stock':'unknown';
 const statuses={in_stock:'InStock',out_of_stock:'OutOfStock',pre_order:'PreOrder',backorder:'BackOrder'};
 const labels=spanish?{in_stock:'En stock según el catálogo.',out_of_stock:'Agotado según el catálogo.',pre_order:'Pedido anticipado según el catálogo.',backorder:'Pendiente de reposición según el catálogo.'}:{in_stock:'Catalog status: in stock.',out_of_stock:'Catalog status: out of stock.',pre_order:'Catalog status: preorder.',backorder:'Catalog status: backorder.'};
 const known=Object.hasOwn(statuses,status);
 return {schema:known?'https://schema.org/'+statuses[status]:null,
  text:(known?labels[status]:spanish?'Disponibilidad no verificada.':'Availability not verified.')+' '+(spanish?'Confirma la disponibilidad antes de pedir.':'Confirm availability before ordering.')};
}
module.exports={availabilityPresentation};

// Current listing offer observed during the owner-authorized stock-policy audit.
// This is not a claim about the product launch date or warehouse receipt date.
function offerValidFrom(p){return /^\d{4}-\d{2}-\d{2}/.test(p.offer_valid_from||'')?p.offer_valid_from:'2026-11-07';}
function cleanProductName(brand,name,type='',size=''){
 const b=String(brand||'').trim();let n=String(name||b||'Fragrance').replace(/\s+/g,' ').trim();
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 if(b){const repeated=new RegExp('^(?:'+escape(b)+'\\s+){2,}','i');n=n.replace(repeated,b+' ');}
 n=n.replace(/\s*\(([^()]*)\)\s*$/,(all,variant)=>{const base=n.slice(0,n.lastIndexOf('(')).toLowerCase();const missing=variant.split(/[·|]/).map(x=>x.trim()).filter(x=>x&&!base.includes(x.toLowerCase()));return missing.length?' ('+missing.join(' · ')+')':'';});
 for(const part of [type,size].filter(Boolean)){const rx=new RegExp(escape(String(part)),'ig');let seen=false;n=n.replace(rx,m=>{if(seen)return '';seen=true;return m;});}
 if(b&&!(n.slice(0,b.length).toLowerCase()===b.toLowerCase()&&(n.length===b.length||!/[\p{L}\p{N}]/u.test(n.charAt(b.length))))&&!n.toLowerCase().endsWith(' by '+b.toLowerCase()))n=b+' '+n;
 return n.replace(/\s+/g,' ').replace(/\(\s*[·|]?\s*\)/g,'').trim().slice(0,120).trim();
}
module.exports.cleanProductName=cleanProductName;module.exports.offerValidFrom=offerValidFrom;
