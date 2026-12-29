'use strict';
require('./answer-first-pilot.test.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
test('the exact pilot hook restores to an unchanged historical build endpoint; unrelated edits fail closed',()=>{
 const boundary=require('../lib/answer-first-pilot-build-boundary.cjs'),pin=require('../data/build-performance-boundary.json'),source=fs.readFileSync(path.join(__dirname,'../../build.sh'),'utf8');
 const restored=boundary.restore(source,pin),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
 assert.equal(sha(restored),pin.afterSHA256);assert.equal(boundary.restore(restored,pin),restored);
 assert.throws(()=>boundary.restore(source+'# unrelated\n',pin),/boundary change/);
 assert.throws(()=>boundary.restore(source.replace('step node scripts/finalize-answer-first-pilot.cjs','node scripts/finalize-answer-first-pilot.cjs'),pin));
 assert.throws(()=>boundary.restore(source.replace(boundary.hook,boundary.hook+boundary.hook),pin));
 assert.throws(()=>boundary.restore(source.replace('step node scripts/write-deployment-marker','node scripts/write-deployment-marker'),pin),/boundary change/);
});
