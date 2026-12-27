'use strict';
// Preserve the pinned historical conversion test while permitting only the
// exact, reviewed merged-source checks in the current test.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),pin=require('../data/cycle76-conversion-test-advance.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(source){source=source.toString();if(sha(source)===pin.beforeSHA256)return source;if(sha(source)!==pin.afterSHA256)return source;for(const op of pin.operations){assert.equal(source.split(op.after).length,2);source=source.replace(op.after,()=>op.before);}assert.equal(sha(source),pin.beforeSHA256);return source;}
module.exports={restore};
