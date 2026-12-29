'use strict';
// Read-only public checks. These are not authenticated crawler or Google Rich Results tests.
const fs=require('node:fs'),{JSDOM}=require('jsdom');
const {products:merchantProducts,inspect:inspectMerchant}=require('./audit-merchant-schema.cjs');
const origin=process.env.AUDIT_ORIGIN||'https://www.perfumeregistry.com';
async function get(route){const r=await fetch(origin+route,{signal:AbortSignal.timeout(30000),headers:{'Cache-Control':'no-cache'}});if(!r.ok)throw Error(route+': HTTP '+r.status);return r.text();}
const xml=text=>new JSDOM(text,{contentType:'application/xml'}).window.document;
// The deployed sitemap is an index of shards; return every page URL behind it.
async function sitemapUrls(route,depth=0){
 const doc=xml(await get(route)),root=doc.documentElement.localName,locs=[...doc.getElementsByTagName('loc')].map(n=>n.textContent.trim());
 if((root!=='urlset'&&root!=='sitemapindex')||!locs.length)throw Error(route+': missing XML sitemap URLs');
 if(root==='urlset')return locs;
 if(depth>2)throw Error(route+': sitemap index nested too deeply');
 return (await Promise.all(locs.map(loc=>sitemapUrls(new URL(loc).pathname,depth+1)))).flat();
}
(async()=>{
 const results=[];
 try{
  const [listing,full,feed,robots]=await Promise.all(['/catalog/page/1','/llms-full.txt','/feed.xml','/robots.txt'].map(get));
  const [english,spanish]=(await Promise.all(['/sitemap.xml','/sitemap-es.xml'].map(route=>sitemapUrls(route)))).map(urls=>new Set(urls));
  const feedDoc=xml(feed);
  if(!/User-agent: \*/.test(robots))throw Error('Missing wildcard robots group');
  const directory=new JSDOM(listing).window.document;
  const links=[...directory.querySelectorAll('li a[href^="/products/"]')].slice(0,3);
  for(const link of links){
   const en=link.getAttribute('href'),es=en.replace('/products/','/es/productos/'),errors=[];
   const row=link.parentElement.textContent,listed=Number(row.match(/\$([\d.]+)\s*$/)?.[1]);
   for(const route of [en,es]){
    const doc=new JSDOM(await get(route)).window.document;
    const schemas=[...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap(el=>{const x=JSON.parse(el.textContent);return x['@graph']||[x];});
    for(const entity of schemas.flatMap(merchantProducts))for(const error of inspectMerchant(entity).errors)errors.push(route+': '+error);
    const product=schemas.find(x=>x['@type']==='Product'),offer=product?.offers;
    if(!product||!offer)errors.push(route+': missing Product/Offer');
    else{
     if(Number(offer.price)!==listed||offer.priceCurrency!=='USD')errors.push(route+': schema price differs from directory');
     const visible=Number(doc.querySelector('#pdPrice')?.textContent.replace(/[^\d.]/g,''));
     if(visible!==listed)errors.push(route+': initial visible price differs');
     if(!product.image||!product.brand)errors.push(route+': missing image/brand');
    }
    const description=doc.querySelector('#pdDesc')?.textContent||'';
    if(/…|\.\.\.$/.test(description.trim()))errors.push(route+': truncated product description');
    if(route.startsWith('/es/')&&/Check the listed concentration|Performance varies by wearer/.test(description))errors.push(route+': English fallback on Spanish product');
    if(doc.querySelector('link[rel="canonical"]')?.href!==origin+route)errors.push(route+': wrong canonical');
    for(const [lang,path]of [['en',en],['es',es]])if(!doc.querySelector('link[hreflang="'+lang+'"][href="'+origin+path+'"]'))errors.push(route+': missing reciprocal '+lang);
   }
   const item=[...feedDoc.querySelectorAll('item')].find(x=>x.getElementsByTagName('g:link')[0]?.textContent===origin+en);
   if(Number(item?.getElementsByTagName('g:price')[0]?.textContent.split(' ')[0])!==listed)errors.push('Feed price differs');
   if(!full.includes('$'+listed.toFixed(2)+' | '+origin+en+' | '+origin+es))errors.push('Bilingual catalog price/URLs differ');
   if(!english.has(origin+en)||!spanish.has(origin+es))errors.push('Product missing from sitemap');
   results.push({route:en,price:listed,errors});
  }
  if(!links.length)throw Error('Directory has no product links');
 }catch(error){results.push({route:'resources',errors:[error.message]});}
 const report={origin,checkedAt:new Date().toISOString(),scope:'Public read-only raw responses; not authenticated Googlebot, Rich Results or field CWV',results};
 fs.writeFileSync(process.argv[2]||'catalog-consistency-report.json',JSON.stringify(report,null,2));
 for(const result of results)console.log(JSON.stringify(result));
 if(results.some(r=>r.errors.length))process.exitCode=1;
})();
