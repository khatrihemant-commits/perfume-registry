'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process'),path=require('node:path');
test('offline Spanish checkpoints retain exact 545577 override and strict rejection gates',()=>{
 const result=spawnSync('python3',['-m','unittest','discover','-s','scripts/test','-p','test_spanish_checkpoints.py'],{cwd:path.resolve(__dirname,'../..'),encoding:'utf8',timeout:30000});
 assert.equal(result.status,0,(result.stdout||'')+(result.stderr||'')+(result.error||''));
});
