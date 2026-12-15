'use strict';
const assert=require('node:assert/strict'),ledger=require('../data/cycle79-worker-boundary.json');
function restore(source){source=require('./cycle81-worker-boundary.cjs').restore(source);assert.equal(ledger.ownerApproved,true);if(source.includes(ledger.after)){assert.equal(source.split(ledger.after).length,2,'Only one exact approved Cycle79 PDP display hook');return source.replace(ledger.after,ledger.before);}assert.equal(source.split(ledger.before).length,2,'Missing exact prior PDP title hook');assert.ok(!source.includes('cycle79-pdp-labels:'));return source;}
module.exports={restore};
