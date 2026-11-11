'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom'),fs=require('node:fs'),path=require('node:path');
const {createWorker}=require('../audit-route-rendering.cjs'),{config}=require('../audit-guide-library.cjs'),{brands}=require('../lib/brand-directory.cjs');
const products=require('../../products.json'),root=path.resolve(__dirname,'../..');
const canonical=slug=>({'montblanc':'mont-blanc','dolce-gabbana':'dolce-and-gabbana'})[slug]||slug;
test('all 32 supported brand pairs share styled editorial, exact product lists, guide links and five matching FAQs',async()=>{
 const c=config(),mf=createWorker();try{assert.equal(brands().length,32);for(const {slug}of brands()){
  const hub=c.BRAND_HUBS[slug],items=products.filter(p=>hub.matchers.some(m=>m.toLowerCase()===String(p.brand).toLowerCase()));
  for(const lang of ['en','es']){const route=lang==='en'?'/brand/'+canonical(slug):'/es/marca/'+slug;
   const response=await mf.dispatchFetch('https://www.perfumeregistry.com'+route);assert.equal(response.status,200,route);
   const dom=new JSDOM(await response.text());try{const d=dom.window.document,content=d.querySelector(lang==='en'?'#view-brand':'#spanishSeoContent');assert.ok(content,route);
    const en='/brand/'+canonical(slug),es='/es/marca/'+slug,domain='https://www.perfumeregistry.com';
    assert.equal(d.querySelectorAll('link[rel=canonical]').length,1,route);
    assert.equal(d.querySelector('link[rel=canonical]').href,domain+route);
    for(const [language,url]of [['en',en],['es',es]])assert.equal(d.querySelector('link[rel=alternate][hreflang="'+language+'"]').href,domain+url,route);
    const other=lang==='en'?es:en;
    assert.ok(content.querySelector('a[hreflang="'+(lang==='en'?'es':'en')+'"][href="'+other+'"]'),route+' visible direct language switch');
    assert.equal(d.documentElement.lang,lang);assert.ok(content.querySelector('.brand-editorial'));assert.ok(content.querySelector('.brand-editorial a[href*="/shipping"],.brand-editorial a[href*="/envios"]'));
    const guide=hub.introHtml.match(/href="(\/guides\/[^"]+)"/);if(guide)assert.ok(content.querySelector('.brand-editorial a[href*="/guides/"],.brand-editorial a[href*="/guias/"]'));
    assert.equal(content.querySelectorAll('h1').length,1);assert.ok(content.querySelector('.catalog-discovery'));assert.equal(content.querySelectorAll('details > summary').length,5,route);
    assert.equal(content.querySelectorAll('.catalog-discovery__products li').length,items.length,route);
    for(const a of content.querySelectorAll('.catalog-discovery__products a')){const p=products.find(p=>(lang==='en'?'/products/':'/es/productos/')+p.slug===a.getAttribute('href'));assert.ok(p);assert.ok(items.includes(p));}
    const graph=[...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>{const s=JSON.parse(n.textContent);return s['@graph']||[s];});
    const collection=graph.find(s=>s['@type']==='CollectionPage');assert.ok(collection,route);assert.equal(collection.mainEntity.numberOfItems,items.length);
    const faq=graph.find(s=>s['@type']==='FAQPage');assert.equal(faq.mainEntity.length,5);for(const q of faq.mainEntity){assert.ok(content.textContent.includes(q.name));assert.ok(content.textContent.includes(q.acceptedAnswer.text));}
    assert.ok(!content.textContent.includes('undefined'));assert.match(d.title.normalize('NFD').replace(/[\u0300-\u036f]/g,''),new RegExp(hub.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
    assert.ok(d.querySelector('link[rel="stylesheet"][href*="collection-layout-2"]'));
    if(lang==='es'){assert.match(content.textContent,/Compara/);assert.doesNotMatch(content.querySelector('.brand-editorial').textContent,/Check the full|Read each listing|Shipping and returns/);}
   }finally{dom.window.close();}
  }
 }}finally{await mf.dispose();}
});
test('the edge brand map stays generated from browser configuration and FAQs retain individual ownership',()=>{
 const cp=require('node:child_process');cp.execFileSync(process.execPath,['scripts/generate-brand-faq-worker.cjs','--check'],{cwd:root});
 const c=config();for(const {slug}of brands()){assert.ok(c.BRAND_HUBS[slug].introHtml);assert.equal(c.BRAND_FAQS[slug].length,5);assert.ok(c.BRAND_HUBS[slug].metaDescription);}
});
