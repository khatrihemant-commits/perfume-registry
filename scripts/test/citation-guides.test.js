'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Miniflare}=require('miniflare'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const {slugs,allSlugs,load,render}=require('../generate-citation-guides.cjs');
const catalog=JSON.parse(read('products.json'));
test('audited guides have substantial readable answers, matching schema and preserved publication dates',()=>{
 const guides=load();
 for(const slug of require('./retired-guides.cjs').live(slugs)){const g=guides[slug],dom=new JSDOM(render(g,catalog)),d=dom.window.document;
  assert.equal(d.querySelectorAll('h1').length,1);assert.equal(d.querySelector('h1').textContent,g.title);
  if(g.catalogBuyingGuide){assert.ok(d.querySelector('[data-catalog-buying-guide]'));assert.ok(d.querySelector('article').textContent.length>2000,slug);assert.equal(d.querySelectorAll('tbody tr').length,require('../lib/catalog-buying-guides.cjs').items(g,catalog).length);const graph=[...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>{const v=JSON.parse(n.textContent);return v['@graph']||[v];});assert.equal(graph.find(n=>n['@type']==='ItemList').numberOfItems,d.querySelectorAll('tbody tr').length);dom.window.close();continue;}
  assert.ok(d.querySelector('article').textContent.length>2500,slug);
  const schema=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);
  assert.equal(schema.headline,g.title);assert.equal(schema.datePublished,g.publishDate);assert.equal(schema.dateModified,g.modifiedDate);
  assert.equal(d.querySelector('link[rel="canonical"]').href,'https://www.perfumeregistry.com/guides/'+slug);
  assert.doesNotMatch(d.querySelector('article').textContent,/projection monster|30% longer|Mismatches = fake|master manufacturer|10 Best/);
  assert.equal(d.querySelectorAll('script:not([type="application/ld+json"])').length,0);
  for(const id of g.featuredSkus)assert.ok(catalog.find(p=>String(p.id)===id));
  dom.window.close();
 }
 assert.equal(guides['best-winter-colognes-for-men'].publishDate,'2024-10-08T08:00:00+00:00');
 assert.match(JSON.stringify(guides['how-to-spot-fake-perfume']),/matching codes can be copied/);
 assert.ok(!guides['best-winter-colognes-for-men'].featuredSkus.includes('464383'));
});
test('guide routing serves full HTML to GET/HEAD without user-agent or Accept gating',async()=>{
 const script=require('../lib/catalog-worker-source.cjs').inlineCatalogData(read('_worker.js'),root).replace("import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';",read('assets/brand-faqs-worker.mjs').replace('export const','const')).replace("import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';",()=>read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g,'async function '));
 let unavailable=false,spaFallback=false;
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2025-01-01',serviceBindings:{ASSETS:async req=>{
  if(spaFallback)return new Response('<html>Home</html>',{headers:{'Content-Type':'text/html'}});
  if(unavailable)return new Response('missing',{status:404});
  if(new URL(req.url).pathname==='/assets/guide-manifest.json')return Response.json({version:1,slugs:allSlugs(),auditedSlugs:slugs});
  const slug=new URL(req.url).pathname.split('/').pop();assert.ok(allSlugs().includes(slug));
  return new Response(req.method==='HEAD'?null:render(load()[slug],catalog),{headers:{'Content-Type':'text/html'}});
 }}});
 try{const sm=await mf.dispatchFetch('https://example.com/sitemap',{redirect:'manual'});assert.equal(sm.status,301);assert.equal(sm.headers.get('location'),'https://example.com/sitemap.xml');
 for(const slug of [...slugs,'best-office-colognes-for-men','best-versace-for-the-office']){
  for(const agent of ['Mozilla/5.0','GPTBot']){const r=await mf.dispatchFetch('https://example.com/guides/'+slug,{headers:{'User-Agent':agent}});assert.equal(r.status,200);assert.equal(r.headers.get('X-Guide-Content'),slugs.includes(slug)?'audited-v1':'legacy-v1');assert.match(await r.text(),/<article data-guide-slug=/);}
  const h=await mf.dispatchFetch('https://example.com/guides/'+slug,{method:'HEAD'});assert.equal(h.status,200);assert.equal(await h.text(),'');
  const redirect=await mf.dispatchFetch('https://example.com/guides/'+slug+'/',{redirect:'manual'});assert.equal(redirect.status,301);
 }
 assert.equal((await mf.dispatchFetch('https://example.com/guides/nonexistent-guide')).status,404);
 spaFallback=true;assert.equal((await mf.dispatchFetch('https://example.com/guides/'+slugs[0])).status,503);spaFallback=false;
 unavailable=true;const r=await mf.dispatchFetch('https://example.com/guides/'+slugs[0]);assert.equal(r.status,503);assert.equal(r.headers.get('X-Robots-Tag'),'noindex');
 }finally{await mf.dispose();}
});
test('sensitive runtime credentials are not tracked as Worker vars',()=>{
 const vars=JSON.parse(read('wrangler.jsonc')).vars;
 for(const key of ['ADMIN_PASSWORD','YOUTUBE_CLIENT_SECRET','YOUTUBE_REFRESH_TOKEN'])assert.equal(vars[key],undefined);
});

