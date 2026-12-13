'use strict';
// Local release gate; never claims a live crawl or a Semrush re-crawl.
const fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const base='https://www.perfumeregistry.com',root=path.resolve(__dirname,'..'),schema=require('./lib/cycle58-schema.cjs');
async function audit({exhaustive=false,ownersOnly=false}={}){
 const rows=require('./lib/cycle58-coverage.cjs').rows(require('../products.json')),worker=require('./audit-route-rendering.cjs').createWorker(),errors=[],owners=[],aliases=[],links=new Set(),canonicalPaths=new Set(),sizes=new Map();
 for(const file of ['sitemap.xml','sitemap-es.xml'])for(const m of fs.readFileSync(path.join(root,file),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g))canonicalPaths.add(new URL(m[1]).pathname);
 try{
  for(const row of rows)for(const es of [false,true]){const route=(es?row.es:row.en).split('#')[0];if(owners.some(o=>o.route===route))continue;
   const response=await worker.dispatchFetch(base+route,{redirect:'manual'}),html=await response.text();if(response.status!==200){errors.push(route+': HTTP '+response.status);continue;}
   const dom=new JSDOM(html,{url:base+route});try{const d=dom.window.document,canonical=d.querySelector('link[rel="canonical"]')?.href,alternates=Object.fromEntries([...d.querySelectorAll('link[hreflang]')].map(e=>[e.hreflang,e.href]));
    if(canonical!==base+route)errors.push(route+': canonical');for(const [lang,target]of [['en',row.en],['es',row.es],['x-default',row.en]])if(alternates[lang]!==base+target.split('#')[0])errors.push(route+': hreflang '+lang);
    errors.push(...schema.inspect(schema.htmlSchemas(html)).map(e=>route+': '+e));
    const h1=[...d.querySelectorAll('h1')].map(e=>e.textContent.trim());if(h1.length!==1)errors.push(route+': H1 count '+h1.length);if(d.querySelectorAll('title').length!==1)errors.push(route+': title count');
    const paths=[...d.querySelectorAll('a[href]')].map(a=>new URL(a.href,base+route)).filter(u=>u.origin===base&&!u.hash&&!u.search&&!u.pathname.startsWith('/admin')&&!u.pathname.startsWith('/api/')).map(u=>u.pathname);paths.forEach(p=>links.add(p));
    const assets=[...d.querySelectorAll('script[src],link[rel="stylesheet"][href]')].map(e=>new URL(e.getAttribute('src')||e.getAttribute('href'),base+route)).filter(u=>u.origin===base&&u.pathname.startsWith('/assets/'));
    let bytes=0;for(const a of assets){const file=path.join(root,'public',a.pathname);if(!fs.existsSync(file))errors.push(route+': missing asset '+a.pathname);else bytes+=fs.statSync(file).size;}sizes.set(route,bytes);if(bytes>2100000)errors.push(route+': script/style budget exceeded');
    owners.push({route,status:200,canonical,alternates,title:d.title,h1:h1[0],schemaErrors:0,scriptStyleBytes:bytes});
   }finally{dom.window.close();}
  }
  const w=require('./lib/cycle58-coverage.cjs').context();if(!ownersOnly)for(const slug of Object.keys(w.BRAND_HUBS)){const alias='/es/brand/'+slug,r=await worker.dispatchFetch(base+alias,{method:'HEAD',redirect:'manual'});if(r.status===200)aliases.push({route:alias,status:200});else if(r.status===301){const target=r.headers.get('location'),end=await worker.dispatchFetch(target,{method:'HEAD',redirect:'manual'});if(end.status!==200)errors.push(alias+': chain/dead target '+target+' '+end.status);aliases.push({route:alias,status:301,target,targetStatus:end.status});}else errors.push(alias+': HTTP '+r.status);}
  const targets=ownersOnly?[]:[...new Set([...links,...(exhaustive?canonicalPaths:[])])];let next=0,checked=0;
  await Promise.all(Array.from({length:4},async()=>{while(next<targets.length){const route=targets[next++],r=await worker.dispatchFetch(base+route,{method:'HEAD',redirect:'manual'});if(canonicalPaths.has(route)&&r.status!==200)errors.push(route+': canonical must return200, got '+r.status);if(r.status===301){const dest=r.headers.get('location'),end=await worker.dispatchFetch(dest,{method:'HEAD',redirect:'manual'});if(end.status!==200||new URL(dest).pathname==='/')errors.push(route+': bad redirect '+dest+' '+end.status);}else if(r.status!==200)errors.push(route+': HTTP '+r.status);await r.arrayBuffer();checked++;if(checked%2000===0)console.error('Cycle58 HEAD checked '+checked+'/'+targets.length);}}));
  return {scope:'Local built production Worker; not live HTTP or a Semrush re-crawl',exhaustive,ownersOnly,sitemapCanonicalCount:canonicalPaths.size,headChecked:checked,ownerCount:owners.length,internalLinkTargetCount:links.size,owners,aliases,maxOwnerScriptStyleBytes:Math.max(...sizes.values()),errors};
 }finally{await worker.dispose();}
}
module.exports={audit};if(require.main===module)audit({exhaustive:process.argv.includes('--exhaustive'),ownersOnly:process.argv.includes('--owners-only')}).then(r=>{const file=process.argv.find(a=>a.startsWith('--output='));if(file)fs.writeFileSync(file.slice(9),JSON.stringify(r,null,2));else console.log(JSON.stringify(r,null,2));console.log(JSON.stringify({owners:r.ownerCount,headChecked:r.headChecked,aliases:r.aliases.length,errors:r.errors}));if(r.errors.length)process.exitCode=1;}).catch(e=>{console.error(e);process.exitCode=1;});
