'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const {Miniflare}=require('miniflare');
const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
function config(){const ctx={window:{},document:{getElementById(){return null},addEventListener(){}}};vm.runInNewContext(read('assets/config.js'),ctx);return ctx.window}
test('restored guide discovery and FAQ data cannot silently shrink',()=>{
 const c=config(),routes=JSON.parse(read('scripts/spanish-route-map.json'));
 assert.ok(Object.keys(c.GUIDES_DATA_RAW).length>=183);
 assert.equal(Object.keys(routes).filter(p=>p.startsWith('/guides/')).length,221 + require('../data/reddit-customer-guides.json').length + require('../data/scent-exploration-guides.json').length);
 const sitemap=read('sitemap.xml');assert.equal((sitemap.match(/<loc>[^<]*\/guides\//g)||[]).length,221 + require('../data/reddit-customer-guides.json').length + require('../data/scent-exploration-guides.json').length);assert.equal((sitemap.match(/<loc>[^<]*\/brand\//g)||[]).length,42);
 for(const alias of ['mfk','montblanc','dolce-gabbana'])assert.ok(!sitemap.includes('<loc>https://www.perfumeregistry.com/brand/'+alias+'</loc>'),'Redirect alias must not enter sitemap: '+alias);
 assert.equal((read('llms.txt').match(/https:\/\/www.perfumeregistry.com\/guides\//g)||[]).length,221 + require('../data/reddit-customer-guides.json').length + require('../data/scent-exploration-guides.json').length);
 assert.ok(Object.keys(c.BRAND_FAQS).length>=24);
 execFileSync(process.execPath,['scripts/generate-brand-faq-worker.cjs','--check'],{cwd:root});
 for(const slug of Object.keys(c.GUIDES_DATA_RAW))assert.ok(c.GUIDES_DATA[slug].content.length>100,slug);
 assert.match(read('index.html'),/assets\/collection-schema.js/);assert.match(read('index.html'),/id="brandFaq"/);assert.match(read('index.html'),/rel="ard"/);assert.match(read('faq.html'),/FAQPage/);assert.doesNotMatch(read('_redirects'),/^\/ai \/ai.html 200/m);
});
test('identity corrections live in generators and reproducible Worker sources',()=>{
 for(const p of ['index.html','SEO-SSR.js','SEO-SSR-spanish.js','SEO-SSR-staging.js','page-template.html','scripts/generate-product-pages.js','scripts/seo-ssr/worker-with-current-guide.js']){
  // The generated response normalizer contains forbidden strings as detection
  // patterns, not emitted identity assertions; its output is tested in workerd.
  const s=read(p).replace(/const normalizeRetailerResponseHtml = \(\(\) => \{[\s\S]*?return normalizeHtml;\n\}\)\(\);/, '');assert.doesNotMatch(s,/555-0199|Outlet Blvd|Registry Plaza|PerfumeRegistry LLC|\$\{BRAND_NAME\} LLC/,p);
 }
 const cfg=JSON.parse(read('wrangler.jsonc'));assert.equal(cfg.main,'_worker.js');assert.equal(cfg.assets.run_worker_first,true);assert.equal(cfg.vars.ADMIN_PASSWORD,undefined);assert.ok(cfg.kv_namespaces.some(b=>b.binding==='VIDEOS'));assert.ok(!fs.existsSync(path.join(root,'wrangler.toml')));
 assert.match(read('.github/workflows/update-catalog.yml'),/bash build.sh/);assert.match(read('build.sh'),/node scripts\/add-guides-to-sitemap.js/);assert.doesNotMatch(read('.github/workflows/auto-index.yml'),/node scripts\/generate-feed.js/);
});
test('production Worker media auth, KV upload/read, queue, FAQ and latest product SEO run in workerd',async()=>{
 const source=read('_worker.js').replace("import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';",read('assets/brand-faqs-worker.mjs').replace('export const','const')).replace("import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';",()=>read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g,'async function '));
 const product={id:'123',slug:'test-product',brand:'Dior',name:'Test',price:30,image:'https://example.com/photo.jpg'};
 const shell=read('index.html');
 const mf=new Miniflare({modules:true,script:source,compatibilityDate:'2025-01-01',kvNamespaces:['VIDEOS'],bindings:{ADMIN_PASSWORD:'test-only-password',YOUTUBE_CLIENT_ID:'test-client',YOUTUBE_CLIENT_SECRET:'test-secret',YOUTUBE_REFRESH_TOKEN:'test-refresh'},serviceBindings:{YOUTUBE_SERVICE:async req=>Response.json(new URL(req.url).hostname==='oauth2.googleapis.com'?{access_token:'test-access'}:{id:'testYoutubeId'}),ASSETS:async req=>{const p=new URL(req.url).pathname;if(/^\/assets\/spanish-seo\/[a-f0-9]{2}\.json$/.test(p))return new Response(read(p.slice(1)),{headers:{'Content-Type':'application/json'}});if(p==='/assets/product-url-aliases.json')return Response.json({version:1,aliases:{}});return p==='/products.json'?Response.json([product,require('../../products.json').find(p=>p.slug==='fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz')]):new Response(shell,{headers:{'Content-Type':'text/html'}})}}});
 try{
  const call=(p,opts={})=>mf.dispatchFetch('https://www.perfumeregistry.com'+p,opts),auth={'X-Admin-Password':'test-only-password','Content-Type':'video/webm'};
  assert.equal((await call('/api/video?id=123',{method:'POST',body:'video'})).status,401);
  assert.equal((await call('/api/video?id=123',{method:'POST',headers:{...auth,'Content-Type':'text/plain','X-Video-Price-Free':'true'},body:'video'})).status,415);
  assert.equal((await call('/api/video?id=123',{method:'POST',headers:auth,body:'video'})).status,422);
  auth['X-Video-Price-Free']='true';
  assert.equal((await call('/api/video?id=123',{method:'POST',headers:auth,body:'video'})).status,200);
  const clip=await call('/api/video?id=123');assert.equal(await clip.text(),'video');assert.equal(clip.headers.get('Content-Type'),'video/webm');
  const kv=await mf.getKVNamespace('VIDEOS');
  await kv.put('video:old-price','legacy-price-clip');
  assert.equal((await call('/api/video?id=old-price')).status,204);
  assert.equal((await call('/api/video?id=old-price',{method:'HEAD'})).status,204);
  assert.equal(await kv.get('video:old-price'),'legacy-price-clip');
  assert.match((await call('/api/video?id=old-price&policy=price-free-v1')).headers.get('Cache-Control'),/no-store/);
  await kv.put('short_blob:old-price','new-price-free',{metadata:{priceFree:true}});
  assert.equal(await (await call('/api/video?id=old-price')).text(),'new-price-free');
  const head=await call('/api/video?id=123',{method:'HEAD'});assert.equal(head.status,200);assert.equal(head.headers.get('Content-Type'),'video/webm');assert.equal(await head.text(),'');assert.equal((await call('/api/video?id=missing',{method:'HEAD'})).status,204);
  const queued=await call('/api/enqueue-short?id=123',{method:'POST',headers:auth,body:'short'});assert.equal(queued.status,200);const queuedId=(await queued.json()).videoId;
  assert.equal((await (await call('/api/shorts-queue',{headers:auth})).json()).queueCount,1);
  assert.equal((await (await call('/api/publish-next-short',{method:'POST',headers:auth})).json()).videoId,queuedId);
  await kv.put('short_blob:legacy','price-baked-clip');
  await kv.put('short_queue',JSON.stringify(['legacy']));
  assert.equal((await (await call('/api/publish-next-short',{method:'POST',headers:auth})).json()).ok,false);
  assert.deepEqual(JSON.parse(await kv.get('short_queue')),['legacy']);
  assert.equal((await call('/api/video?id=legacy')).status,204);
  assert.equal((await call('/api/enqueue-short?id=legacy',{method:'POST',headers:{...auth,'X-Video-Price-Free':'false'},body:'short'})).status,422);

  assert.equal((await call('/api/shorts-queue')).status,401);
  const localized=await call('/es/productos/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz');const localHtml=await localized.text();assert.equal(localized.status,200);assert.match(localHtml,/id="pdName">Fragluxe/);assert.doesNotMatch(localHtml,/<section[^>]*id="view-product"[^>]*hidden/);assert.match(localized.headers.get('cache-control'),/no-store/);

  assert.equal((await call('/products/retired-product',{headers:{Accept:'text/html'}})).status,404);
  assert.equal((await call('/api/no-such-api')).status,404);assert.equal((await call('/admin.html')).status,200);assert.doesNotMatch(await (await call('/admin.html')).text(),/id="genVideoBtn"/);
  const page=await call('/products/test-product',{headers:{Accept:'text/html'}}),html=await page.text();assert.equal(page.status,200);assert.match(page.headers.get('content-type'),/text\/html/);assert.match(page.headers.get('cache-control'),/no-store/);assert.match(html,/productVideoSlot/);
  // Parse real workerd output: strings alone also matched escaped, visible tags.
  const doc=new JSDOM(html).window.document;
  assert.equal(doc.querySelectorAll('#siteBrandDirectory a[href^="/brand/"]').length,42);
  assert.equal(doc.querySelectorAll('#siteBrandDirectory').length,1);
  assert.equal(doc.querySelectorAll('#productVideoSlot').length,1);
  assert.equal(doc.getElementById('productVideoSlot').getAttribute('data-product-id'),'123');
  assert.equal(doc.getElementById('productVideoSlot').hidden,true);
  assert.equal(doc.getElementById('productVideoSlot').previousElementSibling.id,'pdImageWrap');
  assert.equal(doc.getElementById('productVideoSlot').parentElement.className,'pd-media');
  assert.equal(doc.querySelectorAll('script[src="/assets/product-gallery.js?v=price-free-1"]').length,1);
  assert.doesNotMatch(doc.body.textContent,/<div id="productVideoSlot"|<script src="\/assets\/product-gallery\.js"/);
  assert.equal(JSON.parse(html.match(/<script[^>]*id="ldDynamic"[^>]*>([\s\S]*?)<\/script>/)[1]).aggregateRating,undefined);assert.match(html,/OfferShippingDetails/);assert.match(html,/ReturnFeesCustomerResponsibility/);
  const brand=await call('/brand/dior',{headers:{Accept:'text/html'}}),brandHtml=await brand.text();assert.match(brandHtml,/FAQPage/);assert.match(brandHtml,/<details><summary>/);assert.doesNotMatch(brandHtml,/id="productVideoSlot"/);
 }finally{await mf.dispose()}
});
