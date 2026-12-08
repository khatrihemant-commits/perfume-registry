'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),YAML=require('yaml');
test('manual submissions gate rendered delta on fresh build and preserve accepted baseline ordering',()=>{
 const w=YAML.parse(fs.readFileSync(path.resolve(__dirname,'../../.github/workflows/auto-index.yml'),'utf8'));
 assert.deepEqual(Object.keys(w.on),['schedule','workflow_dispatch']);
 assert.deepEqual(w.on.schedule,[{cron:'47 8 * * *'}]);
 assert.equal(w.jobs.submit.steps.find(s=>s.name==='Wait for this revision to be live').if,"github.event_name == 'workflow_dispatch' && inputs.indexnow");
 const steps=w.jobs.submit.steps,find=n=>steps.findIndex(s=>s.name===n);
 const build=find('Build fixtures only for explicitly requested rendered IndexNow delta'),submit=find('Submit page URLs through IndexNow'),persist=find('Persist successful IndexNow baseline');
 assert.ok(build>find('Wait for this revision to be live')&&submit>build&&persist>submit);
 assert.equal(steps[build].if,'inputs.indexnow');assert.equal(steps[submit].if,'inputs.indexnow');
 assert.match(steps[persist].if,/outcome == 'success'/);
 assert.equal(steps.filter(s=>s.run==='bash build.sh').length,1);
 assert.ok(steps.some(s=>s.run==='node scripts/run-tests.cjs indexing'));
 assert.equal(w.jobs.submit.env.DEPLOYMENT_WAIT_SECONDS,'600');
 assert.equal(w.jobs.submit['timeout-minutes'],15);
 const spanish=steps.find(s=>s.name==='Submit Spanish sitemap to Google (only when live)');assert.match(spanish.run,/collectSitemap/);assert.doesNotMatch(spanish.run,/grep|<urlset/);
});

test('sitemap-only runs validate live inventory and verify API acceptance without an exact revision gate',()=>{
 const w=YAML.parse(fs.readFileSync(path.resolve(__dirname,'../../.github/workflows/auto-index.yml'),'utf8'));
 const steps=w.jobs.submit.steps;
 assert.equal(steps.find(s=>s.name==='Fetch and validate shared sitemap snapshot').if,undefined);
 for(const step of steps.filter(s=>/^Submit (sitemap|Spanish sitemap) to Google/.test(s.name||'')))assert.match(step.run,/check-google-submission.cjs/);
 const {accepted}=require('../check-google-submission.cjs');
 assert.equal(accepted({status:'SUCCESS',httpStatus:204}),true);
 for(const report of [null,{}, {status:'SKIPPED'},{status:'WARNING'},{status:'SUCCESS',httpStatus:403},{status:'SUCCESS',httpStatus:500}])assert.equal(accepted(report),false);
});
