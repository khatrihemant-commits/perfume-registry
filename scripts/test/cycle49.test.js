'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const {createSeoPresentation,loadData}=require('../lib/seo-presentation.cjs'),catalog=require('../../products.json'),data=loadData(),seo=createSeoPresentation(data);
function types(value,type){if(!value||typeof value!=='object')return [];return [...(value['@type']===type?[value]:[]),...Object.values(value).flatMap(x=>Array.isArray(x)?x.flatMap(y=>types(y,type)):types(x,type))];}
function schemas(d){return [...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>{try{return [JSON.parse(s.textContent)];}catch{return [];}});}
test('Cycle49 exact SKU collection membership localizes descriptive links and excludes unrelated or absent records',()=>{
 for(const es of [false,true])for(const p of [catalog[0],catalog.find(p=>/tester/i.test(p.name+' '+p.type)),{id:'missing-record'}].filter(Boolean)){
 const links=seo.collectionLinks([p],es),expected=data.collections.filter(h=>h.ids.includes(String(p.id)));assert.deepEqual(links.map(x=>x.href),expected.map(h=>es?h.es:h.en));for(const x of links){assert.ok(x.label.length>8);assert.ok(x.href.startsWith(es?'/es/descubrir/':'/discover/'));assert.ok(!x.href.includes('//'));}
 }assert.equal(seo.collectionNav([]),'');
});
test('Cycle49 bilingual buyer snippets and merchant properties use only supplied size, format and packaging, never invented stock or scent',()=>{
 const p={id:'fixture49',brand:'Fixture',name:'Fixture Tester',size:'3.4 oz',type:'Eau de Parfum Spray 3.4 oz'};
 for(const es of [false,true]){const meta=seo.productMeta(p,es);assert.ok(meta.title.length<=60);assert.ok(meta.description.length<=155);assert.match(meta.description,/3\.4 oz/);assert.match(meta.description,/Tester/);assert.doesNotMatch(meta.description,/in stock|en stock|long.last|duraci|rose|rosa/i);assert.equal(seo.merchantProperties(p,es).length,3);const collection=seo.collectionMeta('Fixture fragrances',es);assert.ok(collection.title.length<=60&&collection.description.length<=155);assert.match(collection.description,es?/tamaño/:/size/);}
 assert.deepEqual(seo.merchantProperties({}),[]);assert.equal(seo.packaging({name:'Ordinary fragrance'}),'');
});
test('Cycle49 Worker EN/ES collections have native exact-membership paths, bounded metadata, intact main/footer and brand-only FAQPage; PDP facts match merchant markup',async()=>{
 const {createWorker}=require('../audit-route-rendering.cjs'),mf=createWorker(),p=catalog.find(p=>seo.collectionLinks([p]).length&&p.image&&p.size&&p.type);try{
 for(const path of ['/shop','/es/tienda','/shop/unisex-fragrances','/es/tienda/fragancias-unisex','/brand/chanel','/es/marca/chanel','/products/'+p.slug,'/es/productos/'+p.slug]){
 const response=await mf.dispatchFetch('https://www.perfumeregistry.com'+path);assert.equal(response.status,200,path);const dom=new JSDOM(await response.text());try{const d=dom.window.document,all=schemas(d);assert.ok(d.querySelector('main'));assert.equal(d.querySelectorAll('footer').length,1);assert.ok(d.querySelector('main').compareDocumentPosition(d.querySelector('footer'))&4);assert.equal(all.flatMap(x=>types(x,'FAQPage')).length,path.includes('/brand/')||path.includes('/marca/')?1:0,path);if(path.includes('/products/')||path.includes('/productos/'))assert.equal(d.title,require('../lib/pdp-identity.cjs').identity(p,path.startsWith('/es/')).title);else assert.ok(d.title.length<=60,path+' title');assert.ok(d.querySelector('meta[name="description"]').content.length<=155);for(const a of d.querySelectorAll('[data-high-intent-collections] a')){assert.ok(a.textContent.length>8);assert.ok(!a.getAttribute('href').includes('//'));}
 if(path.includes('/products/')||path.includes('/productos/')){const product=all.flatMap(x=>types(x,'Product'))[0];assert.ok(product,path);assert.ok(product.additionalProperty.some(x=>x.value===p.size));assert.ok(product.additionalProperty.some(x=>x.value===p.type));assert.ok(all.flatMap(x=>types(x,'BreadcrumbList')).length);assert.ok(d.body.textContent.includes(p.size));}else{assert.ok(d.querySelector('[data-high-intent-collections] a'),path);}
 }finally{dom.window.close();}
 }
 }finally{await mf.dispose();}
});
test('Cycle49 generated concentration/price hubs show cautious availability, verified unit value and current price without merchant-list offers',()=>{
 const h=require('../lib/catalog-hubs.cjs').hubs(catalog)[0],render=require('../generate-catalog-hubs.cjs').render;
 for(const es of [false,true]){const dom=new JSDOM(render(h,es,[h]));try{const d=dom.window.document;assert.match(d.querySelector('#catalog-listings').textContent,es?/Confirma la disponibilidad/:/Confirm availability/);assert.match(d.querySelector('#catalog-listings').textContent,es?/onza indicada/:/listed oz/);assert.equal(schemas(d).flatMap(x=>types(x,'Offer')).length,0);assert.equal(d.querySelectorAll('footer').length,1);}finally{dom.window.close();}}
});
