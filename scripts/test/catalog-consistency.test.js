'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const {retailPrice,productDescription}=require('../../assets/catalog-policy.js');
const {createWorker}=require('../audit-route-rendering.cjs');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('browser and server pricing preserve the storefront rule and reject invalid input',()=>{
 const dom=new JSDOM('',{runScripts:'outside-only'});dom.window.eval(read('assets/catalog-policy.js'));
 for(const [input,expected] of [[7.99,11.98],[11.99,17.98],[29.99,44.98],[30,40.5],[33.99,45.89],[1000,1350]]){
  assert.equal(retailPrice(input),expected);assert.equal(dom.window.CatalogPolicy.retailPrice(input),expected);
 }
 assert.throws(()=>retailPrice('bad'));assert.throws(()=>retailPrice(0));dom.window.close();
});
test('truncated supplier text gets factual fallback, complete text survives',()=>{
 assert.doesNotMatch(productDescription({name:'Obsession',size:'6.7 oz',desc:'It is…'}),/…|\.\.\./);
 assert.equal(productDescription({desc:'Manufacturer supplied complete description.'}),'Manufacturer supplied complete description.');
 assert.doesNotMatch(read('assets/view.js'),/8 - 12 Hours|8-12 Hours|Batch Code Verified Genuine & Factory Sealed|Every bottle sold.*?sourced from authorized distributors/);
});
test('directory price and raw Product schema/visible price agree with retail policy',async()=>{
 const products=[{id:'test',slug:'test',name:'Test fragrance',brand:'Designer',price:33.99,size:'6.7 oz',image:'https://example.com/image.jpg'}];
 const mf=createWorker(req=>new URL(req.url).pathname==='/products.json'?Response.json(products):new Response(read('index.html'),{headers:{'content-type':'text/html'}}));
 try{
  const listing=await (await mf.dispatchFetch('https://www.perfumeregistry.com/catalog/page/1')).text();assert.ok(listing.includes('$45.89'));
  const dom=new JSDOM(await (await mf.dispatchFetch('https://www.perfumeregistry.com/products/test')).text());
  const d=dom.window.document,schema=JSON.parse(d.querySelector('#ldDynamic').textContent);
  assert.equal(schema.offers.price,'45.89');assert.equal(d.querySelector('#pdPrice').textContent,'$45.89');
  assert.equal(d.querySelector('link[rel=canonical]').href,'https://www.perfumeregistry.com/products/test');dom.window.close();
 }finally{await mf.dispose();}
});
test('active feed, bilingual catalog and Spanish Offer prices agree for sampled products',()=>{
 const products=JSON.parse(read('products.json')),feed=read('feed.xml'),text=read('llms-full.txt');
 const records=Object.assign({},...fs.readdirSync(path.join(root,'assets/spanish-seo')).map(f=>JSON.parse(read('assets/spanish-seo/'+f))));
 for(const p of [products[0],products[2],products.at(-1)]){
  const price=retailPrice(p.price).toFixed(2);
  const item=feed.match(new RegExp('<item>\\s*<g:id>'+p.id+'</g:id>[\\s\\S]*?</item>'))?.[0];assert.ok(item);assert.ok(item.includes('<g:price>'+price+' USD</g:price>'));
  assert.ok(text.includes('$'+price+' | https://www.perfumeregistry.com/products/'+p.slug));
  assert.equal(records['/products/'+p.slug].schema.offers.price,price);
 }
});
