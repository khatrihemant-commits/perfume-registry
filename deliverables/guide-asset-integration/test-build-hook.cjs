'use strict';
// Usage: node test-build-hook.cjs /absolute/integrated-fixture
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),source=path.resolve(process.argv[2]),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const report=JSON.parse(fs.readFileSync(path.join(__dirname,'applied-assets.json'))),build=fs.readFileSync(path.join(root,'build.sh'),'utf8');
const marker='# Add only the approved 33 bilingual guide pairs after all asset writers.';assert.equal(build.split(marker).length,2);
const hook=build.slice(build.indexOf(marker));assert.ok(hook.includes('--write'));assert.ok(build.indexOf(marker)>build.indexOf('node scripts/audit-sitemap-purity.cjs'));
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'guide66-build-hook-'));
try {
 fs.cpSync(path.join(source,'public'),path.join(temp,'public'),{recursive:true});
 fs.symlinkSync(path.join(root,'deliverables'),path.join(temp,'deliverables'),'dir');
 for(const c of report.changes){
  const file=path.join(temp,'public',c.file);assert.equal(sha(fs.readFileSync(file)),c.afterSHA256);
  if(c.kind==='new-guide')fs.unlinkSync(file);
  else if(c.kind==='english-manifest'){
   const v=JSON.parse(fs.readFileSync(file));v.slugs=v.slugs.slice(0,-33);v.auditedSlugs=v.auditedSlugs.slice(0,-33);fs.writeFileSync(file,JSON.stringify(v)+'\n');
  } else {
   const raw=fs.readFileSync(file,'utf8'),start=raw.lastIndexOf(JSON.stringify(c.addedKeys[0])+':'),comma=raw.lastIndexOf(',',start);assert.ok(start>0&&comma>=0);fs.writeFileSync(file,raw.slice(0,comma)+raw.slice(raw.lastIndexOf('}')));
  }
  if(c.beforeSHA256)assert.equal(sha(fs.readFileSync(file)),c.beforeSHA256);else assert.ok(!fs.existsSync(file));
 }
 const hashAll=()=>{const result={};function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else result[path.relative(path.join(temp,'public'),p)]=sha(fs.readFileSync(p));}}walk(path.join(temp,'public'));return result;};
 const before=hashAll(),stdout=execFileSync('bash',['-euo','pipefail','-c',hook],{cwd:temp,encoding:'utf8'}),after=hashAll(),allowed=new Set(report.changes.map(c=>c.file));
 for(const c of report.changes)assert.equal(after[c.file],c.afterSHA256,c.file);
 for(const [file,hash]of Object.entries(before))if(!allowed.has(file))assert.equal(after[file],hash,file);
 assert.equal(Object.keys(after).length-Object.keys(before).length,66);
 const result={passed:true,scope:'Actual appended build hook executed against a fresh isolated guide-only fixture; not a full production build.',changedFiles:report.changes.length,newHTMLFiles:66,allExpectedOutputHashesMatch:true,allUnrelatedFixtureFilesUnchanged:true,hookAfterAllExistingBuildSteps:true,stdout:stdout.trim()};
 fs.writeFileSync(path.join(__dirname,'build-hook-verification.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
}finally{fs.rmSync(temp,{recursive:true,force:true});}
