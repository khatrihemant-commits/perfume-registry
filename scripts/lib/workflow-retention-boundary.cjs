'use strict';
// Historical guide-retention evidence stays immutable. Only these two reviewed
// workflow revisions are permitted to advance their source pins in current tests.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),pins=require('../data/workflow-retention-boundary.json');
const sha=source=>crypto.createHash('sha256').update(source).digest('hex');
function expected(file,historical){
 if(!Object.hasOwn(pins,file))return historical;
 assert.equal(historical,pins[file].beforeSHA256,'Unexpected historical workflow pin: '+file);
 return pins[file].afterSHA256;
}
function verify(file,source){
 if(!Object.hasOwn(pins,file))return source;
 assert.equal(sha(source),pins[file].afterSHA256,'Unreviewed workflow change: '+file);
 return source;
}
module.exports={expected,verify};
