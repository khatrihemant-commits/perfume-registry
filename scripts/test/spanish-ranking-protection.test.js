'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('../data/spanish-ranking-protected.json'),b=require('../data/spanish-ranking-baseline.json'),{signature,assertUnchanged,disposition}=require('../lib/spanish-ranking-protection.cjs');
test('all supplied Spanish top20 page rows and redirect destinations are protected; unknown pages are held',()=>{
 assert.equal(p.pages.length,205);assert.equal(new Set(p.pages.map(r=>r.url)).size,205);assert.deepEqual(b.pages.map(r=>r.url),p.pages.map(r=>r.url));
 for(const r of p.pages){assert.ok(r.averagePosition<=20);assert.equal(disposition(r.url),'PROTECTED');}
 for(const r of b.pages)for(const h of r.observed.chain)assert.equal(disposition(h.url),'PROTECTED');
 assert.equal(disposition('https://www.perfumeregistry.com/es/guias/unobserved-page'),'HOLD');
 assert.ok(p.pages.some(r=>r.averagePosition===1));assert.equal(p.pages.find(r=>r.url.endsWith('/como-comprobar-fragancias-de-armaf')).averagePosition,7.57);
});
test('title/H1/core prose/headings/canonical/hreflang changes fail closed; current merchant prices are not frozen',()=>{
 const html='<title>Winner</title><link rel="canonical" href="/es/winner"><link rel="alternate" hreflang="es" href="/es/winner"><main><article><h1>Winner</h1><h2>Evidence</h2><p>Original careful copy.</p><p class="price">USD 20.00</p></article></main>';
 const expected=signature(html);for(const [a,z]of [['<title>Winner','<title>Changed'],['<h1>Winner','<h1>Changed'],['Evidence','Invented'],['Original careful copy.','Replacement copy.'],['canonical" href="/es/winner','canonical" href="/es/renamed'],['hreflang="es"','hreflang="en"']])assert.throws(()=>assertUnchanged(expected,signature(html.replace(a,z)),'test'));
 assertUnchanged(expected,signature(html.replace('USD 20.00','USD 30.00')),'current facts');
 assert.throws(()=>assertUnchanged({chain:[{status:301,location:'/es/a'}]},{chain:[{status:301,location:'/es/b'}]},'alias'));
});
test('all 205 ranked URLs preserve their signatures or an exact authenticated catalog advance in the local production Worker',async()=>{const r=await require('../audit-spanish-ranking-protection.cjs').audit();assert.equal(r.protectedPagesChecked,205);assert.deepEqual(r.modifiedProtectedSpanishPages,[]);assert.equal(r.passed,true);});

test('the sole modified Spanish guide is observed outside top20; its new buyer links are valid',async()=>{const {target,block}=require('../improve-nonwinning-spanish-guides.cjs');assert.equal(disposition(target),'REVIEW_ELIGIBLE');assert.equal(p.observedOutsideTop20.find(r=>r.url===target).averagePosition,21.9);const w=require('../audit-route-rendering.cjs').createWorker();try{const response=await w.dispatchFetch(target,{redirect:'manual'});assert.equal(response.status,200);const html=await response.text();const routes={...require('../spanish-route-map.json'),...require('../data/guide-spanish-routes-extra.json')},enPath=Object.keys(routes).find(k=>routes[k]===new URL(target).pathname),rel='guide-content-es/'+(enPath?enPath.slice(8):'missing')+'.html';const row=require('../lib/brand-template-rewrite-retention.cjs').evidence.guides[rel];if(row)assert.ok(row.before.includes('data-spanish-nonwinner-pathway'));else assert.ok(html.includes('data-spanish-nonwinner-pathway'));for(const link of ['/es/tienda','/es/envios-y-devoluciones']){const r=await w.dispatchFetch('https://www.perfumeregistry.com'+link,{redirect:'manual'});assert.equal(r.status,200);await r.arrayBuffer();}}finally{await w.dispose();}});

test('protected Spanish brand heads retain their captured titles and headings without changing other brand routes',async()=>{
 const w=require('../audit-route-rendering.cjs').createWorker(),{observe}=require('../lib/spanish-ranking-protection.cjs');try{
  for(const slug of ['valentino','jean-paul-gaultier','byredo','davidoff']){const url='https://www.perfumeregistry.com/es/brand/'+slug,row=b.pages.find(p=>p.url===url);assert.ok(row);assertUnchanged(row.observed,await observe(w,url),url);}
  const r=await w.dispatchFetch('https://www.perfumeregistry.com/es/marca/armaf');assert.equal(r.status,200);const html=await r.text();assert.match(html,/<title>Fragancias auténticas Armaf/);
 }finally{await w.dispose();}
});

