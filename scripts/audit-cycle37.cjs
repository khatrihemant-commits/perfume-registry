'use strict';
// Local-only bilingual RSS and Worker audit. No production-origin option.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),base='https://www.perfumeregistry.com',ns='http://base.google.com/ns/1.0';
async function audit(){
 const out=path.join(root,'public'),report={scope:'LOCAL built files and production Worker; not deployed transport or Merchant acceptance',feeds:[],routes:[],passed:false};
 const {parseCSV}=require('./audit-product-feeds.cjs'),rows=parseCSV(fs.readFileSync(path.join(out,'feed-es.csv'),'utf8')),header=rows.shift();
 const spanish=new Map(rows.map(row=>{const r=Object.fromEntries(header.map((k,i)=>[k,row[i]]));return [r.item_id,r];}));
 const catalog=new Map(require('../products.json').map(p=>[String(p.id).trim(),p])),englishIds=new Set(),guideIds={};
 for(const file of ['feed.xml','feed-es.xml','guides-feed.xml','guides-es-feed.xml']){
  const bytes=fs.readFileSync(path.join(out,file)),dom=new JSDOM(bytes.toString(),{contentType:'application/xml'});try{
   const d=dom.window.document;assert.equal(d.documentElement.tagName,'rss');assert.equal(d.documentElement.getAttribute('version'),'2.0');
   const items=[...d.querySelectorAll('channel > item')],ids=new Set(),links=new Set(),es=file.includes('-es'),product=file.startsWith('feed');assert.ok(items.length);
   const sitemap=require('./lib/deployed-sitemap.cjs').readFile(path.join(out,es?'sitemap-es.xml':'sitemap.xml'));
   for(const item of items){const get=key=>product?item.getElementsByTagNameNS(ns,key)[0]?.textContent:item.querySelector(key)?.textContent;
    const id=get(product?'id':'guid'),link=get('link');assert.ok(id?.trim());assert.ok(!ids.has(id),'Duplicate ID '+id);ids.add(id);assert.ok(!links.has(link),'Duplicate URL '+link);links.add(link);
    assert.ok(link.startsWith(base+(es?(product?'/es/productos/':'/es/guias/'):(product?'/products/':'/guides/'))));assert.ok(sitemap.includes('<loc>'+link+'</loc>'),'Not a canonical sitemap URL '+link);
    assert.ok(get('title')?.trim());assert.ok(get('description')?.trim());
    if(product){for(const key of ['image_link','price','availability','brand','condition'])assert.ok(get(key)?.trim());assert.ok(get('title').length<=150);const p=catalog.get(id);assert.ok(p);assert.equal(link,base+(es?'/es/productos/':'/products/')+p.slug);
     if(es){assert.ok(englishIds.has(id));const r=spanish.get(id);assert.ok(r);for(const [xmlKey,csvKey]of [['title','title'],['description','description'],['link','url'],['price','price'],['brand','brand'],['image_link','image_url']])assert.equal(get(xmlKey),xmlKey==='title'?r[csvKey].slice(0,150).trim():r[csvKey],id+' '+xmlKey);}
     else englishIds.add(id);
     const identity=require('./lib/seo-presentation.cjs').createSeoPresentation().identifiers(p);
     assert.equal(get('gtin'),Object.entries(identity).find(([key])=>key.startsWith('gtin'))?.[1]);assert.equal(get('mpn'),identity.mpn);assert.equal(get('identifier_exists'),undefined,'Do not infer identifier nonexistence');
    }else assert.equal(id,link);
   }
   if(product&&es)assert.equal(ids.size,englishIds.size);
   if(!product)guideIds[es?'es':'en']=ids.size;
   report.feeds.push({file,items:items.length,uniqueIds:ids.size,uniqueCanonicalLinks:links.size,language:d.querySelector('channel > language')?.textContent||'English-targeted URLs; no explicit language tag',sha256:crypto.createHash('sha256').update(bytes).digest('hex')});
  }finally{dom.window.close();}
 }
 assert.equal(guideIds.en,guideIds.es);assert.ok(fs.readFileSync(path.join(out,'feed.xml')).equals(fs.readFileSync(path.join(root,'feed.xml'))));
 const {createWorker,assets}=require('./audit-route-rendering.cjs'),w=createWorker();
 try{for(const file of ['feed.xml','feed-es.xml','guides-feed.xml','guides-es-feed.xml']){const url=base+'/'+file,get=await w.dispatchFetch(url,{redirect:'manual'}),head=await w.dispatchFetch(url,{method:'HEAD',redirect:'manual'});assert.equal(get.status,200);assert.equal(head.status,200);const expected=file.startsWith('guides')?'application/rss+xml; charset=utf-8':'application/xml; charset=utf-8';assert.equal(get.headers.get('content-type'),expected);assert.equal(head.headers.get('content-type'),expected);assert.equal(await head.text(),'');assert.ok(Buffer.from(await get.arrayBuffer()).equals(fs.readFileSync(path.join(out,file))));assert.equal((await w.dispatchFetch(url,{method:'POST'})).status,405);report.routes.push({path:'/'+file,get:200,head:200,post:405,type:expected,exactBuildBytes:true});}
 report.staticRoutes=[];for(const file of ['sitemap.xml','sitemap-es.xml','robots.txt']){const get=await w.dispatchFetch(base+'/'+file,{redirect:'manual'}),head=await w.dispatchFetch(base+'/'+file,{method:'HEAD',redirect:'manual'});assert.equal(get.status,200);assert.equal(head.status,200);assert.equal(await head.text(),'');assert.match(get.headers.get('content-type'),file.endsWith('.xml')?/application\/xml/:/text\/plain/);assert.ok(Buffer.from(await get.arrayBuffer()).equals(fs.readFileSync(path.join(out,file))));report.staticRoutes.push({path:'/'+file,get:200,head:200,exactBuildBytes:true});}
 }finally{await w.dispose();}
 const missing=createWorker(req=>new URL(req.url).pathname.endsWith('.xml')?new Response('<html>SPA fallback</html>',{headers:{'content-type':'text/html'}}):assets(req));try{for(const file of ['feed-es.xml','guides-feed.xml','guides-es-feed.xml'])assert.equal((await missing.dispatchFetch(base+'/'+file)).status,503);}finally{await missing.dispose();}
 report.htmlFallbackFailsClosed=true;report.passed=true;return report;
}
module.exports={audit};if(require.main===module)audit().then(r=>{if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify(r,null,2));}).catch(e=>{console.error(e);process.exitCode=1;});
