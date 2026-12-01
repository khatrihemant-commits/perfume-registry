'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),YAML=require('yaml');
test('manual submissions gate rendered delta on fresh build and preserve accepted baseline ordering',()=>{
 const w=YAML.parse(fs.readFileSync(path.resolve(__dirname,'../../.github/workflows/auto-index.yml'),'utf8'));
 assert.deepEqual(Object.keys(w.on),['workflow_dispatch']);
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
