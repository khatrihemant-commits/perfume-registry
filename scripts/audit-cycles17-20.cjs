'use strict';
const fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),origin='https://www.perfumeregistry.com';
async function audit(){
 const {load}=require('./generate-citation-guides.cjs'),guides=load(),catalog=require('../products.json'),priorities=require('./lib/query-intent.cjs').sections;
 const report={scope:'Local built evidence. GSC/Bing live impression, CTR and conversion data unavailable; owner query priorities only.',analytics:{gsc:'UNAVAILABLE: no supported connector/export',bing:'UNAVAILABLE: no supported connector/export'},guidePages:0,querySections:0,staleYearTitles:[],historicalYearContexts:[],brands:[],errors:[]};
 for(const [slug,g]of Object.entries(guides))for(const lang of ['en','es']){
  const file=path.join(root,'public',lang==='en'?'guide-content':'guide-content-es',slug+'.html');const dom=new JSDOM(fs.readFileSync(file,'utf8'));try{const d=dom.window.document;report.guidePages++;
   if([...d.querySelectorAll('title,h1,meta[name="description"]')].some(n=>/\b202[45]\b/.test(n.content||n.textContent)))report.staleYearTitles.push({slug,lang});
   const expected=priorities.some(s=>s.slugs.includes(slug));if(expected&&!d.querySelector('[data-query-intent]'))report.errors.push('Missing query section '+lang+' '+slug);if(d.querySelector('[data-query-intent]'))report.querySections++;
   d.querySelectorAll('script,style').forEach(x=>x.remove());const text=d.body.textContent.replace(/\s+/g,' ');const matches=text.match(/.{0,45}\b202[45]\b.{0,80}/g)||[];if(matches.length)report.historicalYearContexts.push({slug,lang,contexts:matches});
   if(/Updated March 2025|Actualizado marzo 2025/.test(text))report.errors.push('Duplicate stale embedded update line '+slug+' '+lang);
  }finally{dom.window.close();}
 }
 if(report.staleYearTitles.length)report.errors.push('Stale year title/description');
 const worker=require('./audit-route-rendering.cjs').createWorker();try{
  for(const entry of require('./data/cycle18-brands.json'))for(const es of [false,true]){const route=(es?'/es/marca/':'/brand/')+entry.slug,r=await worker.dispatchFetch(origin+route),html=await r.text(),dom=new JSDOM(html);try{
   const table=dom.window.document.querySelector('[data-brand-catalog-index]'),expected=catalog.filter(p=>p.brand===entry.catalogBrand);report.brands.push({route,status:r.status,expected:expected.length,rows:table?.querySelectorAll('tbody tr').length||0});if(r.status!==200||!table||table.querySelectorAll('tbody tr').length!==expected.length)report.errors.push('Incomplete brand index '+route);
   for(const p of expected)if(!table?.querySelector('a[href="'+(es?'/es/productos/':'/products/')+p.slug+'"]'))report.errors.push('Missing exact brand record '+route+' '+p.id);
  }finally{dom.window.close();}}
 }finally{await worker.dispose();}
 const merchant=require('./audit-catalog-offers.cjs').audit('public');report.merchant={products:merchant.products,withheld:merchant.withheld,errorCount:merchant.errorCount};report.errors.push(...merchant.errors);
 report.indexnow={baselineVersion:2,scope:'Current indexable canonical products/brands/guides only',removedUrls:'excluded',unchangedSkus:'semantic hashes ignore global chrome and observed-offer dates',networkSubmissions:'NOT RUN'};
 report.catalogIdentifiers={mpn:catalog.filter(p=>p.mpn).length,gtin:catalog.filter(p=>['gtin','gtin8','gtin12','gtin13','gtin14'].some(k=>p[k])).length};
 return {...report,passed:!report.errors.length};
}
module.exports={audit};if(require.main===module)audit().then(r=>{if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify({...r,historicalYearContexts:r.historicalYearContexts.length},null,2));if(!r.passed)process.exitCode=1;}).catch(error=>{console.error(error);process.exitCode=1;});
