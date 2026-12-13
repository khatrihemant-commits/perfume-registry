'use strict';
// Publication membership is not purchase eligibility. Never expose projected stock.
const ledger=require('../data/published-membership.json'),projectedRows=new WeakSet();
function withPublishedMembership(catalog,compute){
 const original=new Map(catalog.map(p=>[p,p]));let changed=false;
 const view=catalog.map(p=>{
  if(projectedRows.has(p)||p.catalog_status!=='missing_from_supplier')return p;
  if(p.orderable!==false||p.in_stock!==false||p.availability!=='out_of_stock')throw Error('Retained record must remain unavailable: '+p.id);
  const saved=ledger.identities[String(p.id)];
  if(!saved||saved.slug!==p.slug)throw Error('Unreviewed retained identity: '+p.id);
  if(!saved.eligible)return p;
  const member={...p,orderable:true,in_stock:true,availability:'in_stock'};
  changed=true;projectedRows.add(member);original.set(member,p);return member;
 });
 if(!changed)return compute(catalog);
 return rebindPublished(compute(view),original);
}
function rebindPublished(value,original){
 const seen=new Map();
 function actual(v){
  if(original.has(v))return original.get(v);
  if(v===null||typeof v!=='object')return v;
  if(seen.has(v))return seen.get(v);
  const out=v instanceof Map?new Map():v instanceof Set?new Set():Array.isArray(v)?[]:{};seen.set(v,out);
  if(v instanceof Map)for(const [key,value]of v)out.set(actual(key),actual(value));
  else if(v instanceof Set)for(const value of v)out.add(actual(value));
  else for(const [key,value]of Object.entries(v))out[key]=actual(value);
  return out;
 }
 return actual(value);
}
module.exports={withPublishedMembership,rebindPublished};
