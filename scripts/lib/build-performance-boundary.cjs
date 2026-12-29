'use strict';
// Exact reviewed build delta, not a historical baseline repin or an allowlist.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),pin=require('../data/build-performance-boundary.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(source){
 source=require('./answer-first-pilot-build-boundary.cjs').restore(source,pin);
 if(sha(source)===pin.beforeSHA256)return source;
 assert.equal(sha(source),pin.afterSHA256,'Unreviewed build performance boundary change');
 for(const edit of pin.reverseEdits){assert.equal(source.split(edit.after).length,2,'Unique build performance delta');source=source.replace(edit.after,()=>edit.before);}
 assert.equal(sha(source),pin.beforeSHA256,'Build performance restoration mismatch');return source;
}
module.exports={restore};
