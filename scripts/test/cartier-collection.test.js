'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom'),fs=require('node:fs'),path=require('node:path');
const {config}=require('../audit-guide-library.cjs'),{createWorker}=require('../audit-route-rendering.cjs');
const root=path.resolve(__dirname,'../..'),products=require('../../products.json').filter(p=>p.brand==='Cartier');
test('Cartier is a real bilingual shopping hub with exact catalog links, schema and matching FAQ content',async()=>{
 const mf=createWorker();try{for(const [lang,route]of [['en','/brand/cartier'],['es','/es/marca/cartier']]){
  const response=await mf.dispatchFetch('https://www.perfumeregistry.com'+route);assert.equal(response.status,200,route);
  const dom=new JSDOM(await response.text());try{const d=dom.window.document;
   assert.equal(d.documentElement.lang,lang);assert.equal(d.querySelector('link[rel=canonical]').href,'https://www.perfumeregistry.com'+route);
   for(const l of ['en','es'])assert.ok(d.querySelector('link[hreflang="'+l+'"]'));
   const content=lang==='en'?d.querySelector('#view-brand'):d.querySelector('#spanishSeoContent');assert.ok(content);
   assert.equal(d.querySelectorAll('#view-brand h1').length,1);assert.equal(d.title,require('../lib/seo-presentation.cjs').createSeoPresentation().collectionMeta(lang==='en'?'Cartier fragrances':'Fragancias Cartier',lang==='es').title);
   assert.ok(content.querySelector('a[href="'+(lang==='en'?'/es/marca/cartier':'/brand/cartier')+'"]'));
   for(const p of products)assert.ok(content.querySelector('a[href="'+(lang==='en'?'/products/':'/es/productos/')+p.slug+'"]'),p.slug);
   const graphs=[...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>{const s=JSON.parse(n.textContent);return s['@graph']||[s];});
   const collection=graphs.find(s=>s['@type']==='CollectionPage'&&s.url==='https://www.perfumeregistry.com'+route);assert.ok(collection);const catalogList=graphs.find(n=>n['@id']?.endsWith('#catalog-listings'));assert.equal(catalogList.numberOfItems,products.length);assert.ok(graphs.find(n=>n['@id']===collection.mainEntity['@id']));
   const faq=graphs.find(s=>s['@type']==='FAQPage');assert.equal(faq.mainEntity.length,10);for(const q of faq.mainEntity){assert.ok(content.textContent.includes(q.name));assert.ok(content.textContent.includes(q.acceptedAnswer.text));}
   assert.match(content.textContent,lang==='en'?/not Cartier’s official website/:/no la web oficial de Cartier/);assert.doesNotMatch(content.textContent,/cartie perfume|verified batch|guaranteed percentage saving of|up to 60%/i);
  }finally{dom.window.close();}
  const head=await mf.dispatchFetch('https://www.perfumeregistry.com'+route,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
 }}finally{await mf.dispose();}
});
test('Cartier browser hydration preserves the authored heading and metadata rather than generic discount claims',()=>{
 const dom=new JSDOM('<div id="brandHeroWrap"></div><meta id="metaDescription"><meta id="ogTitle"><meta id="ogDescription"><meta id="ogUrl"><link id="canonicalLink">',{url:'https://www.perfumeregistry.com/brand/cartier',runScripts:'outside-only'});
 try{const w=dom.window;w.eval(fs.readFileSync(path.join(root,'.generated/catalog-config.js'),'utf8'));w.eval(fs.readFileSync(path.join(root,'assets/view.js'),'utf8'));w.escapeHtml=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;');w.state={brand:{slug:'',notes:new Set()}};w.brandFilteredList=()=>products;w.renderBrandGrid=()=>{};w.renderBrandHub('cartier');assert.equal(w.document.title,config().BRAND_HUBS.cartier.metaTitle);assert.equal(w.document.querySelector('h1').textContent,'Cartier Perfume & Cologne');assert.match(w.document.querySelector('#brandHeroWrap').textContent,/not Cartier’s official website/);
 }finally{dom.window.close();}
});

test('Cartier is present in shared navigation, explicit bilingual routes and legacy edge brand indexes',()=>{
 const c=config();assert.deepEqual(Array.from(c.BRAND_HUBS.cartier.matchers),['cartier']);
 assert.equal(require('../spanish-route-map.json')['/brand/cartier'],'/es/marca/cartier');
 for(const file of ['SEO-SSR.js','SEO-SSR-spanish.js','SEO-SSR-staging.js','scripts/seo-ssr/worker-with-current-guide.js'])assert.match(fs.readFileSync(path.join(root,file),'utf8'),/"cartier":\s*\{"name":"Cartier"/);
 for(const file of ['index.html','404.html','about-us.html','ai.html','faq.html','privacy.html','terms.html','shipping-and-returns.html','track-order.html','wishlist.html','shop.html','page-template.html']){
  const dom=new JSDOM(fs.readFileSync(path.join(root,file),'utf8'));try{assert.ok(dom.window.document.querySelector('#siteBrandDirectory a[href="/brand/cartier"]'),file);}finally{dom.window.close();}
 }
 assert.match(fs.readFileSync(path.join(root,'assets/view.js'),'utf8'),/Object\.values\(r\)\.map\(e=>e\.name\)/);
 assert.ok(require('../lib/brand-directory.cjs').brands().some(b=>b.slug==='cartier'));
});

test('both Cartier responses load the versioned stylesheet and expose styled no-JS collection lists',async()=>{
 const mf=createWorker();try{
  const cssResponse=await mf.dispatchFetch('https://www.perfumeregistry.com/assets/app.css?v=collection-layout-2');assert.equal(cssResponse.status,200);assert.match(cssResponse.headers.get('content-type'),/text\/css/);
  const css=await cssResponse.text();assert.match(css,/#view-brand:has\(#brandGrid \.p-card\)/);assert.match(css,/@media\(max-width:540px\)/);
  for(const route of ['/brand/cartier','/es/marca/cartier']){
   const response=await mf.dispatchFetch('https://www.perfumeregistry.com'+route),dom=new JSDOM(await response.text());try{const d=dom.window.document;
    assert.ok(d.querySelector('link[rel=stylesheet][href="/assets/app.css?v=collection-layout-2"]'));
    const root=d.querySelector(route.startsWith('/es')?'#spanishSeoContent':'#view-brand'),list=root.querySelector('.catalog-discovery__products');assert.ok(list);
    assert.equal(list.querySelectorAll('li > a').length,products.length);assert.equal(list.childNodes.length,products.length);assert.ok(root.querySelector('.brand-editorial'));
    const style=d.createElement('style');style.textContent=css;d.head.appendChild(style);assert.equal(dom.window.getComputedStyle(list).display,'grid');
    assert.equal(root.querySelectorAll('.brand-collection-faq details,#brandFaq details').length,10);assert.equal(root.querySelectorAll('.brand-collection-faq details > summary,#brandFaq details > summary').length,10);
   }finally{dom.window.close();}
  }
 }finally{await mf.dispose();}
});
