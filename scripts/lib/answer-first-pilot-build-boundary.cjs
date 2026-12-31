'use strict';
// Reverse only the approved two line pilot build hook. Historical pins stay intact.
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const hook='# Five route pilot owns its answer after all historical editorial additions.\nstep node scripts/finalize-answer-first-pilot.cjs\nstep node scripts/finalize-brand-template-rewrites.cjs\n';
function restore(source,pin){
 if(!source.includes('finalize-answer-first-pilot.cjs'))return source;
 assert.equal(source.split(hook).length,2,'Unreviewed pilot build hook');
 const restored=source.replace(hook,''),hash=crypto.createHash('sha256').update(restored).digest('hex');
 assert.ok([pin.beforeSHA256,pin.afterSHA256].includes(hash),'Unreviewed build performance boundary change outside the pilot hook');
 return restored;
}
module.exports={restore,hook};
