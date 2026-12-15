'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const read=p=>fs.readFileSync(p,'utf8');
test('checkout generated shell restores Google initialization, default-deny consent and purchase adapter in dependency order',()=>{
 const dom=new JSDOM(read('public/_private/checkout/index.html'));try{const d=dom.window.document,html=d.documentElement.outerHTML;
 for(const id of ['G-JDKC89837Y','AW-734504524'])assert.ok(html.includes(id));
 const source=new JSDOM(read('index.html'));try{const init=[...source.window.document.scripts].find(s=>s.textContent.includes("gtag('config', 'G-JDKC89837Y')"));assert.ok(init);assert.ok(html.includes(init.textContent));}finally{source.window.close();}
 assert.equal(d.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]').length,1);
 const scripts=[...d.scripts].map(s=>s.src||s.textContent);
 assert.ok(scripts.findIndex(s=>s.includes('consent","default'))<scripts.findIndex(s=>s.includes('gtag/js')));
 for(const [a,b]of [['core.js','ecommerce.js'],['ecommerce.js','checkout-contract.js'],['google-ads-purchase.js','checkout-page.js']])assert.ok(scripts.findIndex(s=>s.endsWith('/'+a))<scripts.findIndex(s=>s.endsWith('/'+b)));
 for(const id of ['cookieAccept','cookieDecline'])assert.equal(d.querySelectorAll('#'+id).length,1);
 assert.match(html,/Order summary/);assert.match(html,/30-Day Unopened Returns/);
 }finally{dom.window.close();}
});
test('populated checkout entry emits normalized merchandise once, payment retries do not duplicate begin_checkout',async()=>{
 const dom=new JSDOM(read('public/_private/checkout/index.html'),{url:'https://www.perfumeregistry.com/checkout',runScripts:'outside-only'}),w=dom.window,calls=[];
 try{w.trackEvent=(...a)=>calls.push(a);w.cart={sku:2};w.state={byId:{sku:{id:'sku',name:'Catalog fragrance',price:20,size:'1 oz',type:'EDT'}}};w.catalogLoaded=true;w.loadCatalog=async()=>{};w.renderCart=()=>{};w.cartSubtotal=()=>40;w.PerfumeRegistry={getCartItemsList:()=>[{id:'sku',name:'Catalog fragrance',price:20,quantity:2}]};
 w.eval(read('assets/ecommerce.js'));w.eval(read('assets/checkout-page.js'));w.document.dispatchEvent(new w.Event('DOMContentLoaded'));await new Promise(r=>w.setTimeout(r,0));
 assert.equal(calls.length,1);const [event,p]=calls[0];assert.equal(event,'begin_checkout');assert.equal(p.value,40);assert.equal(p.currency,'USD');assert.equal(p.items[0].item_id,'sku');assert.equal(p.items[0].quantity,2);
 w.trackEvent('begin_checkout',{value:47.95});assert.equal(calls.length,1);assert.equal(w.document.querySelectorAll('script[src="/assets/checkout-gateways.js"]').length,1);
 }finally{w.close();}
});
test('empty checkout does not start analytics or initialize payment',async()=>{
 const dom=new JSDOM(read('public/_private/checkout/index.html'),{url:'https://www.perfumeregistry.com/checkout',runScripts:'outside-only'}),w=dom.window,calls=[];
 try{w.trackEvent=(...a)=>calls.push(a);w.cart={};w.state={byId:{}};w.catalogLoaded=true;w.loadCatalog=async()=>{};w.renderCart=()=>{};w.cartSubtotal=()=>0;w.eval(read('assets/checkout-page.js'));w.document.dispatchEvent(new w.Event('DOMContentLoaded'));await new Promise(r=>w.setTimeout(r,0));assert.equal(calls.length,0);assert.equal(w.document.querySelectorAll('script[src="/assets/checkout-gateways.js"]').length,0);assert.equal(w.document.getElementById('drawer').hidden,true);}finally{w.close();}
});

test('checkout keeps payment left, summary right, and stacks at mobile breakpoint without changing shipping policy',()=>{const css=read('assets/checkout-page.css');assert.match(css,/grid-template-columns:minmax\(0,1\.35fr\) minmax\(260px,1fr\)/);assert.match(css,/@media\(max-width:767px\)/);assert.match(css,/grid-template-columns:1fr/);assert.match(css,/\.checkout-payment\{grid-column:1/);assert.match(css,/\.checkout-summary\{grid-column:2/);const html=read('public/_private/checkout/index.html');assert.match(html,/\$50\+ Free US Shipping \/ \$7\.95 Under \$50/);});

test('checkout uses real gateway and Google adapter for one purchase/conversion pair, with persisted refresh deduplication',()=>{
 let saved;
 for(let refresh=0;refresh<2;refresh++){
  const dom=new JSDOM('<head></head><body></body>',{url:'https://www.perfumeregistry.com/checkout',runScripts:'outside-only'}),w=dom.window,calls=[];
  try{if(saved)for(const [k,v]of Object.entries(saved))w.localStorage.setItem(k,v);w.gtag=(...a)=>calls.push(a);w.trackEvent=(event,p)=>w.gtag('event',event,p);w.GoogleConsent={snapshot:()=>({granted:true,ready:true}),subscribe:()=>{}};w.setInterval=()=>0;
   for(const f of ['ecommerce','google-ads-purchase','checkout-gateways'])w.eval(read('assets/'+f+'.js'));
   for(let retry=0;retry<2;retry++)w.fireMultiPixelPurchase('fixture-confirmed-order',47.95,[{id:'sku',name:'Catalog fragrance',price:20,quantity:2}]);
   for(const event of ['purchase','conversion'])assert.equal(calls.filter(c=>c[0]==='event'&&c[1]===event).length,refresh?0:1);
   if(!refresh){const p=calls.find(c=>c[1]==='purchase')[2];assert.equal(p.transaction_id,'fixture-confirmed-order');assert.equal(p.value,47.95);assert.equal(p.currency,'USD');assert.equal(p.items[0].item_id,'sku');assert.equal(p.items[0].quantity,2);assert.equal(calls.find(c=>c[1]==='conversion')[2].send_to,'AW-734504524/teDYCPeB-ZMdEMzMnt4C');}
   saved={...w.localStorage};
  }finally{w.close();}
 }
});
