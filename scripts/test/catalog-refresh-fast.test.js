'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),zlib=require('node:zlib'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),catalog=require('../../products.json'),translations=require('../../assets/spanish-catalog-progress.json'),spanish=require('../lib/catalog-refresh-spanish.cjs'),products=require('../lib/catalog-refresh-products.cjs');
const base='https://www.perfumeregistry.com',sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const record=(id,slug,extra={})=>({englishPath:'/products/'+slug,spanishPath:'/productos/'+slug,index:true,schema:{'@type':'Product',sku:id},...extra});
function fixture(){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'catalog-fast-'));for(const name of ['assets/spanish-seo','public/assets/spanish-seo']){fs.mkdirSync(path.join(dir,name),{recursive:true});for(let i=0;i<256;i++)fs.writeFileSync(path.join(dir,name,i.toString(16).padStart(2,'0')+'.json'),'{}\n');}return dir;}
function set(dir,relative,key,value){const file=path.join(dir,relative,spanish.shard(key)+'.json'),data=JSON.parse(fs.readFileSync(file));data[key]=value;fs.writeFileSync(file,JSON.stringify(data)+'\n');return file;}
function snapshot(dir){return Object.fromEntries(fs.readdirSync(dir,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>{const f=path.join(e.parentPath||e.path,e.name);return [path.relative(dir,f),sha(fs.readFileSync(f))];}));}

test('catalog-only Spanish generator exactly matches every existing source product record and alias',()=>{
 const generated=require('../lib/catalog-spanish-products.cjs').records(catalog,translations);assert.equal(generated.size,catalog.length);let productsSeen=0,aliasesSeen=0;
 for(let i=0;i<256;i++){const file=path.join(root,'assets/spanish-seo',i.toString(16).padStart(2,'0')+'.json'),data=JSON.parse(fs.readFileSync(file));for(const [key,value]of Object.entries(data)){if(key.startsWith('/products/')){assert.equal(JSON.stringify(value),JSON.stringify(generated.get(key)),key);productsSeen++;}else if(key.startsWith('/productos/')){assert.equal(JSON.stringify(value),JSON.stringify(generated.get('/products/'+key.slice('/productos/'.length))),key);aliasesSeen++;}}}
 assert.equal(productsSeen,catalog.length);assert.equal(aliasesSeen,catalog.length);
 const result=spanish.mergeShards(path.join(root,'assets/spanish-seo'),catalog,generated,{write:false});assert.equal(result.changed,0);assert.equal(result.updated,0);assert.equal(result.added,0);
});

test('published Spanish product shards exactly match catalog-backed projections and paired aliases',()=>{
 const generated=require('../lib/catalog-spanish-products.cjs').records(catalog,translations),seen=new Set(),aliases=new Set();
 for(let i=0;i<256;i++){const file=path.join(root,'public/assets/spanish-seo',i.toString(16).padStart(2,'0')+'.json'),shard=JSON.parse(fs.readFileSync(file));for(const [key,value] of Object.entries(shard)){if(key.startsWith('/products/')){assert.deepEqual(value,generated.get(key),'Published product drift: '+key);seen.add(key);}else if(key.startsWith('/productos/')){const en='/products/'+key.slice('/productos/'.length);assert.deepEqual(value,generated.get(en),'Published product alias drift: '+key);aliases.add(en);}}}
 assert.equal(seen.size,catalog.length);assert.deepEqual(aliases,seen);assert.equal(generated.size,seen.size);
 const unavailable=catalog.find(p=>p.catalog_status==='missing_from_supplier'&&p.orderable===false),product=generated.get('/products/'+unavailable.slug);assert.equal(product.schema.offers.availability,'https://schema.org/OutOfStock');assert.match(product.product.availabilityText,/Agotado/);const bad=structuredClone(product);bad.schema.offers.availability='https://schema.org/InStock';assert.notDeepEqual(bad,product);
});

