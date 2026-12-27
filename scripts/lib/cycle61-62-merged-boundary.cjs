'use strict';
// Exact merged-main stages after the Cycle61/62 snapshot. Do not accept a
// changed baseline or an arbitrary new checkout/Worker source. The Worker is
// first normalized by the existing reversible Worker-boundary chain.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),pins=require('../cycle61-62-baseline.json').sources;
const merged={
 'assets/checkout-page.js':{baseline:'6b7ec0e504ee44315d5f2d4d4d456561a5c952f157040012c0ba356a89ec207a',sha:'7e5d88d67dc40a8d5bc315e363e9da371905b6b4f82e461a4a497a01a9c58aa4',commit:'e846a13d62eadb1d3d5de6ae31dc4467ad9dcc2a'},
 'scripts/generate-checkout-page.cjs':{baseline:'9f2f47ba163d5dc8451e0044c0fbbab2e43a924bef105a9791c636686cf91bbe',sha:'f669cb5aad5b429cf36ece446e8887180c24b4c720bdeb50cef56695f3b60820',commit:'f185e51f41445e08b73ef2c392cd37db630b0259'},
 '_worker.js':{baseline:'e7b6e1c1b40164d7dd100fd8503a94351b2e247a170dd925ae6e2f0a9b3a8a8d',sha:'18974e41740196b03624f50ffe8fd466c0bdd948dd5748305fa57ea42cf509f8',commit:'0582a42a244b7b8bc306eb37d681d2aec1fe33a8'}
};
function verify(file,source,expected=pins[file]){
 assert.equal(expected,pins[file],'Unexpected historical source pin: '+file);const entry=merged[file];if(entry)assert.equal(expected,entry.baseline,'Historical pin changed: '+file);
 if(file==='_worker.js')source=require('./cycle68-worker-boundary.cjs').restore(source.toString());
 const hash=crypto.createHash('sha256').update(source).digest('hex');assert.ok(hash===expected||(entry&&hash===entry.sha),'Unreviewed source change: '+file);return true;
}
module.exports={verify};
