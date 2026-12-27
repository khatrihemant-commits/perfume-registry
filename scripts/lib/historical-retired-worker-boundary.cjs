'use strict';
// Reverse exactly the two reviewed retired-guide redirects after the existing
// Worker boundary chain, preserving the original historical source pin.
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const after='5b2c01d94b4d53094eb8b4f9912ee55ecb5dda18b64dc708a899c7c498e4c9dd',before='a35e136c0d7db5380911991e4cd9663b16a4216b0bd9552e572ae8742f5ea751';
const lines="      '/guides/difference-between-edt-edp-parfum':'/guides/edt-vs-edp-vs-parfum',\n      '/es/guias/diferencias-entre-edt-edp-y-parfum':'/es/guias/edt-frente-a-edp-vs-parfum',\n";
function restore(source){let s=require('./organic-growth-worker-boundary.cjs').restore(source.toString());assert.equal(sha(s),after,'Unexpected retired-guide Worker advance');assert.equal(s.split(lines).length,2,'Retired-guide Worker routes changed');s=s.replace(lines,'');assert.equal(sha(s),before,'Historical Worker changed outside retired-guide routes');return s;}
module.exports={restore};
