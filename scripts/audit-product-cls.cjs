#!/usr/bin/env node
'use strict';
// Offline lab regression, not a PageSpeed/CrUX or live-production score.
const {chromium}=require('playwright-core');
const {spawn}=require('node:child_process');
const path=require('node:path');
const route=process.env.PRODUCT_LAB_ROUTE||'/es/productos/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz';
function cls(entries){let best=0,sum=0,start=-Infinity,last=-Infinity;for(const e of entries){if(e.time-last>=1000||e.time-start>=5000){sum=0;start=e.time}sum+=e.value;last=e.time;best=Math.max(best,sum)}return best}
async function startPreview(){
 const child=spawn(process.execPath,[path.join(__dirname,'preview-spanish-seo.cjs')],{env:{...process.env,PORT:'8870',PREVIEW_WORKER:'production'},stdio:['ignore','pipe','pipe']});
 await new Promise((resolve,reject)=>{
  let logs='';const timer=setTimeout(()=>{child.kill('SIGTERM');reject(Error('Preview startup timed out: '+logs))},20000);
  child.stdout.on('data',b=>{logs+=b;if(logs.includes('review preview on port')){clearTimeout(timer);resolve()}});
  child.stderr.on('data',b=>{logs+=b});child.once('error',e=>{clearTimeout(timer);reject(e)});child.once('exit',code=>{clearTimeout(timer);reject(Error('Preview exited '+code+': '+logs))});
 });return child;
}
async function waitForInitialProduct(page,name){
 await page.waitForFunction(name=>{
  const product=document.getElementById('view-product'),heading=document.getElementById('pdName');
  return product&&product.getBoundingClientRect().height>0&&heading?.textContent.includes(name);
 },name);
}
async function releaseCatalogForAudit(page,name){
 // A real catalog-dependent interaction, not a direct loadCatalog call or a cart action.
 await page.locator('#searchToggle').click();
 await page.locator('#navSearchInput').waitFor({state:'visible'});
 await page.locator('#navSearchInput').focus();
 await page.waitForFunction(name=>window.catalogLoaded&&document.getElementById('pdName')?.textContent.includes(name),name);
}
async function main(){
 const preview=await startPreview(),results=[];
 try{
  for(const [device,viewport]of [['mobile',{width:390,height:844}],['desktop',{width:1365,height:900}]])for(let run=1;run<=Number(process.env.CLS_RUNS||3);run++){
   const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader']});
   try{
    const page=await browser.newPage({viewport,serviceWorkers:'block'});
    const catalogRequests=[];
    page.on('request',request=>{const url=new URL(request.url());if(url.origin==='http://localhost:8870'&&/^\/(?:products\.json|catalog\.json|assets\/(?:products|catalog)\.json|data\/(?:products|catalog)\.json)$/.test(url.pathname))catalogRequests.push(url.pathname);});
    await page.route('**/*',async r=>{
     const url=new URL(r.request().url());
     if(url.origin!=='http://localhost:8870'){
      if(r.request().resourceType()==='image')return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500"/>'});
      return r.abort(); // No payments, analytics, remote fonts or other third-party traffic.
     }
     if(url.pathname==='/products.json')await new Promise(resolve=>setTimeout(resolve,700));
     if(url.pathname.includes('spanish-ui-'))await new Promise(resolve=>setTimeout(resolve,200));
     return r.continue();
    });
    await page.addInitScript(()=>{
     window.__layoutShifts=[]; window.__lcp=null; window.__productMutations=[];
     new MutationObserver(records=>{for(const r of records){const el=r.target.nodeType===1?r.target:r.target.parentElement;if(el&&['pdBreadcrumb','pdName','pdSize','pdPrice'].includes(el.id))window.__productMutations.push({time:performance.now(),id:el.id,text:el.textContent});}}).observe(document,{subtree:true,childList:true,characterData:true});
     new PerformanceObserver(list=>{for(const e of list.getEntries())window.__lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
     new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__layoutShifts.push({value:e.value,time:e.startTime,sources:e.sources.map(s=>s.node?.id||s.node?.className||s.node?.tagName||'text')})}).observe({type:'layout-shift',buffered:true});
    });
    const response=await page.goto('http://localhost:8870'+route,{waitUntil:'domcontentloaded'});
    if(response.status()!==200)throw Error('Product response status '+response.status());
    const expectedName=process.env.PRODUCT_LAB_NAME||(route.includes('calvin-klein')?'Calvin Klein':'Fragluxe');
    await waitForInitialProduct(page,expectedName);
    await page.waitForTimeout(6500);
    const initial=await page.evaluate(()=>({title:document.getElementById('pdName').textContent,shifts:window.__layoutShifts.slice(),catalogLoaded:!!window.catalogLoaded}));
    if(catalogRequests.length||initial.catalogLoaded)throw Error('SSR requested catalog before interaction: '+JSON.stringify(catalogRequests));
    await releaseCatalogForAudit(page,expectedName);
    await page.waitForTimeout(6500);
    if(catalogRequests.length!==1||catalogRequests[0]!=='/products.json')throw Error('Expected one canonical catalog request after search focus: '+JSON.stringify(catalogRequests));
    const state=await page.evaluate(()=>({title:document.getElementById('pdName').textContent,lcpMs:window.__lcp,productVisible:!!document.getElementById('view-product').getBoundingClientRect().height,mutations:window.__productMutations,shifts:window.__layoutShifts}));
    if(!state.productVisible)throw Error('Product never became visible');
    if(!route.startsWith('/es/')&&state.mutations.some(m=>m.id==='pdName'&&m.text.trim()&&m.text.trim()!==state.title.trim()))throw Error('Product identity changed during hydration: '+JSON.stringify(state.mutations));
    results.push({route,device,run,initialCls:cls(initial.shifts),initialTitle:initial.title,catalogRequests,cls:cls(state.shifts),...state});
   }finally{await browser.close()}
  }
  console.log(JSON.stringify({measurement:'Local lab only; placeholder images and blocked third parties. LCP is diagnostic, not field CWV. INP not measured.',fixture:'production Worker + local assets; delayed catalog; third-party services/fonts blocked; placeholder product images',route,results},null,2));
  if(process.env.GITHUB_ACTIONS)for(const r of results)console.log('::notice title=Local product lab '+r.device+' run '+r.run+'::'+JSON.stringify({route,device:r.device,run:r.run,cls:r.cls,lcpMs:r.lcpMs,scope:'Isolated lab with placeholder images; not CrUX or field INP'}));
  if(results.some(r=>r.initialCls>0.1||r.cls>0.1))throw Error('Local CLS regression: at least one run exceeds 0.1');
 }finally{
  preview.kill('SIGTERM');
  await new Promise(resolve=>{const timeout=setTimeout(()=>{preview.kill('SIGKILL');resolve()},5000);preview.once('exit',()=>{clearTimeout(timeout);resolve()})});
 }
}
module.exports={cls,waitForInitialProduct,releaseCatalogForAudit,main};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
