'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex'),raw=fs.readFileSync(require('node:path').join(__dirname,'../data/catalog-integration-index.json'));assert.equal(sha(raw),'958c1210abdce32a227c2d3489d5558214d371ebfa79b570e2968cd96efdb545');const pin=JSON.parse(raw);
function restore(source){source=source.toString();if(sha(source)===pin.before)return source;source=require('./catalog-index-generated-regions.cjs').restore(source,pin.after);assert.equal(sha(source),pin.after,'Unreviewed integrated index change');assert.equal(pin.operations.length,2);for(const op of pin.operations){assert.equal(source.split(op.after).length,2);source=source.replace(op.after,()=>op.before)}assert.equal(sha(source),pin.before);return source;}
module.exports={restore};
