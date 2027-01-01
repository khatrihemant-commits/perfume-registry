'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {check}=require('../url-freeze-guard.cjs');
const url='https://www.perfumeregistry.com/products/a-one';
const base={
 'sitemap.xml':'<urlset><url><loc>'+url+'</loc></url></urlset>',
 'products.json':JSON.stringify([{id:'1',slug:'a-one'}]),
 '_redirects':'/old /new 301\n'
};
function repo(){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'freeze-'));
 const git=(...a)=>execFileSync('git',['-C',root,...a],{stdio:'pipe'});
 for(const [f,t]of Object.entries(base))fs.writeFileSync(path.join(root,f),t);
 git('init','-q');git('add','.');git('-c','user.name=t','-c','user.email=t@example.com','commit','-qm','base');
 return root;
}
const run=(changes={})=>{const root=repo();try{for(const [f,t]of Object.entries(changes))fs.writeFileSync(path.join(root,f),t);return check(root,'HEAD').failures;}finally{fs.rmSync(root,{recursive:true,force:true});}};

test('unchanged and additive revisions pass',()=>{
 assert.deepEqual(run(),[]);
 assert.deepEqual(run({'products.json':JSON.stringify([{id:'1',slug:'a-one'},{id:'2',slug:'b-two'}])}),[]);
});
test('rename, removal and redirect loss fail',()=>{
 assert.match(run({'products.json':JSON.stringify([{id:'1',slug:'a-uno'}])})[0],/product SKU and slug missing/);
 assert.match(run({'products.json':JSON.stringify([{id:'2',slug:'b-two'}]),'sitemap.xml':'<urlset></urlset>'})[0],/EN sitemap URL missing/);
 assert.match(run({'_redirects':''})[0],/redirect rule missing/);
});
test('a live product page may leave the sitemaps, but a removed product or non-product URL still fails',()=>{
 assert.deepEqual(run({'sitemap.xml':'<urlset></urlset>'}),[]);
 assert.deepEqual(run({'sitemap.xml':'<urlset><url><loc>'+url+'/</loc></url></urlset>'}).length,1);
 const productOnly='<urlset><url><loc>'+url+'</loc></url></urlset>';
 const root=repo();try{
  fs.writeFileSync(path.join(root,'sitemap.xml'),'<urlset><url><loc>'+url+'</loc></url><url><loc>https://www.perfumeregistry.com/guides/example</loc></url></urlset>');
  execFileSync('git',['-C',root,'add','.'],{stdio:'pipe'});execFileSync('git',['-C',root,'-c','user.name=t','-c','user.email=t@example.com','commit','-qm','guide'],{stdio:'pipe'});
  fs.writeFileSync(path.join(root,'sitemap.xml'),productOnly);
  const {failures}=check(root,'HEAD');assert.match(failures[0],/EN sitemap URL missing from sitemap\.xml: https:\/\/www\.perfumeregistry\.com\/guides\/example/);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('casing and trailing-slash drift are named',()=>{
 for(const value of [url+'/',url.replace('a-one','A-One')])assert.match(run({'sitemap.xml':base['sitemap.xml'].replace(url,value)})[0],/drift/);
});
test('a reviewed retired guide route may leave the sitemaps only with its exact 301 keeper redirect',()=>{
 const retired='https://www.perfumeregistry.com/guides/old-guide',keeper='https://www.perfumeregistry.com/guides/new-guide';
 const make=()=>{const root=repo();try{
  fs.mkdirSync(path.join(root,'scripts/data'),{recursive:true});
  fs.writeFileSync(path.join(root,'scripts/data/retired-guide-routes.json'),JSON.stringify([{slug:'old-guide',en:'/guides/old-guide',es:'/es/guias/vieja-guia',targetEn:'/guides/new-guide',targetEs:'/es/guias/guia-nueva'}]));
  fs.writeFileSync(path.join(root,'sitemap.xml'),'<urlset><url><loc>'+url+'</loc></url><url><loc>'+retired+'</loc></url><url><loc>'+keeper+'</loc></url></urlset>');
  fs.writeFileSync(path.join(root,'_redirects'),base['_redirects']+'/guides/old-guide /guides/new-guide 301\n');
  execFileSync('git',['-C',root,'add','.'],{stdio:'pipe'});execFileSync('git',['-C',root,'-c','user.name=t','-c','user.email=t@example.com','commit','-qm','retired'],{stdio:'pipe'});
  return root;
 }catch(error){fs.rmSync(root,{recursive:true,force:true});throw error;}};
 let root=make();try{
  fs.writeFileSync(path.join(root,'sitemap.xml'),'<urlset><url><loc>'+url+'</loc></url><url><loc>'+keeper+'</loc></url></urlset>');
  assert.deepEqual(check(root,'HEAD').failures,[]);
  fs.writeFileSync(path.join(root,'_redirects'),base['_redirects']);
  assert.equal(check(root,'HEAD').failures.some(f=>/EN sitemap URL missing.*old-guide/.test(f)),true);
  assert.equal(check(root,'HEAD').failures.some(f=>/redirect rule missing/.test(f)),true);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('an unknown base revision throws instead of passing',()=>{
 const root=repo();try{assert.throws(()=>check(root,'does-not-exist'));}finally{fs.rmSync(root,{recursive:true,force:true});}
});
