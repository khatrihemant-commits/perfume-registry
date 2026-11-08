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
