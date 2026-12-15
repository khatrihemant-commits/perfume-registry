'use strict';
const {ids}=require('../data/catalog-link-priority.json'),{eligible}=require('../../assets/pdp-comparison.js'),{productImage}=require('../../assets/catalog-policy.js'),{validBrand}=require('./product-feed.cjs');
const ranks=new Map(ids.map((id,i)=>[id,i]));
function linkable(p){return eligible(p)&&validBrand(p.brand)&&!!productImage(p);}
function prioritize(items){return [...items].sort((a,b)=>(ranks.get(String(a.id))??ids.length)-(ranks.get(String(b.id))??ids.length)||String(a.id).localeCompare(String(b.id)));}
module.exports={ids,linkable,prioritize};
