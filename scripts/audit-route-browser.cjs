'use strict';
// Real Chromium, but LOCAL Worker responses intercepted before networking.
// Never report this as production/browser or Search Console verification.
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const {createWorker,routes}=require('./audit-route-rendering.cjs');
const origin='https://www.perfumeregistry.com';
async function audit({live=false}={}){
 const mf=live?null:createWorker(),results=[];
 let browser;
 try{
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const javaScriptEnabled of [false,true]){
   const context=await browser.newContext({javaScriptEnabled,viewport:process.env.ROUTE_AUDIT_DESKTOP==='1'?{width:1365,height:900}:{width:390,height:844},serviceWorkers:'block'});
   await context.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url());
    if(url.origin!==origin||!['GET','HEAD'].includes(req.method()))return route.abort();
    if(live)return route.continue();
    const response=await mf.dispatchFetch(url.href,{method:req.method(),headers:req.headers(),redirect:'manual'});
    const headers=Object.fromEntries(response.headers);delete headers['content-length'];delete headers['content-encoding'];
    return route.fulfill({status:response.status,headers,body:Buffer.from(await response.arrayBuffer())});
   });
   try{
    const page=await context.newPage();
    for(const route of routes){
     const errors=[];const errorListener=error=>errors.push(error.message);page.on('pageerror',errorListener);
     const response=await page.goto(origin+route,{waitUntil:'load'});
     if(javaScriptEnabled)await page.waitForTimeout(1300);
     const result=await page.evaluate(()=>({title:document.title,lang:document.documentElement.lang,canonical:document.querySelector('link[rel="canonical"]')?.href,visibleH1:[...document.querySelectorAll('h1')].filter(el=>el.checkVisibility()).map(el=>el.textContent.trim()),visibleViews:[...document.querySelectorAll('main > section')].filter(el=>el.checkVisibility()).map(el=>el.id)}));
     results.push({route,javaScriptEnabled,status:response.status(),...result,errors});page.off('pageerror',errorListener);
    }
    if(javaScriptEnabled){
     await page.goto(origin+'/',{waitUntil:'load'});await page.waitForTimeout(1300);
     for(const route of ['/products/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz','/shipping-and-returns','/','/es/productos/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz','/es/envios-y-devoluciones','/es']){
      await page.evaluate(path=>window.go(path),route);await page.waitForTimeout(1300);
      results.push({transition:true,route,...await page.evaluate(()=>({path:location.pathname,canonical:document.querySelector('link[rel="canonical"]')?.href,lang:document.documentElement.lang,visibleH1:[...document.querySelectorAll('h1')].filter(el=>el.checkVisibility()).map(el=>el.textContent.trim())}))});
     }
     await page.selectOption('#siteLanguage','en');await page.waitForTimeout(1300);
     results.push({transition:true,languageSwitch:true,route:'/',...await page.evaluate(()=>({path:location.pathname,canonical:document.querySelector('link[rel="canonical"]')?.href,lang:document.documentElement.lang,visibleH1:[...document.querySelectorAll('h1')].filter(el=>el.checkVisibility()).map(el=>el.textContent.trim())}))});
    }
   }finally{await context.close();}
  }
 }finally{if(browser)await browser.close();if(mf)await mf.dispose();}
 const failures=results.filter(r=>r.errors?.length||(!r.route.includes('render-audit-nonexistent')&&r.canonical!==origin+r.route)||(!r.route.includes('render-audit-nonexistent')&&r.visibleH1.length!==1)||(!r.transition&&r.status!==(r.route.includes('render-audit-nonexistent')?404:200))||(!r.route.includes('render-audit-nonexistent')&&r.lang!==(r.route.startsWith('/es')?'es':'en')));
 return {viewport:process.env.ROUTE_AUDIT_DESKTOP==='1'?'desktop':'mobile',fixture:live?'Real Chromium against LIVE production; third-party requests and writes blocked. Not Google URL Inspection.':'Real Chromium mobile viewport; LOCAL Worker and built assets; all network requests intercepted; external requests and writes blocked. Not production or Google URL Inspection.',results,failures};
}
if(require.main===module)audit({live:process.argv.includes('--live')}).then(result=>{const out=JSON.stringify(result,null,2)+'\n',file=process.argv.slice(2).find(arg=>!arg.startsWith('--'));if(file)fs.writeFileSync(file,out);else process.stdout.write(out);if(result.failures.length)process.exitCode=1;}).catch(error=>{console.error(error);process.exitCode=1});
module.exports={audit};
