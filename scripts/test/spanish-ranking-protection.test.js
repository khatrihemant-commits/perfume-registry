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
test('all205 ranked URLs and their canonical destination ranking signatures remain unchanged in the local production Worker',async()=>{const r=await require('../audit-spanish-ranking-protection.cjs').audit();assert.equal(r.protectedPagesChecked,205);assert.deepEqual(r.modifiedProtectedSpanishPages,[]);assert.equal(r.passed,true);});

test('the sole modified Spanish guide is observed outside top20; its new buyer links are valid',async()=>{const {target,block}=require('../improve-nonwinning-spanish-guides.cjs');assert.equal(disposition(target),'REVIEW_ELIGIBLE');assert.equal(p.observedOutsideTop20.find(r=>r.url===target).averagePosition,21.9);const w=require('../audit-route-rendering.cjs').createWorker();try{const response=await w.dispatchFetch(target,{redirect:'manual'});assert.equal(response.status,200);const html=await response.text();assert.ok(html.includes('data-spanish-nonwinner-pathway'));for(const link of ['/es/tienda','/es/envios-y-devoluciones']){const r=await w.dispatchFetch('https://www.perfumeregistry.com'+link,{redirect:'manual'});assert.equal(r.status,200);await r.arrayBuffer();}}finally{await w.dispose();}});
