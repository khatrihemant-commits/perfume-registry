'use strict';
const fs=require('node:fs');
const {diagnoseBuildFailure}=require('./lib/cloudflare-build-failure.cjs');
function main(args){
 if(args.length!==1){
  console.error('Usage: node scripts/diagnose-cloudflare-build.cjs <downloaded-build-log.txt>');
  return 2;
 }
 try{
  const result=diagnoseBuildFailure(fs.readFileSync(args[0],'utf8'));
  console.log(JSON.stringify(result,null,2));
  // A diagnostic never proves success or changes external Cloudflare settings.
  return 1;
 }catch(_){
  console.error('Could not read the build log. Check the local file path and permissions.');
  return 2;
 }
}
module.exports={main};
if(require.main===module)process.exitCode=main(process.argv.slice(2));
