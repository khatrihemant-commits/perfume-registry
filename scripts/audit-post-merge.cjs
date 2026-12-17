'use strict';
// Read-only verification. Local Worker evidence is never labeled live deployment evidence.
const fs=require('node:fs');
const origin='https://www.perfumeregistry.com',apex='https://perfumeregistry.com';
const agents=['Googlebot','Bingbot','GPTBot','OAI-SearchBot','ChatGPT-User','ClaudeBot','PerplexityBot','Applebot'];
function attrs(tag){return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m=>[m[1].toLowerCase(),m[2]??m[3]??m[4]]));}
function inspectPage(url,response,html){
 const errors=[];if(response.status!==200)errors.push('Expected direct 200, got '+response.status);
 if(response.headers.get('location'))errors.push('Unexpected redirect');
 if(!/text\/html/i.test(response.headers.get('content-type')||''))errors.push('Not HTML');
 if(/\b(?:noindex|none)\b/i.test(response.headers.get('x-robots-tag')||''))errors.push('Header prevents indexing');
 html=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
 const canonical=[...html.matchAll(/<link\b[^>]*>/gi)].map(m=>attrs(m[0])).filter(a=>(a.rel||'').toLowerCase()==='canonical');
 if(canonical.length!==1||canonical[0].href!==url)errors.push('Canonical must occur once and equal self URL');
 for(const m of html.matchAll(/<meta\b[^>]*>/gi)){const a=attrs(m[0]);if(/^(?:robots|googlebot|bingbot)$/i.test(a.name||'')&&/\b(?:noindex|none)\b/i.test(a.content||''))errors.push('HTML prevents indexing');}
 return errors;
}
function robotsAllowed(text,agent,path){
 const groups=[];let group=null;
 for(const raw of text.split(/\r?\n/)){const line=raw.split('#')[0].trim(),i=line.indexOf(':');if(i<0)continue;const key=line.slice(0,i).trim().toLowerCase(),value=line.slice(i+1).trim();
  if(key==='user-agent'){if(!group||group.rules.length){group={agents:[],rules:[]};groups.push(group);}group.agents.push(value.toLowerCase());}
  else if(group&&['allow','disallow'].includes(key)&&value)group.rules.push({allow:key==='allow',path:value});
 }
 const matching=groups.map(g=>({...g,specificity:Math.max(-1,...g.agents.filter(a=>a==='*'||agent.toLowerCase().includes(a)).map(a=>a==='*'?0:a.length))})).filter(g=>g.specificity>=0);
 const best=Math.max(-1,...matching.map(g=>g.specificity));let winner={length:-1,allow:true};
 for(const g of matching.filter(g=>g.specificity===best))for(const rule of g.rules){const escaped=rule.path.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\\\$$/,'$');if(new RegExp('^'+escaped).test(path)){const length=rule.path.replace(/[*$]/g,'').length;if(length>winner.length||length===winner.length&&rule.allow)winner={length,allow:rule.allow};}}
 return winner.allow;
}
async function audit({live=false,full=false,catalog=false,fetcher}={}){
 let worker;const report={scope:live?'LIVE public read-only HTTP; not authenticated bot traffic or Google rendering':'LOCAL production Worker with built assets; not live deployment evidence',coverage:full?'all-sitemap-urls':catalog?'sampled-catalog-canonicals-only':'sampled-canonicals-only',sitemaps:{},urlsChecked:0,robotsAgents:agents,errors:[],unverified:false};
 if(!fetcher){if(live)fetcher=(url,options)=>fetch(url,{...options,signal:AbortSignal.timeout(15000)});else{worker=require('./audit-route-rendering.cjs').createWorker();fetcher=(url,options)=>worker.dispatchFetch(url,options);}}
 const get=(url,method='GET')=>fetcher(url,{method,redirect:'manual',headers:{'User-Agent':'PerfumeRegistry-PostMergeVerification/1.0'}});
 try{
  for(const method of ['GET','HEAD']){const r=await get(apex+'/',method);if(r.status!==301||r.headers.get('location')!==origin+'/')report.errors.push(method+' apex must 301 directly to HTTPS www root');await r.arrayBuffer();}
  const root=await get(origin+'/');report.errors.push(...inspectPage(origin+'/',root,await root.text()).map(e=>'root: '+e));
  const robots=await get(origin+'/robots.txt'),text=await robots.text();if(robots.status!==200||!/text\/plain/i.test(robots.headers.get('content-type')||'')||!/^User-agent:/im.test(text))report.errors.push('robots.txt is unavailable or not plain-text rules');
  let urls=[];
  const sitemapCache=new Map();
  async function collectSitemap(url,ancestors=[]){
   if(ancestors.includes(url)||ancestors.length>6)throw Error('Cyclic/deep sitemap index');
   if(sitemapCache.has(url))return sitemapCache.get(url);
   const parsed=new URL(url);if(parsed.origin!==origin||parsed.search||parsed.hash||!/^\/sitemap(?:-[a-z0-9-]+)?\.xml$/.test(parsed.pathname))throw Error('Unsafe sitemap index location '+url);
   const r=await get(url),xml=await r.text();if(r.status!==200||!/xml/i.test(r.headers.get('content-type')||'')||/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Invalid sitemap response '+url);
   const list=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);if(!list.length)throw Error('Empty sitemap '+url);
   let pages=[];
   if(/<sitemapindex\b/.test(xml)){for(const child of list)pages.push(...await collectSitemap(child,[...ancestors,url]));}
   else if(/<urlset\b/.test(xml)){for(const page of list){const u=new URL(page);if(u.origin!==origin||u.search||u.hash)throw Error('Noncanonical sitemap location '+page);pages.push(page);}}
   else throw Error('Invalid sitemap root '+url);
   sitemapCache.set(url,pages);return pages;
  }
  for(const file of ['sitemap.xml','sitemap-es.xml']){const list=await collectSitemap(origin+'/'+file);report.sitemaps[file]=list.length;urls.push(...list);}
  if(report.errors.length)return {...report,passed:false};
  urls=[...new Set(urls)];report.sitemapUrls=urls.length;
  for(const agent of agents){const blocked=urls.find(url=>!robotsAllowed(text,agent,new URL(url).pathname));if(blocked)report.errors.push(agent+' blocked by robots.txt at '+blocked);}
  const prefixes=catalog?['/products/','/es/productos/']:['/products/','/es/productos/','/guides/','/es/guias/','/brand/','/es/marca/'];
  if(catalog)for(const prefix of prefixes)if(!urls.some(u=>new URL(u).pathname.startsWith(prefix)))report.errors.push('Catalog sitemap lacks '+prefix+' URLs');
  const selected=full?urls:[...new Set([origin+'/',...prefixes.map(prefix=>urls.find(u=>new URL(u).pathname.startsWith(prefix))).filter(Boolean)])];
  let next=0;await Promise.all(Array.from({length:4},async()=>{while(next<selected.length){const url=selected[next++];try{const r=await get(url);report.errors.push(...inspectPage(url,r,await r.text()).map(e=>url+': '+e));report.urlsChecked++;}catch(error){report.unverified=true;report.errors.push(url+': '+error.message);}}}));
  report.zeroNoindexSitemapUrlsVerified=full&&!report.errors.length&&report.urlsChecked===urls.length;
  return {...report,passed:!report.errors.length};
 }catch(error){return {...report,passed:false,unverified:true,errors:[...report.errors,error.message]};}
 finally{if(worker)await worker.dispose();}
}
module.exports={audit,inspectPage,robotsAllowed};
if(require.main===module)audit({live:process.argv.includes('--live'),full:process.argv.includes('--full'),catalog:process.argv.includes('--catalog')}).then(report=>{const out=process.argv.indexOf('--out');if(out>=0)fs.writeFileSync(process.argv[out+1],JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;});
