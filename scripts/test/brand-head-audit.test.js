'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM}=require('jsdom');
const {graph}=require('../lib/brand-entity-graph.cjs');
const {createSeoPresentation}=require('../lib/seo-presentation.cjs');
const {normalizeHtml}=require('../normalize-business-identity.cjs');

test('brand collection mainEntity points to catalog, without inventing stock',()=>{
 for(const es of [false,true]){
  const items=[{id:'1',slug:'armaf-test',name:'Armaf Club Eau DE Parfum'}],facts={topInStock:[]};
  const nodes=graph('armaf',{name:'Armaf'},facts,items,es,p=>'/es'+p,[])['@graph'];
  const collection=nodes.find(n=>n['@type']==='CollectionPage');
  const list=nodes.find(n=>n['@id']===collection.mainEntity['@id']);
  assert.match(list['@id'],/#catalog-listings$/);assert.equal(list.numberOfItems,1);assert.equal(list.itemListElement[0].name,'Armaf Club Eau de Parfum');
  assert.equal(nodes.find(n=>n['@id'].endsWith('#in-stock')).numberOfItems,0);
 }
});
test('brand metadata provides truthful shopping terms without altering collection metadata',()=>{
 const seo=createSeoPresentation(),en=seo.brandMeta('Armaf'),es=seo.brandMeta('Armaf',true);
 assert.match(en.title,/Authentic Armaf/);assert.match(en.description,/Club de Nuit & Odyssey/);assert.match(en.description,/Free US shipping \$50\+/);assert.match(en.description,/30-day unopened returns/);
 assert.match(es.description,/30 días/);assert.match(seo.collectionMeta('Shop').title,/Sizes & Formats/);
});
test('store identity is normalized once and shell loads a single shared Google tag',()=>{
 const html=fs.readFileSync('index.html','utf8');assert.equal(normalizeHtml(html),html);
 const dom=new JSDOM(html),d=dom.window.document;
 const store=[...d.querySelectorAll('script[type="application/ld+json"]')].map(x=>JSON.parse(x.textContent)).find(x=>x['@id']==='https://www.perfumeregistry.com/#store');
 assert.deepEqual(store['@type'],['Organization','OnlineStore','Store']);assert.equal(store.contactPoint.length,1);
 assert.equal(d.querySelectorAll('script[src^="https://www.googletagmanager.com/gtag/js"]').length,1);
 assert.match(html,/gtag\('config', 'G-JDKC89837Y'\)/);assert.match(html,/gtag\('config', 'AW-734504524'\)/);dom.window.close();
});
test('rendered English and Spanish brand heads survive later SEO overlays',async()=>{
 const {createWorker}=require('../audit-route-rendering.cjs'),worker=createWorker();
 try{for(const route of ['/brand/armaf','/brand/chanel','/es/marca/armaf','/es/marca/chanel']){
  const response=await worker.dispatchFetch('https://www.perfumeregistry.com'+route);assert.equal(response.status,200,route);
  const dom=new JSDOM(await response.text());try{const d=dom.window.document,es=route.startsWith('/es/');
   assert.match(d.title,es?/Fragancias auténticas/:/Authentic/);assert.equal(d.querySelector('meta[property="og:title"]').content,d.title);
   assert.match(d.querySelector('meta[name="description"]').content,es?/30 días/:/30-day unopened returns/);
   const graph=[...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(el=>{const value=JSON.parse(el.textContent);return value['@graph']||[value];}),collection=graph.find(n=>n['@type']==='CollectionPage');
   const list=graph.find(n=>n['@id']===collection.mainEntity['@id']);assert.match(list['@id'],/#catalog-listings$/);assert.ok(list.numberOfItems>0);
   assert.equal(d.querySelectorAll('script[src^="https://www.googletagmanager.com/gtag/js"]').length,1);
  }finally{dom.window.close();}
 }}finally{await worker.dispose();}
});
