'use strict';
// Browser network is intercepted into local Worker only. No live origin or commerce actions.
const path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core'),binaryModule=require('@sparticuz/chromium'),binary=binaryModule.default||binaryModule;
const {data}=require('./lib/answer-first-pilot.cjs'),routes=require('./spanish-route-map.json'),origin='https://www.perfumeregistry.com';
async function audit(root){const worker=require(path.join(root,'scripts/audit-route-rendering.cjs')).createWorker();let browser;const checks=[];let blocked=0;
 try{browser=await chromium.launch({args:binary.args,executablePath:await binary.executablePath(),headless:true});
  for(const javaScriptEnabled of [false,true]){const context=await browser.newContext({javaScriptEnabled,serviceWorkers:'block'});
   await context.route('**/*',async route=>{const req=route.request(),u=new URL(req.url());if(u.origin!==origin||!['GET','HEAD'].includes(req.method())||/^\/(?:api|checkout|cart|bag)(?:\/|$)/.test(u.pathname)){blocked++;return route.abort();}
    try{const r=await worker.dispatchFetch(req.url(),{method:req.method(),redirect:'manual'}),headers=Object.fromEntries(r.headers);delete headers['content-encoding'];delete headers['content-length'];await route.fulfill({status:r.status,headers,body:Buffer.from(await r.arrayBuffer())});}catch{await route.abort();}
   });const page=await context.newPage();
   for(const [route,p]of Object.entries(data.pages)){
    const response=await page.goto(origin+route,{waitUntil:'networkidle'});assert.equal(response.status(),200);
    assert.equal(await page.locator('html').getAttribute('lang'),p.language);
    assert.ok(await page.locator('h1').isVisible());assert.equal(await page.locator('h1').count(),1);
    assert.ok(await page.locator('[data-pilot-direct-answer]').isVisible());assert.equal((await page.locator('[data-pilot-direct-answer]').innerText()).replace(/\s+/g,' ').trim(),p.answer);
    assert.equal(await page.locator('main table').count(),0);assert.equal(await page.locator('[data-pilot-review]').count(),0);assert.doesNotMatch(await page.locator('main').innerText(),/Editorial review status:|Revisión pendiente:|awaiting owner approval|pendiente de aprobación/);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),origin+route);
    const first=await page.locator('[data-pilot-direct-answer]').boundingBox(),secondary=await page.locator('[data-pilot-secondary]').boundingBox();assert.ok(first.y<secondary.y);
    await page.reload({waitUntil:'networkidle'});assert.ok(await page.locator('[data-pilot-direct-answer]').isVisible());
    const other=p.language==='es'?'/guides/'+p.slug:routes['/guides/'+p.slug],language=p.language==='es'?'en':'es';
    const languageLink=page.locator('a[hreflang="'+language+'"]:visible').first();
    if(await languageLink.count()){await languageLink.click();await page.waitForURL(origin+other);await page.goBack({waitUntil:'networkidle'});assert.equal(new URL(page.url()).pathname,route);assert.ok(await page.locator('[data-pilot-direct-answer]').isVisible());}
    else throw Error('Missing visible language navigation '+route);
    checks.push({route,javaScriptEnabled,passed:true});
   }await context.close();
  }return {scope:'Real local intercepted Chromium only, no live indexing or commerce evidence',browser:browser.version(),checks,blockedExternalOrCommerceRequests:blocked,passed:true};
 }finally{if(browser)await browser.close();await worker.dispose();}
}
module.exports={audit};if(require.main===module)audit(path.resolve(process.argv[2])).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1;});
