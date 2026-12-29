'use strict';
// Reverse only the exact pre-existing Bleu/Sauvage editorial source advance.
// Both endpoints and the unique changed line are pinned; unrelated config edits
// cannot be hidden by this boundary.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex'),raw=fs.readFileSync(path.join(__dirname,'../data/historical-config-retention.json.gz'));
assert.equal(sha(raw),'ed95e01d7b71db6faec088dcf672341133965890a0f4ed77b332cf6c99c1d6b0','Historical config evidence changed');const pin=JSON.parse(zlib.gunzipSync(raw));
function restore(source){source=source.toString();if(sha(source)===pin.beforeSHA256)return source;assert.equal(sha(source),pin.afterSHA256,'Unreviewed config change');assert.equal(source.split(pin.after).length,2,'Config editorial region changed');source=source.replace(pin.after,()=>pin.before);assert.equal(sha(source),pin.beforeSHA256,'Historical config reconstruction changed');return source;}
module.exports={restore};
