'use strict';
// Final source-owned projection for all Brand Topic Pages. Runs after every
// historical article writer through the answer-first-pilot final stage.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process'),{JSDOM}=require('jsdom');
const {batchSlugs,liveSlugs:allSlugs,allPages,validate,validateLegacy,makeRenderer,data}=require('./lib/brand-template-rewrites.cjs');
const routes=({...require('./spanish-route-map.json'),...require('./data/guide-spanish-routes-extra.json')});
const {inject}=require('./lib/brand-directory.cjs');
const canonicalize=require('./canonicalize-internal-links.cjs');
const headings=require('./normalize-page-headings.cjs');
const identity=require('./normalize-business-identity.cjs');
const BASE='https://www.perfumeregistry.com';
const metaSelectors=[['meta[name="robots"]','content'],['meta[name="description"]','content'],['meta[property="og:title"]','content'],['meta[property="og:description"]','content'],['meta[name="twitter:title"]','content'],['meta[name="twitter:description"]','content']];
function rewritePage(existing,fresh,fallbackBridge='',lang='en',transparency=data.transparency){
 const dom=new JSDOM(existing),fdoc=new JSDOM(fresh);try{
  const d=dom.window.document,f=fdoc.window.document,main=d.querySelector('main'),fmain=f.querySelector('main');
  if(!main||!fmain)throw Error('Missing main content');
  const bridges=[...main.children].filter(n=>n.hasAttribute('data-curated-bridge')).map(n=>n.cloneNode(true));
  main.innerHTML='';
  for(const child of [...fmain.children]){
   if(child.id==='siteBrandDirectory'||child.hasAttribute('data-curated-bridge'))continue;
   main.append(d.importNode(child,true));
  }
  if(!bridges.length&&fallbackBridge){const tpl=d.createElement('template');tpl.innerHTML=fallbackBridge;for(const node of [...tpl.content.children])bridges.push(node);}
  for(const bridge of bridges)main.append(d.importNode(bridge,true));
  const article=main.querySelector('article')||main,notice=d.createElement('p');
  notice.setAttribute('data-editorial-transparency','');notice.textContent=transparency[lang];
  const firstHeading=article.querySelector('h2');if(firstHeading)firstHeading.before(notice);else article.append(notice);
  d.title=f.title;
  for(const [selector,attr] of metaSelectors){
   const from=f.querySelector(selector),to=d.querySelector(selector);
   if(from){if(to)to.setAttribute(attr,from.getAttribute(attr));else{const meta=d.createElement('meta');meta.setAttribute(selector.startsWith('meta[property')?'property':'name',selector.match(/["']([^"']+)["']/)[1]);meta.setAttribute(attr,from.getAttribute(attr));d.head.append(meta);}}
  }
  for(const node of [...d.head.querySelectorAll('script[type="application/ld+json"]')])node.remove();
  for(const node of [...f.head.querySelectorAll('script[type="application/ld+json"]')])d.head.append(d.importNode(node,true));
  return dom.serialize();
 }finally{dom.window.close();fdoc.window.close();}
}
function applySitePipeline(html,slug){
 if(!html.includes('data-guide-slug='))html=html.replace('<article','<article data-guide-slug="'+slug+'" data-audited-guide="'+slug+'"');
 html=inject(html);
 html=canonicalize.html(html);
 html=headings.normalize(html,slug);
 html=identity.normalizeHtml(html);
 return html;
}
function decodeEntities(value){return String(value||'').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');}
function addEmptyAttributes(tag){
 let out='<',i=1,q=null;
 while(i<tag.length){
  const c=tag[i];
  if(q){out+=c;if(c===q)q=null;i++;continue;}
  if(c==='"'||c==="'"){q=c;out+=c;i++;continue;}
  if(/\s/.test(c)){
   out+=c;i++;
   if(i>=tag.length||tag[i]==='>'||tag[i]==='/')continue;
   let j=i;while(j<tag.length&&!/[\s=/>]/.test(tag[j]))j++;
   out+=tag.slice(i,j);i=j;
   let k=i;while(k<tag.length&&/\s/.test(tag[k]))k++;
   if(tag[k]!=='=')out+='=""';
   continue;
  }
  out+=c;i++;
 }
 return out;
}
function recordFromPage(html,base){
 const scripts=[...String(html).matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m=>JSON.parse(m[1]));
 const schema={'@context':'https://schema.org','@graph':scripts.flatMap(v=>v['@graph']||[v])};
 const title=decodeEntities((String(html).match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||base.title||'');
 const description=decodeEntities((String(html).match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i)||[])[1]||'');
 const start=String(html).indexOf('<main'),gt=start>=0?String(html).indexOf('>',start):-1,end=String(html).lastIndexOf('</main>');
 let inner=gt>=0&&end>gt?String(html).slice(gt+1,end):'';
 inner=inner.replace(/<[a-zA-Z][^>]*>/g,addEmptyAttributes);
 return {...base,title,description,html:inner,schema};
}
function escXml(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');}
function updateListings(root){
 const pages=allPages,result={hubPages:0,feedFiles:0,feedItems:0,llmsLinks:0};
 for(const [file,lang,target] of [['public/guide-content/index.html','en',s=>'/guides/'+s],['public/guide-content-es/index.html','es',s=>routes['/guides/'+s]]]){
  const pathName=path.join(root,file);if(!fs.existsSync(pathName))continue;const dom=new JSDOM(fs.readFileSync(pathName,'utf8'));let changed=false;try{
   const d=dom.window.document;
   for(const slug of allSlugs){
    const p=pages[slug],href=target(slug),links=[...d.querySelectorAll('li[data-guide-card] a[href]')].filter(a=>a.getAttribute('href')===href);
    for(const a of links){const card=a.closest('li');a.textContent=p.title[lang];const desc=card.querySelector('p');if(desc)desc.textContent=p.metaDescription[lang];card.setAttribute('data-search',p.title[lang].toLowerCase()+' '+slug);changed=true;}
   }
   if(changed){fs.writeFileSync(pathName,dom.serialize());result.hubPages++;}
  }finally{dom.window.close();}
 }
 const hubDir=path.join(root,'public/hub-content');
 const hubTitles=new Map();for(const slug of allSlugs){const p=pages[slug];hubTitles.set('/guides/'+slug,p.title.en);hubTitles.set(routes['/guides/'+slug],p.title.es);}
 const escHtml=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 if(fs.existsSync(hubDir))for(const name of fs.readdirSync(hubDir).filter(n=>n.endsWith('.html')).sort()){
  const pathName=path.join(hubDir,name),raw=fs.readFileSync(pathName,'utf8');
  let changed=false;const next=raw.replace(/<a\b([^>]*href="([^"]+)"[^>]*)>([\s\S]*?)<\/a>/g,(all,attrs,href)=>{const title=hubTitles.get(href);if(title===undefined)return all;changed=true;return '<a'+attrs+'>'+escHtml(title)+'</a>';});
  if(changed){fs.writeFileSync(pathName,next);result.hubPages++;}
 }
 for(const [file,lang,target] of [['public/guides-feed.xml','en',s=>'/guides/'+s],['public/guides-es-feed.xml','es',s=>routes['/guides/'+s]],['public/guides-es.xml','es',s=>routes['/guides/'+s]]]){
  const pathName=path.join(root,file);if(!fs.existsSync(pathName))continue;let xml=fs.readFileSync(pathName,'utf8'),changed=false;
  for(const slug of allSlugs){const p=pages[slug],url=BASE+target(slug);
   xml=xml.replace(/<item>[\s\S]*?<\/item>/g,item=>{if(!item.includes('<guid isPermaLink="true">'+url+'</guid>')&&!item.includes('<link>'+url+'</link>'))return item;const next=item.replace(/<title>[\s\S]*?<\/title>/,'<title>'+escXml(p.title[lang])+'</title>').replace(/<description>[\s\S]*?<\/description>/,'<description>'+escXml(p.metaDescription[lang])+'</description>');if(next!==item){changed=true;result.feedItems++;}return next;});
  }
  if(changed){fs.writeFileSync(pathName,xml);result.feedFiles++;}
 }
 for(const file of ['public/llms.txt','public/llms-full.txt']){
  const pathName=path.join(root,file);if(!fs.existsSync(pathName))continue;let text=fs.readFileSync(pathName,'utf8'),changed=false;
  for(const slug of allSlugs){const p=pages[slug],url=BASE+'/guides/'+slug,escaped=url.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),re=new RegExp('- \\[[^\\]]*\\]\\('+escaped+'\\)','g');text=text.replace(re,()=>{changed=true;result.llmsLinks++;return '- ['+p.title.en+']('+url+')';});}
  if(changed)fs.writeFileSync(pathName,text);
 }
 return result;
}
const BATCH_SIZE=40;
function rewritePages(root,slugs){
 const renderer=makeRenderer();
 const bridgeFile=path.join(root,'public/assets/curated-bridge.json');
 const bridgeAsset=fs.existsSync(bridgeFile)?JSON.parse(fs.readFileSync(bridgeFile,'utf8')):{};
 const esDir=path.join(root,'public','guide-content-es');
 try{
  for(const slug of slugs){
   const rendered=renderer.renderSlug(slug);
   const existingEn=fs.readFileSync(path.join(root,'public','guide-content',slug+'.html'),'utf8');
   const existingEs=fs.readFileSync(path.join(esDir,slug+'.html'),'utf8');
   const transparency=batchSlugs.includes(slug)?data.transparency:data.legacyTransparency;
   const en=applySitePipeline(rewritePage(existingEn,rendered.en,bridgeAsset.en||'','en',transparency),slug);
   const es=applySitePipeline(rewritePage(existingEs,rendered.es,bridgeAsset.es||'','es',transparency),slug);
   fs.writeFileSync(path.join(root,'public','guide-content',slug+'.html'),en);
   fs.writeFileSync(path.join(esDir,slug+'.html'),es);
  }
 }finally{renderer.close();}
}
function updateShardRecords(root){
 const guideSlugs=new Set(allSlugs),esDir=path.join(root,'public','guide-content-es');
 const guideSlugFor=record=>{const slug=String(record?.englishPath||'').startsWith('/guides/')?record.englishPath.slice('/guides/'.length):null;return slug&&guideSlugs.has(slug)?slug:null;};
 let shards=0,records=0,consolidated=0;
 for(let i=0;i<256;i++){
  const file=path.join(root,'public/assets/spanish-seo',i.toString(16).padStart(2,'0')+'.json');
  const input=fs.readFileSync(file,'utf8'),bucket=JSON.parse(input);let dirty=false;
  const recordsList=Object.values(bucket),pages=new Map();
  for(const current of recordsList){
   const slug=guideSlugFor(current);
   if(slug&&!pages.has(slug))pages.set(slug,fs.readFileSync(path.join(esDir,slug+'.html'),'utf8'));
  }
  for(const current of recordsList){
   const slug=guideSlugFor(current);
   if(slug){Object.assign(current,recordFromPage(pages.get(slug),current));dirty=true;records++;}
   if(typeof current?.html!=='string'||!current.html.includes('data-consolidated-93-95'))continue;
   const html=current.html.replace(/<section data-consolidated-93-95[\s\S]*?<\/section>/g,section=>section.replace(/<a\b([^>]*href="([^"]+)"[^>]*)>[\s\S]*?<\/a>/g,(all,attrs,href)=>{
    const slug=allSlugs.find(s=>routes['/guides/'+s]===href);
    return slug?all.replace(/>[\s\S]*<\/a>$/, '>'+escXml(allPages[slug].title.es)+'</a>'):all;
   }));
   if(html!==current.html){current.html=html;dirty=true;consolidated++;}
  }
  if(dirty){fs.writeFileSync(file,JSON.stringify(bucket)+'\n');shards++;}
 }
 return {shards,records,consolidated};
}
function finalize(root=path.resolve(__dirname,'..')){
 validate();validateLegacy();
 // Each batch runs in its own process so jsdom memory is released between batches.
 const batchSize=Number(process.env.FINALIZE_GUIDE_BATCH_SIZE)||BATCH_SIZE;
 for(let start=0;start<allSlugs.length;start+=batchSize){
  const end=Math.min(allSlugs.length,start+batchSize);
  const result=spawnSync(process.execPath,[__filename,'--batch='+start+':'+end],{cwd:root,stdio:['ignore','ignore','inherit']});
  if(result.status!==0)throw Error('Guide rewrite batch failed: '+start+'-'+end);
 }
 const {shards,records,consolidated}=updateShardRecords(root);
 const listings=updateListings(root);
 return {scope:'Brand Topic Pages and legacy guide templates, generated public projections only',pages:allSlugs.length,spanishShardsUpdated:shards,spanishLookupRecordsUpdated:records,spanishConsolidatedLinksUpdated:consolidated,listings};
}
module.exports={finalize,rewritePage,applySitePipeline,recordFromPage,updateListings};if(require.main===module){
 const batch=process.argv.find(arg=>arg.startsWith('--batch='));
 if(batch){const [start,end]=batch.slice('--batch='.length).split(':').map(Number);rewritePages(path.resolve(__dirname,'..'),allSlugs.slice(start,end));}
 else console.log(JSON.stringify(finalize()));
}
