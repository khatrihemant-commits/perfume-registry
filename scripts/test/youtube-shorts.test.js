'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Miniflare}=require('miniflare'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const source=()=>require('../lib/catalog-worker-source.cjs').inlineCatalogData(read('_worker.js'),root).replace("import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';",read('assets/brand-faqs-worker.mjs').replace('export const','const')).replace("import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';",()=>read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g,'async function '));
function fixture(configured=true){
 const requests=[];let mode='ok';
 const mf=new Miniflare({modules:true,script:source().replace('export default {','const worker = {') + `
export default {async fetch(request,env,ctx){if(new URL(request.url).pathname==='/__test_scheduled'){try{await worker.scheduled({cron:'0 0,13,18 * * *',scheduledTime:123},env,ctx);return new Response('done');}catch(_){return new Response('failed',{status:500});}}return worker.fetch(request,env,ctx);}};`,compatibilityDate:'2025-01-01',kvNamespaces:['VIDEOS'],bindings:{ADMIN_PASSWORD:'test-admin',SHORTS_AUTOMATION_TOKEN:'test-automation',...(configured?{YOUTUBE_CLIENT_ID:'test-client',YOUTUBE_CLIENT_SECRET:'test-secret',YOUTUBE_REFRESH_TOKEN:'test-refresh'}:{})},serviceBindings:{YOUTUBE_SERVICE:async req=>{
  requests.push({url:req.url,headers:Object.fromEntries(req.headers),body:await req.text()});
  if(new URL(req.url).hostname==='oauth2.googleapis.com'){if(mode==='invalid_grant')return Response.json({error:'invalid_grant',error_description:'must-not-echo-secret'},{status:400});if(mode==='scope')return Response.json({access_token:'test-access',scope:'https://www.googleapis.com/auth/youtube.readonly'});return Response.json({access_token:'test-access'});}
  if(mode==='reject')return Response.json({error:{errors:[{reason:'quotaExceeded'}]}},{status:403});
  if(mode==='uncertain')throw new Error('Connection lost');
  return Response.json({id:'YouTube123'});
 }}});
 const call=(p,opts={})=>mf.dispatchFetch('https://www.perfumeregistry.com'+p,opts);
 return {mf,requests,call,setMode:value=>mode=value};
}
const admin={'X-Admin-Password':'test-admin','Content-Type':'video/webm','X-Video-Price-Free':'true'};
const automation={Authorization:'Bearer test-automation'};
async function enqueue(call){const res=await call('/api/enqueue-short?id=123&title=Perfume%20demo&brand=Calvin%20Klein&slug=demo',{method:'POST',headers:admin,body:'test-webm'});assert.equal(res.status,200);return (await res.json()).videoId;}

