'use strict';
// PR 74 adds one deployment safeguard. Keep the original shared pin intact;
// accept only the complete approved file and reverse only that unique line.
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const before='1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b',after='2ec999eb63f9118f497ed83951a963c0e9be8ff2037691f7c02a90b4754ffd05',sha=x=>crypto.createHash('sha256').update(x).digest('hex');
function restore(file,source){
 if(file!=='wrangler.jsonc')return source;
 source=source.toString();if(sha(source)===before)return source;
 assert.equal(sha(source),after,'Unreviewed keep_vars configuration');
 const addition='  "keep_vars": true,\n';assert.equal(source.split(addition).length,2,'Expected one approved keep_vars addition');
 const historical=source.replace(addition,'');assert.equal(sha(historical),before,'Historical Wrangler pin changed');return historical;
}
module.exports={restore};
