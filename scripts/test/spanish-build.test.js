'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');const root=path.resolve(__dirname,'../..');
test('production asset build includes Spanish sitemap and robots and refuses missing SEO files',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'spanish-build-test-'));try{
  fs.copyFileSync(path.join(root,'build.sh'),path.join(dir,'build.sh'));for(const name of ['index.html','admin.html','products.json','sitemap.xml','feed.xml','llms.txt','ai-catalog.json','robots.txt','sitemap-es.xml'])fs.writeFileSync(path.join(dir,name),name);fs.mkdirSync(path.join(dir,'assets'));fs.writeFileSync(path.join(dir,'assets','test.txt'),'asset');
  let result=spawnSync('bash',['build.sh'],{cwd:dir,encoding:'utf8'});assert.equal(result.status,0,result.stderr);for(const name of ['robots.txt','sitemap-es.xml'])assert.equal(fs.readFileSync(path.join(dir,'public',name),'utf8'),name);assert.ok(fs.existsSync(path.join(dir,'public','assets','test.txt')));
  fs.unlinkSync(path.join(dir,'sitemap-es.xml'));result=spawnSync('bash',['build.sh'],{cwd:dir,encoding:'utf8'});assert.notEqual(result.status,0);assert.match(result.stderr,/Missing required SEO asset: sitemap-es.xml/);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
