'use strict';
// Sanctioned build-artifact advance boundary for the reviewed Spanish schema
// @id parity refresh. Historical lookup-shard pins stay immutable; only the
// exact 256 reviewed shard artifacts may advance from their pinned build bytes
// to the current published copy. Accepts only the exact pinned historical
// value and returns the single reviewed replacement hash.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),pins=require('../data/published-artifact-advance.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function key(file){const name=String(file||'');if(Object.hasOwn(pins,name))return name;const bare=name.split('/').pop();if(/^[0-9a-f]{2}\.json$/.test(bare)&&Object.hasOwn(pins,'assets/spanish-seo/'+bare))return 'assets/spanish-seo/'+bare;return null;}
function expected(file,historical){const k=key(file);if(!k)return historical;assert.equal(historical,pins[k].beforeSHA256,'Unexpected historical artifact pin: '+file);return pins[k].afterSHA256;}
function verify(file,source){const k=key(file);if(!k)return source;const actual=sha(source);assert.equal(actual,pins[k].afterSHA256,'Unreviewed published artifact change: '+file);return source;}
module.exports={expected,verify,sha};
