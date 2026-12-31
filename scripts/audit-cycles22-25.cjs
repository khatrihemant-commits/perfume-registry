'use strict';
const fs=require('node:fs'),path=require('node:path'),parse5=require('parse5');
const origin='https://www.perfumeregistry.com',root=path.resolve(__dirname,'..');
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
const attrs=n=>Object.fromEntries((n.attrs||[]).map(a=>[a.name,a.value]));
function inspect(html,route,inventory,extraSchema){
 const doc=parse5.parse(html),errors=[],schemas=[],anchors=[],navs=[];let visible='';
 function text(n){return n.nodeName==='#text'?n.value:(n.childNodes||[]).map(text).join(' ');}
 function visit(n,hidden=false){const a=attrs(n);hidden=hidden||Object.hasOwn(a,'hidden')||Object.hasOwn(a,'inert')||a['aria-hidden']==='true'||/display\s*:\s*none/i.test(a.style||'');
  if(n.tagName==='script'){if(a.type==='application/ld+json')try{schemas.push(JSON.parse(text(n)));}catch(_){errors.push('Invalid JSON-LD');}return;}
  if(['style','template','noscript'].includes(n.tagName))return;
  if(!hidden&&n.nodeName==='#text')visible+=' '+n.value;
  if(!hidden&&n.tagName==='a')anchors.push({href:a.href,label:norm(text(n))});
  if(!hidden&&n.tagName==='nav'&&/breadcrumb/i.test(a['aria-label']||a.class||''))navs.push(norm(text(n)));
  for(const c of n.childNodes||[])visit(c,hidden);
 }visit(doc);visible=norm(visible);if(extraSchema)schemas.push(extraSchema);
 const counts={breadcrumbs:0,faqs:0,products:0,offers:0};
 function walk(v){if(!v||typeof v!=='object')return;const types=[].concat(v['@type']||[]);
  if(types.some(t=>['Review','AggregateRating'].includes(t))||Object.hasOwn(v,'review')||Object.hasOwn(v,'aggregateRating'))errors.push('Unsupported review/rating');
  if(types.includes('FAQPage'))for(const q of v.mainEntity||[]){counts.faqs++;if(!norm(q.name)||!norm(q.acceptedAnswer?.text)||!visible.includes(norm(q.name))||!visible.includes(norm(q.acceptedAnswer.text)))errors.push('FAQ not visible: '+q.name);}
  if(types.includes('BreadcrumbList')){counts.breadcrumbs++;let last=-1;const nav=navs[0]||'';const items=v.itemListElement||[];
   for(const [i,item]of items.entries()){const label=norm(item.name),url=typeof item.item==='string'?item.item:item.item?.['@id'];
    if(item.position!==i+1)errors.push('Breadcrumb position');
    if(!inventory.has(url))errors.push('Breadcrumb noncanonical target: '+url);
    const offset=nav.indexOf(label,last+1);if(!label||offset<0)errors.push('Breadcrumb not in visible ordered navigation: '+label);else last=offset;
    if(i<items.length-1&&!anchors.some(a=>{try{return new URL(a.href,origin).href===url&&a.label===label;}catch(_){return false;}}))errors.push('Breadcrumb link mismatch: '+label);
   }
   if(items.at(-1)?.item!==origin+route)errors.push('Breadcrumb current page mismatch');
  }
  if(types.includes('Product')){counts.products++;const p=require('../products.json').find(p=>String(p.id)===String(v.sku));errors.push(...require('./audit-catalog-offers.cjs').inspect(v,p));}
  if(types.includes('Offer'))counts.offers++;
  for(const c of Object.values(v))if(Array.isArray(c))c.forEach(walk);else walk(c);
 }schemas.forEach(walk);return {errors,counts};
}
function aiParity(dir,inventory,data){
 const errors=[],catalog=require('../products.json'),full=fs.readFileSync(path.join(dir,'llms-full.txt'),'utf8'),summary=fs.readFileSync(path.join(dir,'llms.txt'),'utf8');
 if(!full.includes('Total products: '+catalog.length+'\n'))errors.push('Full catalog count mismatch');
 const rows=full.split('\n').filter(l=>l.startsWith('- ')&&l.includes(' | https://www.perfumeregistry.com/products/'));
 if(rows.length!==catalog.length)errors.push('Full catalog row count mismatch');
 const seen=new Set();for(const row of rows){const match=row.match(/\| \$([\d.]+) \| (https:\/\/[^ ]+) \| (https:\/\/[^ ]+)$/);if(!match){errors.push('Malformed full catalog row');continue;}const [,price,en,es]=match,p=catalog.find(p=>origin+'/products/'+p.slug===en);if(!p||seen.has(en)||es!==origin+'/es/productos/'+p.slug||Number(price)!==require('../assets/catalog-policy.js').retailPrice(p.price))errors.push('Catalog row mismatch: '+en);seen.add(en);}
 const manifests=['ai-catalog.json','.well-known/ai-catalog.json','.well-known/ard.json'];
 if(fs.readFileSync(path.join(dir,manifests[0]),'utf8')!==fs.readFileSync(path.join(dir,manifests[1]),'utf8'))errors.push('AI catalog mirrors differ');
 const resources=new Set(['/feed.xml','/feed-es.xml','/guides-feed.xml','/guides-es-feed.xml','/ai','/products.json','/ai-catalog.json','/.well-known/ai-catalog.json','/.well-known/ard.json','/llms.txt','/llms-full.txt','/sitemap.xml','/sitemap-es.xml','/robots.txt','/catalog/page/1','/wishlist','/track-order'].map(p=>origin+p));
 const liveProducts=new Set(catalog.flatMap(p=>[origin+'/products/'+p.slug,origin+'/es/productos/'+p.slug]));
 let links=0;for(const file of ['llms.txt','llms-full.txt',...manifests]){const content=fs.readFileSync(path.join(dir,file),'utf8');for(const m of content.matchAll(/https:\/\/(?:www\.)?perfumeregistry\.com[^\s<>"`|)\]]*/g)){const url=new URL(m[0].replace(/[.,;]+$/,'')).href;links++;if(!inventory.has(url)&&!resources.has(url)&&!liveProducts.has(url))errors.push(file+': stale resource '+url);}}
 for(const text of [summary,full])for(const b of data.brands)for(const p of [b.path,data.routes[b.path]])if(!text.includes(origin+p))errors.push('Missing AI brand hub: '+p);
 return {errors,links,products:catalog.length,fullCatalogRows:rows.length,supportedBrandPairs:data.brands.length,nonindexableUtilityResources:['/wishlist','/track-order'],scope:'Resource URLs may be intentionally noindex; they are not indexable product/brand canonicals.'};
}
async function audit(){
 const dir=path.join(root,'public'),data=require('./lib/seo-presentation.cjs').loadData(),inventory=new Set();
 for(const file of ['sitemap.xml','sitemap-es.xml'])for(const m of fs.readFileSync(path.join(dir,file),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g))inventory.add(m[1]);
 const report={scope:'LOCAL built HTML/schema/link checks only; not live Rich Results, Merchant approval, rankings or AI citations',pages:0,counts:{breadcrumbs:0,faqs:0,products:0,offers:0},errors:[],coverage:{}};
 function check(html,route,schema){const r=inspect(html,route,inventory,schema);report.pages++;for(const k in r.counts)report.counts[k]+=r.counts[k];report.errors.push(...r.errors.map(e=>route+': '+e));}
 for(const folder of ['products','guide-content']){const files=fs.readdirSync(path.join(dir,folder)).filter(f=>f.endsWith('.html'));report.coverage[folder]=files.length;for(const file of files)check(fs.readFileSync(path.join(dir,folder,file),'utf8'),'/'+(folder==='products'?'products':'guides')+'/'+file.slice(0,-5));}
 let records=0;for(const file of fs.readdirSync(path.join(dir,'assets/spanish-seo'))){for(const [key,r]of Object.entries(JSON.parse(fs.readFileSync(path.join(dir,'assets/spanish-seo',file),'utf8')))){if(r.spanishPath!==key||!r.index)continue;records++;check(r.html,'/es'+(key==='/'?'':key),r.schema);}}report.coverage.spanishRecords=records;
 const {createWorker}=require('./audit-route-rendering.cjs'),worker=createWorker();let runtime=0;
 try{const catalog=require('../products.json');const routes=['/','/shop','/guides','/faq','/es','/es/tienda','/es/guias','/es/preguntas-frecuentes',...data.brands.flatMap(b=>[b.path,data.routes[b.path]]),...['mens-cologne','womens-perfume','unisex-fragrances','gift-sets'].flatMap(s=>['/shop/'+s,data.routes['/shop/'+s]]),...Array.from({length:Math.ceil(catalog.length/24)},(_,i)=>'/catalog/page/'+(i+1)),...catalog.slice(0,2).flatMap(p=>['/products/'+p.slug,'/es/productos/'+p.slug])];
 for(const route of routes){const r=await worker.dispatchFetch(origin+route,{redirect:'manual'});if(r.status!==200)report.errors.push(route+': runtime status '+r.status);else check(await r.text(),route);runtime++;}
 }finally{await worker.dispose();}report.coverage.runtimePages=runtime;
 report.pathways={owners:0,bilingualEdges:0};
 const library=require('./generate-citation-guides.cjs').load(),pathways=require('./lib/intent-pathways.cjs');
 for(const slug of new Set(pathways.groups.flat())){const g=library[slug];if(!g||g.editorialWithdrawn){report.errors.push('Missing intent owner '+slug);continue;}report.pathways.owners++;
  const enHTML=fs.readFileSync(path.join(dir,'guide-content',slug+'.html'),'utf8');
  const esHTML=require('./sync-guide-translations.cjs').record(g).html;
  for(const target of pathways.targets(slug)){const en='/guides/'+target,es=data.routes[en];for(const [href,html]of [[en,enHTML],[es,esHTML]]){report.pathways.bilingualEdges++;if(!href||!inventory.has(origin+href)||!html.includes('href="'+href+'"'))report.errors.push('Missing canonical intent link '+slug+' → '+href);}}
 }
 report.ai=aiParity(dir,inventory,data);report.errors.push(...report.ai.errors);report.passed=!report.errors.length;return report;
}
module.exports={inspect,aiParity,audit};
if(require.main===module)audit().then(r=>{if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify({...r,errors:r.errors.slice(0,25)},null,2));if(!r.passed)process.exitCode=1;}).catch(e=>{console.error(e);process.exitCode=1;});
