'use strict';
// Accept either the original branch pin or the exact audited merged-main stage.
// Each stage hashes the entire restored adapter; guide blocks still have their
// own pinned bytes and must be present exactly once in their individual guards.
const assert=require('node:assert/strict');
const {stages}=require('../data/merged-spanish-adapter-boundary.json');
function assertRestored(stage,actual,historical){
 assert.ok(Object.hasOwn(stages,stage),'Unknown Spanish adapter boundary: '+stage);
 assert.ok(actual===historical||actual===stages[stage],`Unrelated Spanish adapter changes (${stage})`);
}
module.exports={assertRestored};
