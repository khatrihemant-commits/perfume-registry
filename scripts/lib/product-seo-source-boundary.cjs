'use strict';
// Exact reviewed SEO presentation title delta only; the historical Worker chain
// pins stay unchanged. Accepts only the exact approved source or its exact
// restored baseline, and reverses only the listed operations.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),pin=require('../data/product-seo-source-boundary.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(file,source){if(file!==pin.file)return source;source=source.toString();if(sha(source)===pin.beforeSHA256)return source;if(sha(source)!==pin.afterSHA256)return source;for(const op of [...pin.operations].reverse()){assert.equal(source.split(op.after).length,2,'Exact authorized SEO region');source=source.replace(op.after,()=>op.before);}assert.equal(sha(source),pin.beforeSHA256,'Restored source is not the exact baseline');return source;}
const __captureBoundary=require('./checkout-capture-boundary.cjs');
module.exports={restore:(file,source)=>{if(typeof source==='string')source=__captureBoundary.strip(source);return restore(file,source);}};
