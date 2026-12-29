'use strict';
// Local read-only validation; the optional cache is private test evidence only.
const fs=require('node:fs'),path=require('node:path');
async function audit(cache){
 const lib=require('./lib/spanish-retention-cache.cjs'),inputSHA256=lib.fingerprint(),result=await require('./lib/spanish-shard-retention.cjs').audit();
 if(lib.fingerprint()!==inputSHA256)throw Error('Retention audit inputs changed during validation');
 const proof={...result,inputSHA256};
 if(cache&&result.passed){const destination=path.resolve(cache),root=path.resolve(__dirname,'..');if(destination.startsWith(path.join(root,'public')+path.sep))throw Error('Audit cache must not be public');fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,JSON.stringify(proof)+'\n');}
 return proof;
}
module.exports={audit};if(require.main===module)audit(process.argv[2]).then(r=>{console.log(JSON.stringify({passed:r.passed,sourceShards:r.checked.filter(x=>x.stage==='source').length,publishedShards:r.checked.filter(x=>x.stage==='published').length,inputSHA256:r.inputSHA256,errors:r.errors},null,2));if(!r.passed)process.exitCode=1;}).catch(e=>{console.error(e.message);process.exitCode=1;});
