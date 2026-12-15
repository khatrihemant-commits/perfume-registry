'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),p=require('../data/final-roadmap-worker-boundary.json'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(s){s=require('./wave4-worker-boundary.cjs').restore(s);assert.equal(sha(s),p.afterSHA256);for(const op of [...p.operations].reverse()){assert.equal(s.split(op.after).length,2);s=s.replace(op.after,()=>op.before);}assert.equal(sha(s),p.beforeSHA256);return s;}module.exports={restore};
