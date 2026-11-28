'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),os=require('node:os');
const root=path.resolve(__dirname,'../..'),catalog=require('../../products.json');
const {createSeoPresentation,loadData}=require('../lib/seo-presentation.cjs');
test('metadata budgets preserve unique listing identity without reviews or price promises',()=>{
 const tools=createSeoPresentation(),titles=new Set(),descriptions=new Set();
 for(const p of catalog){const alt=tools.imageAlt(p).toLowerCase();for(const key of ['brand','type','size'])if(p[key])assert.ok(alt.includes(String(p[key]).toLowerCase()),p.id+' '+key);const m=tools.productMeta(p);assert.ok(m.title.length<=60,m.title);assert.ok(m.description.length<=155);assert.ok(m.title.endsWith(String(p.id)),m.title);assert.ok(m.description.endsWith('SKU '+p.id+'.'));assert.ok(!titles.has(m.title),m.title);titles.add(m.title);descriptions.add(m.description);}
 assert.equal(descriptions.size,catalog.length);
 const m=tools.metadata('Versace Eros Eau de Parfum vs Eau de Toilette | PerfumeRegistry','Compare exact editions.');assert.equal(m.title,'Versace Eros EDP vs EDT');
});
test('PDP graph references verified hubs, exact featured SKU guides, category and no retired note-filter anchors',()=>{
 const data=loadData(),tools=createSeoPresentation(data),inventory=new Set([...fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>https:\/\/www\.perfumeregistry\.com([^<]+)<\/loc>/g)].map(m=>m[1]));
 for(const p of catalog){const links=tools.links(p);assert.ok(links.some(l=>l.href.startsWith('/guides/')));assert.ok(links.some(l=>l.href.startsWith('/shop/')));assert.ok(!links.some(l=>l.href.includes('#noteFilterPills')));for(const link of links)assert.ok(inventory.has(link.href.split('#')[0]),link.href);}
 const p=catalog.find(p=>p.id==='498150');assert.ok(tools.links(p).some(l=>l.href==='/guides/versace-eros-edt-vs-edp-vs-parfum'));assert.ok(!tools.links({...p,id:'unknown',brand:'Unknown supplier brand'}).some(l=>l.href.startsWith('/brand/')));
});
test('lean product config preserves commerce/config values and route-scopes brand copy and requires native complete-page navigation',()=>{
 require('../generate-product-config.cjs').generate();
 function context(source){const c={window:{},document:{getElementById(){},addEventListener(){}},location:{}};vm.runInNewContext(source,c);return c.window;}
 const full=context(fs.readFileSync(path.join(root,'assets/config.js'),'utf8')),leanText=fs.readFileSync(path.join(root,'public/assets/config-product.js'),'utf8'),lean=context(leanText);
 for(const key of Object.keys(full).filter(k=>!/^GUIDES_DATA/.test(k)&&!['BRAND_HUBS','BRAND_FAQS'].includes(k))){if(typeof full[key]==='function')assert.equal(String(lean[key]),String(full[key]),key);else assert.equal(JSON.stringify(lean[key]),JSON.stringify(full[key]),key);}
 for(const [slug,h]of Object.entries(full.BRAND_HUBS)){const expected=Object.fromEntries(['name','matchers','spanishPath'].filter(k=>h[k]!==undefined).map(k=>[k,h[k]]));assert.equal(JSON.stringify(lean.BRAND_HUBS[slug]),JSON.stringify(expected),slug);}assert.equal(JSON.stringify(lean.BRAND_FAQS),'{}');for(const [slug,g]of Object.entries(full.GUIDES_DATA_RAW)){assert.equal(lean.GUIDES_DATA_RAW[slug].title,g.title);assert.equal(lean.GUIDES_DATA_RAW[slug].content,undefined);}
 assert.ok(Buffer.byteLength(leanText)<300000);assert.match(leanText,/location.assign/);
});
test('product-only guide navigation guard never intercepts cart, wishlist, modified clicks or external links',()=>{
 const handlers={},navigated=[],calls=[];const c={window:{go:p=>calls.push(p)},location:{href:'https://www.perfumeregistry.com/products/example',origin:'https://www.perfumeregistry.com',assign:p=>navigated.push(p)},URL,document:{addEventListener:(event,fn)=>handlers[event]=fn}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'assets/ssr-guide-navigation.js'),'utf8'),c);handlers.DOMContentLoaded();c.window.go('/wishlist');c.window.go('/shop');c.window.go('/guides/edt-vs-edp-vs-parfum');assert.deepEqual(calls,['/wishlist','/shop']);assert.deepEqual(navigated,['/guides/edt-vs-edp-vs-parfum']);
 for(const href of ['/wishlist','/cart','https://example.com/guides/x']){let prevented=false;handlers.click({button:0,target:{closest:()=>({href,target:'',hasAttribute:()=>false})},preventDefault:()=>{prevented=true;}});assert.equal(prevented,false);}
});
test('AI manifest sync detects stale URLs rather than silently dropping them',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ai-sync-'));try{fs.mkdirSync(path.join(dir,'.well-known'));for(const file of ['sitemap.xml','sitemap-es.xml'])fs.writeFileSync(path.join(dir,file),'<urlset><url><loc>https://www.perfumeregistry.com/</loc></url></urlset>');for(const file of ['llms.txt','llms-full.txt'])fs.writeFileSync(path.join(dir,file),'https://www.perfumeregistry.com/');for(const file of ['ai-catalog.json','.well-known/ard.json'])fs.writeFileSync(path.join(dir,file),JSON.stringify({entries:[{url:'https://www.perfumeregistry.com/'}]}));const {sync}=require('../sync-ai-manifests.cjs');assert.equal(sync(dir).mirrorsIdentical,true);fs.writeFileSync(path.join(dir,'llms.txt'),'https://www.perfumeregistry.com/guides/deleted');assert.throws(()=>sync(dir),/stale\/unknown citation URL/);}finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('independent collection schema defers without changing commerce scripts or eager-loading a payment SDK',()=>{
 const listeners={},scripts=[],c={window:{addEventListener:(name,fn)=>listeners[name]=fn,requestIdleCallback:fn=>{listeners.idle=fn;}},document:{readyState:'loading',querySelector:()=>null,createElement:()=>({dataset:{}}),head:{appendChild:s=>scripts.push(s)}}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/deferred-collection-schema.js'),'utf8'),c);assert.equal(scripts.length,0);listeners.load();assert.equal(scripts.length,0);listeners.idle();assert.equal(scripts[0].src,'/assets/collection-schema.js');
});
