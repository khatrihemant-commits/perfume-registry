'use strict';
const assert=require('node:assert/strict');
// Fixed editorial pathways are not offers or currently available recommendations.
// Only validated, published stock-only exclusions may use the reference fallback.
function referenceUnavailable(def,p,scope='Editorial'){
 const message=scope+' reference '+def.id+': ';
 assert.ok(p,message+'missing published record');
 assert.equal(p.brand,def.catalogBrand,message+'brand changed');
 const saved=require('../data/published-membership.json').identities[String(p.id)];
 assert.ok(saved&&saved.slug===p.slug,message+'unreviewed or renamed identity');
 assert.ok(Number.isFinite(Number(p.price))&&Number(p.price)>0,message+'invalid current price');
 if(p.catalog_status==='missing_from_supplier'){
  assert.ok(p.orderable===false&&p.in_stock===false&&p.availability==='out_of_stock',message+'inconsistent retained stock flags');
 }
 if(require('./catalog-link-priority.cjs').linkable(p))return false;
 const stockOnly=p.availability==='out_of_stock'&&p.in_stock===false&&p.orderable===false&&p.active!==false&&p.status!=='archived';
 assert.ok(stockOnly&&require('./product-feed.cjs').validBrand(p.brand)&&require('../../assets/catalog-policy.js').productImage(p),message+'not a validated stock-only exclusion; availability='+p.availability+', in_stock='+p.in_stock+', orderable='+p.orderable);
 return true;
}
module.exports={referenceUnavailable};
