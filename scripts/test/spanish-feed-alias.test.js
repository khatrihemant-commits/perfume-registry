'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {JSDOM}=require('jsdom'),{generate}=require('../generate-link-assets.cjs'),{createWorker}=require('../audit-route-rendering.cjs');
test('Spanish RSS compatibility alias is identical, valid XML and accessible via unchanged Worker GET/HEAD',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'spanish-feed-alias-'));
 let worker;
 try{
  generate(dir);
  const expected=fs.readFileSync(path.join(dir,'guides-es-feed.xml'),'utf8');
  assert.equal(fs.readFileSync(path.join(dir,'guides-es.xml'),'utf8'),expected);
  const dom=new JSDOM(expected,{contentType:'application/xml'});
  try{const d=dom.window.document;assert.equal(d.documentElement.tagName,'rss');assert.equal(d.querySelector('language').textContent,'es-us');
   assert.equal(d.getElementsByTagNameNS('http://www.w3.org/2005/Atom','link')[0].getAttribute('href'),'https://www.perfumeregistry.com/guides-es-feed.xml');
   assert.ok(d.querySelectorAll('item').length>0);
   for(const n of d.querySelectorAll('item > link'))assert.match(n.textContent,/^https:\/\/www\.perfumeregistry\.com\/es\/guias\/[a-z0-9-]+$/);
  }finally{dom.window.close();}
  worker=createWorker(request=>{
   const p=new URL(request.url).pathname;
   if(!['/guides-es.xml','/guides-es-feed.xml'].includes(p))return new Response('Not found',{status:404});
   return new Response(request.method==='HEAD'?null:fs.readFileSync(path.join(dir,p.slice(1))),{headers:{'content-type':'application/xml; charset=utf-8'}});
  });
  for(const p of ['/guides-es.xml','/guides-es-feed.xml'])for(const method of ['GET','HEAD']){
   const r=await worker.dispatchFetch('https://www.perfumeregistry.com'+p,{method,redirect:'manual'});
   assert.equal(r.status,200,p+' '+method);assert.equal(r.headers.get('location'),null);assert.match(r.headers.get('content-type'),/^application\/(?:rss\+)?xml/);
   assert.equal(await r.text(),method==='HEAD'?'':expected);
  }
 }finally{if(worker)await worker.dispose();fs.rmSync(dir,{recursive:true,force:true});}
});
