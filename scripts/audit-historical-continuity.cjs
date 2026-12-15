'use strict';
// Local inventory audit. Unknown paths are negative controls, never soft 200s.
const fs=require('node:fs'),base='https://www.perfumeregistry.com';
async function audit(){
 const report={scope:'Repository recorded URLs only; local Worker and clean build assets',sitemaps:{},guideCounts:{},checked:0,statuses:{},errors:[],samples:[]};
 const save=()=>fs.writeFileSync('../continuity.json',JSON.stringify(report,null,2)+'\n');
 const entries=new Map();
 for(const [file,lang]of [['sitemap.xml','en'],['sitemap-es.xml','es']]){
  const manifest=JSON.parse(fs.readFileSync('public/assets/sitemap-manifest.json')),xml=manifest.shards.filter(r=>r.language===lang).map(r=>fs.readFileSync('public/'+r.file,'utf8')).join('\n'),rows=[...xml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/g)];report.sitemaps[lang]=rows.length;report.guideCounts[lang]=0;
  for(const [,body]of rows){const url=body.match(/<loc>([^<]+)<\/loc>/)?.[1],alts=Object.fromEntries([...body.matchAll(/hreflang="([^"]+)"\s+href="([^"]+)"/g)].map(m=>[m[1],m[2]]));if(entries.has(url))report.errors.push({url,error:'Duplicate sitemap URL'});entries.set(url,alts);if(/\/(guides|guias)\//.test(url))report.guideCounts[lang]++;}
 }
 for(const [url,alts]of entries)for(const lang of ['en','es','x-default']){if(!alts[lang]||!entries.has(alts[lang]))report.errors.push({url,error:'Missing sitemap alternate '+lang,target:alts[lang]});else if(lang!=='x-default'&&JSON.stringify(entries.get(alts[lang]))!==JSON.stringify(alts))report.errors.push({url,error:'Nonreciprocal sitemap alternates',target:alts[lang]});}
 const prior=process.env.CONTINUITY_RESUME_PREFIX?JSON.parse(fs.readFileSync(process.env.CONTINUITY_RESUME_PREFIX)):null;
 const verified=new Set(prior?[...entries.keys()].slice(0,prior.checked):[]);if(prior){if(prior.errors.length)throw Error('Cannot reuse failed prefix');report.checked=prior.checked;report.statuses=prior.statuses;report.reusedPrefixCanonicalChecks=prior.checked;}report.reusedVerifiedTargets=0;
 const w=require('./audit-route-rendering.cjs').createWorker();
 async function check(url,canonical=false){try{let target=url,seen=new Set(),steps=[];for(let hop=0;hop<8;hop++){if(!canonical&&verified.has(target)){report.reusedVerifiedTargets++;return steps;}if(seen.has(target))throw Error('Redirect loop');seen.add(target);const r=await w.dispatchFetch(target,{method:canonical?'GET':'HEAD',redirect:'manual'});report.statuses[r.status]=(report.statuses[r.status]||0)+1;const html=await r.text();steps.push({url:target,status:r.status,location:r.headers.get('location'),robots:r.headers.get('x-robots-tag')});if([301,302,307,308].includes(r.status)){target=new URL(r.headers.get('location'),target).href;if(!target.startsWith(base+'/'))throw Error('External redirect');continue;}if(r.status!==200)throw Error('Unexpected status '+r.status);if(canonical){if(steps.length!==1)throw Error('Sitemap contains redirect');const canonicalURL=html.match(/<link\b(?=[^>]*rel=["']canonical["'])[^>]*href=["']([^"']+)/i)?.[1];if(canonicalURL!==url)throw Error('Wrong canonical '+canonicalURL);for(const [lang,href]of Object.entries(entries.get(url))){const tags=html.match(/<link\b[^>]*>/gi)||[];if(!tags.some(t=>t.includes('hreflang="'+lang+'"')&&t.includes('href="'+href+'"')))throw Error('Missing raw alternate '+lang);}}if(canonical)verified.add(url);return steps;}throw Error('Redirect limit');}catch(e){report.errors.push({url,error:e.message});}finally{report.checked++;if(report.checked%2000===0){save();console.log('Checked',report.checked,'errors',report.errors.length);}}}
 try{
 async function batch(urls,canonical=false){for(let i=0;i<urls.length;i+=8)await Promise.all(urls.slice(i,i+8).map(url=>check(url,canonical)));}
 const shard=url=>{const token=new URL(url).pathname.match(/^\/(?:products|es\/productos)\/([^/]+)$/)?.[1];if(!token)return -1;let h=0;for(const c of token)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return h%256;};
 await batch([...entries.keys()].filter(u=>!verified.has(u)).sort((a,b)=>shard(a)-shard(b)),true);
 const registry=JSON.parse(fs.readFileSync('public/assets/historical-public-routes.json'));
 await batch(Object.keys(registry).map(p=>base+p));
 const aliases=JSON.parse(fs.readFileSync('public/assets/product-url-aliases.json')),products=require('../products.json');
 const tokens=new Set([...products.map(p=>p.slug),...products.map(p=>String(p.id)),...Object.keys(aliases.aliases),...Object.keys(aliases.ambiguous||{}),...Object.keys(aliases.archives||{})]);
 await batch([...tokens].flatMap(token=>['/products/','/es/productos/','/es/products/'].map(prefix=>base+prefix+token)));
 // Active German and French duplicates must reach a real exact product.
 await batch(products.flatMap(p=>['de','fr'].map(lang=>base+'/'+lang+'/products/'+p.slug)));
 const bare=[...entries.keys()].map(url=>new URL(url).pathname).filter(p=>/^\/es\/(guias|productos|marca)\//.test(p)).map(p=>base+p.slice(3));await batch(bare);report.bareAliasesChecked=bare.length;
 }finally{await w.dispose();save();}
 report.passed=report.errors.length===0;save();return report;
}
module.exports={audit};if(require.main===module)audit().then(r=>{console.log(JSON.stringify({checked:r.checked,sitemaps:r.sitemaps,guideCounts:r.guideCounts,errors:r.errors.length}));if(!r.passed)process.exitCode=1;}).catch(e=>{console.error(e);process.exitCode=1;});
