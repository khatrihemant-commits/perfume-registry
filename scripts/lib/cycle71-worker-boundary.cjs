'use strict';
const crypto=require('node:crypto'),assert=require('node:assert/strict'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(source){source=require('./cycle73-worker-boundary.cjs').restore(source);for(const p of require('../data/cycle71-worker-presentation.json').replacements){assert.equal(sha(p.before),p.beforeSha256);assert.equal(sha(p.after),p.afterSha256);const n=source.split(p.after).length-1;if(n===0){assert.equal(source.split(p.before).length-1,1,'Cycle71 exact old/new hub presentation missing');continue;}assert.equal(n,1,'Cycle71 presentation appears more than once');source=source.replace(p.after,p.before);}return source;}
const __captureBoundary=require('./checkout-capture-boundary.cjs');
module.exports={restore:(...args)=>{if(typeof args[0]==='string')args[0]=__captureBoundary.strip(args[0]);return restore(...args);}};
