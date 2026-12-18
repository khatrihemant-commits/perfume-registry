'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(source,file='_worker.js'){if(file==='_worker.js')source=require('./cycle79-worker-boundary.cjs').restore(source);const r=require('../data/cycle73-guide-assets.json').replacements.find(r=>r.file===file);assert.ok(r);assert.equal(sha(r.before),r.beforeSha256);assert.equal(sha(r.after),r.afterSha256);if(source.includes(r.after)){assert.equal(source.split(r.after).length-1,1);return source.replace(r.after,r.before);}assert.equal(source.split(r.before).length-1,1,'Exact approved guide-hub lookup changed');return source;}
const __captureBoundary=require('./checkout-capture-boundary.cjs');
module.exports={restore:(...args)=>{if(typeof args[0]==='string')args[0]=__captureBoundary.strip(args[0]);return restore(...args);}};
