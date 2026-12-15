'use strict';
const fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),origin='https://www.perfumeregistry.com';
const {createWorker}=require('./audit-route-rendering.cjs');
const {createSeoPresentation,loadData}=require('./lib/seo-presentation.cjs');
const catalog=require('../products.json'),guides=require('./generate-citation-guides.cjs').load();
const decode=s=>s.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const text=s=>decode(s.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
async function audit(){
 const report={scope:'LOCAL generated HTML and production Worker; not live HTTP, measured CWV or AI citations',counts:{},errors:[],warnings:[],metadata:{overlongTitles:[],overlongDescriptions:[],duplicateTitles:[],duplicateDescriptions:[]},faq:{questions:0},graph:{},hreflang:{},payload:{}};
 const data=loadData(),seo=createSeoPresentation(data),graph=new Map(),titles=new Map(),descs=new Map(),questions=new Map();
 const inventory=new Set(),pairs=new Map();
 for(const file of ['sitemap.xml','sitemap-es.xml']){
  const xml=require('./lib/deployed-sitemap.cjs').readFile(path.join(root,'public',file));let count=0;
  for(const block of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)){
   const url=block[1].match(/<loc>([^<]+)<\/loc>/)?.[1];if(!url)continue;count++;inventory.add(new URL(url).pathname);
   const links=Object.fromEntries([...block[1].matchAll(/<xhtml:link\b[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"[^>]*\/?>(?:<\/xhtml:link>)?/g)].map(m=>[m[1],m[2]]));pairs.set(url,links);
  }report.counts[file]=count;
 }
 for(const [url,links]of pairs){
  if(url===origin+'/ai'){if(Object.keys(links).length)report.errors.push('AI directory has invented language equivalent');continue;}
  if(!links.en||!links.es||links['x-default']!==links.en)report.errors.push('Incomplete sitemap alternates '+url);
  for(const lang of ['en','es']){const other=pairs.get(links[lang]);if(!other||other.en!==links.en||other.es!==links.es)report.errors.push('Nonreciprocal sitemap alternate '+url+' '+lang);}
 }
 report.hreflang.sitemapUrls=pairs.size;
 const spanishTitles=new Set(),spanishDescriptions=new Set();let records=0;for(const file of fs.readdirSync(path.join(root,'public/assets/spanish-seo'))){const shard=JSON.parse(fs.readFileSync(path.join(root,'public/assets/spanish-seo',file),'utf8'));for(const [key,r]of Object.entries(shard)){if(!r.index||r.spanishPath!==key)continue;records++;if(r.title.length>60||r.description.length>155)report.errors.push('Spanish metadata budget '+key);if(spanishTitles.has(r.title))report.errors.push('Duplicate Spanish title '+key);spanishTitles.add(r.title);if(spanishDescriptions.has(r.description))report.errors.push('Duplicate Spanish description '+key);spanishDescriptions.add(r.description);const es='/es'+(key==='/'?'':key),en=r.englishPath;if(!inventory.has(es)||!inventory.has(en))report.errors.push('Indexable language pair missing from inventory '+en+' '+es);if(!r.title||!r.html||!/[\p{L}]/u.test(text(r.html)))report.errors.push('Empty translation '+es);}}
 report.hreflang.indexableRecords=records;report.metadata.spanishRecordsChecked=records;
 function inspect(route,html,faq=false){
  const title=text(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||''),description=decode(html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]*)"/i)?.[1]||'');
  if(!title||!description)report.errors.push('Missing metadata '+route);
  if(title.length>60)report.metadata.overlongTitles.push({route,title,length:title.length});if(description.length>155)report.metadata.overlongDescriptions.push({route,length:description.length});
  for(const [map,value,key]of [[titles,title,'duplicateTitles'],[descs,description,'duplicateDescriptions']]){if(map.has(value))report.metadata[key].push({first:map.get(value),route});else map.set(value,route);}
  const links=[...html.matchAll(/<a\b[^>]*href="([^"]+)"/gi)].map(m=>decode(m[1])).filter(h=>h.startsWith('/')&&!h.startsWith('//')).map(h=>h.split(/[?#]/)[0]||'/');graph.set(route,new Set(links));
  if(faq){const dom=new JSDOM(html);try{const d=dom.window.document;d.querySelectorAll('script,style,[hidden],[inert],[aria-hidden="true"]').forEach(e=>e.remove());const visible=d.body.textContent.replace(/\s+/g,' ').trim();
   function walk(v){if(!v||typeof v!=='object')return;if([].concat(v['@type']||[]).includes('FAQPage'))for(const q of v.mainEntity||[]){report.faq.questions++;const question=text(q.name||''),answer=text(q.acceptedAnswer?.text||'');if(!visible.includes(question)||!visible.includes(answer))report.errors.push('FAQ not visibly rendered '+route+': '+question);const key=question.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();if(questions.has(key)&&questions.get(key)!==route)report.errors.push('FAQ ownership repeated '+route+' / '+questions.get(key)+': '+question);else questions.set(key,route);}for(const child of Object.values(v))if(Array.isArray(child))child.forEach(walk);else walk(child);}
   for(const script of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi))try{walk(JSON.parse(script[1]));}catch(error){report.errors.push('Invalid JSON-LD '+route+': '+error.message);}
  }finally{dom.window.close();}}
 }
 const noHub=new Map();let images=0,comparisons=0;
 for(const p of catalog){const route='/products/'+p.slug,html=fs.readFileSync(path.join(root,'public/products',p.slug+'.html'),'utf8');inspect(route,html);
  const links=graph.get(route);for(const item of seo.links(p))if(!links.has(item.href.split('#')[0]))report.errors.push('Missing PDP discovery '+route+' '+item.href);
  for(const link of seo.links(p))if(!inventory.has(link.href.split('#')[0]))report.errors.push('Unverified discovery target '+link.href);
  if(!seo.links(p).some(x=>x.href.startsWith('/brand/')))noHub.set(p.brand,(noHub.get(p.brand)||0)+1);
  const image=html.match(/<img\b[^>]*id="pdImage"[^>]*>/)?.[0];if(image){images++;if(!/width="\d+"/.test(image)||!/height="\d+"/.test(image)||!image.includes('alt="')||/alt=""/.test(image))report.errors.push('Missing product image dimensions/alt '+route);const alt=decode(image.match(/alt="([^"]*)"/)?.[1]||'').toLowerCase();for(const key of ['brand','type','size'])if(p[key]&&!alt.includes(String(p[key]).toLowerCase()))report.errors.push('Missing literal image alt '+key+' '+route);}
 }
 for(const [slug,g]of Object.entries(guides)){if(g.editorialWithdrawn)continue;const route='/guides/'+slug,html=fs.readFileSync(path.join(root,'public/guide-content',slug+'.html'),'utf8');inspect(route,html,true);if(html.includes('<table'))comparisons++;const spanishPage=require('./generate-spanish-guide-pages.cjs').page(require('./sync-guide-translations.cjs').record(g));inspect(data.routes[route],spanishPage,true);
  for(const id of g.featuredSkus||[]){const p=catalog.find(p=>String(p.id)===id);if(p&&!graph.get(route).has('/products/'+p.slug))report.errors.push('Guide lacks exact product '+route+' '+id);}
 }
 const worker=createWorker();try{
  for(const route of ['/', '/guides',...data.brands.map(b=>b.path),...data.brands.map(b=>data.routes[b.path]).filter(Boolean),...Array.from({length:Math.ceil(catalog.length/24)},(_,i)=>'/catalog/page/'+(i+1))]){const r=await worker.dispatchFetch(origin+route);if(r.status!==200){report.errors.push('Graph node not 200 '+route);continue;}inspect(route,await r.text(),/^\/(?:brand|es\/marca)\//.test(route));}
  // Runtime PDP/Spanish parity, not just static templates.
  for(const p of [catalog[0],catalog.find(p=>p.brand==='Versace')].filter(Boolean))for(const route of ['/products/'+p.slug,data.routes['/products/'+p.slug]||'/es/productos/'+p.slug]){const r=await worker.dispatchFetch(origin+route),html=await r.text();if(r.status!==200||!html.includes('data-product-discovery'))report.errors.push('Runtime discovery missing '+route);}
 }finally{await worker.dispose();}
 const depth=new Map([['/',0]]),queue=['/'];while(queue.length){const from=queue.shift();for(const to of graph.get(from)||[])if(!depth.has(to)){depth.set(to,depth.get(from)+1);queue.push(to);}}
 const targets=[...data.brands.map(b=>b.path),...Object.keys(guides).filter(s=>!guides[s].editorialWithdrawn).map(s=>'/guides/'+s)];
 for(const [from,links]of graph)if(from.startsWith('/guides/'))for(const to of links)if(to.startsWith('/products/')&&!inventory.has(to))report.errors.push('Stale guide product link '+from+' '+to);
 report.graph={productsWithinThreeClicks:catalog.filter(p=>depth.has('/products/'+p.slug)&&depth.get('/products/'+p.slug)<=3).length,targets:targets.length,orphans:targets.filter(t=>!depth.has(t)),overThreeClicks:targets.filter(t=>depth.has(t)&&depth.get(t)>3),maxDepth:Math.max(...targets.map(t=>depth.get(t)||0)),productsWithoutExistingBrandHub:[...noHub].sort(([a],[b])=>a.localeCompare(b)),uncoveredProducts:[...noHub.values()].reduce((a,b)=>a+b,0)};
 if(report.graph.orphans.length||report.graph.overThreeClicks.length)report.errors.push('Orphan or deep existing hub/guide');
 report.counts={catalogPages:Math.ceil(catalog.length/24),...report.counts,products:catalog.length,guides:Object.values(guides).filter(g=>!g.editorialWithdrawn).length,dimensionedProductImages:images,comparisonGuides:comparisons};
 report.payload={configBytes:fs.statSync(path.join(root,'assets/config.js')).size,productConfigBytes:fs.statSync(path.join(root,'public/assets/config-product.js')).size,viewBytes:fs.statSync(path.join(root,'assets/view.js')).size,staticGuidesWithClientScripts:fs.readdirSync(path.join(root,'public/guide-content')).filter(f=>/<script\b[^>]*src=/i.test(fs.readFileSync(path.join(root,'public/guide-content',f),'utf8'))).length,cwv:'UNMEASURED: INP/CLS require browser/field evidence',cartCheckoutAuth:'Unchanged; mixed client modules are not removed'};
 if(noHub.size)report.warnings.push('Products in '+noHub.size+' brands lack an existing approved brand hub; category + guide discovery is provided, not fabricated brand destinations.');
 for(const [key,items]of Object.entries(report.metadata))if(Array.isArray(items)&&items.length)report.errors.push(key+': '+items.length);
 return {...report,passed:report.errors.length===0};
}
module.exports={audit};if(require.main===module)audit().then(report=>{const file=process.argv[2];if(file)fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...report,graph:{...report.graph,productsWithoutExistingBrandHub:report.graph.productsWithoutExistingBrandHub.length}},null,2));if(!report.passed)process.exitCode=1;}).catch(error=>{console.error(error);process.exitCode=1;});
