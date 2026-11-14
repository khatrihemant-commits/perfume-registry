'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const read=p=>fs.readFileSync(path.resolve(__dirname,'../..',p),'utf8');
test('product trust content and accessible payment badges exist before hydration and are reused',()=>{
 const dom=new JSDOM(read('index.html'),{url:'https://www.perfumeregistry.com/products/example',runScripts:'outside-only'}),w=dom.window;
 try{
  const trust=w.document.getElementById('pdTrustSignals'),initial=trust.firstElementChild;
  assert.ok(initial.classList.contains('product-trust-signals'));
  const badges=trust.querySelectorAll('span[aria-label]');assert.equal(badges.length,5);
  for(const badge of badges){assert.equal(badge.getAttribute('role'),'img');for(const svg of badge.querySelectorAll('svg'))assert.equal(svg.getAttribute('aria-hidden'),'true');}
  w.catalogLoaded=true;const p={id:'example',slug:'example',name:'Example',brand:'Designer',price:25};
  w.state={all:[p],bySlug:{example:p},byId:{example:p}};
  w.setTimeout=()=>0;w.fetch=async()=>({ok:false});w.scrollTo=w.wireCardEvents=()=>{};
  w.eval(read('assets/catalog-policy.js'));w.eval(read('assets/view.js'));
  w.renderFrequentlyBoughtTogether=()=>'';w.productCard=()=>'';w.fmt=p=>'$'+p;w.isWished=()=>false;
  w.renderProductDetail('example');w.renderProductDetail('example');
  assert.equal(trust.firstElementChild,initial,'Do not replace the server-rendered trust panel');
  assert.equal(trust.querySelectorAll('.product-trust-signals').length,1);
 }finally{w.close();}
});
test('catalog startup tries the published canonical JSON first, preserving fallback recovery',async()=>{
 const source=read('assets/core.js'),start=source.indexOf('window.loadCatalog=function()'),end=source.indexOf(',"complete"===document.readyState',start);
 assert.ok(start>0&&end>start);
 for(const failFirst of [false,true]){
  const dom=new JSDOM('',{runScripts:'outside-only'}),w=dom.window,calls=[];
  try{
   w.console={log(){},warn(){}};w.CatalogPolicy={retailPrice:n=>n};w.state={all:[],byId:{},bySlug:{}};
   const records=Array.from({length:51},(_,i)=>({id:String(i),slug:'example-'+i,price:10}));
   w.fetch=async url=>{calls.push(url);return calls.length===1&&failFirst?{ok:false}:{ok:true,text:async()=>JSON.stringify(records)};};
   w.eval(source.slice(start,end));await w.loadCatalog();
   assert.equal(calls[0],'/products.json');assert.equal(calls.length,failFirst?2:1);assert.equal(w.catalogLoaded,true);assert.equal(w.state.all.length,51);
  }finally{w.close();}
 }
});
test('concurrent catalog callers await one request rather than receiving an early empty result',async()=>{
 const source=read('assets/core.js'),start=source.indexOf('window.loadCatalog=function()'),end=source.indexOf(',"complete"===document.readyState',start);
 const dom=new JSDOM('',{runScripts:'outside-only'}),w=dom.window;
 try{
  let release,calls=0;const pending=new Promise(resolve=>{release=resolve;});
  w.console={log(){},warn(){}};w.CatalogPolicy={retailPrice:n=>n};w.state={all:[],byId:{},bySlug:{}};
  w.fetch=async()=>{calls++;await pending;return {ok:true,text:async()=>JSON.stringify(Array.from({length:51},(_,i)=>({id:String(i),slug:'exact-'+i,price:10})))};};
  w.eval(source.slice(start,end));const first=w.loadCatalog(),second=w.loadCatalog();
  assert.equal(first,second);assert.equal(calls,1);assert.ok(!w.catalogLoaded);
  release();await second;assert.equal(w.catalogLoaded,true);assert.equal(w.state.all.length,51);
  await w.loadCatalog();assert.equal(calls,1,'Loaded catalog should not be refetched during repeat route initialization');
 }finally{w.close();}
});
test('product hydration preserves server-rendered identity until full catalog is ready',()=>{
 const dom=new JSDOM('<h1 id="pdName">Requested retail bottle</h1>',{url:'https://www.perfumeregistry.com/products/requested-retail-6-7-oz',runScripts:'outside-only'}),w=dom.window;
 try{
  let loads=0;w.loadCatalog=()=>{loads++;};w.catalogLoaded=false;
  // Simulate the starter catalog containing a different size/tester.
  w.state={all:[{id:'tester',slug:'tester',name:'Wrong tester'}],bySlug:{tester:{slug:'tester',name:'Wrong tester'}},byId:{}};
  w.findProductBySlug=()=>w.state.bySlug.tester;
  w.eval(read('assets/view.js'));w.renderProductDetail('requested-retail-6-7-oz');
  assert.equal(loads,1);assert.equal(w.document.getElementById('pdName').textContent,'Requested retail bottle');
 }finally{w.close();}
});
