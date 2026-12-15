'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),{JSDOM}=require(path.join(root,'scripts/node_modules/jsdom')),rows=require('../../scripts/lib/approved-guide-batches.cjs').pairs(),base='https://www.perfumeregistry.com',sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function main(){
 const baseline=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),report={scope:'Local production Worker and built assets; not live deployment',approvedPairs:rows.length,skipped:[],errors:[],counts:{},preservation:{},routesChecked:0,internalTargetsChecked:0},allPaths=new Set(rows.flatMap(r=>[r.en,r.es]));
 for(const file of ['sitemap.xml','sitemap-es.xml']){
  const entries=require('../../scripts/lib/sitemap-urlset.cjs').entries(fs.readFileSync(path.join(root,file),'utf8'),{serialize:false}).map(e=>e.location),old=new Set(baseline.sitemaps[file]),now=new Set(entries),lang=file==='sitemap.xml'?'en':'es';
  assert.equal(now.size,entries.length);assert.deepEqual([...old].filter(u=>!now.has(u)),[]);
  assert.deepEqual(entries.filter(u=>!old.has(u)).sort(),rows.map(r=>base+r[lang]).sort());
  const xml=fs.readFileSync(path.join(root,file),'utf8'),blocks=xml.match(/<url>[\s\S]*?<\/url>/g);
  for(const r of rows){const block=blocks.find(b=>b.includes('<loc>'+base+r[lang]+'</loc>')),dom=new JSDOM('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+block+'</urlset>',{contentType:'application/xml'});try{
   const links=[...dom.window.document.getElementsByTagNameNS('http://www.w3.org/1999/xhtml','link')];assert.equal(links.length,3);
   for(const [l,p]of [['en',r.en],['es',r.es],['x-default',r.en]])assert.equal(links.find(a=>a.getAttribute('hreflang')===l)?.getAttribute('href'),base+p);
  }finally{dom.window.close();}}
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'public/assets/sitemap-manifest.json'))),shipped=manifest.shards.filter(s=>s.language===lang).flatMap(s=>require('../../scripts/lib/sitemap-urlset.cjs').entries(fs.readFileSync(path.join(root,'public',s.file),'utf8'),{serialize:false}).map(e=>e.location));
  assert.equal(new Set(shipped).size,shipped.length);assert.deepEqual(shipped.sort(),entries.slice().sort(),'Shipped shard coverage');
  report.counts[lang]={before:old.size,after:now.size,added:83,guidesBefore:[...old].filter(u=>/\/(?:guides|es\/guias)\//.test(new URL(u).pathname)).length,guidesAfter:entries.filter(u=>/\/(?:guides|es\/guias)\//.test(new URL(u).pathname)).length};
 }
 let preserved=0;for(const [file,hash]of Object.entries(baseline.files)){if(file.endsWith('/index.html'))continue;assert.equal(sha(fs.readFileSync(path.join(root,file))),hash,'Existing article changed '+file);preserved++;}report.preservation.existingArticlesByteIdentical=preserved;
 for(const lang of ['en','es']){const html=fs.readFileSync(path.join(root,'public/guide-content'+(lang==='es'?'-es':'')+'/index.html'),'utf8');const d=new JSDOM(html);try{for(const r of rows)assert.equal([...d.window.document.querySelectorAll('a')].filter(a=>a.getAttribute('href')===r[lang]).length,1,'Hub URL once '+r[lang]);}finally{d.window.close();}}
 const worker=require('../../scripts/audit-route-rendering.cjs').createWorker(),links=new Set();
 try{
  for(const r of rows)for(const lang of ['en','es']){
   const url=base+r[lang],response=await worker.dispatchFetch(url,{redirect:'manual'});assert.equal(response.status,200,url);assert.equal(response.headers.get('location'),null);assert.ok(!/noindex/i.test(response.headers.get('x-robots-tag')||''));
   const html=await response.text(),dom=new JSDOM(html,{url});try{const d=dom.window.document;assert.equal(d.documentElement.lang,lang);assert.equal(d.querySelectorAll('h1').length,1);assert.equal(d.querySelectorAll('link[rel=canonical]').length,1);assert.equal(d.querySelector('link[rel=canonical]').href,url);assert.ok(d.querySelector('[data-guide-slug]'));assert.ok(!/noindex/i.test(d.querySelector('meta[name=robots]')?.content||''));assert.equal(d.querySelector('h1').textContent,r[lang==='en'?'titleEn':'titleEs']);
    for(const [l,p]of [['en',r.en],['es',r.es],...(r.batch==='cycle138'?[['x-default',r.en]]:[])])assert.equal(d.querySelector('link[hreflang="'+l+'"]')?.href,base+p,url+' alternate '+l);
    for(const a of d.querySelectorAll('a[href]')){const u=new URL(a.href);if(u.origin===base&&!u.hash&&!u.search)links.add(u.href);}
   }finally{dom.window.close();}
   const head=await worker.dispatchFetch(url,{method:'HEAD',redirect:'manual'});assert.equal(head.status,200,url+' HEAD');assert.equal(await head.text(),'');report.routesChecked++;
  }
  for(const hub of ['/guides','/es/guias']){const r=await worker.dispatchFetch(base+hub,{redirect:'manual'});assert.equal(r.status,200);const html=await r.text();for(const p of allPaths)if(p.startsWith('/es/')===hub.startsWith('/es/'))assert.ok(html.includes('href="'+p+'"'),hub+' missing '+p);}
  for(const url of links){const r=await worker.dispatchFetch(url,{redirect:'manual'});assert.equal(r.status,200,'Internal target '+url);assert.equal(r.headers.get('location'),null);await r.arrayBuffer();report.internalTargetsChecked++;}
 }finally{await worker.dispose();}
 report.passed=true;fs.writeFileSync(path.join(__dirname,'verification.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