test('Ajayeb guide distinguishes versions, answers all four questions and reads prices from catalog',()=>{
 const g=load()['lattafa-ajayeb-dubai-scent-price-guide'];
 assert.deepEqual(Array.from(g.featuredSkus),['568442','565227','565963']);
 for(const q of ['What does Ajayeb Dubai smell like?','What is Lattafa Ajayeb Dubai a dupe of?','What is the best smelling Lattafa perfume?','How much is Ajayeb Dubai perfume?'])assert.ok(g.items.some(i=>i.name===q));
 assert.match(g.items[0].body,/Coffee Arabica/);assert.match(g.tips[0].text,/mango/);
 assert.match(g.items[1].body,/cannot name a confirmed dupe target/);
 assert.equal(g.sources[0].url,'https://lattafa.com/product/ajayeb-dubai/');
 assert.equal(g.sources[1].url,'https://lattafa.com/product/ajayeb-dubai-portrait/');
 const changed=catalog.map(p=>String(p.id)==='568442'?{...p,price:23.45}:p);
 const html=render(g,changed);assert.ok(html.includes('$'+require('../../assets/catalog-policy.js').retailPrice(23.45).toFixed(2)+' USD'));assert.match(html,/not a live quote/);
 assert.ok(!JSON.stringify(g).includes('$18.99'));
 const d=new JSDOM(html).window.document;
 for(const id of g.featuredSkus){const p=catalog.find(p=>String(p.id)===id);assert.ok(d.querySelector(`a[href="/products/${p.slug}"]`));}
 assert.ok(read('sitemap.xml').includes('/guides/'+g.slug));assert.ok(read('llms.txt').includes('/guides/'+g.slug));
});

test('Calvin Klein guide answers requested questions without inventing a bestseller or firsthand Beauty review',()=>{
 const g=load()['calvin-klein-perfume-best-popular-beauty-guide'];
 for(const q of ["What is Calvin Klein's most popular perfume?",'What is Calvin Klein best known for?','Which Calvin Klein perfume is best?','Can you tell me your opinion on Calvin Klein Beauty perfume?'])assert.ok(g.items.some(i=>i.name===q));
 assert.match(g.items[0].body,/cannot name a current worldwide number-one/);
 assert.match(g.items[3].body,/have not worn or tested/);
 assert.match(g.items[3].body,/not verified a current manufacturer note list/);
 assert.deepEqual(Array.from(g.featuredSkus),['400500','476602','465186']);
 for(const id of g.featuredSkus){const p=catalog.find(p=>String(p.id)===id);assert.ok(p);assert.equal(p.brand,'Calvin Klein');}
 assert.equal(g.sources.length,5);assert.equal(g.englishOnly,false);
 assert.ok(read('sitemap.xml').includes('/guides/'+g.slug));assert.ok(read('llms.txt').includes('/guides/'+g.slug));
});

test('expanded Calvin Klein questions have original qualified answers and visible source notes',()=>{
 const g=load()['calvin-klein-perfume-best-popular-beauty-guide'];
 assert.equal(g.items.length,9);
 for(const question of ['How long do Calvin Klein perfumes last?','Are Calvin Klein fragrances unisex?','How should I compare CK One, CK Be and Obsession?','Where should I apply Calvin Klein perfume?','Are Calvin Klein perfume ingredients safe and high quality?'])assert.ok(g.items.some(i=>i.name===question));
 const text=g.items.map(i=>i.body).join(' ');
 assert.match(text,/not a guarantee for other people/);assert.match(text,/not every|does not mean every/);
 assert.match(text,/not full ingredient lists/);assert.match(text,/mark fabrics/);assert.match(text,/Obsession Eau de Parfum for Women/);
 assert.doesNotMatch(text,/follow strict global safety standards|offering a lighter, fresh, and non-overpowering projection|helps trap and extend the scent|google\.com\/search/);
 for(const url of ['https://www.fda.gov/cosmetics/cosmetic-ingredients/fragrances-cosmetics','https://www.calvinklein.us/en/about-us.html'])assert.ok(g.sources.some(s=>s.url===url));
 const dom=new JSDOM(render(g,catalog));const headings=[...dom.window.document.querySelectorAll('h2')].map(h=>h.textContent);
 for(const item of g.items)assert.ok(headings.includes(item.name));dom.window.close();
});
