'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const {JSDOM}=require('jsdom');
const {brands,inject}=require('../lib/brand-directory.cjs');
const root=path.resolve(__dirname,'../..');
function verify(html){
 const dom=new JSDOM(html),d=dom.window.document;
 try {
  const nav=d.getElementById('siteBrandDirectory');assert.ok(nav);
  assert.equal(d.querySelectorAll('#siteBrandDirectory').length,1);
  const links=[...nav.querySelectorAll('a[href^="/brand/"]')];
  assert.equal(links.length,brands().length);assert.equal(new Set(links.map(a=>a.href)).size,brands().length);
  for(const {slug,name,canonicalSlug} of brands()){
   const link=nav.querySelector(`a[href="/brand/${canonicalSlug}"]`);assert.ok(link);assert.equal(link.textContent,'Shop Authentic '+name+' Fragrances');
  }
  assert.equal(nav.querySelector('a[href="/brand/mfk"]'),null);
  const main=d.querySelector('main'),footer=d.querySelector('footer');if(main)assert.equal(nav.parentElement,main);else if(footer)assert.equal(footer.previousElementSibling,nav);
  assert.equal(nav.closest('[data-view]'),null);
 } finally {dom.window.close();}
}
test('all public authored entry points expose all canonical brand shop tiles without JavaScript',()=>{
 for(const file of ['index.html','about-us.html','_private/ai/index.html','faq.html','privacy.html','terms.html','shipping-and-returns.html','track-order.html','wishlist.html','shop.html'])verify(fs.readFileSync(path.join(root,'public',file),'utf8'));
});
test('directory injection is idempotent and covers footerless and nested product HTML in build output',()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'brand-directory-'));
 try {
  fs.mkdirSync(path.join(temp,'products'));
  for(const name of ['ai','checkout']){fs.mkdirSync(path.join(temp,'_private',name),{recursive:true});fs.writeFileSync(path.join(temp,'_private',name,'index.html'),'<html><body><main>'+name+'</main></body></html>');}fs.writeFileSync(path.join(temp,'_private/admin.html'),'admin sentinel');
  fs.writeFileSync(path.join(temp,'index.html'),'<html><body><main>Home</main><footer>Footer</footer></body></html>');
  fs.writeFileSync(path.join(temp,'products','example.html'),'<html><body><main>Product</main></body></html>');
  const run=()=>execFileSync(process.execPath,[path.join(root,'scripts/inject-brand-directory.cjs'),temp]);
  run();const once=fs.readFileSync(path.join(temp,'products','example.html'),'utf8');run();assert.equal(fs.readFileSync(path.join(temp,'products','example.html'),'utf8'),once);
  assert.ok(new JSDOM(once).window.document.querySelector('a[href="/catalog/page/1"]'));
  verify(once);verify(fs.readFileSync(path.join(temp,'index.html'),'utf8'));verify(fs.readFileSync(path.join(temp,'_private/ai/index.html'),'utf8'));assert.equal(fs.readFileSync(path.join(temp,'_private/admin.html'),'utf8'),'admin sentinel');assert.equal(fs.readFileSync(path.join(temp,'_private/checkout/index.html'),'utf8'),'<html><body><main>checkout</main></body></html>');
  assert.equal(inject(once),once);
  assert.match(fs.readFileSync(path.join(root,'build.sh'),'utf8'),/node scripts\/inject-brand-directory.cjs public/);
 } finally {fs.rmSync(temp,{recursive:true,force:true});}
});