test('Spanish merger preserves historical and editorial bytes and merges source/public independently',()=>{
 const dir=fixture();try{
  const current=[{id:'1',slug:'new'}],generated=new Map([['/products/new',record('1','new',{title:'updated'})]]),editorial='  "/guides/editorial" : { "html" : "A } \\" quote", "index":true }';
  const source='assets/spanish-seo',pub='public/assets/spanish-seo',en='/products/new',es='/productos/new',old='/products/old',oldEs='/productos/old';
  for(const key of [old,oldEs]){set(dir,source,key,record('old','old'));set(dir,pub,key,record('old','old'));}
  const currentFile=set(dir,source,en,record('1','new',{title:'old'}));let raw=fs.readFileSync(currentFile,'utf8');raw=raw.slice(0,-2)+','+editorial+'}\n';fs.writeFileSync(currentFile,raw);
  const publicEditorial='/guides/public-only';set(dir,pub,publicEditorial,{englishPath:publicEditorial,spanishPath:'/guias/public-only',index:true});
  const before=snapshot(dir),planned=spanish.mergeShards(path.join(dir,source),current,generated,{write:false});assert.ok(planned.changed>0);assert.equal(planned.updated,1);assert.equal(planned.added,1);assert.equal(planned.retained,2);assert.deepEqual(snapshot(dir),before);
  const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"><url><loc>'+base+'/es/guias/editorial</loc></url>\n</urlset>\n';fs.writeFileSync(path.join(dir,'sitemap-es.xml'),sitemap);
  const report=spanish.publish(dir,current,generated);assert.equal(report.updated,1);assert.equal(report.added,1);assert.equal(report.public.added,2);assert.equal(report.sitemapAdded,1);
  assert.ok(fs.readFileSync(currentFile,'utf8').includes(editorial));for(const key of [old,oldEs])for(const rel of [source,pub])assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir,rel,spanish.shard(key)+'.json')))[key],record('old','old'));
  assert.ok(JSON.parse(fs.readFileSync(path.join(dir,pub,spanish.shard(publicEditorial)+'.json')))[publicEditorial]);assert.equal(JSON.parse(fs.readFileSync(path.join(dir,source,spanish.shard(publicEditorial)+'.json')))[publicEditorial],undefined);
  for(const key of [en,es])for(const rel of [source,pub])assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir,rel,spanish.shard(key)+'.json')))[key],generated.get(en));
  const after=snapshot(dir);assert.equal(spanish.publish(dir,current,generated).changed,0);assert.deepEqual(snapshot(dir),after);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('Spanish collisions fail before either source/public tree or sitemap is written',()=>{
 const dir=fixture();try{
  const p={id:'1',slug:'new'},en='/products/new',es='/productos/new',generated=new Map([[en,record('1','new')]]),source='assets/spanish-seo',pub='public/assets/spanish-seo';
  set(dir,source,en,record('wrong','new'));set(dir,pub,es,record('1','new'));const xml='<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"><url><loc>'+base+'/</loc></url></urlset>';fs.writeFileSync(path.join(dir,'sitemap-es.xml'),xml);const before=snapshot(dir);
  assert.throws(()=>spanish.publish(dir,[p],generated),/identity collision/);assert.deepEqual(snapshot(dir),before);
  assert.throws(()=>spanish.mergeShards(path.join(dir,source),[p,{...p,slug:'other'}],generated),/Duplicate Spanish product ID/);
  assert.throws(()=>spanish.mergeShards(path.join(dir,source),[p,{...p,id:'2'}],generated),/Duplicate Spanish product key/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('Spanish publication repairs partial public shards and enhances pre-existing new sitemap entries',()=>{
 const dir=fixture();try{const p={id:'1',slug:'new'},en='/products/new',es='/productos/new',generated=new Map([[en,record('1','new')]]),source='assets/spanish-seo',pub='public/assets/spanish-seo';set(dir,source,en,record('1','new'));set(dir,source,es,record('1','new'));const publicFile=path.join(dir,pub,spanish.shard(en)+'.json');fs.unlinkSync(publicFile);const sitemap='<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"><url><loc>'+base+'/es/productos/new</loc><changefreq>weekly</changefreq></url></urlset>';fs.writeFileSync(path.join(dir,'sitemap-es.xml'),sitemap);const report=spanish.publish(dir,[p],generated);assert.equal(report.public.changed,new Set([spanish.shard(en),spanish.shard(es)]).size);assert.equal(report.sitemapAdded,0);assert.equal(report.sitemapEnhanced,1);assert.ok(fs.existsSync(publicFile));assert.deepEqual(JSON.parse(fs.readFileSync(publicFile))[en],generated.get(en));assert.match(fs.readFileSync(path.join(dir,'sitemap-es.xml'),'utf8'),/hreflang="en"/);
 fs.writeFileSync(path.join(dir,source,spanish.shard(es)+'.json'),'{}\n');const enhanced=spanish.publish(dir,[p],generated);assert.deepEqual(enhanced.newSlugs,['new']);assert.equal(enhanced.sitemapEnhanced,0);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('sitemap append preserves old entries and only enhances explicitly new products',()=>{
 const header='<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',old='<url><loc>'+base+'/products/old</loc><lastmod>2020-01-01</lastmod></url>',xml=header+old+'</urlset>',p={id:'1',slug:'new'};
 const result=spanish.sitemap(xml,[p],'en');assert.ok(result.xml.includes(old));assert.equal(result.added,1);for(const lang of ['en','es','x-default'])assert.ok(result.xml.includes('hreflang="'+lang+'"'));assert.equal(spanish.sitemap(result.xml,[p],'en').xml,result.xml);
 const python=header+old+'<url xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><loc>'+base+'/products/new</loc><changefreq>weekly</changefreq></url></urlset>';assert.equal(spanish.sitemap(python,[p],'en').xml,python);const enhanced=spanish.sitemap(python,[p],'en',{enhance:new Set(['new'])});assert.equal(enhanced.added,0);assert.equal(enhanced.enhanced,1);assert.ok(enhanced.xml.includes(old));assert.ok(enhanced.xml.includes('<changefreq>weekly</changefreq>'));assert.equal(spanish.sitemap(enhanced.xml,[p],'en',{enhance:new Set(['new'])}).enhanced,0);
 assert.throws(()=>spanish.sitemap(header+old+old+'</urlset>',[p],'en'),/Duplicate sitemap URL/);
 assert.throws(()=>spanish.sitemap(header+'<url><loc>'+base+'/products/new</loc><xhtml:link rel="alternate" hreflang="es" href="'+base+'/wrong"/></url></urlset>',[p],'en',{enhance:new Set(['new'])}),/Conflicting product alternate/);
});

test('static template remains exact and selective planning includes comparison dependents',()=>{
 const generate=products.template(),{fixHtml}=require('../fix-product-identifiers.js'),{normalizeHtml}=require('../normalize-business-identity.cjs');for(const p of [catalog[0],catalog.find(p=>p.id==='400016'),catalog.at(-1)]){const html=normalizeHtml(fixHtml(generate(p,catalog),p));assert.equal(html,fs.readFileSync(path.join(root,'products',p.slug+'.html'),'utf8'));products.validateHTML(html,p);}
 assert.equal(products.plan(catalog,catalog).selected.length,0);const changed={...catalog[0],price:catalog[0].price+1},next=[changed,...catalog.slice(1)],plan=products.plan(catalog,next),comparison=require('../../assets/pdp-comparison.js');assert.equal(plan.changed.length,1);const dependent=catalog.find(p=>p.id!==changed.id&&comparison.select(p,catalog).related.some(x=>x.id===changed.id));assert.ok(dependent);assert.ok(plan.impacted.some(p=>p.id===dependent.id));assert.ok(plan.selected.some(p=>p.id===dependent.id));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'static-catalog-'));try{const previous=[{...catalog[0]}],current=[{...catalog[0],price:catalog[0].price+1}];const result=products.refresh(previous,current,dir);assert.equal(result.generated,1);assert.ok(fs.existsSync(path.join(dir,'products',current[0].slug+'.html')));assert.equal(products.refresh(current,current,dir).generated,0);}finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('selected static writes refresh changed and comparison-dependent pages without touching unrelated HTML',()=>{
 const first=catalog[0],comparison=require('../../assets/pdp-comparison.js'),dependent=catalog.find(p=>p.id!==first.id&&comparison.select(p,catalog).related.some(x=>x.id===first.id)),unrelated=catalog.find(p=>p.id!==first.id&&p.id!==dependent.id&&p.brand!==first.brand&&p.category!==first.category),current=[first,dependent,unrelated],previous=[{...first,price:first.price+1},dependent,unrelated],dir=fs.mkdtempSync(path.join(os.tmpdir(),'selected-static-'));try{fs.mkdirSync(path.join(dir,'products'));for(const p of current)fs.writeFileSync(path.join(dir,'products',p.slug+'.html'),'sentinel');const plan=products.plan(previous,current,dir);assert.deepEqual(plan.changed.map(p=>p.id),[first.id]);assert.ok(plan.impacted.some(p=>p.id===dependent.id));assert.ok(!plan.selected.some(p=>p.id===unrelated.id));const result=products.refresh(previous,current,dir);assert.equal(result.generated,2);for(const p of [first,dependent]){const html=fs.readFileSync(path.join(dir,'products',p.slug+'.html'),'utf8');assert.notEqual(html,'sentinel');products.validateHTML(html,p);}assert.equal(fs.readFileSync(path.join(dir,'products',unrelated.slug+'.html'),'utf8'),'sentinel');assert.equal(products.refresh(current,current,dir).generated,0);}finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('public product refresh overwrites changed or stale samples with exact deployment markup and leaves unrelated HTML alone',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'public-catalog-')),first=catalog[0],changed=catalog[10],unrelated=catalog[11],last=catalog.at(-1),current=[first,changed,unrelated,last],selection={selected:[changed]},publish=require('../build-catalog-refresh.cjs').publicProducts,audit=require('../audit-catalog-refresh.cjs').staticCoverage;
 try{
  fs.mkdirSync(path.join(dir,'products'),{recursive:true});fs.mkdirSync(path.join(dir,'public/products'),{recursive:true});
  for(const p of current)fs.copyFileSync(path.join(root,'products',p.slug+'.html'),path.join(dir,'products',p.slug+'.html'));
  for(const p of [first,changed,unrelated])fs.writeFileSync(path.join(dir,'public/products',p.slug+'.html'),'sentinel');
  const report=publish(current,selection,dir);assert.deepEqual(report,{checked:3,created:1,updated:2});
  for(const p of [first,changed,last]){const raw=fs.readFileSync(path.join(dir,'products',p.slug+'.html'),'utf8'),html=fs.readFileSync(path.join(dir,'public/products',p.slug+'.html'),'utf8');assert.equal(html,products.publicHtml(raw,p.slug));assert.equal(products.publicHtml(html,p.slug),html);assert.match(html,/site-brand-directory:start/);assert.match(html,/data-cycle77-google-defaults/);assert.doesNotMatch(raw,/site-brand-directory:start|data-cycle77-google-defaults/);products.validateHTML(html,p);}
  assert.equal(fs.readFileSync(path.join(dir,'public/products',unrelated.slug+'.html'),'utf8'),'sentinel');assert.equal(audit(dir,current,{publicSlugs:[changed.slug]}),current.length);
  assert.deepEqual(publish(current,selection,dir),{checked:3,created:0,updated:0});fs.writeFileSync(path.join(dir,'public/products',changed.slug+'.html'),'stale');assert.throws(()=>audit(dir,current,{publicSlugs:[changed.slug]}),/Public static product differs/);assert.deepEqual(publish(current,selection,dir),{checked:3,created:0,updated:1});assert.equal(audit(dir,current,{publicSlugs:[changed.slug]}),current.length);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('catalog sitemap pairs reuse verified source links and fall back rather than guessing missing owners',()=>{
 const coverage=require('../sitemap-canonical-coverage.cjs'),pairs=coverage.catalogPairs(root);const lookup=new Map(pairs);assert.ok(pairs.length>=13870,'Catalog sitemap pairs fell below the recorded baseline');for(const p of catalog)assert.equal(lookup.get('/products/'+p.slug),'/es/productos/'+p.slug);assert.equal(pairs.filter(([en])=>en.startsWith('/products/')).length,catalog.length);assert.equal(lookup.get('/products/'+catalog[0].slug),'/es/productos/'+catalog[0].slug);assert.equal(lookup.get('/discover/scale-index'),'/es/descubrir/scale-index');assert.equal(lookup.get('/guides/compare-fragrance-formats-prices-policies'),'/es/guias/comparar-presentaciones-precios-politicas');
 const dir=fixture();try{const header='<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',tail='</urlset>';fs.writeFileSync(path.join(dir,'sitemap.xml'),header+'<url><loc>'+base+'/products/new</loc></url>'+tail);fs.writeFileSync(path.join(dir,'sitemap-es.xml'),header+'<url><loc>'+base+'/es/productos/new</loc></url>'+tail);assert.equal(coverage.catalogPairs(dir),null);const key='/products/new';set(dir,'assets/spanish-seo',key,record('1','new'));set(dir,'assets/spanish-seo','/productos/new',record('1','new'));assert.deepEqual(coverage.catalogPairs(dir),[['/fragrance-price-index','/es/indice-precios-perfumes'],['/products/new','/es/productos/new']].sort(([a],[b])=>a.localeCompare(b)));fs.writeFileSync(path.join(dir,'sitemap.xml'),header+'<url><loc>'+base+'/products/new</loc><xhtml:link rel="alternate" hreflang="en" href="'+base+'/products/wrong"/></url>'+tail);assert.throws(()=>coverage.catalogPairs(dir),/Conflicting source sitemap canonical/);}finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('Spanish inventory invalidates changed shards and lazy buckets only write touched data',()=>{
 const dir=fixture(),relative='public/assets/spanish-seo',key='/products/inventory',value=record('i','inventory');try{
  const file=set(dir,relative,key,value),inventory=require('../lib/spanish-seo-inventory.cjs'),first=inventory.inventory(dir,relative);assert.ok(first.keys.has(key));assert.ok(first.targets.has('/es/productos/inventory'));const second=inventory.inventory(dir,relative);assert.equal(first.records.find(r=>r.key===key),second.records.find(r=>r.key===key));
  const next={...value,spanishPath:'/productos/changed'};fs.writeFileSync(file,JSON.stringify({[key]:next})+'\n');assert.ok(inventory.inventory(dir,relative).targets.has('/es/productos/changed'));assert.ok(!inventory.inventory(dir,relative).targets.has('/es/productos/inventory'));
  const buckets=inventory.buckets(path.join(dir,relative));assert.equal(buckets.get(key).schema.sku,'i');const before=snapshot(dir);assert.equal(buckets.write(),0);assert.deepEqual(snapshot(dir),before);buckets.get(key).title='updated';buckets.touch(key);assert.equal(buckets.write(),1);assert.equal(buckets.write(),0);assert.notEqual(sha(fs.readFileSync(file)),before[path.relative(dir,file)]);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('feed audit independently rejects wrong catalog price, stock and missing eligible IDs',()=>{
 const p={id:'00123',slug:'fixture',name:'Fixture',brand:'Brand',price:36.99,image:'https://images.example.com/real.jpg'},rows=require('../generate-openai-feed.cjs').rowsFor([p]).rows,csv=Buffer.from(require('../generate-openai-feed.cjs').serialize(rows)),gzip=zlib.gzipSync(csv),xml=Buffer.from('<?xml version="1.0"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Fixture</title><link>https://www.perfumeregistry.com/</link><description>Fixture</description>'+require('../sync-feed-prices.cjs').item(p)+'</channel></rss>'),audit=require('../audit-product-feeds.cjs').inspectBuffers;
 assert.equal(audit({xml,csv,gzip,catalog:[p]}).products,1);assert.throws(()=>audit({xml,csv,gzip,catalog:[{...p,price:40}]}),/catalog price differs/);assert.throws(()=>audit({xml,csv,gzip,catalog:[{...p,availability:'out_of_stock'}]}),/catalog availability differs/);assert.throws(()=>audit({xml,csv,gzip,catalog:[p,{...p,id:'2',slug:'missing'}]}),/Eligible catalog IDs missing/);
});

test('Spanish cache checker validates names/numbers and skips model loading when complete',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'spanish-cache-'));try{const p={id:'1',name:'Brand Scent',brand:'Brand',desc:'Brand Scent launched in 2025.'},catalog=path.join(dir,'products.json'),cache=path.join(dir,'cache.json'),overrides=path.join(dir,'overrides.json'),output=path.join(dir,'output');fs.writeFileSync(catalog,JSON.stringify([p]));fs.writeFileSync(overrides,'{}');fs.writeFileSync(cache,JSON.stringify({complete:true,products:{'1':{source_hash:sha(p.desc),description:'Brand Scent salió en 2025.'}},skipped:[]}));const run=()=>spawnSync('python3',[path.join(root,'scripts/check-spanish-catalog-cache.py'),'--catalog',catalog,'--output',cache,'--overrides',overrides,'--github-output',output,'--apply'],{cwd:root,encoding:'utf8'});let r=run();assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/"complete": true/);assert.equal(fs.readFileSync(output,'utf8'),'needs_translation=false\n');fs.writeFileSync(cache,'{}');fs.writeFileSync(output,'');r=run();assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/"pending": \[\s*"1"/);assert.equal(fs.readFileSync(output,'utf8'),'needs_translation=true\n');assert.equal(fs.readFileSync(cache,'utf8'),'{}');fs.writeFileSync(overrides,JSON.stringify({[sha(p.desc)]:'Brand Scent salió en 2025.'}));r=run();assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(fs.readFileSync(cache)).complete,true);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
