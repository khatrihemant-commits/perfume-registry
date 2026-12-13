'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),pin=require('../data/approved-guide-build-boundary.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(source){
 if(sha(source)===pin.beforeSHA256)return source;
 source=require('./build-performance-boundary.cjs').restore(source);
 assert.equal(sha(source),pin.afterSHA256,'Unreviewed guide-build boundary change');
 assert.equal(source.split(pin.newHook).length,2);
 const old=source.replace(pin.newHook,'')+pin.oldHook;
 assert.equal(sha(old),pin.beforeSHA256);return old;
}
module.exports={restore};
