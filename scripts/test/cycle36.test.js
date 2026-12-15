'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),base='https://www.perfumeregistry.com';
const generator=require('../generate-link-assets.cjs');
test('merchant XML preserves real IDs and required fields, limits titles, validates GTIN checksums, and fails unknown stock',()=>{
 const {item}=require('../sync-feed-prices.cjs');const p={id:'real-1',slug:'example',name:'Example '+'x'.repeat(180),brand:'House',type:'EDP',price:20,image:'https://example.com/bottle.jpg',gtin:'0000000000000',mpn:'REAL-PART'};
 const parse=value=>new JSDOM('<rss xmlns:g="http://base.google.com/ns/1.0"><channel>'+item(value)+'</channel></rss>',{contentType:'application/xml'});
 let dom=parse(p);try{const d=dom.window.document;for(const key of ['id','title','description','link','image_link','price','availability','brand','condition'])assert.ok(d.getElementsByTagNameNS('http://base.google.com/ns/1.0',key)[0]?.textContent);assert.ok(d.getElementsByTagNameNS('http://base.google.com/ns/1.0','title')[0].textContent.length<=150);assert.equal(d.getElementsByTagNameNS('http://base.google.com/ns/1.0','gtin').length,0);assert.equal(d.getElementsByTagNameNS('http://base.google.com/ns/1.0','mpn')[0].textContent,'REAL-PART');}finally{dom.window.close();}
 for(const gtin of ['1234567890123','SKU-123','00000000'])assert.doesNotMatch(item({...p,gtin}),/<g:gtin>/);
 assert.match(item({...p,gtin:'4006381333931'}),/<g:gtin>4006381333931<\/g:gtin>/);
 assert.doesNotMatch(item({...p,gtin:undefined,mpn:undefined}),/gtin|mpn|identifier_exists/);
 assert.throws(()=>item({...p,availability:'unknown',orderable:false}),/required merchant field availability/);
 assert.throws(()=>item({...p,availability:'pre_order'}),/availability_date/);
});
test('price index totals reconcile and use existing retail prices without MSRP/stock assumptions',()=>{
 const data=generator.summary([{id:'1',name:'A tester',brand:'House',type:'Eau De Parfum Spray',price:20},{id:'2',name:'B unboxed',brand:'House',type:'Gift Set',price:60},{id:'3',name:'C',brand:'Other',type:'Unknown',price:null}]);
 assert.equal(data.listings,3);assert.equal(data.brandCount,2);assert.equal(data.pricedListings,2);assert.equal(data.excludedPrices,1);
 for(const group of ['brands','formats','conditions'])assert.equal(Object.values(data[group]).reduce((a,b)=>a+b,0),3);
 assert.equal(Object.values(data.tiers).reduce((a,b)=>a+b,0),2);assert.equal(data.conditions.Tester,1);assert.equal(data.conditions.Unboxed,1);
 assert.deepEqual(generator.summary([]).tiers,{'Under $40':0,'$40–74.99':0,'$75–149.99':0,'$150+':0});
 for(const es of [false,true]){const dom=new JSDOM(generator.pricePage(data,es));try{const d=dom.window.document;assert.equal(d.documentElement.lang,es?'es':'en');assert.equal(d.querySelectorAll('h1').length,1);assert.equal(d.querySelector('link[rel=canonical]').href,base+generator.routes[es?'es':'en']);assert.ok(d.querySelector('textarea').textContent.includes(base+'/fragrance-price-index'));assert.equal(d.querySelectorAll('link[hreflang]').length,3);}finally{dom.window.close();}}
});
test('buying-guide RSS excludes withdrawn guides, escapes text and uses stable canonical GUIDs',()=>{
 const rss=generator.guideRSS({a:{slug:'example',title:'A & B',metaDescription:'A <b>short</b> excerpt'},b:{slug:'gone',editorialWithdrawn:true}});const dom=new JSDOM(rss,{contentType:'application/xml'});try{const d=dom.window.document;assert.equal(d.documentElement.getAttribute('version'),'2.0');assert.equal(d.querySelectorAll('item').length,1);assert.equal(d.querySelector('item title').textContent,'A & B');assert.equal(d.querySelector('guid').textContent,base+'/guides/example');assert.equal(d.querySelector('item description').textContent,'A short excerpt');}finally{dom.window.close();}
});
test('embed reuses five existing questions, is read-only, completes and keeps canonical attribution',()=>{
 assert.equal(generator.questions().length,5);const catalog=[{id:'quiz-fixture',slug:'example',name:'Example',category:'mens',price:20}];const dom=new JSDOM(generator.widget(catalog),{runScripts:'outside-only',url:base+'/embed/scent-quiz'});try{const d=dom.window.document;assert.equal(d.querySelector('footer a').href,base+'/');dom.window.eval(fs.readFileSync(path.join(root,'assets/scent-quiz-embed.js'),'utf8'));for(let i=0;i<5;i++){assert.match(d.querySelector('#quiz').textContent,new RegExp('Question '+(i+1)+' of 5'));d.querySelector('#quiz button').click();}assert.match(d.querySelector('#quiz').textContent,/category and budget only/);assert.equal(d.querySelector('#quiz a').href,base+'/products/example');assert.equal(d.querySelectorAll('form,input').length,0);}finally{dom.window.close();}
});
test('new asset routes serve standalone content, GET/HEAD parity, embed framing only and missing-asset failure',async()=>{
 const {createWorker,assets}=require('../audit-route-rendering.cjs');const w=createWorker();try{
  for(const route of ['/fragrance-price-index','/es/indice-precios-perfumes','/embed/scent-quiz','/guides-feed.xml']){const r=await w.dispatchFetch(base+route,{redirect:'manual'});assert.equal(r.status,200,route);const html=await r.text();assert.ok(html.length>100);assert.match(r.headers.get('content-type'),route.endsWith('.xml')?/rss\+xml/:/text\/html/);const head=await w.dispatchFetch(base+route,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');if(route.startsWith('/embed/')){assert.equal(r.headers.get('x-frame-options'),null);assert.match(r.headers.get('content-security-policy'),/frame-ancestors \*/);assert.match(r.headers.get('x-robots-tag'),/noindex/);}else if(!route.endsWith('.xml'))assert.equal(r.headers.get('x-frame-options'),'SAMEORIGIN');}
  const guides=await (await w.dispatchFetch(base+'/guides')).text();assert.match(guides,/data-distribution-assets/);assert.match(guides,/iframe src="https:\/\/www.perfumeregistry.com\/embed\/scent-quiz/);
  assert.equal((await w.dispatchFetch(base+'/embed/scent-quiz',{method:'POST'})).status,405);
  assert.equal((await w.dispatchFetch(base+'/fragrance-price-index/',{redirect:'manual'})).status,301);
 }finally{await w.dispose();}
 const missing=createWorker(req=>new URL(req.url).pathname.startsWith('/_private/link-assets/')?new Response('Missing',{status:404}):assets(req));try{assert.equal((await missing.dispatchFetch(base+'/embed/scent-quiz')).status,503);}finally{await missing.dispose();}
});

test('compact quiz snapshot preserves four real options for each existing category/budget and escapes hostile names',()=>{
 const source=require('../../products.json'),compact=generator.quizProducts(source),price=require('../../assets/catalog-policy.js').retailPrice;assert.ok(compact.length<=64);
 const qs=generator.questions();for(const category of qs[0].options)for(const budget of qs[3].options){const match=p=>(category.tag==='any'||p.category===category.tag)&&p.price>=(budget.min||0)&&(budget.tag==='budget'?p.price<budget.max:p.price<=(budget.max||Infinity));
  const expected=source.map(p=>({...p,price:price(p.price)})).filter(match).slice(0,4).map(p=>p.slug);assert.deepEqual(compact.filter(match).slice(0,4).map(p=>p.slug),expected);}
 assert.doesNotMatch(generator.widget([{id:'x',slug:'x',name:'</script><script>evil()</script>',category:'mens',price:10}]),/<script>evil/);
});

test('independent merchant byte audit rejects namespace, version, required condition and fabricated checksum regressions',()=>{
 const p={id:'real-1',slug:'example',name:'Example',brand:'House',type:'EDP',price:20,image:'https://example.com/bottle.jpg'},feed=require('../generate-openai-feed.cjs');
 const csv=Buffer.from(feed.serialize(feed.rowsFor([p]).rows)),gzip=require('node:zlib').gzipSync(csv);
 const xml='<?xml version="1.0"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Fixture</title><link>https://www.perfumeregistry.com/</link><description>Fixture</description>'+require('../sync-feed-prices.cjs').item(p)+'</channel></rss>';
 const audit=value=>require('../audit-product-feeds.cjs').inspectBuffers({xml:Buffer.from(value),csv,gzip});assert.equal(audit(xml).products,1);
 for(const invalid of [xml.replace('version="2.0"','version="1.0"'),xml.replace('http://base.google.com/ns/1.0','http://example.com/wrong'),xml.replace('<g:condition>new</g:condition>',''),xml.replace('</item>','<g:gtin>1234567890123</g:gtin></item>')])assert.throws(()=>audit(invalid));
});
