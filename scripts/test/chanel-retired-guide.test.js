'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createWorker}=require('../audit-route-rendering.cjs');
test('restored Chanel budget article keeps original English and Spanish URLs',async()=>{
 assert.deepEqual(require('../retired-guide-redirects.json'),Object.fromEntries(require('../data/retired-guide-routes.json').flatMap(r=>[[r.en,r.targetEn],[r.es,r.targetEs]])));
 const mf=createWorker();try{for(const route of ['/guides/best-chanel-fragrances-under-50','/es/guias/fragancias-de-chanel-por-menos-de-50-dolares']){
  for(const method of ['GET','HEAD'])for(const suffix of ['','?srsltid=example-google-tracking']){
   const r=await mf.dispatchFetch('https://www.perfumeregistry.com'+route+suffix,{method,redirect:'manual'});assert.equal(r.status,200);assert.equal(r.headers.get('location'),null);if(!suffix)assert.doesNotMatch(r.headers.get('x-robots-tag')||'',/noindex/);
   const html=await r.text();if(method==='HEAD')assert.equal(html,'');else{assert.ok(html.includes('rel="canonical" href="https://www.perfumeregistry.com'+route+'"'));assert.doesNotMatch(html,/Guide under editorial review|Guía en revisión editorial/);}
  }
 }}finally{await mf.dispose();}
});
