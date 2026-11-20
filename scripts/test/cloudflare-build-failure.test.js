'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const {diagnoseBuildFailure}=require('../lib/cloudflare-build-failure.cjs');
// Manually transcribed diagnostic text from the supplied screenshot, not a token or API response.
const orphaned='Build failed: Your build is configured with a build token that belongs to a user who has left your organization. This token is no longer valid and cannot be managed by other members.';
const repair='To fix: Go to your Worker > Settings > Builds > API token, select or create a new build token, and retry the build.';

test('recognizes the reported orphaned token and points to the external setting, not application code',()=>{
 const r=diagnoseBuildFailure('09:36:09.726 Initializing build environment...\n09:36:20.505 Success: Finished initializing build environment\n09:36:20.842 '+orphaned+'\n'+repair);
 assert.equal(r.code,'ORPHANED_BUILD_TOKEN');
 assert.equal(r.category,'cloudflare_build_configuration');
 assert.equal(r.repositoryChangeFixesThis,false);
 assert.equal(r.deploymentConfirmed,false);assert.equal(r.credentialsValidated,false);
 assert.match(r.action,/Worker > Settings > Builds > API token/);
 assert.match(r.action,/retry the build/);
});

test('initialization success cannot override a later build token failure',()=>{
 const r=diagnoseBuildFailure('Success: Finished initializing build environment\n'+orphaned);
 assert.equal(r.code,'ORPHANED_BUILD_TOKEN');assert.equal(r.deploymentConfirmed,false);
});

test('recognizes multiline, ANSI formatted and organisation-spelled provider messages',()=>{
 const r=diagnoseBuildFailure('\x1b[31m'+orphaned.replace('token that belongs','token\nthat belongs').replace('organization','organisation')+'\x1b[0m');
 assert.equal(r.code,'ORPHANED_BUILD_TOKEN');
});

test('generic permission failures do not invent departed membership',()=>{
 for(const log of ['Authentication error [code: 10000]','API token has expired','Build token was revoked','Unauthorized','Forbidden']){
  const r=diagnoseBuildFailure(log);assert.equal(r.code,'AUTHORIZATION_FAILURE',log);
  assert.equal(r.deploymentConfirmed,false);assert.doesNotMatch(r.action,/owner left/);
 }
});

test('missing dependencies and npm errors are not mislabeled as orphaned tokens',()=>{
 for(const log of ["Error: Cannot find module 'jsdom'",'npm ERR! code EUSAGE','npm error npm ci failed','ERR_MODULE_NOT_FOUND']){
  const r=diagnoseBuildFailure(log);assert.equal(r.code,'BUILD_DEPENDENCY_FAILURE');assert.equal(r.repositoryChangeFixesThis,null);
 }
});

test('missing logs, truncated errors and success messages never prove a deployment',()=>{
 for(const log of ['', 'Initializing build environment...', 'Success: Finished initializing build environment', 'Build failed', '311 tests passed', 'Build succeeded', 'Uploaded Worker successfully']){
  const r=diagnoseBuildFailure(log);assert.equal(r.code,'INSUFFICIENT_EVIDENCE',log);
  assert.equal(r.deploymentConfirmed,false);assert.equal(r.credentialsValidated,false);
 }
 assert.throws(()=>diagnoseBuildFailure(null),TypeError);
});

test('diagnostics never include the raw log or a token-shaped secret from it',()=>{
 const secret='EXAMPLE_PRIVATE_TOKEN_DO_NOT_ECHO';
 for(const log of [orphaned,'Unauthorized','Cannot find module','Unrecognized provider failure']){
  const r=JSON.stringify(diagnoseBuildFailure(log+'\nCLOUDFLARE_API_TOKEN='+secret));
  assert.ok(!r.includes(secret));assert.ok(!r.includes('CLOUDFLARE_API_TOKEN='));
 }
});

test('CLI reports the known failure with a nonzero exit and does not claim to repair it',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cloudflare-build-diagnostic-'));
 try{
  const file=path.join(dir,'build.log');fs.writeFileSync(file,orphaned);
  const r=spawnSync(process.execPath,[path.resolve(__dirname,'../diagnose-cloudflare-build.cjs'),file],{encoding:'utf8'});
  assert.equal(r.status,1);assert.equal(JSON.parse(r.stdout).code,'ORPHANED_BUILD_TOKEN');
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('CLI usage and unreadable logs fail without dumping paths or log data',()=>{
 const script=path.resolve(__dirname,'../diagnose-cloudflare-build.cjs');
 const usage=spawnSync(process.execPath,[script],{encoding:'utf8'});assert.equal(usage.status,2);assert.match(usage.stderr,/Usage:/);
 const missing=spawnSync(process.execPath,[script,path.join(os.tmpdir(),'no-such-private-build-log-928386.txt')],{encoding:'utf8'});
 assert.equal(missing.status,2);assert.equal(missing.stdout,'');assert.doesNotMatch(missing.stderr,/928386/);
});
