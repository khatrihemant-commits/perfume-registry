'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const {retired,liveSlugs}=require('./live-guide-slugs.cjs');
const root=path.resolve(__dirname,'../..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),tick=()=>new Promise(r=>setTimeout(r,180));
function analytics(url='/products/a',store){const dom=new JSDOM('<!doctype html><p>Analytics mock</p>',{url:'https://example.test'+url,runScripts:'outside-only'}),w=dom.window,events=[];if(store)for(const [k,v]of Object.entries(store))w.localStorage.setItem(k,v);w.gtag=(...args)=>events.push(args);w.trackEvent=(event,p)=>w.gtag('event',event,p);w.cart={a:2};w.state={byId:{a:{id:'a',name:'Exact tester 3.4 oz',price:20}}};w.eval(read('assets/ecommerce.js'));return {dom,w,events};}
test('Cycle40 four GA4 payloads have item arrays; repeated renders dedup but A -> shop -> A counts a new view',()=>{
 const {dom,w,events}=analytics();try{for(const event of ['view_item','add_to_cart','begin_checkout','purchase'])w.trackEvent(event,{item_id:'a',item_name:'Exact tester 3.4 oz',price:20,quantity:2,transaction_id:event==='purchase'?'order-1':undefined});w.trackEvent('page_view',{});w.trackEvent('page_view',{});w.trackEvent('view_item',{item_id:'a',item_name:'Exact tester 3.4 oz',price:20});assert.equal(events.filter(e=>e[1]==='view_item').length,1);for(const e of events.filter(e=>e[1]!=='page_view')){assert.equal(e[2].currency,'USD');const i=e[2].items[0];assert.equal(i.item_id,'a');assert.equal(i.item_name,'Exact tester 3.4 oz');assert.equal(i.price,20);assert.equal(i.currency,'USD');assert.equal(i.quantity,2);}w.history.pushState({},'','/shop');w.history.pushState({},'','/products/a');w.trackEvent('view_item',{item_id:'a',price:20});assert.equal(events.filter(e=>e[1]==='view_item').length,2);
 w.trackEvent('begin_checkout',{value:40});assert.equal(events.at(-1)[2].items[0].quantity,2);
 }finally{dom.window.close();}
});
test('Cycle77 purchase reservation is shared, dispatch marker survives reload, blocked storage uses in-memory dedup',()=>{
 const first=analytics();let store;try{assert.equal(first.w.Ecommerce.claim('same-order'),true);assert.equal(first.w.Ecommerce.claim('same-order'),false);assert.equal(first.w.localStorage.getItem('pr_purchase_v1:same-order'),null);first.w.Ecommerce.dispatched('same-order');store={...first.w.localStorage};}finally{first.dom.window.close();}const next=analytics('/',store);try{assert.equal(next.w.Ecommerce.claim('same-order'),false);delete next.w.gtag;assert.equal(next.w.Ecommerce.claim('no-tag'),false);next.w.gtag=()=>{};assert.equal(next.w.Ecommerce.claim('no-tag'),true);Object.defineProperty(next.w,'localStorage',{get(){throw Error('disabled')}});Object.defineProperty(next.w,'sessionStorage',{get(){throw Error('disabled')}});assert.equal(next.w.Ecommerce.claim('blocked'),true);}finally{next.dom.window.close();}
});
test('Cycle40 Stripe return only tracks verified matching succeeded intent; no confirm/capture/cart mutations; replay suppressed',async()=>{
 for(const change of [{},{status:'processing'},{status:'requires_payment_method'},{id:'pi_wrong'},{amount:1},{currency:'eur'}]){
  const {dom,w,events}=analytics('/?payment_intent_client_secret=pi_mock_secret_test#order-confirmed?id=order-test');try{
   w.Ecommerce.remember('order-test','pi_mock_secret_test',40,[{id:'a',name:'Exact tester 3.4 oz',price:20,quantity:2}]);assert.ok(!w.sessionStorage.getItem('pr_stripe_analytics_v1').includes('secret'));
   let verified=0;w.fireMultiPixelPurchase=(id,value,items)=>w.trackEvent('purchase',{transaction_id:id,value,items});const factory=async()=>({retrievePaymentIntent:async secret=>{verified++;assert.equal(secret,'pi_mock_secret_test');return {paymentIntent:{id:'pi_mock',status:'succeeded',amount:4000,currency:'usd',...change}};}});
   await w.Ecommerce.recoverStripe(factory);assert.equal(verified,1);assert.equal(events.length,Object.keys(change).length?0:1);assert.equal(w.cart.a,2);
   if(!Object.keys(change).length){assert.ok(!w.location.href.includes('secret'));w.history.replaceState({},'','/?payment_intent_client_secret=pi_mock_secret_test#order-confirmed?id=order-test');await w.Ecommerce.recoverStripe(factory);assert.equal(events.length,1);}
  }finally{dom.window.close();}
 }
});
test('Cycle40 return fails closed for unbound IDs, stale sessions, SDK errors and absent context',async()=>{
 for(const scenario of ['missing','wrong-order','stale','wrong-secret','sdk-error']){const {dom,w,events}=analytics('/?payment_intent_client_secret=pi_mock_secret_test#order-confirmed?id=order-test');try{if(scenario!=='missing')w.Ecommerce.remember(scenario==='wrong-order'?'other':'order-test',scenario==='wrong-secret'?'pi_other_secret_test':'pi_mock_secret_test',40,[{id:'a',price:20,quantity:2}]);if(scenario==='stale'){const p=JSON.parse(w.sessionStorage.getItem('pr_stripe_analytics_v1'));p.created=0;w.sessionStorage.setItem('pr_stripe_analytics_v1',JSON.stringify(p));}let calls=0;await w.Ecommerce.recoverStripe(async()=>{calls++;throw Error('mock SDK unavailable');});assert.equal(calls,scenario==='sdk-error'?1:0);assert.equal(events.length,0);}finally{dom.window.close();}}
});
test('Cycle40 shared shell text/attrs translate EN -> ES -> EN, including dynamic drawer/payment labels; controls/values remain identical',async()=>{
 const dom=new JSDOM(read('index.html'),{url:'https://example.test/shop?sort=price#details',runScripts:'outside-only'}),w=dom.window;try{
 w.route=()=>{};w.fetch=async url=>({ok:true,json:async()=>url.includes('spanish-seo')?{}:JSON.parse(read('assets/'+url.split('/').pop()))});w.eval(read('assets/spanish-routes.js'));w.eval(read('assets/spanish-site.js'));await tick();
 const select=w.document.getElementById('siteLanguage'),btn=w.document.getElementById('promoApply');const nodes=[];const walk=w.document.createTreeWalker(w.document.body,4);let node;while(node=walk.nextNode())if(!node.parentElement.closest('script,style,svg,select,.p-card,#drawerItems,.pd-description-body,[data-no-translation]')&&/[a-z]{2}/i.test(node.nodeValue))nodes.push([node,node.nodeValue]);
 select.value='es';select.dispatchEvent(new w.Event('change'));await tick();assert.equal(w.document.documentElement.lang,'es');assert.equal(w.location.pathname,'/es/tienda');assert.equal(w.location.search,'?sort=price');assert.equal(w.location.hash,'#details');
 const sharedWords=new Set(['AMEX','Iselin','NJ','Unisex','Legal','Subtotal','Total','Tom Ford','Versace','Chanel','Dior','Creed']);
 const protectedText=/^(?:PerfumeRegistry|Perfume Registry|YouTube|Hannah|support@|hannah@|\(?732|25 Hillcrest|English|Español|Language|\$|US\b|Visa\b|MC\b|Amex\b|PayPal\b|Mastercard\b|American Express\b|Discover\b)/;
 const leftovers=nodes.filter(([n,en])=>n.nodeValue===en&&!protectedText.test(en.trim())&&!sharedWords.has(en.trim())).map(([,en])=>en.trim());assert.deepEqual([...new Set(leftovers)],[]);
 const dynamic=w.document.createElement('p');dynamic.textContent='Authorizing Card...';w.document.getElementById('drawerItems').appendChild(dynamic);await tick();assert.equal(dynamic.textContent,'Autorizando tarjeta...');assert.equal(btn,w.document.getElementById('promoApply'));
 select.value='en';select.dispatchEvent(new w.Event('change'));await tick();assert.equal(w.document.documentElement.lang,'en');assert.equal(w.location.pathname,'/shop');for(const [n,en]of nodes)assert.equal(n.nodeValue,en);assert.equal(dynamic.textContent,'Authorizing Card...');
 }finally{dom.window.close();}
});
test('Cycle40 ES-origin text/attrs restore English without prior English visit, including late mutations',async()=>{
 const dom=new JSDOM('<select id="siteLanguage"><option value="en">English</option><option value="es">Español</option></select><p>Autorizando tarjeta...</p><button title="Cerrar filtros">Cerrar filtros</button>',{url:'https://example.test/es/tienda',runScripts:'outside-only'}),w=dom.window;try{w.route=()=>{};w.fetch=async()=>({ok:true,json:async()=>JSON.parse(read('assets/spanish-ui-overrides.json'))});w.eval(read('assets/spanish-site.js'));await tick();const s=w.document.getElementById('siteLanguage');s.value='en';s.dispatchEvent(new w.Event('change'));await tick();assert.equal(w.document.querySelector('p').textContent,'Authorizing Card...');assert.equal(w.document.querySelector('button').title,'Close filters');}finally{dom.window.close();}
});
test('Cycle40 cart presentation uses factual condition and existing subtotal, not new price/stock/shipping rules',()=>{
 const dom=new JSDOM('<html lang="es"><select id="siteLanguage"></select><div id="drawer"><div id="drawerItems"><div class="line-item"><h4>Exact</h4><div class="qty-row"><button data-act="plus" data-id="a"></button></div></div></div><div id="shipProgressWrap"></div><div class="drawer-foot"></div></div>',{url:'https://example.test/es',runScripts:'outside-only'}),w=dom.window;try{w.cartSubtotal=()=>35;w.FREE_SHIP_THRESHOLD=50;w.state={byId:{a:{name:'Exact Tester',price:35}}};w.eval(read('assets/cart-presentation.js'));assert.equal(w.document.querySelector('.line-condition').textContent,'Probador');assert.equal(w.document.getElementById('shipProgressWrap').getAttribute('aria-valuenow'),'35');w.cartSubtotal=()=>65;w.state.byId.a.name='Exact Unboxed';w.dispatchEvent(new w.Event('perfumeregistry:cart-updated'));assert.equal(w.document.querySelector('.line-condition').textContent,'Sin caja');assert.equal(w.document.getElementById('shipProgressWrap').getAttribute('aria-valuenow'),'50');assert.equal(w.state.byId.a.price,35);}finally{dom.window.close();}
});
test('Cycle40 real gateway purchase dispatcher emits GA4 items and one Ads conversion shared with global purchase dedup',()=>{
 const {dom,w,events}=analytics();try{w.setInterval=()=>0;w.eval(read('assets/checkout-gateways.js'));w.fireMultiPixelPurchase('stripe-inline',40,[{id:'a',name:'Exact Tester',price:20,quantity:2}]);w.fireMultiPixelPurchase('stripe-inline',40,[{id:'a',name:'Exact Tester',price:20,quantity:2}]);w.trackEvent('purchase',{transaction_id:'stripe-inline',value:40,items:[{id:'a',price:20,quantity:2}]});assert.equal(events.filter(e=>e[1]==='purchase').length,1);assert.equal(events.filter(e=>e[1]==='conversion').length,1);const i=events.find(e=>e[1]==='purchase')[2].items[0];assert.deepEqual(JSON.parse(JSON.stringify(i)),{item_id:'a',item_name:'Exact Tester',price:20,currency:'USD',quantity:2});}finally{dom.window.close();}
});
test('Cycle40 generated article language links work in both directions across the full guide library',()=>{
 const {load,allSlugs}=require('../generate-citation-guides.cjs'),routes=require('../spanish-route-map.json');let count=0;for(const slug of liveSlugs()){
  const en=read('public/guide-content/'+slug+'.html'),es=read('public/guide-content-es/'+slug+'.html');
  assert.ok(en.includes('href="'+routes['/guides/'+slug]+'"'),slug+' EN->ES');assert.ok(es.includes('href="/guides/'+slug+'"'),slug+' ES->EN');assert.match(en,/<html lang="en">/);assert.match(es,/<html lang="es">/);count++;
 }assert.equal(count,Object.keys(load()).length-retired.size);
});
test('Cycle40 Stripe processing request, Elements and confirm arguments remain byte-identical to Cycle39',()=>{
 const s=read('assets/checkout-gateways.js'),hash=require('node:crypto').createHash;
 for(const [start,end,expected]of [
  ['const d=await fetch(','let l={}','b8fce1318fb46ff004d4f07d0bd654e3c19c1a5ae86532291e7b41e1bd0249df'],
  ['t.confirmPayment({','if(p)f&&','f278d861192410991f2df395005115a3497450fa8550835214def12d516d6052'],
  ['r=t.elements({','g){const e=window.fmt','46570f382e785c6d5082e6c0420664c42b1b920f701fa066e959bfa84eb88e38']
 ]){const from=s.indexOf(start),to=s.indexOf(end,from);assert.ok(from>=0&&to>from);assert.equal(hash('sha256').update(s.slice(from,to)).digest('hex'),expected);}
});
test('Cycle40 static product entry includes analytics adapter before view/app plus paired Spanish link; all catalog description translations match source hashes',()=>{
 const hash=require('node:crypto').createHash,data=require('../../assets/spanish-catalog-progress.json'),catalog=require('../../products.json');
 for(const p of catalog){const entry=data.products[String(p.id)],source=String(p.desc||p.description||'').trim();assert.ok(entry?.description,p.id);assert.equal(entry.source_hash,hash('sha256').update(source).digest('hex'),p.id);}
 const p=catalog[0],html=read('public/products/'+p.slug+'.html');assert.ok(html.includes('href="/es/productos/'+p.slug+'"'));assert.ok(html.indexOf('/assets/ecommerce.js')>html.indexOf('/assets/core.js'));assert.ok(html.indexOf('/assets/ecommerce.js')<html.indexOf('/assets/view.js'));
 const css=read('assets/cart-presentation.css');assert.match(css,/100dvh/);assert.match(css,/safe-area-inset-bottom/);assert.match(css,/min-height:0!important/);assert.match(css,/prefers-reduced-motion/);
});
test('Cycle40 read-only numbered catalog directory is bilingual with paired switch/pagination/product links and unchanged listing values',async()=>{
 const w=require('../audit-route-rendering.cjs').createWorker();try{for(const page of [1,2,477]){const docs=[];for(const es of [false,true]){const path=(es?'/es':'')+'/catalog/page/'+page;const r=await w.dispatchFetch('https://www.perfumeregistry.com'+path);assert.equal(r.status,200);const d=new JSDOM(await r.text());docs.push(d);assert.equal(d.window.document.documentElement.lang,es?'es':'en');assert.equal(d.window.document.querySelector('header a[lang]').getAttribute('href'),(es?'':'/es')+'/catalog/page/'+page);assert.ok(d.window.document.querySelector('main>ul a').getAttribute('href').startsWith(es?'/es/productos/':'/products/'));}try{const values=d=>[...d.window.document.querySelectorAll('main>ul>li')].map(e=>e.textContent.split(' — ').slice(1).join(' — '));assert.deepEqual(values(docs[0]),values(docs[1]));assert.doesNotMatch(docs[1].window.document.querySelector('main>p').textContent,/Compare exact|Packaging varies/);}finally{docs.forEach(d=>d.window.close());}}
 const head=await w.dispatchFetch('https://www.perfumeregistry.com/es/catalog/page/1',{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');const missing=await w.dispatchFetch('https://www.perfumeregistry.com/es/catalog/page/99999');assert.equal(missing.status,404);
 }finally{await w.dispose();}
});
