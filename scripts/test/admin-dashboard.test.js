'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Miniflare}=require('miniflare'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const origin='https://www.perfumeregistry.com';
const source=()=>require('../lib/catalog-worker-source.cjs').inlineCatalogData(read('_worker.js'),root).replace("import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';",read('assets/brand-faqs-worker.mjs').replace('export const','const')).replace("import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';",()=>read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g,'async function '));

test('authenticated data bridge preserves orders CRUD, newsletter and prospecting without exposing credentials or forwarding arbitrary URLs',async()=>{
 const requests=[];let mode='ok';
 const mf=new Miniflare({modules:true,script:source(),compatibilityDate:'2025-01-01',bindings:{ADMIN_PASSWORD:'test-dashboard-secret',ORDERS_ADMIN_PASSWORD:'test-upstream-secret'},serviceBindings:{ORDERS_SERVICE:async req=>{
  requests.push({url:req.url,method:req.method,headers:Object.fromEntries(req.headers),body:await req.text()});
  if(mode==='auth')return Response.json({error:'bad password'},{status:401});
  if(mode==='redirect')return Response.redirect('https://evil.test/steal',307);
  return Response.json({orders:[],subscribers:[{email:'test@example.test'}]},{headers:{'Set-Cookie':'upstream-cookie=secret','Cache-Control':'public, max-age=999'}});
 }}});
 const call=(p,opts={})=>mf.dispatchFetch(origin+p,{redirect:'manual',...opts});
 try{
  assert.equal((await call('/admin/api/orders')).status,401);assert.equal(requests.length,0);
  const login=await call('/admin/login',{method:'POST',headers:{Origin:origin},body:'password=test-dashboard-secret'}),cookie=login.headers.get('Set-Cookie').split(';')[0];
  const auth={Cookie:cookie,Origin:origin,'Content-Type':'application/json'};
  for(const route of ['orders','newsletter','prospect-creators']){
   const res=await call('/admin/api/'+route,{headers:{Cookie:cookie}});assert.equal(res.status,200);assert.match(res.headers.get('Cache-Control'),/no-store/);assert.equal(res.headers.get('Set-Cookie'),null);
  }
  const update={orderId:'test-order',status:'paid',customer:{name:'Test Customer'},shippingAddress:{line1:'Test Street'}};
  assert.equal((await call('/admin/api/orders',{method:'POST',headers:auth,body:JSON.stringify(update)})).status,200);
  assert.deepEqual(JSON.parse(requests.at(-1).body),update);
  assert.equal((await call('/admin/api/orders?id=test-order&url=https://evil.test',{method:'DELETE',headers:auth})).status,200);
  assert.equal(requests.at(-1).url,'https://orders-api.khatrihemant.workers.dev/api/orders?id=test-order');
  for(const req of requests){assert.equal(req.headers['x-admin-password'],'test-upstream-secret');assert.equal(req.headers.cookie,undefined);assert.equal(new URL(req.url).host,'orders-api.khatrihemant.workers.dev');}
  const count=requests.length;
  assert.equal((await call('/admin/api/orders',{method:'POST',headers:{...auth,Origin:'https://evil.test'},body:'{}'})).status,401);
  assert.equal((await call('/admin/api/newsletter',{method:'POST',headers:auth,body:'{}'})).status,405);
  assert.equal((await call('/admin/api/unknown',{headers:auth})).status,404);
  assert.equal((await call('/admin/api/orders',{method:'POST',headers:auth,body:'invalid'})).status,400);
  assert.equal(requests.length,count);
  mode='auth';const failed=await call('/admin/api/orders',{headers:auth});assert.equal(failed.status,502);assert.match(await failed.text(),/ORDERS_ADMIN_PASSWORD/);
  mode='redirect';assert.equal((await call('/admin/api/orders',{headers:auth})).status,502);
 }finally{await mf.dispose();}
});

