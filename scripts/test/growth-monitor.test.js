'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
test('growth monitor keeps only clear, deduplicated guide targets',()=>{
 const python=process.env.PYTHON||'python3';
 const result=spawnSync(python,[path.join(root,'scripts/growth_monitor.py'),'--selftest'],{cwd:root,encoding:'utf8'});
 assert.equal(result.status,0,result.stderr||result.stdout);
 const data=JSON.parse(result.stdout.trim());
 assert.equal(data.selftest,'pass');
 assert.ok(Array.isArray(data.targets));
 assert.ok(data.targets.some(t=>t.startsWith('best rare dragonfruit')||t.startsWith('best rare moonflower')));
 assert.ok(!data.targets.includes('clean fresh'));
 assert.ok(!data.targets.includes('midnight rose lancome best guide'));
});
