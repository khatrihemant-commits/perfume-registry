'use strict';
// Exact allowlisted hub presentation delta; historical Worker pins stay unchanged.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),pin=require('../data/wave9-worker-boundary.json'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(source){source=require('./product-seo-source-boundary.cjs').restore('_worker.js',source);if(sha(source)===pin.beforeSHA256)return source;assert.equal(sha(source),pin.afterSHA256,'Unreviewed Wave 9 Worker boundary change');for(const op of [...pin.operations].reverse()){assert.equal(source.split(op.after).length,2);source=source.replace(op.after,()=>op.before);}assert.equal(sha(source),pin.beforeSHA256);return source;}
const __captureBoundary=require('./checkout-capture-boundary.cjs');
module.exports={restore:(...args)=>{if(typeof args[0]==='string')args[0]=__captureBoundary.strip(args[0]);return restore(...args);}};
