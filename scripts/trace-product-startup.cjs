'use strict';
// Local lab diagnostic. Start preview-spanish-seo.cjs with PREVIEW_WORKER=production.
// Blocks third-party traffic and writes; not a production/field performance score.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
const route=process.env.PRODUCT_LAB_ROUTE||'/products/givenchy-oblique-rwd-two-2-3-oz-eau-de-toilette-spray-refills-2-3-oz';
const origin='http://localhost:8870';
function summarizeProfile(profile){
 const nodes=new Map(profile.nodes.map(n=>[n.id,n])),times=new Map();
 for(let i=0;i<(profile.samples||[]).length;i++){
  const node=nodes.get(profile.samples[i]),frame=node?.callFrame;if(!frame)continue;
  const key=JSON.stringify({name:frame.functionName||'(anonymous)',url:frame.url,line:frame.lineNumber+1,column:frame.columnNumber+1});
  times.set(key,(times.get(key)||0)+(profile.timeDeltas?.[i]||0)/1000);
 }
 return [...times].map(([key,selfMs])=>({...JSON.parse(key),selfMs:Math.round(selfMs)})).sort((a,b)=>b.selfMs-a.selfMs);
}
async function trace(outputDir){
 fs.mkdirSync(outputDir,{recursive:true});const runs=[];
 for(let run=1;run<=Number(process.env.TRACE_RUNS||3);run++){
  const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader']});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844}}),session=await page.context().newCDPSession(page);
   await session.send('Emulation.setCPUThrottlingRate',{rate:4});
   await page.route('**/*',async r=>{
    const req=r.request(),url=new URL(req.url());
    if(!['GET','HEAD'].includes(req.method()))return r.abort();
    if(url.origin!==origin){if(req.resourceType()==='image')return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500"/>'});return r.abort();}
    return r.continue();
   });
   await page.addInitScript(()=>{
    window.__startup={tasks:[],shifts:[],lcp:null};
    new PerformanceObserver(list=>{for(const e of list.getEntries())window.__startup.tasks.push({start:e.startTime,duration:e.duration});}).observe({type:'longtask',buffered:true});
    new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__startup.shifts.push({time:e.startTime,value:e.value});}).observe({type:'layout-shift',buffered:true});
    new PerformanceObserver(list=>{for(const e of list.getEntries())window.__startup.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
   });
   await session.send('Profiler.enable');await session.send('Profiler.start');
   await session.send('Tracing.start',{categories:'devtools.timeline,v8,blink.user_timing',transferMode:'ReturnAsStream'});
   const response=await page.goto(origin+route,{waitUntil:'domcontentloaded'});
   if(response.status()!==200)throw Error('Product HTTP '+response.status());
   await page.waitForFunction(()=>window.catalogLoaded===true);
   await page.waitForTimeout(4000);
   const state=await page.evaluate(()=>({...window.__startup,title:document.getElementById('pdName')?.textContent,canonical:document.querySelector('link[rel="canonical"]')?.href,path:location.pathname,catalogSize:window.state?.all?.length,resources:performance.getEntriesByType('resource').filter(e=>e.name.includes('products.json')).map(e=>({name:e.name,duration:e.duration,bytes:e.decodedBodySize}))}));
   const {profile}=await session.send('Profiler.stop');
   const completed=new Promise(resolve=>session.once('Tracing.tracingComplete',resolve));await session.send('Tracing.end');const {stream}=await completed;
   const fd=fs.openSync(path.join(outputDir,'run-'+run+'.trace.json'),'w');
   try{while(true){const chunk=await session.send('IO.read',{handle:stream});fs.writeSync(fd,chunk.base64Encoded?Buffer.from(chunk.data,'base64'):chunk.data);if(chunk.eof)break;}}finally{fs.closeSync(fd);await session.send('IO.close',{handle:stream});}
   fs.writeFileSync(path.join(outputDir,'run-'+run+'.cpuprofile'),JSON.stringify(profile));
   const result={run,...state,longTaskCount:state.tasks.length,blockingMs:Math.round(state.tasks.reduce((n,t)=>n+Math.max(0,t.duration-50),0)),maxTaskMs:Math.round(Math.max(0,...state.tasks.map(t=>t.duration))),cpuSelf:summarizeProfile(profile).filter(r=>!['(idle)','(program)'].includes(r.name)).slice(0,20)};
   runs.push(result);console.log(JSON.stringify({run,longTasks:result.longTaskCount,blockingMs:result.blockingMs,maxTaskMs:result.maxTaskMs,top:result.cpuSelf.slice(0,6)}));
  }finally{await browser.close();}
 }
 const report={scope:'Local mobile Chromium; 4x CPU throttle; placeholder external images; third-party requests and writes blocked; long-task blocking proxy, NOT Lighthouse TBT or field INP.',route,runs};
 fs.writeFileSync(path.join(outputDir,'summary.json'),JSON.stringify(report,null,2)+'\n');return report;
}
if(require.main===module){const output=process.argv[2];if(!output)throw Error('Provide an output directory outside Git for traces');trace(path.resolve(output)).catch(error=>{console.error(error);process.exitCode=1;});}
module.exports={summarizeProfile};
