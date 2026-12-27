'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{JSDOM}=require('jsdom'),catalog=require('../../products.json'),base='https://www.perfumeregistry.com',read=p=>fs.readFileSync(p,'utf8');
test('Cycle65 historical boundary plus explicitly approved automation exception stay pinned',()=>{
 require('../lib/automation-worker-boundary.cjs').verify(read('_worker.js'));
 const strip=s=>require('../lib/cycle68-worker-boundary.cjs').restore(s).replace(/async function handleRetiredProductURL\([\s\S]*?\n(?=\/\/ --- 1\. INDEXNOW)/,'');assert.equal(crypto.createHash('sha256').update(strip(read('_worker.js'))).digest('hex'),require('../cycle65-worker-boundary.json').outsideHistoricalHandlerSha256);
});
test('growth keeps minimum12, exact owner reuse and strict near-duplicate exclusion',()=>{
 const plan=require('../lib/catalog-scale.cjs').plan(catalog),signature=require('../lib/long-tail-expansion.cjs').signature;assert.ok(plan.growth.pages.length>0);const all=plan.filters,known=new Set();for(const h of plan.growth.pages){assert.ok(h.items.length>=12);const sig=signature(h.items);assert.ok(!known.has(sig));known.add(sig);assert.equal(all.filter(p=>signature(p.items)===sig).length,1);for(const p of h.items)assert.equal(String(p.brand).trim().toLowerCase(),h.intent.brand.toLowerCase());}
});
test('deployed master index and language shards preserve exact source inventory, reciprocal alternates and legacy redirects',async()=>{
 const {parseSitemapXml}=require('../lib/common'),manifest=JSON.parse(read('public/assets/sitemap-manifest.json')),master=read('public/sitemap.xml');assert.match(master,/<sitemapindex/);assert.doesNotThrow(()=>parseSitemapXml(master));const seen=new Set(),pairs=new Map(require('../sitemap-canonical-coverage.cjs').canonicalPairs().flatMap(([en,es])=>[[base+en,[en,es]],[base+es,[en,es]]]));for(const s of manifest.shards){assert.ok(master.includes(base+'/'+s.file));const xml=read('public/'+s.file);assert.doesNotThrow(()=>parseSitemapXml(xml));assert.ok(Buffer.byteLength(xml)<50000000);const nodes=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];assert.equal(nodes.length,s.urls);assert.ok(nodes.length<50000);for(const [,node]of nodes){const loc=node.match(/<loc>([^<]+)<\/loc>/)[1];assert.ok(!seen.has(loc));seen.add(loc);const pair=pairs.get(loc);assert.ok(pair,loc);assert.equal(loc,base+pair[s.language==='en'?0:1]);for(const [lang,target]of [['en',pair[0]],['es',pair[1]],['x-default',pair[0]]])assert.ok(node.includes('hreflang="'+lang+'" href="'+base+target+'"'));}}
 const source=['sitemap.xml','sitemap-es.xml'].flatMap(f=>[...read(f).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])).sort();assert.deepEqual([...seen].sort(),source);assert.equal(seen.size,manifest.total);
 // Two reviewed legacy guide URLs now redirect to their canonical successors;
 // redirects must not appear in a sitemap, but their destinations must.
 const redirects=new Map([[base+'/guides/difference-between-edt-edp-parfum',base+'/guides/edt-vs-edp-vs-parfum'],[base+'/es/guias/diferencias-entre-edt-edp-y-parfum',base+'/es/guias/edt-frente-a-edp-vs-parfum']]);
 const worker=require('../audit-route-rendering.cjs').createWorker();try{for(const u of require('../cycle63-64-legacy-urls.json').urls){if(seen.has(u)){assert.ok(!redirects.has(u),u);continue;}const target=redirects.get(u);assert.ok(target,'Missing legacy URL: '+u);assert.ok(seen.has(target),'Missing canonical destination: '+target);const response=await worker.dispatchFetch(u,{redirect:'manual'});assert.equal(response.status,301,u);assert.equal(response.headers.get('location'),target,u);await response.arrayBuffer();const canonical=await worker.dispatchFetch(target,{redirect:'manual'});assert.equal(canonical.status,200,target);assert.equal(canonical.headers.get('location'),null,target);await canonical.arrayBuffer();}}finally{await worker.dispose();}
 assert.ok(read('public/robots.txt').includes('Sitemap: '+base+'/sitemap.xml'));
});
test('archive, ambiguity, numeric and query-id legacy links are truthful and exact, not substitute offers',async()=>{
 const data=JSON.parse(read('public/assets/product-url-aliases.json')),missing=Object.entries(data.aliases).find(([,id])=>data.archives[id]),ambiguous=Object.keys(data.ambiguous).find(s=>!catalog.some(p=>p.slug===s)),p=catalog[0],worker=require('../audit-route-rendering.cjs').createWorker();
 try{for(const es of [false,true]){const prefix=es?'/es/productos/':'/products/';for(const token of [missing[0],missing[1]]){const r=await worker.dispatchFetch(base+prefix+token,{redirect:'manual'});assert.equal(r.status,301);const target=base+prefix+data.archives[missing[1]];assert.equal(r.headers.get('location'),target);const page=await worker.dispatchFetch(target,{redirect:'manual'});assert.equal(page.status,200);assert.match(page.headers.get('x-robots-tag'),/noindex/);const html=await page.text();assert.match(html,/data-historical-reference/);assert.doesNotMatch(html,/@type.{0,5}Product|Add to Bag|Añadir a la bolsa|"offers"/);assert.ok(html.includes('href="'+target+'"'));}
 const a=await worker.dispatchFetch(base+prefix+ambiguous,{redirect:'manual'});assert.equal(a.status,200);assert.match(await a.text(),/multiple recorded identities|varias identidades/);
 for(const legacy of [es?'/es/product.html':'/product.html',es?'/es/products.html':'/products.html']){const r=await worker.dispatchFetch(base+legacy+'?id='+p.id,{redirect:'manual'});assert.equal(r.status,301);assert.equal(r.headers.get('location'),base+prefix+p.slug);}
 const r=await worker.dispatchFetch(base+prefix.toUpperCase()+p.slug.toUpperCase()+'/',{redirect:'manual'});assert.equal(r.status,301);assert.equal(r.headers.get('location'),base+prefix+p.slug);
 const unknown=await worker.dispatchFetch(base+prefix+'cycle65-no-record-exists',{redirect:'manual'});assert.equal(unknown.status,404);
 }}finally{await worker.dispose();}
});
test('previously published archive canonicals follow the exact returning SKU even after archive registry regeneration',async()=>{
 const {assets,createWorker}=require('../audit-route-rendering.cjs'),p=catalog[0],worker=createWorker(req=>new URL(req.url).pathname==='/assets/product-url-aliases.json'?Response.json({version:1,aliases:{},archives:{},ambiguous:{}}):assets(req));
 try{for(const prefix of ['/products/','/es/productos/','/es/products/']){const r=await worker.dispatchFetch(base+prefix+'archived-sku-'+p.id,{redirect:'manual'});assert.equal(r.status,301);assert.equal(r.headers.get('location'),base+(prefix==='/products/'?prefix:'/es/productos/')+p.slug);}}finally{await worker.dispose();}
});
test('unsafe archive identity data fails closed instead of reaching HTML or redirect targets',async()=>{
 const {assets,createWorker}=require('../audit-route-rendering.cjs'),id='unsafe"id',worker=createWorker(req=>new URL(req.url).pathname==='/assets/product-url-aliases.json'?Response.json({version:1,aliases:{'verified-historical-reference':id},archives:{[id]:'archived-sku-'+id}}):assets(req));
 try{const r=await worker.dispatchFetch(base+'/products/verified-historical-reference',{redirect:'manual'});assert.equal(r.status,503);assert.equal(r.headers.get('location'),null);assert.ok(!(await r.text()).includes(id));}finally{await worker.dispose();}
});
test('legacy language inventory readers follow deployed shards and reject foreign references',()=>{
 const os=require('node:os'),path=require('node:path'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'cycle65-sitemap-reader-')),reader=require('../lib/deployed-sitemap.cjs'),{index}=require('../generate-sitemap-shards.cjs');
 const leaf=url=>'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+url+'</loc></url></urlset>';
 try{fs.writeFileSync(path.join(dir,'sitemap.xml'),index(['sitemap-en-1.xml','sitemap-es-1.xml']));fs.writeFileSync(path.join(dir,'sitemap-es.xml'),index(['sitemap-es-1.xml']));fs.writeFileSync(path.join(dir,'sitemap-en-1.xml'),leaf(base+'/'));fs.writeFileSync(path.join(dir,'sitemap-es-1.xml'),leaf(base+'/es'));
 assert.ok(reader.readLanguage(dir,'en').includes('<loc>'+base+'/</loc>'));assert.ok(!reader.readLanguage(dir,'en').includes('<loc>'+base+'/es</loc>'));assert.ok(reader.readLanguage(dir,'es').includes('<loc>'+base+'/es</loc>'));
 fs.writeFileSync(path.join(dir,'sitemap.xml'),'<sitemapindex><sitemap><loc>https://foreign.example/sitemap-en-1.xml</loc></sitemap></sitemapindex>');assert.throws(()=>reader.readLanguage(dir,'en'),/Unsafe/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('sharding partitions by both URL count and bytes, not total EN/ES count alone',()=>{
 const {partition}=require('../generate-sitemap-shards.cjs');assert.deepEqual(partition(['a','b','c'],2),[['a','b'],['c']]);assert.throws(()=>partition(['x'.repeat(300)],10,200));
});
