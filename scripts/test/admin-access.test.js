'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Miniflare}=require('miniflare');
const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
function source(){return require('../lib/catalog-worker-source.cjs').inlineCatalogData(read('_worker.js'),root).replace("import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';",read('assets/brand-faqs-worker.mjs').replace('export const','const')).replace("import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';",()=>read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g,'async function '));}
const origin='https://www.perfumeregistry.com';
function fixture(secret='test-only-studio-password') {
 const requests=[];
 const mf=new Miniflare({modules:true,script:source(),compatibilityDate:'2025-01-01',kvNamespaces:['VIDEOS'],bindings:secret?{ADMIN_PASSWORD:secret}:{},serviceBindings:{ASSETS:async req=>{
  requests.push(new URL(req.url).pathname);
  if(new URL(req.url).pathname==='/_private/admin')return new Response(read('admin.html'),{headers:{'Content-Type':'text/html'}});
  return new Response(read('index.html'),{headers:{'Content-Type':'text/html'}});
 }}});
 return {mf,requests,call:(p,opts={})=>mf.dispatchFetch(origin+p,{redirect:'manual',...opts})};
}

test('admin login protects private HTML, cookie media uploads work and cross-site writes fail',async()=>{
 const {mf,requests,call}=fixture();
 try {
  const login=await call('/admin.html'),page=await login.text();
  assert.equal(login.status,200);assert.match(page,/action="\/admin\/login"/);assert.doesNotMatch(page,/id="genVideoBtn"|shorts-admin\.js|test-only-studio-password/);
  assert.match(login.headers.get('Cache-Control'),/no-store/);assert.equal(login.headers.get('Referrer-Policy'),'same-origin');
  assert.equal((await call('/admin/login')).status,303);assert.match(login.headers.get('X-Robots-Tag'),/noindex/);assert.equal(requests.length,0);
  for(const route of ['/_private/admin.html','/_private/admin','/_private/','/%5fprivate/admin.html','//_private/admin.html','/_private%2fadmin.html','/_private%5cadmin.html'])assert.equal((await call(route)).status,404,route);
  assert.equal(requests.length,0);
  const post={method:'POST',headers:{Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},body:'password=test-only-studio-password'};
  assert.equal((await call('/admin/login',{...post,headers:{...post.headers,Origin:'https://evil.test'}})).status,403);
  const nullOrigin=await call('/admin/login',{...post,headers:{...post.headers,Origin:'null'}});assert.equal(nullOrigin.status,403);assert.match(await nullOrigin.text(),/Reload this page/);
  assert.equal((await call('/admin/login',{...post,body:'password=wrong'})).status,401);
  const signed=await call('/admin/login',post);assert.equal(signed.status,303);
  const setCookie=signed.headers.get('Set-Cookie');assert.match(setCookie,/Secure; HttpOnly; SameSite=Strict/);assert.match(setCookie,/Max-Age=14400/);
  const cookie=setCookie.split(';')[0];
  const protectedPage=await call('/admin.html',{headers:{Cookie:cookie}}),html=await protectedPage.text();
  assert.equal(protectedPage.status,200);assert.match(html,/id="genVideoBtn"/);assert.match(html,/<script src="\/assets\/shorts-admin\.js" defer><\/script>/);assert.match(html,/window.__MEDIA_ADMIN_SESSION=true/);assert.doesNotMatch(html,/test-only-studio-password/);
  assert.equal(protectedPage.headers.get('X-Frame-Options'),'DENY');
  const upload={method:'POST',headers:{Cookie:cookie,Origin:origin,'Content-Type':'video/webm','X-Video-Price-Free':'true'},body:'regenerated-price-free-clip'};
  assert.equal((await call('/api/video?id=400028',upload)).status,200);
  assert.equal(await (await call('/api/video?id=400028')).text(),'regenerated-price-free-clip');
  assert.equal((await call('/api/video?id=400028',{...upload,headers:{...upload.headers,Origin:'https://evil.test'}})).status,401);
  assert.equal((await call('/api/enqueue-short?id=400028',upload)).status,200);
  assert.equal((await call('/api/shorts-queue',{headers:{Cookie:cookie}})).status,200);
  assert.equal((await call('/api/publish-next-short',{method:'POST',headers:{Cookie:cookie,Origin:origin}})).status,503);
  assert.equal((await call('/api/video?id=400028',{...upload,headers:{...upload.headers,Cookie:cookie.slice(0,-1)+'x'}})).status,401);
  const out=await call('/admin/logout',{method:'POST',headers:{Cookie:cookie,Origin:origin}});assert.equal(out.status,303);assert.match(out.headers.get('Set-Cookie'),/Max-Age=0/);
  const forged=await call('/admin.html',{headers:{Cookie:'__Host-pr_admin=0.fake.'+'a'.repeat(64)}});assert.doesNotMatch(await forged.text(),/id="genVideoBtn"/);
 }finally{await mf.dispose();}
});

