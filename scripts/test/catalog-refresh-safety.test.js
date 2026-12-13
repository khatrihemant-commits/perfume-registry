'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
test('scheduled refresh can remove beginner examples without crashing the approved editorial generator or substituting SKUs',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'catalog-refresh-'));
 try{
  fs.mkdirSync(path.join(dir,'scripts/data'),{recursive:true});fs.mkdirSync(path.join(dir,'scripts/lib'),{recursive:true});fs.mkdirSync(path.join(dir,'assets'));
  for(const f of ['scripts/lib/catalog-build-config.cjs','scripts/data/cycle26-guide-copy.json','scripts/lib/buyer-decisions.cjs','scripts/lib/query-intent.cjs','assets/config.js','assets/view.js','assets/spanish-ui-overrides.json','assets/catalog-policy.js','assets/spanish-product-title.js','scripts/revise-legacy-guide-content.cjs','scripts/data/guide-core-corrections.json','scripts/data/cycle10b-guide-copy.json','scripts/data/spanish-guide-title-polish.json'])fs.copyFileSync(path.join(root,f),path.join(dir,f));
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
  const before=fs.readFileSync(path.join(dir,'assets/config.js'),'utf8');result=run();assert.equal(result.status,0,result.stderr);assert.equal(fs.readFileSync(path.join(dir,'assets/config.js'),'utf8'),before);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});


test('daily sync keeps the approved build authoritative with bounded data-change checks',()=>{
 const workflow=fs.readFileSync(path.join(root,'.github/workflows/update-catalog.yml'),'utf8');
 const build=workflow.indexOf('          bash build.sh'),probe=workflow.indexOf('node scripts/audit-post-merge.cjs --out'),tests=workflow.indexOf('node scripts/run-tests.cjs catalog'),commit=workflow.indexOf('git commit');
 assert.ok(build>0&&probe>build&&tests>probe&&commit>tests);
 assert.deepEqual(require('yaml').parse(workflow).on.schedule,[{cron:'17 6 * * *'}]);
 assert.doesNotMatch(workflow,/audit-post-merge.cjs --full|npm test/);
 assert.equal((workflow.match(/bash build.sh/g)||[]).length,1);
 assert.match(workflow,/set -euo pipefail/);assert.match(workflow,/cancel-in-progress: \$\{\{ github.ref != 'refs\/heads\/main' \}\}/);
});
