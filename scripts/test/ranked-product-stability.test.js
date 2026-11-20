'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const catalog=require('../../products.json'),history=require('../data/product-url-history.json');
const {compile}=require('../generate-product-url-aliases.cjs'),{createWorker}=require('../audit-route-rendering.cjs');
// Reviewed URL contracts: title/price changes must not silently rename these pages.
const pages=[
 {id:'574338',slug:'risala-zenith-ayla-eau-de-parfum-spray-3-4-oz',old:'risala-risala-zenith-ayla-by-risala-3-4-oz'},
 {id:'573039',slug:'michael-kors-pour-homme-absolu-eau-de-parfum-spray-3-4-oz',old:'michael-kors-michael-kors-pour-homme-absolu-by-michael-kors-3-4-oz'},
 {id:'562425',slug:'maison-alhambra-b-a-d-homme-eau-de-parfum-spray-3-4-oz',old:'maison-alhambra-b-a-d-homme-by-maison-alhambra-3-4-oz'}
];
test('three ranked product URL contracts keep unique historical SKU ownership and current slugs',()=>{
 const aliases=compile(history,catalog).aliases;
 for(const p of pages){assert.equal(history.canonicalSlugs[p.id],p.slug);assert.deepEqual(history.owners[p.old],[p.id]);assert.equal(aliases[p.old],p.id);const current=catalog.find(x=>String(x.id)===p.id);if(current)assert.equal(current.slug,p.slug,'Existing SKU public URL must not drift: '+p.id);}
});
test('supplier title changes, price changes and row ordering cannot rename the three active ranked pages',()=>{
 const code=`import json,sys
from scripts.product_url_history import SlugAllocator
pages=json.loads(sys.stdin.read())
h={'version':1,'owners':{p['old']:[p['id']] for p in pages},'canonicalSlugs':{p['id']:p['slug'] for p in pages}}
# Even after a refresh omitted these products entirely, returning IDs keep URLs.
a=SlugAllocator([],h)
for p in pages:
 assert a.allocate(p['id'],'new-name-after-return')==p['slug']
for order in [pages,list(reversed(pages))]:
 a=SlugAllocator(pages,h)
 for p in order:
  assert a.allocate(p['id'],'completely-different-supplier-title')==p['slug']
 # Different SKU cannot take either a current URL or its legacy alias.
 assert a.allocate('other',pages[0]['slug'])!=pages[0]['slug']
 assert a.allocate('another',pages[0]['old'])!=pages[0]['old']
`;
 const r=spawnSync('python3',['-c',code],{cwd:require('node:path').resolve(__dirname,'../..'),input:JSON.stringify(pages),encoding:'utf8'});assert.equal(r.status,0,r.stderr);
});
test('ranked product legacy paths retain one-hop local redirects and canonical destinations in both languages',async()=>{
 const mf=createWorker();try{for(const p of pages)for(const prefix of ['/products/','/es/productos/']){
  const current=catalog.find(x=>String(x.id)===p.id),availablePage=!!current||p.id==='562425',target='https://www.perfumeregistry.com'+prefix+p.slug;
  for(const method of ['GET','HEAD']){const r=await mf.dispatchFetch('https://www.perfumeregistry.com'+prefix+p.old+'/?srsltid=google',{method,redirect:'manual'});assert.equal(r.status,availablePage?301:404);if(availablePage)assert.equal(r.headers.get('location'),target);if(method==='HEAD')assert.equal(await r.text(),'');}
  if(availablePage){const r=await mf.dispatchFetch(target,{redirect:'manual'});assert.equal(r.status,200);const dom=new (require('jsdom').JSDOM)(await r.text());try{assert.equal(dom.window.document.querySelector('link[rel=canonical]').href,target);}finally{dom.window.close();}}
 }}finally{await mf.dispose();}
});