test('unconfigured admin stays closed and password guessing is throttled',async()=>{
 const absent=fixture('');try{assert.equal((await absent.call('/admin.html')).status,503);assert.equal((await absent.call('/_private/admin')).status,404);}finally{await absent.mf.dispose();}
 const active=fixture();try{for(let i=0;i<5;i++)assert.equal((await active.call('/admin/login',{method:'POST',headers:{Origin:origin},body:'password=wrong'})).status,401);assert.equal((await active.call('/admin/login',{method:'POST',headers:{Origin:origin},body:'password=wrong'})).status,429);}finally{await active.mf.dispose();}
});

test('protected dashboard restores all tabs and loads data through same-origin routes without browser password storage',async()=>{
 const dom=new JSDOM(read('admin.html'),{url:origin+'/admin.html',runScripts:'outside-only'});
 try {
  const w=dom.window,requests=[];w.__MEDIA_ADMIN_SESSION=true;
  w.sessionStorage.setItem('rangoutlet_admin_pass','old-secret');
  w.fetch=async url=>{requests.push(url);return {ok:true,json:async()=>url==='/products.json'?[{id:'400028',name:'Obsession',brand:'Calvin Klein'}]:url==='/admin/api/orders'?[]:url==='/admin/api/newsletter'?{subscribers:[],count:0}:{queueCount:0}};};
  const script=[...w.document.querySelectorAll('script')].map(s=>s.textContent).join('\n');w.eval(script);
  await new Promise(r=>setImmediate(r));
  assert.equal(w.document.getElementById('loginOverlay').style.display,'none');
  assert.equal(w.document.getElementById('tabContentOrders').style.display,'block');
  assert.ok([...w.document.querySelectorAll('.nav-btn')].every(btn=>btn.style.display!=='none'));
  assert.notEqual(w.document.querySelector('.stats').style.display,'none');
  assert.ok(requests.includes('/admin/api/orders'));assert.ok(requests.includes('/admin/api/newsletter'));
  assert.equal(w.sessionStorage.getItem('rangoutlet_admin_pass'),null);
  assert.equal(w.getAdminPass(),'');
  assert.ok(requests.includes('/products.json'));assert.ok(requests.every(url=>!url.includes('orders-api')));
  assert.ok(w.document.getElementById('productSelect').querySelector('option[value="400028"]'));
 }finally{dom.window.close();}
});

test('service worker bypasses admin/private pages and never caches private responses',()=>{
 const vm=require('node:vm'),listeners={};
 const context={self:{addEventListener:(type,fn)=>listeners[type]=fn,location:{origin},skipWaiting(){}},URL};
 vm.runInNewContext(read('sw.js'),context);
 for(const url of ['/admin.html','/admin','/admin/login','/_private/admin','/api/video?id=1']){
  let handled=false;listeners.fetch({request:{method:'GET',url:origin+url},respondWith(){handled=true;}});assert.equal(handled,false,url);
 }
 assert.match(read('sw.js'),/private\|no-store/);
 assert.match(read('build.sh'),/cp sw.js public\//);
});