test('restored dashboard displays data, searches, edits orders/tracking/status, exports CSVs, and retains all tabs and price-free videos',async()=>{
 const dom=new JSDOM(read('admin.html'),{url:origin+'/admin.html',runScripts:'outside-only'});
 try{
  const w=dom.window,d=w.document,requests=[],downloads=[],alerts=[];
  let orders=[{orderId:'order-1',orderDate:'2026-11-01',status:'pending',total:47.95,shipping:7.95,customer:{name:'Test Buyer',email:'buyer@example.test'},shippingAddress:{line1:'Street',city:'City',state:'NJ',postal_code:'00000',country:'US'},items:[{id:'1',name:'Test fragrance',quantity:2,unitPrice:20,unitCost:10}]}];
  w.__MEDIA_ADMIN_SESSION=true;w.Blob=Blob;w.confirm=()=>true;w.alert=msg=>alerts.push(msg);
  w.URL.createObjectURL=blob=>{downloads.push({blob});return 'blob:test';};
  w.HTMLAnchorElement.prototype.click=function(){downloads.at(-1).name=this.download;};
  w.fetch=async(url,opts={})=>{
   requests.push({url,...opts});
   if(url==='/products.json')return {ok:true,json:async()=>[{id:'1',brand:'Designer',name:'Test fragrance',cost:10}]};
   if(url==='/admin/api/orders'&&opts.method==='POST'){orders=[JSON.parse(opts.body)];return {ok:true};}
   if(url.startsWith('/admin/api/orders?')&&opts.method==='DELETE'){orders=[];return {ok:true};}
   if(url==='/admin/api/orders')return {ok:true,json:async()=>({orders})};
   if(url==='/admin/api/newsletter')return {ok:true,json:async()=>({subscribers:[{email:'subscriber@example.test',source:'/shop',subscribedAt:'2026-11-01'}],count:1})};
   return {ok:true,json:async()=>({queueCount:0})};
  };
  w.eval([...d.querySelectorAll('script')].map(s=>s.textContent).join('\n'));
  await new Promise(r=>setImmediate(r));
  assert.match(d.getElementById('ordersTbody').textContent,/Test Buyer/);assert.equal(d.getElementById('statOrders').textContent,'1');assert.equal(d.getElementById('statRevenue').textContent,'$47.95');assert.equal(d.getElementById('statProfit').textContent,'$20.00');assert.equal(d.getElementById('statSubs').textContent,'1');
  for(const tab of ['orders','subs','video','outreach']){w.showTab(tab);assert.equal(d.getElementById('tabContent'+({orders:'Orders',subs:'Subs',video:'Video',outreach:'Outreach'}[tab])).style.display,'block');}
  assert.match(d.getElementById('subsWrap').textContent,/subscriber@example.test/);
  d.getElementById('orderSearch').value='not-found';d.getElementById('orderSearch').dispatchEvent(new w.Event('input'));assert.match(d.getElementById('ordersTbody').textContent,/No orders/);
  d.getElementById('orderSearch').value='';d.getElementById('orderSearch').dispatchEvent(new w.Event('input'));
  await w.markOrderStatus('order-1','paid');assert.equal(orders[0].status,'paid');
  d.getElementById('trk-order-1').value='TRACK123';await w.saveTracking('order-1');assert.equal(orders[0].trackingNumber,'TRACK123');assert.equal(orders[0].status,'shipped');
  const answers=['Updated Buyer','updated@example.test','Updated Street','Updated City','NJ','11111'];w.prompt=()=>answers.shift();await w.editOrderDetails('order-1');assert.equal(orders[0].customer.name,'Updated Buyer');assert.equal(orders[0].shippingAddress.postal_code,'11111');
  w.exportOrdersCsv();w.exportSubscribersCsv();assert.equal(downloads.length,2);assert.match(await downloads[0].blob.text(),/Updated Buyer/);assert.match(await downloads[1].blob.text(),/subscriber@example.test/);
  assert.ok(requests.every(req=>!req.url.includes('orders-api')));assert.equal(w.getAdminPass(),'');
  assert.match(w.generateProductVideo.toString(),/X-Video-Price-Free/);assert.doesNotMatch(w.generateProductVideo.toString(),/priceText/);
  await w.deleteOrder('order-1');assert.equal(orders.length,0);assert.match(d.getElementById('ordersTbody').textContent,/No orders/);
 }finally{dom.window.close();}
});

test('order lines support stored aliases and flag absent data rather than inventing a SKU or profit',async()=>{
 const dom=new JSDOM(read('admin.html'),{url:origin+'/admin.html',runScripts:'outside-only'});
 try{
  const w=dom.window,d=w.document,downloads=[];w.__MEDIA_ADMIN_SESSION=true;w.alert=()=>{};w.Blob=Blob;
  w.URL.createObjectURL=blob=>{downloads.push(blob);return 'blob:test';};w.HTMLAnchorElement.prototype.click=()=>{};
  const orders=[{orderId:'missing',status:'paid',total:215.64,items:[]},{orderId:'alias',status:'paid',total:30,line_items:JSON.stringify([{item_id:'12345',item_name:'Example',quantity:2,price:15}])}];
  w.fetch=async url=>({ok:true,json:async()=>url==='/admin/api/orders'?{orders}:url==='/products.json'?[]:{subscribers:[]}});
  w.eval([...d.querySelectorAll('script')].map(s=>s.textContent).join('\n'));await new Promise(r=>setImmediate(r));
  const rows=[...d.querySelectorAll('#ordersTbody tr')],missing=rows.find(r=>r.textContent.includes('missing')),alias=rows.find(r=>r.textContent.includes('alias'));
  assert.match(missing.textContent,/Item details unavailable/);assert.match(missing.textContent,/Profit: Unknown/);assert.doesNotMatch(missing.textContent,/Profit: \$0\.00/);
  assert.match(alias.textContent,/#12345/);assert.match(alias.textContent,/Example/);assert.equal(d.getElementById('statProfit').textContent,'Incomplete');
  d.getElementById('orderSearch').value='12345';d.getElementById('orderSearch').dispatchEvent(new w.Event('input'));assert.match(d.getElementById('ordersTbody').textContent,/alias/);
  w.exportOrdersCsv();const csv=await downloads[0].text();assert.match(csv,/#12345/);assert.match(csv,/missing/);
 }finally{dom.window.close();}
});
