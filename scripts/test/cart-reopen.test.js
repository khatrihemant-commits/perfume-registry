'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const read=p=>fs.readFileSync(p,'utf8'),key='perfumeregistry_cart',p={id:'saved-one',slug:'saved-one',brand:'Example',name:'Saved fragrance',type:'Eau de Parfum Spray 3.4 oz',size:'3.4 oz',price:'30.00'};
function boot({saved={},known=true,restricted=false,es=false}={}){const dom=new JSDOM(read('index.html'),{url:'https://www.perfumeregistry.com/shop',runScripts:'outside-only'}),w=dom.window;w.setInterval=()=>0;w.fetch=async()=>{throw Error('No network permitted');};w.localStorage.setItem(key,JSON.stringify(saved));if(restricted)Object.defineProperty(w,'localStorage',{get(){throw Error('Storage blocked');}});w.console={log(){},warn(){},error(){}};for(const file of ['config','catalog-policy','core'])w.eval(read('assets/'+file+'.js'));w.catalogLoaded=true;w.state.byId=known?{[p.id]:{...p}}:{};w.state.all=known?[{...p}]:[];w.loadPayPalSDK=()=>{};w.trackEvent=()=>{};w.document.documentElement.lang=es?'es':'en';return dom;}
const tick=()=>new Promise(r=>setTimeout(r,30));
function check(w,qty){const d=w.document;assert.equal(d.querySelectorAll('#drawerItems .line-item').length,qty?1:0);assert.equal(Number(d.getElementById('cartCount').textContent),qty);assert.equal(Number(d.getElementById('mnavCartBadge').textContent),qty);assert.equal(d.getElementById('sumSubtotal').textContent,w.fmt(30*qty));if(qty){assert.match(d.getElementById('drawerItems').textContent,/Saved fragrance/);assert.equal(d.querySelectorAll('#drawerItems [data-act="plus"]').length,1);assert.equal(d.querySelectorAll('#drawerItems .remove-link').length,1);}else assert.match(d.getElementById('drawerItems').textContent,/empty/i);}
test('Cycle48b add -> close -> stale drawer DOM -> reopen restores persisted rows, badge, subtotal and quantity/remove actions',()=>{
 for(const es of [false,true]){const dom=boot({es}),w=dom.window;try{w.addToCart(p.id);check(w,1);const persisted=w.localStorage.getItem(key);for(const close of [()=>w.closeDrawer(),()=>w.document.getElementById('closeDrawer').click(),()=>w.document.getElementById('overlay').click(),()=>w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))]){w.document.getElementById('cartToggle').click();check(w,1);close();assert.equal(w.document.getElementById('drawer').hidden,true);assert.equal(w.localStorage.getItem(key),persisted);w.document.getElementById('drawerItems').innerHTML='<div class="empty-msg">stale empty presentation</div>';w.document.getElementById('sumSubtotal').textContent='$0.00';w.document.getElementById('cartToggle').click();check(w,1);}w.document.querySelector('#drawerItems [data-act="plus"]').click();check(w,2);w.closeDrawer();w.openDrawer();check(w,2);w.document.querySelector('#drawerItems [data-act="minus"]').click();check(w,1);w.document.querySelector('#drawerItems .remove-link').click();check(w,0);w.closeDrawer();w.openDrawer();check(w,0);assert.deepEqual(JSON.parse(w.localStorage.getItem(key)),{});}finally{w.close();}}
});
test('Cycle48b reopen reloads canonical persisted quantities; unavailable localStorage keeps existing in-memory fallback',()=>{
 const dom=boot({saved:{[p.id]:2}}),w=dom.window;try{w.cart={};w.renderCart();w.openDrawer();check(w,2);w.closeDrawer();w.localStorage.setItem(key,JSON.stringify({[p.id]:3}));w.openDrawer();check(w,3);assert.deepEqual(JSON.parse(w.localStorage.getItem(key)),{[p.id]:3});}finally{w.close();}
 const blocked=boot({restricted:true}),b=blocked.window;try{b.addToCart(p.id);b.closeDrawer();b.document.getElementById('drawerItems').replaceChildren();b.openDrawer();check(b,1);}finally{b.close();}
});
test('Cycle48b cold persisted cart resolves missing catalog rows, preserves storage, and never reopens after close',async()=>{
 for(const closeEarly of [false,true]){const dom=boot({saved:{[p.id]:2},known:false}),w=dom.window;try{let resolve,loads=0;w.loadCatalog=()=>{loads++;return new Promise(r=>{resolve=()=>{w.state.byId[p.id]={...p};r();};});};const persisted=w.localStorage.getItem(key);w.openDrawer();assert.ok(w.document.querySelector('[data-cart-pending]'));assert.doesNotMatch(w.document.getElementById('drawerItems').textContent,/bag is empty/);await tick();if(closeEarly)w.closeDrawer();resolve();await tick();assert.equal(w.document.getElementById('drawer').hidden,closeEarly);assert.equal(w.localStorage.getItem(key),persisted);if(closeEarly)w.openDrawer();check(w,2);assert.equal(w.document.querySelector('[data-cart-pending]'),null);assert.equal(loads,1);}finally{w.close();}}
});
test('Cycle48b catalog failure gives retryable saved-cart status instead of silent empty rows; retry recovers without deleting quantities',async()=>{
 for(const es of [false,true]){const dom=boot({saved:{[p.id]:1},known:false,es}),w=dom.window;try{let loads=0;w.loadCatalog=async()=>{if(++loads===1)throw Error('Offline');w.state.byId[p.id]={...p};};const persisted=w.localStorage.getItem(key);w.openDrawer();await tick();const status=w.document.querySelector('[data-cart-pending]');assert.ok(status);assert.match(status.textContent,es?/bolsa sigue guardada/:/bag is still saved/);assert.equal(w.document.getElementById('cartCount').textContent,'1');assert.equal(w.localStorage.getItem(key),persisted);status.querySelector('button').click();await tick();check(w,1);assert.equal(w.document.querySelector('[data-cart-pending]'),null);assert.equal(w.localStorage.getItem(key),persisted);}finally{w.close();}}
});

