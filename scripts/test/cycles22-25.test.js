'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {inspect,aiParity}=require('../audit-cycles22-25.cjs');
const origin='https://www.perfumeregistry.com';
const schema=value=>'<script type="application/ld+json">'+JSON.stringify(value)+'</script>';
test('Cycle 22 breadcrumb audit rejects nonexistent hubs, unordered or hidden trails and wrong current page',()=>{
 const crumb={'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'Example',item:origin+'/example'}]};
 const inventory=new Set([origin+'/',origin+'/example']);
 const nav='<nav aria-label="Breadcrumb"><a href="/">Home</a> / <span>Example</span></nav>';
 assert.deepEqual(inspect(nav+schema(crumb),'/example',inventory).errors,[]);
 assert.ok(inspect('<div hidden>'+nav+'</div>'+schema(crumb),'/example',inventory).errors.length);
 assert.ok(inspect(nav+schema(crumb),'/wrong',inventory).errors.length);
 assert.ok(inspect(nav.replace('Home</a> / <span>Example','Example</a> / <span>Home')+schema(crumb),'/example',inventory).errors.length);
 assert.ok(inspect(nav+schema(crumb),'/example',new Set()).errors.some(e=>e.includes('noncanonical')));
});
test('Cycle 22 FAQ audit requires actual visible answers and rejects fabricated ratings',()=>{
 const faq={'@type':'FAQPage',mainEntity:[{name:'Question?',acceptedAnswer:{text:'Answer.'}}]};
 assert.deepEqual(inspect('<details><summary>Question?</summary><p>Answer.</p></details>'+schema(faq),'/',new Set()).errors,[]);
 assert.ok(inspect('<p>Question?</p><p hidden>Answer.</p>'+schema(faq),'/',new Set()).errors.length);
 assert.ok(inspect(schema({'@type':'AggregateRating',ratingValue:5}),'/',new Set()).errors.length);
 assert.ok(inspect(schema({'@type':'Product',sku:'invented',offers:{price:1}}),'/',new Set()).errors.length);
 assert.ok(inspect('<script type="application/ld+json">{</script>','/',new Set()).errors.includes('Invalid JSON-LD'));
});
test('Cycle 23 pathways are bounded, canonical bilingual existing owners with referenced shopping destinations',()=>{
 const {groups,targets,render}=require('../lib/intent-pathways.cjs'),{load}=require('../generate-citation-guides.cjs');
 const library=load(),routes=require('../spanish-route-map.json'),catalog=require('../../products.json');
 const owners=new Set(groups.flat());assert.ok(owners.size>=12);
 for(const slug of owners){const g=library[slug];assert.ok(g&&!g.editorialWithdrawn);const links=targets(slug);assert.ok(links.length>0&&links.length<=4);assert.ok(!links.includes(slug));assert.equal(new Set(links).size,links.length);
  for(const target of links){assert.ok(library[target]&&!library[target].editorialWithdrawn);assert.ok(routes['/guides/'+target]);}
  assert.match(render(g,library,routes),/data-intent-pathways/);
  assert.match(render(g,library,routes,true,require('../sync-guide-translations.cjs').tr),/href="\/es\/guias\//);
  assert.ok([g,...links.map(s=>library[s])].some(owner=>(owner.featuredSkus||[]).some(id=>catalog.some(p=>String(p.id)===String(id)))),slug+' must reach an exact catalog reference through its connected owners');
 }
 assert.equal(render({slug:'unrelated'},library,routes),'');
});
test('Cycle 24 generated AI files preserve full exact-price bilingual catalog rows and every supported hub',()=>{
 const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'../..'),data=require('../lib/seo-presentation.cjs').loadData(),inventory=new Set();
 for(const file of ['sitemap.xml','sitemap-es.xml'])for(const m of require('../lib/deployed-sitemap.cjs').readFile(path.join(root,'public',file)).matchAll(/<loc>([^<]+)<\/loc>/g))inventory.add(m[1]);
 const r=aiParity(path.join(root,'public'),inventory,data);assert.deepEqual(r.errors,[]);assert.equal(r.fullCatalogRows,require('../../products.json').length);assert.equal(r.supportedBrandPairs,141);
});
test('Cycle 24 parity fails closed on stale citations, wrong catalog price/count and diverging manifest mirrors',()=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),root=path.resolve(__dirname,'../..'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'ai-parity-'));
 try{fs.mkdirSync(path.join(dir,'.well-known'));for(const file of ['llms.txt','llms-full.txt','ai-catalog.json','.well-known/ai-catalog.json','.well-known/ard.json'])fs.copyFileSync(path.join(root,'public',file),path.join(dir,file));
  const inventory=new Set();for(const file of ['sitemap.xml','sitemap-es.xml'])for(const m of require('../lib/deployed-sitemap.cjs').readFile(path.join(root,'public',file)).matchAll(/<loc>([^<]+)<\/loc>/g))inventory.add(m[1]);
  const full=path.join(dir,'llms-full.txt');fs.writeFileSync(full,fs.readFileSync(full,'utf8').replace(/Total products: \d+/,'Total products: 0').replace(/\| \$[\d.]+ \| https:/,'| $0.01 | https:'));
  fs.appendFileSync(path.join(dir,'llms.txt'),'\nhttps://www.perfumeregistry.com/brand/stale-hub\n');fs.appendFileSync(path.join(dir,'.well-known/ai-catalog.json'),' ');
  const errors=aiParity(dir,inventory,require('../lib/seo-presentation.cjs').loadData()).errors;
  for(const expected of ['count mismatch','row mismatch','mirrors differ','stale resource'])assert.ok(errors.some(e=>e.includes(expected)),expected);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('Cycle39 explicit crawler permission and generated retrieval guidance remain factual and synchronized',()=>{
 const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'../..');
 const robots=fs.readFileSync(path.join(root,'robots.txt'),'utf8');
 for(const agent of ['Googlebot','Bingbot','OAI-SearchBot','ChatGPT-User','PerplexityBot','ClaudeBot'])assert.ok(robots.includes('User-agent: '+agent+'\n'));
 assert.ok(!/^Disallow:\s*\S/m.test(robots));
 for(const map of ['sitemap.xml','sitemap-es.xml'])assert.ok(robots.includes('Sitemap: '+origin+'/'+map));
 const section=require('../lib/llms-discovery.cjs').section(require('../../products.json').length);
 for(const file of ['llms.txt','llms-full.txt'])assert.ok(fs.readFileSync(path.join(root,file),'utf8').includes(section),file);
 for(const resource of ['/feed.xml','/feed-es.xml','/fragrance-price-index','/guides'])assert.ok(section.includes(origin+resource));
});
test('Cycle39 local Worker discovery GET/HEAD bypasses SPA for browsers and named crawlers; apex remains hostname-only',async()=>{
 const fs=require('node:fs'),path=require('node:path'),w=require('../audit-route-rendering.cjs').createWorker();
 try{for(const file of ['robots.txt','llms.txt','llms-full.txt']){
  const expected=fs.readFileSync(path.resolve(__dirname,'../../public',file),'utf8');
  for(const agent of ['Mozilla/5.0','Googlebot','Bingbot','OAI-SearchBot','ChatGPT-User','PerplexityBot','ClaudeBot']){
   const response=await w.dispatchFetch(origin+'/'+file,{headers:{'User-Agent':agent},redirect:'manual'});
   assert.equal(response.status,200);assert.match(response.headers.get('content-type'),/^text\/plain; charset=utf-8$/);assert.equal(await response.text(),expected);
  }
  const head=await w.dispatchFetch(origin+'/'+file,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
  const post=await w.dispatchFetch(origin+'/'+file,{method:'POST'});assert.equal(post.status,405);
  const apex=await w.dispatchFetch('https://perfumeregistry.com/'+file+'?source=test',{redirect:'manual'});assert.equal(apex.status,301);assert.equal(apex.headers.get('location'),origin+'/'+file+'?source=test');
 }}finally{await w.dispose();}
});
