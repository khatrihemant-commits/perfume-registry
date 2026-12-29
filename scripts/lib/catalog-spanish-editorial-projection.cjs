'use strict';
// Read-only evaluation of the existing generator's brand/collection projection.
// Deliberately exclude product/guide loops, writers, sitemap work and sync().
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{createRequire}=require('node:module');
function records(){
 const file=path.join(__dirname,'../generate-spanish-seo.js'),source=fs.readFileSync(file,'utf8');
 function cut(start,end){assert.equal(source.split(start).length,2);assert.equal(source.split(end).length,2);return source.slice(source.indexOf(start),source.indexOf(end));}
 const stop='for(const p of products){let id=';assert.equal(source.split(stop).length,2);
 const prefix=source.slice(0,source.indexOf(stop)),body=cut('function productLinks(list,limit=12)','// Three legacy guides are defined'),aliases=cut('// MFK is a legacy alias','const dir=path.join(root,');
 const context={require:createRequire(file),__dirname:path.dirname(file),module:{exports:{}},console};
 vm.runInNewContext(prefix+'\n'+body+'\n'+aliases+'\nmodule.exports=Object.assign({},...shards);',context,{filename:file});
 return JSON.parse(JSON.stringify(context.module.exports));
}
module.exports={records};
