'use strict';
// Exact merged-main index shell advance: merchant organization schema and four
// generated catalog blocks. The archived operations reverse only the original
// five source lines, and both endpoints are full-file SHA256 pins.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path');
const pin=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'../data/index-gender-merged-boundary.json.gz'))).toString('utf8'));
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(source){source=source.toString();if(sha(source)===pin.beforeSHA256)return source;if(sha(source)!==pin.afterSHA256)return source;assert.equal(pin.operations.length,5);for(const op of [...pin.operations].reverse()){assert.equal(source.split(op.after).length,2,'Exact merged index region must be unique');source=source.replace(op.after,()=>op.before);}assert.equal(sha(source),pin.beforeSHA256,'Merged index restore mismatch');return source;}
module.exports={restore};
