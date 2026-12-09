'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),YAML=require('yaml');
test('manual submissions gate rendered delta on fresh build and preserve accepted baseline ordering',()=>{
 const w=YAML.parse(fs.readFileSync(path.resolve(__dirname,'../../.github/workflows/auto-index.yml'),'utf8'));
 assert.deepEqual(Object.keys(w.on),['schedule','workflow_dispatch']);
 assert.deepEqual(w.on.schedule,[{cron:'47 8 * * *'}]);
 assert.equal(w.jobs.indexnow.steps.find(s=>s.name==='Wait for this revision to be live').if,"github.event_name == 'workflow_dispatch' && inputs.indexnow");
 const steps=w.jobs.indexnow.steps,find=n=>steps.findIndex(s=>s.name===n);
 const build=find('Build fixtures only for explicitly requested rendered IndexNow delta'),submit=find('Submit page URLs through IndexNow'),persist=find('Persist successful IndexNow baseline');
 assert.ok(build>find('Wait for this revision to be live')&&submit>build&&persist>submit);
 assert.equal(steps[build].if,'inputs.indexnow');assert.equal(steps[submit].if,'inputs.indexnow');
 assert.match(steps[persist].if,/outcome == 'success'/);
 assert.equal(steps.filter(s=>s.run==='bash build.sh').length,1);
 assert.ok(steps.some(s=>s.run==='node scripts/run-tests.cjs indexing'));
 assert.equal(w.jobs.indexnow.env.DEPLOYMENT_WAIT_SECONDS,'600');
 assert.equal(w.jobs.submit['timeout-minutes'],15);
 assert.equal(w.jobs.indexnow['timeout-minutes'],35);
 assert.equal(w.jobs.indexnow.if,"github.event_name == 'workflow_dispatch' && inputs.indexnow");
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

test('both Google sitemap submissions run independently of optional IndexNow and each other',()=>{
 const w=YAML.parse(fs.readFileSync(path.resolve(__dirname,'../../.github/workflows/auto-index.yml'),'utf8'));
 const google=w.jobs.submit,scan=w.jobs.indexnow;
 assert.equal(google.needs,undefined);assert.equal(google.if,undefined);assert.equal(scan.needs,undefined);
 assert.equal(google.strategy['fail-fast'],false);
 assert.deepEqual(google.strategy.matrix.include,[
  {language:'en',sitemap:'https://www.perfumeregistry.com/sitemap.xml'},
  {language:'es',sitemap:'https://www.perfumeregistry.com/sitemap-es.xml'}
 ]);
 assert.equal(google.env.SITEMAP_URL,'${{ matrix.sitemap }}');
 assert.ok(!google.steps.some(s=>/build.sh|submit-indexnow/.test(s.run||'')));
 assert.match(google.steps.find(s=>s.name==='Submit sitemap to Google').run,/check-google-submission/);
 for(const job of [google,scan]){
  const artifact=job.steps.find(s=>s.uses?.startsWith('actions/upload-artifact'));
  assert.equal(artifact.if,'${{ always() }}');
 }
 assert.match(google.steps.find(s=>s.uses?.startsWith('actions/upload-artifact')).with.name,/matrix.language/);
 assert.match(scan.steps.find(s=>s.name==='Persist successful IndexNow baseline').if,/outcome == 'success'/);
});

test('IndexNow rendering timeout fails closed and successful rendering preserves the response',async()=>{
 const {renderPage}=require('../submit-indexnow.js');
 await assert.rejects(renderPage({dispatchFetch:()=>new Promise(()=>{})},'https://www.perfumeregistry.com/products/example',10),/render timed out/);
 await assert.rejects(renderPage({dispatchFetch:async()=>({text:()=>new Promise(()=>{})})},'https://www.perfumeregistry.com/products/example',10),/render timed out/);
 const response={status:200,text:async()=>'<html>ok</html>'};
 const actual=await renderPage({dispatchFetch:async()=>response},'https://www.perfumeregistry.com/products/example');
 assert.equal(actual.response,response);assert.equal(actual.html,'<html>ok</html>');
});
