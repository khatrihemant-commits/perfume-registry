'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),p=require('../data/build-engine-config-boundary.json'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
// The current protected pin is the reviewed build-engine command. Historical
// sources may be normalized forward, but unrelated config changes still fail.
function historicalSource(file,source){
 if(file!=='wrangler.jsonc')return source;
 source=source.toString();
 if(sha(source)==='2ec999eb63f9118f497ed83951a963c0e9be8ff2037691f7c02a90b4754ffd05')source=require('./wrangler-keep-vars-boundary.cjs').restore(file,source);
 if(sha(source)===p.afterSHA256)return source;
 assert.equal(sha(source),p.beforeSHA256,'Unreviewed build command configuration');
 assert.equal(source.split(p.before).length,2);
 source=source.replace(p.before,p.after);
 assert.equal(sha(source),p.afterSHA256);
 return source;
}
module.exports={historicalSource};
