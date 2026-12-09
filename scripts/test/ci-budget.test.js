'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),YAML=require('yaml');
const root=path.resolve(__dirname,'../..'),dir=path.join(root,'.github/workflows');
const workflows=Object.fromEntries(fs.readdirSync(dir).filter(n=>n.endsWith('.yml')).map(n=>[n,YAML.parse(fs.readFileSync(path.join(dir,n),'utf8'))]));
test('all workflows parse, have bounded jobs/caches and safe revision concurrency',()=>{
 for(const [name,w]of Object.entries(workflows)){
  assert.ok(w.concurrency,name);
  if(!['auto-index.yml','update-catalog.yml'].includes(name)){
   assert.match(w.concurrency.group,/github.run_id/,name);
   assert.match(w.concurrency['cancel-in-progress'],/github.ref != 'refs\/heads\/main'/,name);
  }else {assert.match(w.concurrency.group,/github.ref/,name);assert.match(w.concurrency['cancel-in-progress'],/github.ref != 'refs\/heads\/main'/,name);}
  for(const [jobName,job]of Object.entries(w.jobs)){
   const cap=(name==='regression-checks.yml'&&jobName==='regression')||(name==='auto-index.yml'&&jobName==='indexnow')?35:15;
   if(name==='auto-index.yml'&&jobName==='indexnow')assert.equal(job.if,"github.event_name == 'workflow_dispatch' && inputs.indexnow");
   assert.ok(job['timeout-minutes']<=cap,name+' / '+jobName);
   const steps=job.steps;
   if(steps.some(s=>/npm ci/.test(s.run||''))){const node=steps.find(s=>s.uses?.startsWith('actions/setup-node'));assert.equal(node.with.cache,'npm',name);assert.equal(node.with['cache-dependency-path'],'scripts/package-lock.json',name);}
   for(const s of steps.filter(s=>s.uses?.startsWith('actions/upload-artifact')))assert.ok(s.with['retention-days']<=3,name);
  }
 }
});
test('automatic events avoid duplicate CI builds, browser labs, daily sweeps and docs-only runs',()=>{
 const regression=workflows['regression-checks.yml'];assert.equal(regression.on.push,undefined);
 assert.match(regression.jobs['product-cls'].if,/workflow_dispatch.*inputs.run_browser/);
 assert.equal(regression.jobs.regression.steps.filter(s=>s.run==='bash build.sh').length,1);
 for(const name of ['ai-crawlability','crawl-availability','ranked-product-monitor'])assert.deepEqual(Object.keys(workflows[name+'.yml'].on),['workflow_dispatch'],name);
 for(const w of Object.values(workflows))for(const trigger of ['push','pull_request'])if(w.on[trigger])assert.deepEqual(w.on[trigger]['paths-ignore'],['**/*.md','docs/**']);
 const catalog=workflows['update-catalog.yml'];assert.deepEqual(catalog.on.schedule,[{cron:'17 6 * * *'}]);
 assert.deepEqual(workflows['auto-index.yml'].on.schedule,[{cron:'47 8 * * *'}]);
 const route=workflows['route-validation.yml'];assert.equal(route.on.workflow_dispatch.inputs.full_audit.default,false);
 assert.ok(!route.jobs['validate-production'].steps.some(s=>/chromium|playwright/.test(s.run||'')));
});
test('test tiers have real unique files and preserve commerce, localization and schema safeguards',()=>{
 const {filesFor}=require('../run-tests.cjs');const all=new Set(filesFor('full'));
 for(const profile of ['ci','catalog','indexing'])for(const file of filesFor(profile))assert.ok(all.has(file));
 const ci=filesFor('ci').join('\n');for(const name of ['admin-access','merchant-schema','spanish-storefront','cycles26-28','catalog-refresh-safety','shipping-return-policy'])assert.ok(ci.includes('/'+name+'.test.js'),name);
 assert.ok(filesFor('ci').length<all.size);assert.ok(filesFor('catalog').length<filesFor('ci').length);
 const annotation=require('../github-test-reporter.cjs').annotation({name:'Example\n::unsafe',details:{error:new Error('failure detail')}});
 assert.match(annotation,/^::error title=Regression test failure::Example%0A::unsafe/);
 assert.ok(annotation.includes('failure detail'));assert.equal(annotation.trimEnd().split('\n').length,1);
});
