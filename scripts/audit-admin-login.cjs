#!/usr/bin/env node
'use strict';
// Real native-form/browser Origin regression. No production credentials or traffic.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {Miniflare}=require('miniflare');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const source=require('./lib/catalog-worker-source.cjs').inlineCatalogData(read('_worker.js'),root).replace("import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';",read('assets/brand-faqs-worker.mjs').replace('export const','const')).replace("import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';",()=>read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g,'async function '));
(async()=>{
 const results=[];
 for(const [host,oldPolicy] of [['127.0.0.1',true],['127.0.0.1',false],['localhost',false]]){
  const attempts=[];
  const mf=new Miniflare({host:'127.0.0.1',https:true,modules:true,script:oldPolicy?source.replace("'Referrer-Policy':'same-origin'","'Referrer-Policy':'no-referrer'"):source,compatibilityDate:'2025-01-01',kvNamespaces:['VIDEOS'],bindings:{ADMIN_PASSWORD:'browser-test-only-password'},serviceBindings:{ORDERS_SERVICE:async req=>req.headers.get('X-Admin-Password')!=='browser-test-only-password'?Response.json({error:'unauthorized'},{status:401}):Response.json(new URL(req.url).pathname==='/api/orders'?[{orderId:'browser-order',total:20,status:'paid',customer:{name:'Browser Test Buyer'},items:[]}]:{subscribers:[{email:'browser-subscriber@example.test'}],count:1}),ASSETS:async req=>{
   const p=new URL(req.url).pathname;
   if(p==='/_private/admin')return new Response(read('admin.html'),{headers:{'Content-Type':'text/html'}});
   if(p==='/products.json')return Response.json([{id:'400028',name:'Obsession',brand:'Calvin Klein'}]);
   return new Response('Not found',{status:404});
  }}});
  let browser;
  try{
   browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),args:['--ignore-certificate-errors','--no-proxy-server','--no-sandbox','--disable-dev-shm-usage','--no-zygote',...(process.env.CHROMIUM_SINGLE_PROCESS?['--single-process']:[])]});
   const address=await mf.ready;
   const origin=`https://${host}:${address.port}`;
   const page=await browser.newPage({ignoreHTTPSErrors:true});
   await page.goto(origin+'/admin.html');
   await page.locator('input[name="password"]').fill('browser-test-only-password');
   const submitted=page.waitForResponse(response=>new URL(response.url()).pathname==='/admin/login'&&response.request().method()==='POST');
   await Promise.all([page.waitForNavigation(),page.getByRole('button',{name:'Sign in',exact:true}).click()]);
   const loginResponse=await submitted;
   attempts.push({origin:(await loginResponse.request().allHeaders()).origin,status:loginResponse.status()});
   assert.equal(attempts.length,1);
   if(oldPolicy){assert.equal(attempts[0].origin,'null');assert.equal(attempts[0].status,403);}
   else{
    assert.equal(attempts[0].origin,origin);assert.equal(attempts[0].status,303);
    await page.locator('#tabContentOrders').waitFor({state:'visible'});
    await page.getByText('Browser Test Buyer',{exact:true}).waitFor({state:'visible'});
    assert.equal(await page.locator('.nav-btn:visible').count(),4);
    assert.equal(await page.getByRole('button',{name:'Export Orders CSV',exact:true}).isVisible(),true);
    await page.getByRole('button',{name:'Newsletter',exact:true}).click();
    await page.locator('#tabContentSubs').waitFor({state:'visible'});
    await page.getByText('browser-subscriber@example.test',{exact:true}).waitFor({state:'visible'});
    await page.getByRole('button',{name:'Video Studio',exact:true}).click();
    await page.locator('#tabContentVideo').waitFor({state:'visible'});
    assert.equal(await page.locator('#loginOverlay').isVisible(),false);
    const cookies=await page.context().cookies();const cookie=cookies.find(c=>c.name==='__Host-pr_admin');assert.ok(cookie?.httpOnly&&cookie?.secure);
    await Promise.all([page.waitForURL(origin+'/admin.html'),page.getByRole('button',{name:'Logout',exact:true}).click()]);
    await page.locator('input[name="password"]').waitFor({state:'visible'});
   }
   results.push({host,policy:oldPolicy?'no-referrer (baseline)':'same-origin (fixed)',...attempts[0],result:'pass'});
  }finally{if(browser)await browser.close();await mf.dispose();}
 }
 console.log(JSON.stringify({adminLoginBrowserRegression:results},null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
