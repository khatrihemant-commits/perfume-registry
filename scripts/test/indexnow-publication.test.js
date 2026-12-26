'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {KEY,publish}=require('../publish-indexnow-key.cjs');
const {fingerprint}=require('../lib/indexnow-fingerprint.cjs');
const {delta}=require('../submit-indexnow.js');
const root=path.resolve(__dirname,'../..');
test('configured verification file is explicitly wired into build, without wildcard text copying',()=>{
 assert.equal(fs.readFileSync(path.join(root,KEY+'.txt'),'utf8').trim(),KEY);
 assert.ok(fs.readFileSync(path.join(root,'.github/workflows/auto-index.yml'),'utf8').includes('INDEXNOW_KEY: '+KEY));
 assert.ok(fs.readFileSync(path.join(root,'scripts/lib/indexnow.js'),'utf8').includes(KEY));
 const build=fs.readFileSync(path.join(root,'build.sh'),'utf8');
 assert.match(build,/^step node scripts\/publish-indexnow-key\.cjs$/m);
 assert.ok(build.indexOf('node scripts/publish-indexnow-key.cjs')>build.indexOf('rm -rf public'));
});
test('publisher ships only the exact key and rejects missing, mismatched or symlinked source',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'indexnow-key-'));
 try{
  assert.throws(()=>publish(dir));fs.writeFileSync(path.join(dir,KEY+'.txt'),'wrong');assert.throws(()=>publish(dir),/does not match/);
  fs.writeFileSync(path.join(dir,KEY+'.txt'),KEY+'\n');fs.writeFileSync(path.join(dir,'private.txt'),'not public');
  const result=publish(dir);assert.equal(fs.readFileSync(result,'utf8'),KEY+'\n');assert.deepEqual(fs.readdirSync(path.join(dir,'public')),[KEY+'.txt']);
  fs.unlinkSync(path.join(dir,KEY+'.txt'));fs.symlinkSync(path.join(dir,'private.txt'),path.join(dir,KEY+'.txt'));assert.throws(()=>publish(dir),/regular file/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('semantic fingerprints detect visible price and stock changes but ignore schema date-only maintenance',()=>{
 const url='https://www.perfumeregistry.com/products/fixture';
 const html=(price,stock,date)=>`<title>Fixture</title><main id="view-product"><p>${price}</p><p>${stock}</p></main><script type="application/ld+json">${JSON.stringify({'@type':'Product',offers:{price,availability:stock,validFrom:date}})}</script>`;
 const first=fingerprint(html('10.99','InStock','2026-01-01'),url);
 assert.equal(first,fingerprint(html('10.99','InStock','2026-02-01'),url));
 const changed=fingerprint(html('11.99','OutOfStock','2026-02-01'),url);assert.notEqual(first,changed);
 assert.deepEqual(delta({[url]:first},{[url]:changed}),[url]);
});
test('unchanged Worker serves GET/HEAD verification and refuses POST without reading catalog or private assets',async()=>{
 const {createWorker}=require('../audit-route-rendering.cjs');
 let assetReads=0;
 const worker=createWorker(()=>{assetReads++;return new Response('not found',{status:404});},{bindings:{INDEXNOW_KEY:KEY}});
 try{
  const url='https://www.perfumeregistry.com/'+KEY+'.txt';
  const get=await worker.dispatchFetch(url);assert.equal(get.status,200);assert.equal(await get.text(),KEY);assert.match(get.headers.get('content-type'),/^text\/plain/);
  const head=await worker.dispatchFetch(url,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
  const post=await worker.dispatchFetch(url,{method:'POST'});assert.equal(post.status,405);await post.text();assert.equal(assetReads,0);
 }finally{await worker.dispose();}
});
