'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),pin=require('../data/product-gender-source-boundary.json'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(file,source){const entry=file===pin.file?pin:file===pin.testBoundary.file?pin.testBoundary:null;if(!entry)return source;source=source.toString();if(sha(source)===entry.beforeSHA256)return source;assert.equal(sha(source),entry.afterSHA256,'Unreviewed gender source boundary change');for(const op of [...entry.operations].reverse()){assert.equal(source.split(op.after).length,2);source=source.replace(op.after,()=>op.before);}assert.equal(sha(source),entry.beforeSHA256);return source;}
module.exports={restore};
