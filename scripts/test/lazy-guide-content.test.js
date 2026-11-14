'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),source=fs.readFileSync(path.join(root,'assets/config.js'),'utf8');
const begin=source.indexOf('Object.keys(window.GUIDES_DATA_RAW).forEach(key => {',source.indexOf('window.GUIDES_DATA = {};'));
const end=source.indexOf('\n\nconst yr =',begin);
assert.ok(begin>0&&end>begin);
// Reference behavior before optimization; compare complete HTML, not just headings.
const eagerSource=source.slice(0,begin)+`Object.keys(window.GUIDES_DATA_RAW).forEach(key => {
 const g=window.GUIDES_DATA_RAW[key];
 window.GUIDES_DATA[key]=Object.assign({},g,{content:window.buildGuideHtml(g)});
});`+source.slice(end);
function config(text=source){const c={window:{},document:{getElementById(){return null;},addEventListener(){}}};vm.runInNewContext(text,c);return c.window;}
test('guide metadata lookup builds no article HTML; first content read builds once and caches',()=>{
 const w=config();let calls=0;const build=w.buildGuideHtml;w.buildGuideHtml=g=>{calls++;return build(g);};
 const keys=Object.keys(w.GUIDES_DATA);assert.ok(keys.length>=183);
 for(const key of keys){const g=w.GUIDES_DATA[key];assert.ok(g.title);assert.equal(g.slug,key);assert.equal(typeof Object.getOwnPropertyDescriptor(g,'content').get,'function');}
 assert.equal(calls,0);
 const first=w.GUIDES_DATA[keys[0]],html=first.content;assert.ok(html.length>100);assert.equal(calls,1);assert.equal(first.content,html);assert.equal(calls,1);
 assert.equal(Object.getOwnPropertyDescriptor(first,'content').writable,true);
});
test('all generated guide HTML and URL-bearing metadata match the former eager behavior byte for byte',()=>{
 const lazy=config(),eager=config(eagerSource);
 assert.deepEqual(Object.keys(lazy.GUIDES_DATA),Object.keys(eager.GUIDES_DATA));
 for(const key of Object.keys(eager.GUIDES_DATA)){
  assert.equal(lazy.GUIDES_DATA[key].content,eager.GUIDES_DATA[key].content,key);
  assert.equal(JSON.stringify(lazy.GUIDES_DATA[key]),JSON.stringify(eager.GUIDES_DATA[key]),key+' metadata/links changed');
 }
});
test('explicit content overrides remain writable and do not invoke the lazy renderer',()=>{
 const w=config();w.buildGuideHtml=()=>{throw Error('Must not build an overridden article');};const key=Object.keys(w.GUIDES_DATA)[0];
 w.GUIDES_DATA[key].content='<p>Explicit override</p>';assert.equal(w.GUIDES_DATA[key].content,'<p>Explicit override</p>');w.GUIDES_DATA[key].content='Second override';assert.equal(w.GUIDES_DATA[key].content,'Second override');
});
test('product script initialization leaves guide bodies lazy and browser URL/canonical unchanged',()=>{
 const route='/products/givenchy-oblique-rwd-two-2-3-oz-eau-de-toilette-spray-refills-2-3-oz';
 const dom=new JSDOM('<link rel="canonical" href="https://www.perfumeregistry.com'+route+'"><main></main>',{url:'https://www.perfumeregistry.com'+route+'?srsltid=stability',runScripts:'outside-only'}),w=dom.window;
 try{
  w.setTimeout=()=>0;w.fetch=async()=>({ok:false});w.eval(source);let calls=0;const build=w.buildGuideHtml;w.buildGuideHtml=g=>{calls++;return build(g);};
  const before=w.location.href;w.eval(fs.readFileSync(path.join(root,'assets/view.js'),'utf8'));
  assert.equal(calls,0,'Product view script must not force guide HTML generation');assert.equal(w.location.href,before);assert.equal(w.document.querySelector('link[rel="canonical"]').href,'https://www.perfumeregistry.com'+route);
 }finally{w.close();}
});
