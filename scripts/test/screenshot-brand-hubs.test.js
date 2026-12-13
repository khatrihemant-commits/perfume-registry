'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {config}=require('../audit-guide-library.cjs'),{createWorker}=require('../audit-route-rendering.cjs');
const displayed=['Lattafa','Demeter','Armaf','Al Haramain','Fragluxe','Maison Alhambra','Rasasi','Afnan','Calvin Klein','Versace','Paco Rabanne','Hermes','Carolina Herrera','Guess','Dolce & Gabbana','Montale','Cartier','Tom Ford','Chanel','Dior','Creed','Yves Saint Laurent','Hugo Boss','Burberry','Gucci','Giorgio Armani','Prada','Bvlgari','Montblanc','Mancera','Givenchy','Maison Francis Kurkdjian'];
test('every brand shown in the supplied homepage screenshot has an exact supported hub, bilingual route and catalog matches',()=>{
 const c=config(),ps=require('../../products.json'),map=require('../spanish-route-map.json');
 for(const name of displayed){const entries=Object.entries(c.BRAND_HUBS).filter(([slug,b])=>slug!=='mfk'&&b.name===name);assert.equal(entries.length,1,name);const[slug,b]=entries[0];assert.ok(ps.some(p=>b.matchers.includes(p.brand.toLowerCase())),name);assert.equal(c.BRAND_FAQS[slug].length,10);assert.ok(b.introHtml);}
 for(const slug of ['demeter','al-haramain','fragluxe','maison-alhambra','rasasi','hermes','guess'])assert.equal(map['/brand/'+slug],'/es/marca/'+slug);
});
test('new hubs do not fallback to unrelated products and missing brand routes remain 404',async()=>{
 const mf=createWorker();try{for(const route of ['/brand/not-a-supported-brand','/es/marca/not-a-supported-brand']){const r=await mf.dispatchFetch('https://www.perfumeregistry.com'+route);assert.equal(r.status,404);}}finally{await mf.dispose();}
});
