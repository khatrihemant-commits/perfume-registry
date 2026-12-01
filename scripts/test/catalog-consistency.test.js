'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const {retailPrice,productDescription,productCondition}=require('../../assets/catalog-policy.js');
const {createWorker}=require('../audit-route-rendering.cjs');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('browser and server pricing preserve the storefront rule and reject invalid input',()=>{
 const dom=new JSDOM('',{runScripts:'outside-only'});dom.window.eval(read('assets/catalog-policy.js'));
 for(const [input,expected] of [[7.99,11.98],[11.99,17.98],[29.99,44.98],[30,40.5],[33.99,45.89],[1000,1350]]){
  assert.equal(retailPrice(input),expected);assert.equal(dom.window.CatalogPolicy.retailPrice(input),expected);
 }
 assert.throws(()=>retailPrice('bad'));assert.throws(()=>retailPrice(0));dom.window.close();
});
test('truncated supplier text gets factual fallback, unreviewed supplier prose is omitted',()=>{
 assert.doesNotMatch(productDescription({name:'Obsession',size:'6.7 oz',desc:'It is…'}),/…|\.\.\./);
 const complete='The supplier provides this complete description of the exact fragrance variant, including its listed format, bottle size and packaging information to help shoppers compare the correct item.';assert.ok(!productDescription({desc:complete}).includes(complete));
 assert.doesNotMatch(read('assets/view.js'),/8 - 12 Hours|8-12 Hours|Batch Code Verified Genuine & Factory Sealed|Every bottle sold.*?sourced from authorized distributors/);
});
test('directory price and raw Product schema/visible price agree with retail policy',async()=>{
 const products=[{id:'test',slug:'test',name:'Test fragrance',brand:'Designer',price:33.99,size:'6.7 oz',image:'https://example.com/image.jpg'}];
 const mf=createWorker(req=>{const path=new URL(req.url).pathname;if(path==='/products.json')return Response.json(products);if(path.startsWith('/assets/pdp-depth/'))return Response.json({version:54,records:{test:{product:products[0],choices:{en:'',es:''},related:[]}}});return new Response(read('index.html'),{headers:{'content-type':'text/html'}});});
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
 const eligible=products.filter(p=>require('../../assets/catalog-policy.js').productImage(p)&&require('../lib/product-feed.cjs').validBrand(p.brand));
 assert.ok(eligible.length>0,'Expected feed-eligible products');
 for(const p of [eligible[0],eligible[Math.floor(eligible.length/2)],eligible.at(-1)]){
  const price=retailPrice(p.price).toFixed(2);
  const item=feed.match(new RegExp('<item>\\s*<g:id>'+p.id+'</g:id>[\\s\\S]*?</item>'))?.[0];assert.ok(item);assert.ok(item.includes('<g:price>'+price+' USD</g:price>'));
  assert.ok(text.includes('$'+price+' | https://www.perfumeregistry.com/products/'+p.slug));
  assert.equal(records['/products/'+p.slug].schema.offers.price,price);
 }
});

test('collection renderer avoids blanket provenance claims and product alt text avoids guessed types',()=>{
 for(const file of ['assets/app-v2.js','shop/mens-cologne.html','shop/womens-perfume.html','shop/unisex-fragrances.html'])assert.doesNotMatch(read(file),/Every product is sourced from authorized distributors|All bottles are factory-sealed|every bottle is sourced directly from authorized distributors/);
 const dom=new JSDOM('<body></body>',{runScripts:'outside-only'});dom.window.eval(read('assets/view.js'));
 const alt=dom.window.generateProductAlt({brand:'Calvin Klein',name:'Calvin Klein Obsession',type:'Body Spray',size:'5.4 oz'});
 assert.equal(alt,'Calvin Klein Obsession Body Spray · 5.4 oz');assert.doesNotMatch(alt,/Eau de Parfum/);dom.window.close();
});
test('Spanish description fallback is language-aware and does not duplicate listed size',()=>{
 const p={slug:'calvin-klein-obsession-eau-de-toilette-spray-6-7-oz',name:'Calvin Klein Obsession 6.7 oz',size:'6.7 oz',desc:'It is…'};
 assert.ok(productDescription(p,'es').includes(p.name));assert.doesNotMatch(productDescription(p,'es'),/Check the listed|Performance varies/);
 assert.equal(productDescription(p).split('6.7 oz').length-1,1);
});
test('sitemap normalization omits unsupported rebuild dates and retains authored guide dates',()=>{
 const {normalize}=require('../normalize-sitemap-dates.cjs');
 const xml='<urlset><url><loc>https://www.perfumeregistry.com/products/test</loc><lastmod>2026-11-09</lastmod></url><url><loc>https://www.perfumeregistry.com/es/guias/test</loc><lastmod>2026-11-07</lastmod></url></urlset>';
 const result=normalize(xml,{});assert.doesNotMatch(result,/<lastmod>/);assert.equal(normalize(result,{}),result);
});

test('pilot tester guidance is condition-specific and never promises sealed gift packaging',()=>{
 const p={slug:'calvin-klein-obsession-eau-de-parfum-spray-tester-3-4-oz',name:'Calvin Klein Obsession (Tester) 3.4 oz',type:'Eau De Parfum Spray',size:'3.4 oz',desc:'Supplier snapshot…'};
 assert.match(productCondition(p),/Condition: tester/);assert.match(productCondition(p,'es'),/Estado: tester/);assert.doesNotMatch(productDescription(p),/guaranteed|factory.sealed/i);
});