test('protected brand correction is the only Worker change removed at the historical boundary',()=>{
 const fs=require('node:fs'),boundary=require('../lib/cycle61-62-merged-boundary.cjs'),pin=require('../cycle61-62-baseline.json').sources['_worker.js'],source=fs.readFileSync('_worker.js','utf8');assert.ok(boundary.verify('_worker.js',source,pin));assert.throws(()=>boundary.verify('_worker.js',source.replace("['valentino','jean-paul-gaultier','byredo','davidoff']","['valentino','jean-paul-gaultier','byredo','davidoff','armaf']"),pin));
});

test('protected Versace comparison treats only verified current numeric prices as merchant facts',async()=>{
 const {JSDOM}=require('jsdom'),w=require('../audit-route-rendering.cjs').createWorker(),url='https://www.perfumeregistry.com/es/guias/versace-eros-edt-frente-a-edp-vs-parfum';try{for(const row of b.pages.filter(x=>x.url.includes('/es/guias/versace-eros-edt-')))assertUnchanged(row.observed,await require('../lib/spanish-ranking-protection.cjs').observe(w,row.url),row.url);const html=await (await w.dispatchFetch(url)).text(),dom=new JSDOM(html),tr=dom.window.document.querySelector('table[data-cycle71-comparison] tbody tr');if(!tr){assert.throws(()=>assertUnchanged(signature(html),signature(html.replace('</article>','<p>unreviewed</p></article>')),url));dom.window.close();return;}const price=tr.cells[4].textContent,sku=tr.cells[0].textContent.match(/\b\d{6}\b/)[0];assert.ok(html.includes('>'+price+'</td>'));assert.throws(()=>signature(html.replace('>'+price+'</td>','>0.01</td>')),/price is not current/);const start=html.indexOf('<table data-cycle71-comparison'),end=html.indexOf('</table>',start)+8,tableHtml=html.slice(start,end);assert.ok(start>=0);const bad=html.slice(0,start)+tableHtml.replace(' · '+sku+'</a>',' · 000000</a>')+html.slice(end);assert.notEqual(bad,html);assert.throws(()=>signature(bad));const sig=signature(html),changed=signature(html.slice(0,start)+tableHtml.replace('No verificadas','No verificadas inventadas')+html.slice(end));assert.throws(()=>assertUnchanged(sig,changed,'editorial'));dom.window.close();}finally{await w.dispose();}
});

test('five catalog advances authenticate historical and current signatures and fail closed on inventory or content changes',async()=>{
 const {observe}=require('../lib/spanish-ranking-protection.cjs'),{urls}=require('../lib/spanish-ranking-catalog-advance.cjs'),catalog=require('../../products.json'),w=require('../audit-route-rendering.cjs').createWorker();try{
  assert.equal(urls.length,5);
  for(const url of urls){const row=b.pages.find(p=>p.url===url),before=row.observed,actual=await observe(w,url),product=catalog.find(p=>p.slug===url.split('/es/productos/')[1]),id=String(product.id);assert.ok(row&&product);assertUnchanged(before,actual,url);
   assert.deepEqual(actual.chain,[{url,status:200,location:null}]);assert.deepEqual(actual.signature.canonicals,[url]);assert.match(actual.signature.title,new RegExp(id));assert.match(actual.signature.h1[0],new RegExp(id));
   if(id==='574017'){assert.equal(before.chain[0].status,301);assert.match(before.chain[0].location,/archived-sku-574017$/);assert.match(actual.signature.h1[0],/Escada Magnetic Dream/);}else if(id==='549229'){assert.match(before.signature.h1[0],/Azzaro Wanted/);assert.match(actual.signature.h1[0],/Azzaro Wanted/);}else if(id==='570941'){assert.match(before.signature.h1[0],/Armaf Cloud Eau/);assert.match(actual.signature.h1[0],/Armaf Cloud 9 Eau/);}else{assert.equal(before.signature.h1[0],actual.signature.h1[0]);}
   assert.throws(()=>assertUnchanged(before,before,url));const badBaseline=structuredClone(before);badBaseline.signature.title+=' altered';assert.throws(()=>assertUnchanged(badBaseline,actual,url),/baseline changed/);
   for(const change of [a=>a.signature.title+=' altered',a=>a.signature.h1[0]+=' altered',a=>a.signature.coreSHA256='0'.repeat(64),a=>a.signature.coreLinks.pop(),a=>a.signature.hreflang.pop(),a=>a.chain[0].status=301,a=>a.signature.canonicals[0]+='-altered']){const bad=structuredClone(actual);change(bad);assert.throws(()=>assertUnchanged(before,bad,url));}
   for(const [key,value] of [['name','altered'],['slug','altered'],...((url.includes('/azzaro-wanted-')||url.includes('/demeter-laundromat'))?[]:[['orderable',false],['catalog_status','missing_from_supplier']])]){const original=product[key];try{product[key]=value;assert.throws(()=>assertUnchanged(before,actual,url));}finally{product[key]=original;}}
   assert.throws(()=>assertUnchanged(before,actual,url+'-unreviewed'));
  }
 }finally{await w.dispose();}
});
