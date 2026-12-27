'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom'),fs=require('node:fs'),path=require('node:path');
const {createWorker}=require('../audit-route-rendering.cjs'),{config}=require('../audit-guide-library.cjs'),{brands}=require('../lib/brand-directory.cjs');
const products=require('../../products.json'),root=path.resolve(__dirname,'../..');
const canonical=slug=>({'montblanc':'mont-blanc','dolce-gabbana':'dolce-and-gabbana'})[slug]||slug;
const batchSize=48,batches=Array.from({length:Math.ceil(brands().length/batchSize)},(_,i)=>brands().slice(i*batchSize,(i+1)*batchSize));
const byURL=new Map(products.flatMap(p=>[['/products/'+p.slug,p],['/es/productos/'+p.slug,p]]));
for(const lang of ['en','es'])for(const [batch,subset]of batches.entries())test(lang+' brand batch '+(batch+1)+' retains exact catalog lists, ten FAQs and reciprocal routes',async()=>{
 const c=config(),mf=createWorker();try{assert.ok(brands().length>=40);for(const {slug}of subset){
  const hub=c.BRAND_HUBS[slug],items=products.filter(p=>hub.matchers.some(m=>m.toLowerCase()===String(p.brand).toLowerCase()));
  {const route=lang==='en'?'/brand/'+canonical(slug):(require('../spanish-route-map.json')['/brand/'+canonical(slug)]||'/es/marca/'+slug);
   const response=await mf.dispatchFetch('https://www.perfumeregistry.com'+route);assert.equal(response.status,200,route);
   const dom=new JSDOM(await response.text());try{const d=dom.window.document,content=d.querySelector(lang==='en'?'#view-brand':'#spanishSeoContent');assert.ok(content,route);
    const en='/brand/'+canonical(slug),es=require('../spanish-route-map.json')[en]||'/es/marca/'+slug,domain='https://www.perfumeregistry.com';
    assert.equal(d.querySelectorAll('link[rel=canonical]').length,1,route);
    assert.equal(d.querySelector('link[rel=canonical]').href,domain+route);
    for(const [language,url]of [['en',en],['es',es]])assert.equal(d.querySelector('link[rel=alternate][hreflang="'+language+'"]').href,domain+url,route);
    const other=lang==='en'?es:en;
    assert.ok(content.querySelector('a[hreflang="'+(lang==='en'?'es':'en')+'"][href="'+other+'"]'),route+' visible direct language switch');
    assert.equal(d.documentElement.lang,lang);assert.ok(content.querySelector('.brand-editorial'));assert.ok(content.querySelector('a[href="/shipping-and-returns"],a[href="/es/envios-y-devoluciones"]'));
    const guide=hub.introHtml.match(/href="(\/guides\/[^"]+)"/);if(guide)assert.ok(content.querySelector('.brand-editorial a[href*="/guides/"],.brand-editorial a[href*="/guias/"]'));
    assert.equal(d.querySelectorAll('#view-brand h1').length,1);assert.ok(content.querySelector('.catalog-discovery'));assert.equal(content.querySelectorAll((lang==='en'?'#brandFaq':'.brand-collection-faq')+' details > summary').length,10,route);
    assert.equal(content.querySelectorAll('.catalog-discovery__products li').length,items.length,route);
    for(const a of content.querySelectorAll('.catalog-discovery__products a')){const p=byURL.get(a.getAttribute('href'));assert.ok(p);assert.ok(items.includes(p));}
    const graph=[...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>{const s=JSON.parse(n.textContent);return s['@graph']||[s];});
    const collection=graph.find(s=>s['@type']==='CollectionPage');assert.ok(collection,route);const entity=graph.find(n=>n['@id']===collection.mainEntity['@id']);assert.ok(entity);const snapshot=graph.find(n=>n['@type']==='ItemList'&&n['@id']?.endsWith('#catalog-listings'));assert.ok(snapshot);assert.equal(snapshot.numberOfItems,items.length);assert.equal(entity['@id'],items.length?snapshot['@id']:domain+route+'#in-stock');assert.equal(entity.numberOfItems,items.length);
    const faq=graph.find(s=>s['@type']==='FAQPage');assert.equal(faq.mainEntity.length,10);for(const q of faq.mainEntity){assert.ok(content.textContent.includes(q.name));assert.ok(content.textContent.includes(q.acceptedAnswer.text));}
    assert.ok(!content.textContent.includes('undefined'));assert.match(d.title.normalize('NFD').replace(/[\u0300-\u036f]/g,''),new RegExp(hub.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
    assert.ok(d.querySelector('link[rel="stylesheet"][href*="collection-layout-2"]'));
    if(lang==='es'){assert.match(content.textContent,/Compara/);assert.doesNotMatch(content.querySelector('.brand-editorial').textContent,/Check the full|Read each listing|Shipping and returns/);}
   }finally{dom.window.close();}
  }
 }}finally{await mf.dispose();}
});
test('the edge brand map stays generated from browser configuration and FAQs retain individual ownership',()=>{
 const cp=require('node:child_process');cp.execFileSync(process.execPath,['scripts/generate-brand-faq-worker.cjs','--check'],{cwd:root});
 const c=config();for(const {slug}of brands()){assert.ok(c.BRAND_HUBS[slug].introHtml);assert.equal(c.BRAND_FAQS[slug].length,10);assert.ok(c.BRAND_HUBS[slug].metaDescription);}
});
