'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
test('scheduled refresh can remove beginner examples without crashing the approved editorial generator or substituting SKUs',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'catalog-refresh-'));
 try{
  fs.mkdirSync(path.join(dir,'scripts/data'),{recursive:true});fs.mkdirSync(path.join(dir,'scripts/lib'),{recursive:true});fs.mkdirSync(path.join(dir,'assets'));
  for(const f of ['scripts/lib/catalog-build-config.cjs','scripts/data/cycle26-guide-copy.json','scripts/lib/buyer-decisions.cjs','scripts/lib/query-intent.cjs','assets/config.js','assets/view.js','assets/spanish-ui-overrides.json','assets/catalog-policy.js','assets/pdp-comparison.js','assets/spanish-product-title.js','scripts/revise-legacy-guide-content.cjs','scripts/data/guide-core-corrections.json','scripts/data/cycle10b-guide-copy.json','scripts/data/spanish-guide-title-polish.json'])fs.copyFileSync(path.join(root,f),path.join(dir,f));
  fs.symlinkSync(path.join(root,'scripts/node_modules'),path.join(dir,'scripts/node_modules'),'dir');
  const deleted=new Set(['425075','400050']),catalog=require('../../products.json').filter(p=>!deleted.has(String(p.id)));
  fs.writeFileSync(path.join(dir,'products.json'),JSON.stringify(catalog));
  const guides=JSON.parse(JSON.stringify(require('../generate-citation-guides.cjs').loadLegacy()));for(const g of Object.values(guides))if(g.featuredSkus)g.featuredSkus=g.featuredSkus.filter(id=>!deleted.has(id));
  fs.writeFileSync(path.join(dir,'guides.json'),JSON.stringify(guides));
  fs.writeFileSync(path.join(dir,'scripts/generate-citation-guides.cjs'),"module.exports={loadLegacy:()=>require('../guides.json')};");
  const run=()=>spawnSync(process.execPath,['scripts/revise-legacy-guide-content.cjs'],{cwd:dir,encoding:'utf8'});
  let result=run();assert.equal(result.status,0,result.stderr);
  const context={window:{},document:{getElementById(){}}};vm.runInNewContext(fs.readFileSync(path.join(dir,'assets/config.js'),'utf8'),context);
  const first=context.window.GUIDES_DATA_RAW['best-first-perfume-for-teenagers'];
  assert.ok(!first.featuredSkus.some(id=>deleted.has(id)));assert.equal(first.items.length,['400050','402424','425075'].filter(id=>catalog.some(p=>p.id===id)).length);assert.ok(!first.items.some(item=>item.name.includes('1.7 oz')));
  const beginner=context.window.GUIDES_DATA_RAW['best-beginner-fragrances-for-men'];assert.match(beginner.table.rows[0][3],/Not in the current catalog/);const coolWater=catalog.find(p=>p.id==='402086');if(coolWater)assert.ok(beginner.table.rows[1][3].startsWith('$'+require('../../assets/catalog-policy.js').retailPrice(coolWater.price).toFixed(2)));
  const blue=context.window.GUIDES_DATA_RAW['bleu-de-chanel-vs-dior-sauvage'];assert.deepEqual(Array.from(blue.featuredSkus),['542014','545327']);assert.ok(!blue.featuredSkus.includes('412657'));const listing=blue.table.rows.find(row=>row[0]==='Catalog listing');assert.ok(!/\$185\.99|\$222\.99/.test(listing.join(' ')));assert.match(listing[1],/current Bleu de Chanel listings/);assert.match(listing[2],/current Sauvage EDP listings/);
  const office=context.window.GUIDES_DATA_RAW['best-lattafa-for-the-office'],note=office.items.find(item=>item.name==='Official notes for two fragrances'),dictionary=JSON.parse(fs.readFileSync(path.join(dir,'assets/spanish-ui-overrides.json'),'utf8'));assert.ok(note);assert.match(note.body,/current price and availability/);assert.doesNotMatch(note.body,/\$36\.99|\$30\.99|currently listed/);assert.equal(dictionary[note.name],'Notas oficiales de dos fragancias');
  const before=fs.readFileSync(path.join(dir,'assets/config.js'),'utf8');result=run();assert.equal(result.status,0,result.stderr);assert.equal(fs.readFileSync(path.join(dir,'assets/config.js'),'utf8'),before);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});


