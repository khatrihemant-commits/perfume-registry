'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),ledger=require('../data/generated-catalog-worker.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(source){if(source.includes('withOrganicGrowthHubs')||source.includes('const retiredLanguage=path.match'))source=require('./organic-growth-worker-boundary.cjs').restore(source);for(const p of ledger.replacements){assert.equal(sha(p.before),p.beforeSha256);assert.equal(sha(p.after),p.afterSha256);if(source.includes(p.after)){assert.equal(source.split(p.after).length,2,'Exact catalog data bridge appears once');source=source.replace(p.after,()=>p.before);}else assert.equal(source.split(p.before).length,2,'Catalog data bridge changed');}return source;}
const __captureBoundary=require('./checkout-capture-boundary.cjs');
module.exports={restore:(...args)=>{if(typeof args[0]==='string')args[0]=__captureBoundary.strip(args[0]);return restore(...args);}};
