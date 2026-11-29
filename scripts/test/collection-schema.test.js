'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const catalog=JSON.parse(read('products.json'));
function fixture(url='/shop/unisex-fragrances',products=catalog.filter(p=>p.category==='unisex')){
 const dom=new JSDOM('<head></head><body><h1 id="shopTitle">Unisex Fragrances</h1><div id="shopFaq"></div></body>',{url:'https://www.perfumeregistry.com'+url,runScripts:'outside-only'});
 const w=dom.window;
 w.eval(read('assets/config.js'));w.eval(read('assets/spanish-routes.js'));
 w.renderShop=()=>{};w.renderBrandHub=()=>{};w.showView=()=>{};w.shopFilteredList=()=>products;w.brandFilteredList=()=>products;
 w.eval(read('assets/collection-schema.js'));
 return {dom,w,schema:()=>JSON.parse(w.document.getElementById('ldCollectionPage').textContent)};
}
function nodes(value,type){
 if(!value||typeof value!=='object')return [];
 return [...([].concat(value['@type']||[]).includes(type)?[value]:[]),...Object.values(value).flatMap(child=>Array.isArray(child)?child.flatMap(v=>nodes(v,type)):nodes(child,type))];
}
test('unisex collection emits one referenced ItemList, not duplicate incomplete merchant Products',()=>{
 const {dom,w,schema}=fixture();
 try{
  w.renderShop();const data=schema(),lists=nodes(data,'ItemList');
  assert.equal(lists.length,1);assert.equal(lists[0].itemListElement.length,100);
  assert.equal(lists[0].numberOfItems,100);
  assert.deepEqual(data['@graph'][0].mainEntity,{'@id':lists[0]['@id']});
  assert.equal(nodes(data,'Product').length,0);assert.equal(nodes(data,'Offer').length,0);
  const seen=new Set();
  for(const [i,item]of lists[0].itemListElement.entries()){
   assert.equal(item.position,i+1);assert.ok(!seen.has(item.url));seen.add(item.url);
   const p=catalog.find(p=>'https://www.perfumeregistry.com/products/'+p.slug===item.url);
   assert.ok(p);assert.equal(item.image,p.image);assert.equal(item.name,w.formatProductName(p.brand,p.name));
  }
 }finally{dom.window.close();}
});
test('4711 listings use the real catalog image and do not double the brand name',()=>{
 const products=catalog.filter(p=>p.brand==='4711');assert.ok(products.length);
 const {dom,w,schema}=fixture('/shop/unisex-fragrances',products);
 try{
  w.renderShop();const list=nodes(schema(),'ItemList')[0];
  for(const item of list.itemListElement){assert.ok(item.image.startsWith('https://'));assert.doesNotMatch(item.name,/^4711 4711/);}
 }finally{dom.window.close();}
});
test('missing or unsafe images never become invented Product images; duplicate/missing slugs are excluded',()=>{
 const products=[{slug:'no-image',name:'No image'},{slug:'no-image',name:'Duplicate'},{id:'no-slug',name:'No slug'},{slug:'bad-image',name:'Bad',image:'javascript:alert(1)'},{slug:'data-image',name:'Data',image:'data:image/png;base64,abc'}];
 const {dom,w,schema}=fixture('/shop',products);
 try{
  w.injectCollectionSchema('shop','','Shop',products);const list=nodes(schema(),'ItemList')[0];
  assert.equal(list.numberOfItems,3);assert.deepEqual(list.itemListElement.map(p=>p.position),[1,2,3]);
  assert.ok(list.itemListElement.every(p=>!Object.hasOwn(p,'image')));assert.equal(nodes(schema(),'Product').length,0);
 }finally{dom.window.close();}
});
test('Spanish collection identity and product links use mapped Spanish URLs',()=>{
 const {dom,w,schema}=fixture();
 try{
  const en='/shop/unisex-fragrances',es=w.englishRouteToSpanish(en);
  w.history.replaceState({},'',es);w.renderShop();const data=schema(),list=nodes(data,'ItemList')[0];
  assert.equal(data['@graph'][0].url,'https://www.perfumeregistry.com'+es);
  for(const item of list.itemListElement)assert.match(item.url,/^https:\/\/www\.perfumeregistry\.com\/es\/productos\//);
 }finally{dom.window.close();}
});
test('repeated rendering replaces old schema and leaving collections removes it',()=>{
 const {dom,w}=fixture();
 try{
  for(let i=0;i<3;i++)w.renderShop();assert.equal(w.document.querySelectorAll('#ldCollectionPage').length,1);
  w.showView('product');assert.equal(w.document.querySelectorAll('#ldCollectionPage').length,0);
 }finally{dom.window.close();}
});

// Inspect complete authored shells, not only the isolated collection injector:
// an unrelated static JSON-LD block previously survived the dynamic fix.
test('complete storefront shells never describe the collection as a merchant Product',()=>{
 const shells=fs.readdirSync(root).filter(file=>file.endsWith('.html'));
 const shop=path.join(root,'shop');
 if(fs.existsSync(shop))shells.push(...fs.readdirSync(shop).filter(file=>file.endsWith('.html')).map(file=>'shop/'+file));
 for(const file of shells){
  const html=read(file);
  assert.doesNotMatch(html,/ldStaticProductSchema|PR-COLLECTION-01/,file);
  const dom=new JSDOM(html);
  try{
   for(const script of dom.window.document.querySelectorAll('script[type="application/ld+json"]')){
    if(file==='page-template.html'&&script.id==='ldDynamic'&&script.textContent.trim()==='{{JSONLD_BLOCK}}')continue;
    const data=JSON.parse(script.textContent);
    assert.equal(nodes(data,'Product').length,0,file+' '+script.id);
    assert.equal(nodes(data,'AggregateOffer').length,0,file+' '+script.id);
   }
  }finally{dom.window.close();}
 }
 const dom=new JSDOM(read('index.html'));
 try{assert.ok(dom.window.document.getElementById('ldDynamic'),'Keep the genuine route-specific product schema slot');}finally{dom.window.close();}
});

test('complete unisex storefront shell plus collection injector contains ItemList but no Product',()=>{
 const dom=new JSDOM(read('index.html'),{url:'https://www.perfumeregistry.com/shop/unisex-fragrances',runScripts:'outside-only'});
 try{
  const w=dom.window;w.eval(read('assets/config.js'));w.eval(read('assets/spanish-routes.js'));w.eval(read('assets/collection-schema.js'));
  w.injectCollectionSchema('shop','unisex-fragrances','Unisex Fragrances',catalog.filter(p=>p.category==='unisex'));
  let lists=0;
  for(const script of w.document.querySelectorAll('script[type="application/ld+json"]')){
   const data=JSON.parse(script.textContent);assert.equal(nodes(data,'Product').length,0);lists+=nodes(data,'ItemList').length;
  }
  assert.equal(lists,1);
 }finally{dom.window.close();}
});

test('Search Console Chanel example is a deduplicated collection link, not two incomplete Products',()=>{
 const products=catalog.filter(p=>String(p.brand).toLowerCase()==='chanel');assert.ok(products.length);
 const {dom,w,schema}=fixture('/brand/chanel',products);
 try{
  w.injectCollectionSchema('brand','chanel','Chanel',products.concat(products));
  const data=JSON.parse(w.document.getElementById('ldCollectionPage').textContent);
  assert.equal(nodes(data,'Product').length,0);
  const lists=nodes(data,'ItemList');assert.equal(lists.length,1);
  assert.equal(lists[0].itemListElement.length,0,'Prepared brand graph never calls unknown stock verified');assert.ok(lists[0]['@id'].endsWith('#in-stock'));assert.equal(nodes(data,'CollectionPage')[0].mainEntity['@id'],lists[0]['@id']);
  assert.ok(lists[0].itemListElement.every(p=>p.url.includes('/products/')));
 }finally{dom.window.close();}
});
