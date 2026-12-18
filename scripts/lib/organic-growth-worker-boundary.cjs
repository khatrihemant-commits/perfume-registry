'use strict';
// Authorized release delta only: reconstruct the complete pre-release Worker.
// Historical expected hashes remain unchanged, and any unrelated edit is rejected.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),pin=require('../data/organic-growth-worker-boundary.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(source){source=require('./final-roadmap-worker-boundary.cjs').restore(source);assert.equal(sha(source),pin.afterSHA256,'Worker differs from reviewed exact SEO/indexing delta');for(const op of [...pin.operations].reverse()){assert.equal(source.split(op.after).length,2,'Exact authorized Worker region');source=source.replace(op.after,()=>op.before);}assert.equal(sha(source),pin.beforeSHA256,'Historical Worker bytes changed outside authorized regions');return source;}
const __captureBoundary=require('./checkout-capture-boundary.cjs');
module.exports={restore:(...args)=>{if(typeof args[0]==='string')args[0]=__captureBoundary.strip(args[0]);return restore(...args);}};