test('Cycle48b dedicated open -> close -> reopen -> fresh-page catalog hydration preserves saved item, quantity, price, subtotal and badges',async()=>{
 for(const es of [false,true]){
  let serialized,expectedPrice;
  const first=boot({es}),w=first.window;
  function assertOpen(win){
   const d=win.document,drawer=d.getElementById('drawer'),row=d.querySelector('#drawerItems .line-item');
   assert.equal(drawer.hidden,false);assert.equal(drawer.hasAttribute('inert'),false);assert.equal(drawer.getAttribute('aria-modal'),'true');assert.ok(drawer.classList.contains('open'));
   assert.ok(row,'the saved item must render, not just a nonzero badge');assert.equal(d.querySelectorAll('#drawerItems .line-item').length,1);assert.match(row.textContent,/Saved fragrance/);
   assert.equal(row.querySelector('[data-act="plus"]').getAttribute('data-id'),p.id);assert.equal(row.querySelector('.qty-row > span').textContent,'1');assert.equal(row.querySelector('.line-price').textContent,win.fmt(expectedPrice));
   assert.equal(d.getElementById('sumSubtotal').textContent,win.fmt(expectedPrice));for(const id of ['cartCount','mnavCartBadge']){assert.equal(d.getElementById(id).textContent,'1');assert.equal(d.getElementById(id).hidden,false);}
   assert.equal(d.querySelector('#drawerItems .empty-msg'),null);assert.equal(d.querySelector('[data-cart-pending]'),null);assert.deepEqual(JSON.parse(win.localStorage.getItem(key)),{[p.id]:1});
  }
  try{
   // Use the same display-price policy as the real loader used on the fresh page below.
   expectedPrice=w.CatalogPolicy.retailPrice(Number(p.price));w.state.byId[p.id].price=expectedPrice.toFixed(2);
   w.addToCart(p.id);w.document.getElementById('cartToggle').click();assertOpen(w);serialized=w.localStorage.getItem(key);
   w.document.getElementById('closeDrawer').click();assert.equal(w.document.getElementById('drawer').hidden,true);assert.equal(w.document.getElementById('drawer').hasAttribute('inert'),true);assert.equal(w.localStorage.getItem(key),serialized);
   // Reopening must render from saved state, not rely on the old in-memory object/DOM.
   w.cart={};w.document.getElementById('drawerItems').replaceChildren();w.document.getElementById('sumSubtotal').textContent=w.fmt(0);
   w.document.getElementById('cartToggle').click();assertOpen(w);assert.equal(w.localStorage.getItem(key),serialized);
  }finally{w.close();}
  // A completely new document and catalog index must recover the same saved bag.
  const fresh=boot({saved:JSON.parse(serialized),known:false,es}),f=fresh.window;
  try{
   f.catalogLoaded=false;const requests=[];
   const records=[p,...Array.from({length:50},(_,i)=>({...p,id:'hydration-'+i,slug:'hydration-'+i}))];
   f.fetch=async url=>{requests.push(url);assert.equal(url,'/products.json');return {ok:true,text:async()=>JSON.stringify(records)};};
   assert.equal(Object.keys(f.state.byId).length,0);f.document.getElementById('cartToggle').click();assert.ok(f.document.querySelector('[data-cart-pending]'));
   await f.loadCatalog();await tick();assert.equal(f.catalogLoaded,true);assert.deepEqual(requests,['/products.json']);assertOpen(f);assert.equal(f.localStorage.getItem(key),serialized);
   f.document.getElementById('closeDrawer').click();f.document.getElementById('cartToggle').click();assertOpen(f);
  }finally{f.close();}
 }
});