test('real upload request contains price-free PerfumeRegistry metadata; queue drains only on confirmed ID, with receipts preventing replay',async()=>{
 const f=fixture();try{
  const first=await enqueue(f.call),second=await enqueue(f.call);assert.notEqual(first,second);
  const kv=await f.mf.getKVNamespace('VIDEOS');assert.equal(JSON.parse(await kv.get('short_queue')).length,2);
  const result=await (await f.call('/api/publish-next-short',{method:'POST',headers:automation})).json();
  assert.equal(result.youtubeVideoId,'YouTube123');assert.equal(result.privacyStatus,'private');assert.match(result.youtubeUrl,/youtube.com/);
  assert.deepEqual(JSON.parse(await kv.get('short_queue')),[second]);
  assert.equal(f.requests.length,2);const upload=f.requests[1];assert.equal(upload.headers.authorization,'Bearer test-access');
  assert.match(upload.body,/#PerfumeRegistry/);assert.doesNotMatch(upload.body,/rangoutlet/i);assert.match(upload.body,/test-webm/);assert.match(upload.body,/"privacyStatus":"private"/);
  await kv.put('short_queue',JSON.stringify([first]));
  assert.equal((await (await f.call('/api/publish-next-short',{method:'POST',headers:automation})).json()).ok,true);assert.equal(f.requests.length,2);
  assert.equal((await f.call('/admin/api/orders',{headers:automation})).status,401);
 }finally{await f.mf.dispose();}
});

test('missing config, failed and ambiguous uploads retain clips; ambiguous attempts block automatic retries',async()=>{
 const missing=fixture(false);try{const id=await enqueue(missing.call);assert.equal((await missing.call('/api/publish-next-short',{method:'POST',headers:automation})).status,503);const kv=await missing.mf.getKVNamespace('VIDEOS');assert.deepEqual(JSON.parse(await kv.get('short_queue')),[id]);assert.equal(missing.requests.length,0);}finally{await missing.mf.dispose();}
 const f=fixture();try{
  const id=await enqueue(f.call),kv=await f.mf.getKVNamespace('VIDEOS');
  f.setMode('reject');assert.equal((await f.call('/api/publish-next-short',{method:'POST',headers:automation})).status,502);assert.deepEqual(JSON.parse(await kv.get('short_queue')),[id]);
  f.setMode('uncertain');assert.equal((await f.call('/api/publish-next-short',{method:'POST',headers:automation})).status,502);const count=f.requests.length;
  assert.equal((await f.call('/api/publish-next-short',{method:'POST',headers:automation})).status,409);assert.equal(f.requests.length,count);assert.deepEqual(JSON.parse(await kv.get('short_queue')),[id]);
 }finally{await f.mf.dispose();}
});

test('30-day browser batch enqueues 90 clips, reports failures and never labels partial success complete',async()=>{
 const dom=new JSDOM(read('admin.html'),{url:'https://www.perfumeregistry.com/admin.html',runScripts:'outside-only'});
 try{
  const w=dom.window;w.__MEDIA_ADMIN_SESSION=true;w.confirm=()=>true;let uploads=0,fail=false;
  w.fetch=async(url,opts={})=>{
   if(url==='/products.json')return {ok:true,json:async()=>[{id:'123',brand:'Designer',name:'Perfume'}]};
   if(url.includes('/api/enqueue-short')){uploads++;return {ok:!fail,json:async()=>({error:'Test failure'})};}
   return {ok:true,json:async()=>url==='/admin/api/orders'?[]:{queueCount:uploads,subscribers:[]}};
  };
  w.eval([...w.document.querySelectorAll('script')].map(s=>s.textContent).join('\n'));await new Promise(r=>setImmediate(r));
  w.renderSingleVideoBlob=async()=>new Blob(['webm']);await w.batchRenderShorts(30);assert.equal(uploads,90);assert.match(w.document.getElementById('batchStatus').textContent,/Queued 90\/90/);
  await w.batchRenderShorts(1,1);assert.equal(uploads,91);assert.match(w.document.getElementById('batchStatus').textContent,/Queued 1\/1/);assert.equal(w.document.getElementById('singleShortBtn').disabled,false);
  fail=true;await w.batchRenderShorts(1);assert.match(w.document.getElementById('batchStatus').textContent,/Queued 0\/3/);assert.match(w.document.getElementById('batchStatus').textContent,/Failed: 3/);assert.equal(w.document.getElementById('batchBuildBtn').disabled,false);
 }finally{dom.window.close();}
});

test('cron uses publishing safeguards: empty queue, one upload, receipts and uncertainty blocks', async()=>{
 const f=fixture();try{
  assert.equal((await f.call('/__test_scheduled')).status,200);
  assert.equal(f.requests.length,0);
  const kv=await f.mf.getKVNamespace('VIDEOS');
  await kv.put('short_blob:unsafe','bytes');
  await kv.put('short_queue',JSON.stringify(['unsafe']));
  assert.equal((await f.call('/__test_scheduled')).status,200);
  assert.equal(f.requests.length,0);
  await kv.put('short_queue','[]');
  const first=await enqueue(f.call),second=await enqueue(f.call);
  assert.equal((await f.call('/__test_scheduled')).status,200);
  assert.deepEqual(JSON.parse(await kv.get('short_queue')),[second]);
  assert.equal(f.requests.length,2);
  await kv.put('short_queue',JSON.stringify([first,second]));
  assert.equal((await f.call('/__test_scheduled')).status,200);
  assert.equal(f.requests.length,2); // receipt reconciled without re-upload
  f.setMode('uncertain');
  assert.equal((await f.call('/__test_scheduled')).status,500);
  const attempts=f.requests.length;
  assert.equal((await f.call('/__test_scheduled')).status,500);
  assert.equal(f.requests.length,attempts);
  assert.deepEqual(JSON.parse(await kv.get('short_queue')),[second]);
 }finally{await f.mf.dispose();}
});
test('cron reports missing credentials and preserves queue without external requests', async()=>{
 const f=fixture(false);try{
  const id=await enqueue(f.call),kv=await f.mf.getKVNamespace('VIDEOS');
  assert.equal((await f.call('/__test_scheduled')).status,500);
  assert.equal(f.requests.length,0);
  assert.deepEqual(JSON.parse(await kv.get('short_queue')),[id]);
 }finally{await f.mf.dispose();}
});


test('Shorts metadata deduplicates overlapping brand tokens and never makes a fragment or arbitrary product link',async()=>{
 const f=fixture();try{
  const query=new URLSearchParams({id:'123',brand:'Giorgio Armani',title:'Giorgio Armani Armani Si Intense',slug:'invented#fragment'});
  assert.equal((await f.call('/api/enqueue-short?'+query,{method:'POST',headers:admin,body:'test-webm'})).status,200);
  assert.equal((await f.call('/api/publish-next-short',{method:'POST',headers:automation})).status,200);
  const body=f.requests.at(-1).body;assert.match(body,/Giorgio Armani Si Intense/);assert.doesNotMatch(body,/Armani Armani|products\/invented|rangoutlet/i);assert.match(body,/https:\/\/www\.perfumeregistry\.com\/brand\//);
 }finally{await f.mf.dispose();}
});

test('OAuth refresh errors and insufficient scope are actionable and never transmit video or leak secrets',async()=>{
 const f=fixture();try{const id=await enqueue(f.call),kv=await f.mf.getKVNamespace('VIDEOS');for(const [mode,reason]of [['invalid_grant','invalid_grant'],['scope','insufficient_scope']]){f.setMode(mode);const r=await f.call('/api/publish-next-short',{method:'POST',headers:automation}),data=await r.json();assert.equal(r.status,502);assert.equal(data.reason,reason);assert.match(data.error,/HTTP (400|200)/);assert.doesNotMatch(data.error,/must-not-echo-secret|test-secret|test-refresh|test-access/);assert.deepEqual(JSON.parse(await kv.get('short_queue')),[id]);assert.equal(await kv.get('short_upload_state:'+id),null);}
 assert.ok(f.requests.every(r=>r.url==='https://oauth2.googleapis.com/token'));const form=new URLSearchParams(f.requests[0].body);assert.equal(form.get('grant_type'),'refresh_token');assert.equal(form.get('refresh_token'),'test-refresh');assert.equal(f.requests[0].headers['content-type'],'application/x-www-form-urlencoded');
 f.setMode('reject');const r=await f.call('/api/publish-next-short',{method:'POST',headers:automation}),data=await r.json();assert.equal(data.reason,'quotaExceeded');assert.equal(data.upstreamStatus,403);assert.equal(await kv.get('short_upload_state:'+id),null);assert.deepEqual(JSON.parse(await kv.get('short_queue')),[id]);
 f.setMode('ok');const ok=await (await f.call('/api/publish-next-short',{method:'POST',headers:automation})).json();assert.equal(ok.queueCount,0);assert.equal(ok.ok,true);
 }finally{await f.mf.dispose();}
});
test('malformed queue storage fails closed; legacy clips are not mislabeled as publishable or removed',async()=>{
 const f=fixture();try{const kv=await f.mf.getKVNamespace('VIDEOS');await kv.put('short_queue','{broken');let r=await f.call('/api/publish-next-short',{method:'POST',headers:automation});assert.equal(r.status,503);assert.equal(await kv.get('short_queue'),'{broken');await kv.put('short_queue',JSON.stringify(['legacy']));await kv.put('short_blob:legacy','old-video');r=await f.call('/api/publish-next-short',{method:'POST',headers:automation});assert.match((await r.json()).error,/No eligible price-free/);assert.equal(f.requests.length,0);assert.equal(await kv.get('short_queue'),'["legacy"]');}finally{await f.mf.dispose();}
});
