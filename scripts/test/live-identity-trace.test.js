'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {summarize,trace}=require('../trace-live-identity.cjs');
test('raw source trace preserves old retailer JSON-LD evidence and does not confuse it with a footer',()=>{
 const html='<title>Shop</title><script type="application/ld+json">'+JSON.stringify({'@type':'Organization',name:'PerfumeRegistry',address:{streetAddress:'100 Outlet Blvd Suite 400'}})+'</script><footer class="business-nap">25 Hillcrest Ave, Iselin</footer>';
 const r=summarize(html,'/shop');assert.equal(r.retailers[0].address.streetAddress,'100 Outlet Blvd Suite 400');assert.match(r.footer,/Hillcrest/);assert.ok(r.identityErrors.length);assert.equal(r.sha256.length,64);
});
test('trace saves public raw evidence and marks network failures unverified',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'identity-trace-test-'));
 try{
  const report=await trace(dir,async(url,options)=>{
   assert.ok(!url.includes('/admin'));assert.ok(!options.headers.Authorization);
   if(url.includes('/shop.html'))throw Error('unavailable');
   if(url.includes('deployment'))return new Response('sha=abc',{headers:{'content-type':'text/plain'}});
   return new Response('<h1>Shop</h1>',{headers:{'content-type':'text/html','x-ssr-engine':'legacy'}});
  });
  assert.equal(report.results.length,6);assert.ok(report.results.some(r=>r.unverified));
  assert.ok(fs.existsSync(path.join(dir,'shop-browser.html')));
  assert.equal(report.results[0].headers['x-ssr-engine'],'legacy');
  assert.ok(fs.existsSync(path.join(dir,'identity-trace.json')));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
