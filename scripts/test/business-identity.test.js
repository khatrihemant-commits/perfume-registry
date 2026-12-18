'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {JSDOM}=require('jsdom');
const identity=require('../lib/business-identity.cjs');
const {normalizeHtml,normalizeDirectory}=require('../normalize-business-identity.cjs');
const {audit,inspect}=require('../audit-business-identity.cjs');
const root=path.resolve(__dirname,'../..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');

test('legacy product normalization repairs schema, footer and phone link without changing fragrance data',()=>{
 const before=read('products/100-bon-100-bon-carvi-jardin-de-figuier-by-100-bon-1-7-oz.html');
 const after=normalizeHtml(before);
 assert.doesNotMatch(after,/Outlet Blvd|Registry Plaza|555-0199|18005550199|PerfumeRegistry LLC/);
 assert.deepEqual(inspect(after,'legacy.html'),[]);
 const a=new JSDOM(before),b=new JSDOM(after);
 try{
  const schemas=dom=>[...dom.window.document.querySelectorAll('script[type="application/ld+json"]')].map(el=>JSON.parse(el.textContent));
  const oldProduct=schemas(a).find(s=>s['@type']==='Product'),newProduct=schemas(b).find(s=>s['@type']==='Product');
  for(const key of ['name','sku','image','description'])assert.deepEqual(newProduct[key],oldProduct[key],key);
  assert.equal(newProduct.offers.price,oldProduct.offers.price);
  const store=schemas(b).find(s=>[].concat(s['@type']).some(t=>['Store','OnlineStore'].includes(t)));
  assert.equal(store.name,identity.name);assert.deepEqual(store.address,identity.address);
  assert.equal(store.telephone,identity.telephone);assert.equal(store.email,identity.email);
  assert.equal(b.window.document.querySelector('[itemprop="streetAddress"]').textContent,identity.address.streetAddress);
  assert.equal(b.window.document.querySelector('[itemprop="addressLocality"]').textContent,'Iselin');
  assert.equal(b.window.document.querySelector('[itemprop="telephone"]').getAttribute('href'),identity.phoneHref);
  assert.equal(normalizeHtml(after),after,'normalizer must be idempotent');
 }finally{a.window.close();b.window.close();}
});
test('all authored category templates use canonical schema and visible identity',()=>{
 for(const file of fs.readdirSync(path.join(root,'shop')).filter(f=>f.endsWith('.html'))){
  const html=read('shop/'+file);assert.deepEqual(inspect(html,file),[]);
  const dom=new JSDOM(html);
  try{const nap=dom.window.document.querySelector('.business-nap');
   if(nap){assert.ok(nap.textContent.includes(identity.address.streetAddress));assert.ok(nap.textContent.includes('Iselin'));assert.ok(nap.textContent.includes(identity.phoneDisplay));assert.ok(nap.textContent.includes(identity.email));}
  }finally{dom.window.close();}
 }
});
test('identity normalization does not replace New York fragrance names or manufacturer identity',()=>{
 const html='<h1>Bond No. 9 New York Nights</h1><script type="application/ld+json">{"@type":"Organization","name":"New York Fragrance Manufacturer","address":{"addressLocality":"New York"}}</script>';
 assert.equal(normalizeHtml(html),html);
});
test('whole-output audit catches placeholders in nested translation/JS files and mismatched retailer schema',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'identity-audit-'));
 try{
  fs.mkdirSync(path.join(dir,'assets'));fs.writeFileSync(path.join(dir,'assets','translation.json'),JSON.stringify({'old':'100 Outlet Blvd, Suite 400'}));
  fs.writeFileSync(path.join(dir,'assets','legacy.js'),'const phone="tel:+18005550199";');
  fs.writeFileSync(path.join(dir,'index.html'),'<script type="application/ld+json">{"@type":"OnlineStore","name":"PerfumeRegistry","telephone":"+1-212-000-0000"}</script>');
  const report=audit(dir);assert.equal(report.checked,3);assert.equal(report.errors.length,3);
  assert.ok(report.errors.some(e=>e.includes('translation.json')));assert.ok(report.errors.some(e=>e.includes('legacy.js')));assert.ok(report.errors.some(e=>e.includes('inconsistent phone')));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('legacy-directory normalization is recursive and can run from catalog maintenance',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'identity-normalize-'));
 try{fs.mkdirSync(path.join(dir,'nested'));fs.writeFileSync(path.join(dir,'nested','old.html'),'<footer><strong itemprop="legalName">PerfumeRegistry LLC</strong><a href="tel:+18005550199">1-800-555-0199</a></footer>');
  assert.deepEqual(normalizeDirectory(dir),{htmlFiles:1,changed:1});assert.deepEqual(audit(dir).errors,[]);assert.equal(normalizeDirectory(dir).changed,0);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
 const workflow=read('.github/workflows/update-catalog.yml');
 assert.ok(workflow.indexOf('node scripts/normalize-business-identity.cjs products')>workflow.indexOf('node scripts/generate-product-pages.js'));
 const build=read('build.sh');assert.ok(build.includes('node scripts/audit-business-identity.cjs public'));
});
test('translations and homepage preserve established support contacts without placeholder values',()=>{
 const dictionary={...JSON.parse(read('assets/spanish-ui-dictionary.json')),...JSON.parse(read('assets/spanish-ui-overrides.json'))};
 assert.equal(dictionary[identity.name],identity.name);assert.equal(dictionary[identity.address.streetAddress],identity.address.streetAddress);
 for(const file of ['assets/spanish-ui-dictionary.json','scripts/spanish-text-input.json'])assert.doesNotMatch(read(file),/Outlet Blvd|Registry Plaza|PerfumeRegistry LLC|18005550199|555-0199/);
 const html=read('index.html');
 assert.ok(html.includes('hannah@perfumeregistry.com'));assert.ok(html.includes('support@perfumeregistry.com'));assert.ok(html.includes('24/7 Email · Mon-Fri 9am-6pm EST Phone'));assert.ok(html.includes(identity.phoneHref));
});
test('nested Organization graphs and contact points are repaired without claiming a legal entity',()=>{
 const html='<script type="application/ld+json">'+JSON.stringify({'@graph':[{'@type':'WebPage',publisher:{'@type':'Organization',name:'Perfume Registry',legalName:'PerfumeRegistry LLC',contactPoint:[{'@type':'ContactPoint',telephone:'1-800-555-0199',email:'wrong@example.com'}]}}]})+'</script>';
 const normalized=normalizeHtml(html),data=JSON.parse(normalized.match(/>(.*)<\/script>/)[1]),publisher=data['@graph'][0].publisher;
 assert.equal(publisher.name,identity.name);assert.ok(!('legalName' in publisher));assert.deepEqual(publisher.address,identity.address);assert.equal(publisher.contactPoint[0].telephone,identity.telephone);assert.equal(publisher.contactPoint[0].email,identity.email);
 assert.deepEqual(inspect(normalized,'graph.html'),[]);
});
test('malformed JSON-LD and inconsistent business addresses fail the audit',()=>{
 assert.ok(inspect('<script type="application/ld+json">{broken}</script>','page.html').some(e=>e.includes('malformed JSON-LD')));
 const data={'@type':'Store',name:identity.name,address:{...identity.address,postalCode:'10001'}};
 assert.ok(inspect('<script type="application/ld+json">'+JSON.stringify(data)+'</script>','page.html').some(e=>e.includes('postalCode')));
});
test('address spelling variants and nested stale contactPoint identities are rejected',()=>{
 for(const street of ['100 Outlet Blvd', '100 Outlet Bld', '100 Outlet Boulevard']){
  const old='<div itemprop="address"><span itemprop="streetAddress">'+street+'</span><span itemprop="addressLocality">New York</span><span itemprop="addressRegion">NY</span><span itemprop="postalCode">10001</span></div>';
  assert.ok(inspect(old,'old.html').length);
  const fixed=normalizeHtml(old);assert.ok(fixed.includes('25 Hillcrest Ave'));assert.ok(fixed.includes('Iselin'));assert.deepEqual(inspect(fixed,'fixed.html'),[]);
 }
 const data={'@type':'Organization',name:identity.name,address:identity.address,contactPoint:{telephone:'+1-212-123-4567',email:'wrong@example.com'}};
 assert.ok(inspect('<script type="application/ld+json">'+JSON.stringify(data)+'</script>','shop.html').some(e=>e.includes('contactPoint')));
});