test('daily sync keeps the approved build authoritative with bounded data-change checks',()=>{
 const workflow=fs.readFileSync(path.join(root,'.github/workflows/update-catalog.yml'),'utf8');
 const parsed=require('yaml').parse(workflow),steps=parsed.jobs['update-catalog'].steps;
 const fast=steps.find(s=>s.name==='Preserve guide discovery and refresh machine-readable catalog'),full=steps.find(s=>s.name==='Run full editorial build and catalog regressions (manual)'),commit=workflow.indexOf('git commit');
 assert.ok(steps.indexOf(fast)<steps.indexOf(full)&&workflow.indexOf('bash build.sh')<commit);
 assert.equal(fast.if,"steps.catalog.outputs.changed == 'true' && !inputs.full_build");assert.equal(fast['timeout-minutes'],6);assert.match(fast.run,/timeout 300/);assert.match(fast.run,/node scripts\/build-catalog-refresh\.cjs/);assert.match(fast.run,/audit-post-merge\.cjs --catalog --out/);assert.match(fast.run,/run-tests\.cjs catalog-fast/);
 assert.equal(full.if,"steps.catalog.outputs.changed == 'true' && inputs.full_build");assert.match(full.run,/bash build\.sh/);assert.match(full.run,/audit-post-merge\.cjs --out/);assert.match(full.run,/run-tests\.cjs catalog 2>/);assert.ok(full.run.indexOf('bash build.sh')<full.run.indexOf('audit-post-merge')&&full.run.indexOf('audit-post-merge')<full.run.indexOf('run-tests'));
 assert.deepEqual(parsed.on.schedule,[{cron:'0 0 * * *'}]);
 assert.equal(parsed.on.workflow_dispatch.inputs.force_refresh.default,false);assert.equal(parsed.on.workflow_dispatch.inputs.full_build.default,false);
 assert.equal(parsed.jobs['update-catalog']['timeout-minutes'],35);
 const gate=steps.find(s=>s.id==='catalog');assert.match(gate.run,/git diff --quiet -- products\.json sitemap\.xml feed\.xml scripts\/data\/product-url-history\.json/);assert.match(gate.env.FORCE_REFRESH,/workflow_dispatch.*inputs.force_refresh.*inputs.full_build/);
 for(const name of ['Set up Node.js','Install generators','Check Spanish cache without loading the model','Enforce lowercase support email (safety net)','Reject post-generation identity or protected-source drift','Commit and push if anything changed'])assert.equal(steps.find(s=>s.name===name).if,"steps.catalog.outputs.changed == 'true'",name);
 for(const name of ['Install translation dependencies','Translate updated catalog locally'])assert.equal(steps.find(s=>s.name===name).if,"steps.catalog.outputs.changed == 'true' && steps.spanish.outputs.needs_translation == 'true'",name);
 for(const name of ['Regenerate static product HTML pages','Normalize legacy and regenerated product business identity','Correct product structured-data identifiers'])assert.equal(steps.find(s=>s.name===name).if,"steps.catalog.outputs.changed == 'true' && inputs.full_build",name);
 for(const name of ['Snapshot published catalog identities and protected sources','Reject destructive supplier refresh before translation'])assert.equal(steps.find(s=>s.name===name).if,undefined,name);
 assert.equal(steps.filter(s=>s.run?.includes('generate-spanish-routes.js')).length,0,'builds refresh Spanish routes internally');
 assert.equal(steps.find(s=>s.name==='Enforce lowercase support email (safety net)').run,'python scripts/normalize-support-email.py');
 assert.doesNotMatch(workflow,/audit-post-merge.cjs --full|npm test/);
 assert.equal((workflow.match(/bash build.sh/g)||[]).length,1);
 assert.match(workflow,/set -euo pipefail/);assert.match(workflow,/cancel-in-progress: \$\{\{ github.ref != 'refs\/heads\/main' \}\}/);
});

test('catalog gate distinguishes unchanged, changed, forced and Git failures',()=>{
 const workflow=require('yaml').parse(fs.readFileSync(path.join(root,'.github/workflows/update-catalog.yml'),'utf8'));
 const gate=workflow.jobs['update-catalog'].steps.find(s=>s.id==='catalog');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'catalog-gate-'));
 try{
  const git=path.join(dir,'git'),output=path.join(dir,'output'),args=path.join(dir,'args');
  fs.writeFileSync(git,'#!/bin/sh\nprintf "%s\\n" "$*" > "$MOCK_GIT_ARGS"\nexit "$MOCK_GIT_STATUS"\n',{mode:0o755});
  const run=(force,status)=>{for(const f of [output,args])fs.rmSync(f,{force:true});const env={...process.env,PATH:dir+path.delimiter+process.env.PATH,FORCE_REFRESH:String(force),MOCK_GIT_STATUS:String(status),MOCK_GIT_ARGS:args,GITHUB_OUTPUT:output};return spawnSync('bash',['-e','-o','pipefail','-c',gate.run],{cwd:dir,env,encoding:'utf8'});};
  let result=run(false,0);assert.equal(result.status,0,result.stderr);assert.equal(fs.readFileSync(output,'utf8'),'changed=false\n');assert.equal(fs.readFileSync(args,'utf8'),'diff --quiet -- products.json sitemap.xml feed.xml scripts/data/product-url-history.json\n');
  result=run(false,1);assert.equal(result.status,0,result.stderr);assert.equal(fs.readFileSync(output,'utf8'),'changed=true\n');
  result=run(true,0);assert.equal(result.status,0,result.stderr);assert.equal(fs.readFileSync(output,'utf8'),'changed=true\n');assert.equal(fs.existsSync(args),false);
  result=run(false,128);assert.equal(result.status,128);assert.equal(fs.existsSync(output),false);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
