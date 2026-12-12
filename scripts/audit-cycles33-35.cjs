'use strict';
// Explicit local-only priority audit; no production-fetch option or CI workflow.
const fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),base='https://www.perfumeregistry.com';
const guides=['best-beginner-fragrances-for-men','best-first-perfume-for-teenagers','best-date-night-colognes-men','best-date-night-perfumes-for-women','best-office-colognes-for-men','top-10-office-safe-fragrances','best-winter-colognes-for-men','top-winter-fragrances-for-women','best-niche-unisex-fragrances-2024'];
const brands=['dior','chanel','creed','hermes','cartier','montale','maison-francis-kurkdjian','kilian'];
async function audit(){
 const routes=Object.fromEntries(require('./sitemap-canonical-coverage.cjs').canonicalPairs(root)),worker=require('./audit-route-rendering.cjs').createWorker();
 const report={scope:'LOCAL priority Worker GETs and generated inventory only; not live HTTP, demand ranking or full-sitemap transport evidence',guides:0,brands:0,comparisons:0,errors:[],limitations:[]};
 try{for(const en of [...guides.map(s=>'/guides/'+s),...brands.map(s=>'/brand/'+s)]){
  const es=routes[en];if(!es){report.errors.push('Missing language owner '+en);continue;}
  for(const route of [en,es]){
   const r=await worker.dispatchFetch(base+route,{redirect:'manual'}),html=await r.text(),dom=new JSDOM(html);
   try{const d=dom.window.document,lang=route===en?'en':'es';if(r.status!==200||r.headers.has('location')||!require('./lib/indexnow-fingerprint.cjs').indexable(html,r.headers,base+route))report.errors.push('Transport '+route);
    if(d.documentElement.lang!==lang)report.errors.push('Language '+route);
    const canon=d.querySelectorAll('link[rel=canonical]');if(canon.length!==1||canon[0].href!==base+route)report.errors.push('Canonical '+route);
    for(const [tag,target]of [['en',en],['es',es],['x-default',en]])if(d.querySelector('link[hreflang="'+tag+'"]')?.href!==base+target)report.errors.push('Alternate '+route+' '+tag);
    const main=en.startsWith('/brand/')?(d.querySelector(lang==='en'?'#brandHeroWrap':'.brand-collection-page')):d.querySelector('main');if(!main||main.querySelectorAll('h1').length!==1)report.errors.push('Heading owner '+route);
    if(en.startsWith('/guides/')){report.guides++;const answer=d.querySelector('[data-query-intent]');if(!answer||answer.querySelector('h2')!==main.querySelector('h2'))report.errors.push('Late/missing buyer answer '+route);}
    else{report.brands++;if(!main?.querySelector('p')?.textContent.trim())report.errors.push('Missing brand intro '+route);}
    const tables=d.querySelectorAll('[data-brand-catalog-index] table, [data-catalog-comparison] table, [data-buyer-decisions] table, article table');
    for(const table of tables){report.comparisons++;if(!table.querySelector('caption')||[...table.querySelectorAll('thead th')].some(th=>th.getAttribute('scope')!=='col'))report.errors.push('Table semantics '+route);}
    if(!tables.length)report.errors.push('Missing structured comparison '+route);
   }finally{dom.window.close();}
  }
 }}finally{await worker.dispose();}
 const robots=fs.readFileSync(path.join(root,'robots.txt'),'utf8');
 report.robots={sitemaps:[...robots.matchAll(/^Sitemap:\s*(\S+)/gm)].map(m=>m[1])};
 if(!/^User-agent: \*\s+Allow: \//m.test(robots)||/^Disallow:\s*\S/m.test(robots))report.errors.push('Unexpected public robots restriction');
 if(JSON.stringify(report.robots.sitemaps)!==JSON.stringify([base+'/sitemap.xml',base+'/sitemap-es.xml']))report.errors.push('Robots sitemap discovery');
 report.sitemaps=await require('./audit-sitemap-purity.cjs').audit();report.errors.push(...report.sitemaps.errors);
 report.passed=!report.errors.length;return report;
}
module.exports={audit};if(require.main===module)audit().then(r=>{if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify(r,null,2));if(!r.passed)process.exitCode=1;}).catch(e=>{console.error(e);process.exitCode=1;});
