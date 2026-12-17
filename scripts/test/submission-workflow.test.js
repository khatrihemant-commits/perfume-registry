'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawnSync}=require('node:child_process'),YAML=require('yaml');
const root=path.resolve(__dirname,'../..');
const workflow=()=>YAML.parse(fs.readFileSync(path.join(root,'.github/workflows/auto-index.yml'),'utf8'));
const en='https://www.perfumeregistry.com/sitemap.xml',es='https://www.perfumeregistry.com/sitemap-es.xml';

test('manual submissions gate rendered delta on fresh build and preserve accepted baseline ordering',()=>{
 const w=workflow();
 assert.deepEqual(Object.keys(w.on),['schedule','workflow_dispatch']);
 assert.deepEqual(w.on.schedule,[{cron:'47 8 * * 1,4'}]);
 assert.equal(w.on.workflow_dispatch.inputs.indexnow.default,false);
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
 const w=workflow(),steps=w.jobs.submit.steps;
 assert.equal(steps.find(s=>s.name==='Fetch and validate shared sitemap snapshot').if,undefined);
 assert.equal(steps.filter(s=>s.run?.includes('collect-sitemap.js')).length,1);
 assert.equal(w.jobs.submit.env.SITEMAP_URL,en);assert.equal(w.jobs.submit.env.SPANISH_SITEMAP_URL,es);
 const enStep=steps.find(s=>s.name==='Submit sitemap to Google'),esStep=steps.find(s=>s.name==='Submit Spanish sitemap to Google');
 assert.equal(enStep.env.GOOGLE_SERVICE_ACCOUNT_JSON,'${{ secrets.GOOGLE_SERVICE_ACCOUNT_JSON }}');
 assert.equal(esStep.env.GOOGLE_SERVICE_ACCOUNT_JSON,'${{ secrets.GOOGLE_SERVICE_ACCOUNT_JSON }}');
 assert.equal(esStep.env.SITEMAP_URL,es);
 for(const step of [enStep,esStep]){assert.equal(step.run,'node scripts/submit-google.js');assert.equal(step['continue-on-error'],true);assert.equal(step['timeout-minutes'],3);}
 const verify=steps.find(s=>s.name==='Verify both Google sitemap API acceptances');
 assert.match(verify.run,/check-google-submission\.cjs.*google-master-status\.json.*google-es-status\.json/);
 assert.match(verify.if,/!cancelled\(\).*steps\.google_en\.outcome/);
 assert.match(verify.run,/EN_OUTCOME.*success.*ES_OUTCOME.*success/);
 const {accepted}=require('../check-google-submission.cjs');
 assert.equal(accepted({status:'SUCCESS',httpStatus:204}),true);
 assert.equal(accepted({status:'SUCCESS',httpStatus:204,sitemapUrl:es},es),true);
 assert.equal(accepted({status:'SUCCESS',httpStatus:204,sitemapUrl:en},es),false);
 assert.equal(accepted({status:'SUCCESS',httpStatus:204,sitemapUrl:'https://example.test/other.xml'}),false);
 for(const report of [null,{}, {status:'SKIPPED'},{status:'WARNING'},{status:'SUCCESS',httpStatus:403},{status:'SUCCESS',httpStatus:500}])assert.equal(accepted(report),false);
});

test('both Google sitemap submissions share one runner but run independently of optional IndexNow and each other',()=>{
 const w=workflow(),google=w.jobs.submit,scan=w.jobs.indexnow;
 assert.equal(google.needs,undefined);assert.equal(google.if,undefined);assert.equal(scan.needs,undefined);assert.equal(google.strategy,undefined);
 assert.equal(google.steps.filter(s=>s.uses?.startsWith('actions/checkout')).length,1);
 assert.equal(google.steps.filter(s=>s.uses?.startsWith('actions/setup-node')).length,1);
 assert.equal(google.steps.filter(s=>s.run?.includes('npm ci')).length,1);
 assert.equal(google.steps.filter(s=>s.run?.includes('run-tests.cjs indexing')).length,1);
 assert.ok(!google.steps.some(s=>/build.sh|submit-indexnow|wait-for-deployment/.test(s.run||'')));
 assert.ok(google.steps.find(s=>s.name==='Prepare fresh submission reports').run.includes('google-es-status.json'));
 for(const job of [google,scan]){
  const artifact=job.steps.find(s=>s.uses?.startsWith('actions/upload-artifact'));
  assert.equal(artifact.if,'${{ always() }}');
 }
 assert.match(google.steps.find(s=>s.uses?.startsWith('actions/upload-artifact')).with.name,/google-reports/);
 assert.match(scan.steps.find(s=>s.name==='Persist successful IndexNow baseline').if,/outcome == 'success'/);
});

test('Google checker verifies every report, rejects a missing or mismatched sitemap and reports both outcomes',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'google-reports-'));
 try{
  const english=path.join(dir,'google-master-status.json'),spanish=path.join(dir,'google-es-status.json');
  const write=(file,sitemapUrl,status='SUCCESS',httpStatus=204)=>fs.writeFileSync(file,JSON.stringify({sitemapUrl,status,httpStatus}));
  const run=()=>spawnSync(process.execPath,[path.join(root,'scripts/check-google-submission.cjs'),english,spanish],{cwd:root,encoding:'utf8'});
  write(english,en);write(spanish,es,'FAILED',403);
  let result=run();assert.equal(result.status,1);assert.match(result.stdout,/sitemap\.xml/);assert.match(result.stderr,/google-es-status\.json/);
  write(spanish,en);result=run();assert.equal(result.status,1);assert.match(result.stderr,/Google did not accept/);
  fs.unlinkSync(spanish);result=run();assert.equal(result.status,1);assert.match(result.stdout,/sitemap\.xml/);assert.match(result.stderr,/google-es-status\.json/);
  write(spanish,es,'SKIPPED',204);result=run();assert.equal(result.status,1);assert.match(result.stderr,/Google did not accept/);
  write(spanish,es);result=run();assert.equal(result.status,0,result.stderr);assert.match(result.stdout,/sitemap\.xml/);assert.match(result.stdout,/sitemap-es\.xml/);
  fs.unlinkSync(english);result=run();assert.equal(result.status,1);assert.match(result.stdout,/sitemap-es\.xml/);assert.match(result.stderr,/google-master-status\.json/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('IndexNow rendering timeout fails closed and successful rendering preserves the response',async()=>{
 const {renderPage}=require('../submit-indexnow.js');
 await assert.rejects(renderPage({dispatchFetch:()=>new Promise(()=>{})},'https://www.perfumeregistry.com/products/example',10),/render timed out/);
 await assert.rejects(renderPage({dispatchFetch:async()=>({text:()=>new Promise(()=>{})})},'https://www.perfumeregistry.com/products/example',10),/render timed out/);
 const response={status:200,text:async()=>'<html>ok</html>'};
 const actual=await renderPage({dispatchFetch:async()=>response},'https://www.perfumeregistry.com/products/example');
 assert.equal(actual.response,response);assert.equal(actual.html,'<html>ok</html>');
});
