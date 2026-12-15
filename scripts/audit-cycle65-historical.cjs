'use strict';
// Sequential, explicit release audit. Previously audited canonical targets are
// reused as evidence; redirects are never followed to unverified destinations.
const fs=require('node:fs'),base='https://www.perfumeregistry.com';
async function audit(options={}){
 const baseline=JSON.parse(fs.readFileSync('docs/seo-cycle-65-66-active-verification.json','utf8'));if(baseline.checked!==24114||baseline.errors.length||baseline.statuses['200']!==24114)throw Error('Run the complete baseline GET audit first');
 const known=new Set(options.verifiedCanonicalUrls||require('./cycle63-64-legacy-urls.json').urls),data=JSON.parse(fs.readFileSync('public/assets/product-url-aliases.json')),catalog=require('../products.json'),tokens=[...new Set([...Object.keys(data.aliases),...Object.keys(data.ambiguous||{})])].sort(),ids=[...new Set([...catalog.map(p=>String(p.id)),...Object.keys(data.archives||{})])].sort(),errors=[],statuses={},worker=options.transport?{dispatchFetch:options.transport,dispose:async()=>{}}:require('./audit-route-rendering.cjs').createWorker();let checked=0,targetChecks=0;const failures=[];
 async function verify(path){const url=base+path;try{const r=await worker.dispatchFetch(url,{method:'HEAD',redirect:'manual'});statuses[r.status]=(statuses[r.status]||0)+1;let target=url;if(r.status===301){target=r.headers.get('location');if(!target?.startsWith(base+'/'))throw Error('Foreign redirect');}else if(r.status!==200)throw Error('HTTP '+r.status);await r.arrayBuffer();if(!known.has(target)){const canonical=await worker.dispatchFetch(target,{method:'HEAD',redirect:'manual'});targetChecks++;if(canonical.status!==200)throw Error('Target is not direct200: '+canonical.status);await canonical.arrayBuffer();known.add(target);}}catch(e){failures.push({path,error:e.message});}checked++;if(checked%10000===0)console.error('Historical routes '+checked+'; errors='+failures.length);}
 try{
  for(const token of tokens)for(const prefix of ['/products/','/es/productos/','/es/products/'])for(const variant of [token,token+'/',token.toUpperCase()])await verify(prefix+variant);
  for(const id of ids){for(const prefix of ['/products/','/es/productos/','/es/products/'])await verify(prefix+id);for(const file of ['/product.html','/products.html','/es/product.html','/es/products.html'])await verify(file+'?id='+id);}
  // Known non-PDP route variants; never infer arbitrary private/API paths.
  const routes=JSON.parse(fs.readFileSync('public/assets/historical-public-routes.json'));
  for(const route of Object.keys(routes)){if(route==='/'||!/^\/(?:brand|shop|discover|guides|es)(?:\/|$)/.test(route))continue;await verify(route+'/');await verify(route.toUpperCase());}
  // All additive sitemap destinations not covered by the immutable baseline.
  for(const file of ['sitemap.xml','sitemap-es.xml'])for(const m of fs.readFileSync(file,'utf8').matchAll(/<loc>([^<]+)<\/loc>/g))if(!known.has(m[1]))await verify(new URL(m[1]).pathname);
 }finally{await worker.dispose();}
 return {scope:(options.transport?'Sequential caller-supplied HTTP transport HEAD':'Sequential local Worker HEAD')+', all persisted exact-owner/ambiguous registry slugs, three locale prefixes, slash/case forms, every known numeric ID and four query-id formats; verified canonical evidence reused for targets. Unknown undocumented/unpublished paths are not invented.',baselineCanonicalTargets:24114,registeredHistoricalTokens:tokens.length,knownNumericIds:ids.length,checked,targetChecks,statuses,errors:[...errors,...failures]};
}
module.exports={audit};if(require.main===module)audit().then(result=>{fs.writeFileSync(process.argv[2]||'docs/seo-cycle-65-66-historical-verification.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));if(result.errors.length)process.exitCode=1;}).catch(e=>{console.error(e);process.exitCode=1;});
