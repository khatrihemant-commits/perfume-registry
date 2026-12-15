'use strict';
// Reverse only the user's explicit index.html expectation authorization.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),pin=require('../data/release-conversion-boundary.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function historicalSource(file,source){source=require('./product-gender-source-boundary.cjs').restore(file,source);source=require('./build-engine-config-boundary.cjs').historicalSource(file,source);if(file!=='scripts/test/cycle76-conversion.test.js')return source;source=source.toString();assert.equal(sha(source),pin.afterSHA256);assert.equal(source.split(pin.after).length,2);source=source.replace(pin.after,pin.before);assert.equal(sha(source),pin.beforeSHA256);return source;}
module.exports={historicalSource};