test('retailer images resolve to real assets and nested Organizations inherit them without altering products',()=>{
 const {normalizeData}=require('../normalize-business-identity.cjs');
 for(const field of ['image','logo']){
  const url=new URL(identity[field]);assert.equal(url.origin,'https://www.perfumeregistry.com');
  assert.ok(fs.statSync(path.join(root,url.pathname.slice(1))).size>0);
 }
 const product={'@type':'Product',name:'Chanel',image:'https://supplier.example/bottle.jpg',offers:{seller:{'@type':'Organization',name:'PerfumeRegistry'}}};
 const manufacturer={'@type':'Organization',name:'Chanel',image:'https://example.com/chanel.jpg'};
 const data={'@graph':[product,manufacturer,{'@type':'WebApplication',provider:{'@type':'Organization',name:'PerfumeRegistry'}}]};
 normalizeData(data);
 assert.equal(product.image,'https://supplier.example/bottle.jpg');assert.equal(manufacturer.image,'https://example.com/chanel.jpg');
 for(const retailer of [product.offers.seller,data['@graph'][2].provider]){assert.equal(retailer.image,identity.image);assert.equal(retailer.logo,identity.logo);}
 const before=JSON.stringify(data);normalizeData(data);assert.equal(JSON.stringify(data),before);
});
