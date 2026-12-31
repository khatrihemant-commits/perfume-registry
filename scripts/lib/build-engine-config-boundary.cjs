'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),p=require('../data/build-engine-config-boundary.json'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
// The current protected pin is the reviewed build-engine command. Historical
// sources may be normalized forward, but unrelated config changes still fail.
const current='2ec999eb63f9118f497ed83951a963c0e9be8ff2037691f7c02a90b4754ffd05',
 keepHistorical='1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b',
 oldKeepVars='80ad06949411f506a77d576227ef62c026b30e857e3c77975fb449bb68004564',
 oldHistorical='f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a';
function historicalSource(file,source){
 if(file!=='wrangler.jsonc')return source;
 source=source.toString();
 if(sha(source)===current)return source;
 const hash=sha(source);
 assert.ok([keepHistorical,oldKeepVars,oldHistorical].includes(hash),'Unreviewed build command configuration');
 if(hash===oldKeepVars||hash===oldHistorical){
  assert.equal(source.split(p.before).length,2,'Unreviewed build command configuration');
  source=source.replace(p.before,p.after);
 }
 if(hash===keepHistorical||hash===oldHistorical){
  const addition='  "keep_vars": true,\n';
  assert.equal(source.split('  "main": "_worker.js",\n').length,2,'Unreviewed build command configuration');
  source=source.replace('  "main": "_worker.js",\n','  "main": "_worker.js",\n'+addition);
 }
 assert.equal(sha(source),current,'Unreviewed build command configuration');
 return source;
}
module.exports={historicalSource};
