'use strict';
const fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),origin='https://www.perfumeregistry.com';
const boilerplate=/\b(?:Shop All|Search products|Open search|Open wishlist|Shopping bag|Skip to content|Shop by Category|Popular Brands|Buying Guides|Customer Service|Shipping & Returns|Privacy Policy|Terms of Service|All rights reserved|Customer Specialist|Current catalog index|Read the exact|Browse all guides|Compare the referenced collections|Catalog status:)\b/i;
function inspectSpanish(html,url){
 const dom=new JSDOM(html),d=dom.window.document,errors=[];
 try{
  if(d.documentElement.lang!=='es')errors.push('Wrong html language');
  const canon=[...d.querySelectorAll('link[rel=canonical]')];if(canon.length!==1||canon[0].href!==new URL(url).origin+new URL(url).pathname)errors.push('Canonical mismatch');
  const alternates=Object.fromEntries([...d.querySelectorAll('link[rel=alternate][hreflang]')].map(e=>[e.hreflang,e.href]));
  if(alternates.es!==canon[0]?.href||!alternates.en||alternates['x-default']!==alternates.en)errors.push('Alternates mismatch');
  const main=d.querySelector('main[data-spanish-ssr]');if(main){const active=d.getElementById('spanishSeoContent')?'spanishSeoContent':'view-product';for(const e of [...main.children])if(e.id!==active)e.remove();}
  d.querySelectorAll('script,style,template,[hidden],[inert],[aria-hidden="true"],[lang="en"]').forEach(e=>e.remove());
  for(const e of [...d.querySelectorAll('[style]')])if(/display\s*:\s*none/.test(e.getAttribute('style')))e.remove();
  const text=d.body.textContent.replace(/\s+/g,' ').trim();const leak=text.match(boilerplate);if(leak)errors.push('English visible boilerplate: '+leak[0]);
  for(const e of d.querySelectorAll('[aria-label],[placeholder]'))for(const a of ['aria-label','placeholder'])if(boilerplate.test(e.getAttribute(a)||''))errors.push('English accessibility label: '+e.getAttribute(a));
  if(boilerplate.test(d.querySelector('meta[name=description]')?.content||''))errors.push('English meta boilerplate');
  for(const a of d.querySelectorAll('header a[href],footer a[href]')){const href=a.getAttribute('href');if(!href?.startsWith('/')||href.startsWith('/es'))continue;if(a.lang!=='en')errors.push('Unlocalized chrome destination: '+href);}
  return errors;
 }finally{dom.window.close();}
}
async function audit(){
 const dir=path.join(root,'public'),data=require('./lib/seo-presentation.cjs').loadData(),library=require('./generate-citation-guides.cjs').load(),routes=require('./spanish-route-map.json'),buyer=require('./lib/buyer-decisions.cjs');
 const report={scope:'LOCAL generated content + Worker language/filter checks; no live impression ranking, warehouse verification or production HTTP',spanish:{records:0,brandPages:0,guidePages:0,otherPages:0},buyers:{owners:0,matrices:0,filterTargets:0},errors:[]},inventory=new Set();
 for(const file of ['sitemap.xml','sitemap-es.xml'])for(const m of fs.readFileSync(path.join(dir,file),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g))inventory.add(m[1]);
 for(const file of fs.readdirSync(path.join(dir,'assets/spanish-seo')))for(const [key,r]of Object.entries(JSON.parse(fs.readFileSync(path.join(dir,'assets/spanish-seo',file),'utf8')))){
  if(!r.index||r.spanishPath!==key)continue;report.spanish.records++;const es=origin+'/es'+(key==='/'?'':key);if(!inventory.has(es)||!inventory.has(origin+r.englishPath))report.errors.push('Missing canonical pair '+es);
  if(!r.title||!r.description||boilerplate.test(r.description))report.errors.push('Spanish metadata leak/missing '+es);
 }
 const worker=require('./audit-route-rendering.cjs').createWorker(),filterURLs=new Set();
 try{
  const guideRoutes=Object.values(library).filter(g=>!g.editorialWithdrawn).map(g=>routes['/guides/'+g.slug]);
  const other=['/es','/es/tienda','/es/guias','/es/preguntas-frecuentes','/es/sobre-nosotros','/es/privacidad','/es/terminos','/es/envios-y-devoluciones',...['mens-cologne','womens-perfume','unisex-fragrances','gift-sets'].map(s=>routes['/shop/'+s]),...require('../products.json').slice(0,3).map(p=>'/es/productos/'+p.slug)];
  for(const route of [...data.brands.map(b=>data.routes[b.path]),...guideRoutes,...other]){
   const r=await worker.dispatchFetch(origin+route,{redirect:'manual'});if(r.status!==200){report.errors.push(route+': HTTP '+r.status);continue;}const html=await r.text();report.errors.push(...inspectSpanish(html,origin+route).map(e=>route+': '+e));
   if(/^\/es\/(?:marca|brand)\//.test(route))report.spanish.brandPages++;else if(route.startsWith('/es/guias/'))report.spanish.guidePages++;else report.spanish.otherPages++;
  }
  for(const group of Object.values(buyer.groups))for(const slug of group.slugs){const g=library[slug];report.buyers.owners++;for(const es of [false,true]){const html=es?require('./sync-guide-translations.cjs').record(g).html:require('./generate-citation-guides.cjs').render(g,require('../products.json'));
   if(!html.includes('data-buyer-decisions')||!html.includes('<caption>'))report.errors.push('Missing decision matrix '+slug);else report.buyers.matrices++;
   for(const l of buyer.filterLinks(slug,es)){filterURLs.add(l.href);if(!html.includes(l.href.replace(/&/g,'&amp;')))report.errors.push('Missing filter CTA '+slug+' '+l.href);}
  }}
  for(const route of filterURLs){const r=await worker.dispatchFetch(origin+route,{redirect:'manual'});const html=await r.text(),dom=new JSDOM(html);try{const d=dom.window.document;if(r.status!==200||!r.headers.get('x-robots-tag')?.includes('noindex')||!d.querySelector('meta[name=robots]')?.content.includes('noindex'))report.errors.push('Filter status/indexability '+route);if(inventory.has(origin+route))report.errors.push('Filter accidentally in sitemap '+route);if(!inventory.has(d.querySelector('link[rel=canonical]')?.href))report.errors.push('Filter canonical absent '+route);if(!d.querySelectorAll('[data-filtered-sku]').length&&!html.includes('No matching listings')&&!html.includes('No hay fichas coincidentes'))report.errors.push('Missing honest empty state '+route);}finally{dom.window.close();}report.buyers.filterTargets++;}
 }finally{await worker.dispose();}
 report.passed=!report.errors.length;return report;
}
module.exports={inspectSpanish,audit};if(require.main===module)audit().then(r=>{if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify(r,null,2));if(!r.passed)process.exitCode=1;}).catch(e=>{console.error(e);process.exitCode=1;});
