'use strict';
// Resume only the final comparisons after every sequential release phase passed.
// Initial failure retained: recreated repository lacked PR198's audit object.
const fs=require('node:fs'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process'),vm=require('node:vm');
const r=JSON.parse(fs.readFileSync('reports/cycle89-verification-initial.json')),git=args=>spawnSync('git',args,{cwd:process.env.CYCLE89_REPOSITORY||process.cwd(),encoding:'utf8',maxBuffer:30000000,env:{...process.env,GIT_OPTIONAL_LOCKS:'0'}});
assert.equal(r.errors.length,1);assert.ok(r.errors[0].error.includes("- ''"));assert.equal(r.phases.at(-1).phase,'protected');assert.equal(r.phases.find(p=>p.phase==='canonical-get').checked,25004);assert.equal(r.phases.find(p=>p.phase==='historical').checked,210003);
for(const commit of ['a7090a1ef918f0c3daca8a1b57a67984bb4c5b14','99befe08557886d4d43e0795620900518dc502c9'])assert.equal(git(['cat-file','-t',commit]).stdout.trim(),'commit');
const source=fs.readFileSync('scripts/audit-cycle89.cjs','utf8'),tail=source.slice(source.indexOf(' r.productionChanges='),source.indexOf('\n}catch(e)'));
r.errors=[];r.blockers=[];vm.runInNewContext(tail,{r,git,fs,assert,require},{filename:'cycle89-original-final-comparisons.cjs'});assert.equal(r.passed,true);r.auditResume={reason:'Historical audit object a7090a1e absent in recreated shallow repository; exact object fetched after all release phases passed',initialReport:'reports/cycle89-verification-initial.json',scope:'Only original final comparisons resumed verbatim; no production edit, rebuild or repeated release phases'};fs.writeFileSync('reports/cycle89-verification.json',JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify({passed:r.passed,resume:r.auditResume}));
