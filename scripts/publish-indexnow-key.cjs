'use strict';
// Publish exactly the existing public verification key, never arbitrary .txt files.
const fs=require('node:fs'),path=require('node:path');
const KEY='93c7896a3ddfb4f967b2b6ff6d84035c';
function publish(root=path.resolve(__dirname,'..')){
 const source=path.join(root,KEY+'.txt'),target=path.join(root,'public',KEY+'.txt');
 if(fs.lstatSync(source).isSymbolicLink())throw Error('IndexNow key must be a regular file');
 if(!fs.statSync(source).isFile()||fs.readFileSync(source,'utf8').trim()!==KEY)throw Error('IndexNow key file does not match configured public key');
 fs.mkdirSync(path.dirname(target),{recursive:true});
 if(fs.existsSync(target)&&(!fs.lstatSync(target).isFile()||fs.lstatSync(target).isSymbolicLink()))throw Error('Unsafe IndexNow output path');
 fs.copyFileSync(source,target);
 return target;
}
module.exports={KEY,publish};
if(require.main===module)console.log('Published IndexNow verification file: '+path.basename(publish()));
