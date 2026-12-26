'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{JSDOM}=require('jsdom');
const rollout=require('../apply-priority-brands.cjs'),catalog=require('../../products.json'),policy=require('../../assets/catalog-policy.js'),unit=require('../../assets/product-unit-value.js'),origin='https://www.perfumeregistry.com';
const read=p=>/^public\/sitemap(?:-es)?\.xml$/.test(p)?require('../lib/deployed-sitemap.cjs').readFile(p):fs.readFileSync(p,'utf8');
function config(){const c={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(read('.generated/catalog-config.js'),c);return c.window;}
const prohibited=/\b(?:dupes?|clones?|sillage|projection|longevity|skin chemistry|best[ -]?sellers?|smells? like|inspired by|lasts? \d+|similarity)\b/i;
function nodes(x,type){if(!x||typeof x!=='object')return [];return [...(x['@type']===type?[x]:[]),...Object.values(x).flatMap(v=>Array.isArray(v)?v.flatMap(y=>nodes(y,type)):nodes(v,type))];}
test('Wave 4 batch has no duplicate identities and preserves all 97 pre-existing hub/FAQ identities',()=>{
 const authored=(()=>{const a={window:{},document:{getElementById(){},addEventListener(){}}};require('node:vm').runInNewContext(require('node:fs').readFileSync('assets/config.js','utf8'),a);return a.window;})(),c=config(),baseline=require('../data/brand-wave4-baseline.json'),crypto=require('node:crypto'),generated=rollout.entries(catalog,rollout.wave4),dictionary=JSON.parse(read('assets/spanish-ui-overrides.json'));
 assert.equal(rollout.wave4.length,19);assert.equal(new Set(Object.values(c.BRAND_HUBS).map(b=>b.name)).size,141);assert.equal(Object.keys(baseline).length,98);
 for(const [slug,digest]of Object.entries(baseline))assert.equal(crypto.createHash('sha256').update(JSON.stringify([authored.BRAND_HUBS[slug],require('../data/cycle50-original-faqs.json')[slug==='mfk'?'maison-francis-kurkdjian':slug]])).digest('hex'),digest,slug);
 for(const {slug,name}of rollout.wave4){assert.ok(!baseline[slug]);assert.deepEqual(JSON.parse(JSON.stringify(c.BRAND_HUBS[slug])),{...generated.hubs[slug],catalogExpansion18:true});assert.deepEqual(JSON.parse(JSON.stringify(c.BRAND_FAQS[slug])),generated.faqs[slug]);for(const pair of generated.faqs[slug])for(const text of pair){assert.ok(text.includes(name));assert.ok(dictionary[text]);assert.doesNotMatch(text,prohibited);}}
 assert.throws(()=>rollout.entries(catalog,[rollout.wave4[0],rollout.wave4[0]]),/Duplicate/);
 for(const value of [{a:'Repeat these words; Repeat these words; Repeat these words.'},['a~b','Ñandú'],{literal:'~0~',empty:''}])assert.deepEqual(JSON.parse(JSON.stringify(vm.runInNewContext('('+rollout.packedText(value)+')'))),value);
});
test('All 19 expansion brand pages resolve EN/ES GET/HEAD with exact listings, Q&A ownership, native resources and canonical schema/metadata',async()=>{
 const mf=require('../audit-route-rendering.cjs').createWorker(),c=config(),dictionary=JSON.parse(read('assets/spanish-ui-overrides.json'));try{for(const {slug,name,catalogBrand}of rollout.wave4){const expected=catalog.filter(p=>rollout.key(p.brand)===rollout.key(catalogBrand)),byId=new Map(expected.map(p=>[String(p.id),p]));for(const es of [false,true]){const path=(es?'/es/brand/':'/brand/')+slug,response=await mf.dispatchFetch(origin+path);assert.equal(response.status,200,path);const dom=new JSDOM(await response.text(),{url:origin+path});try{const d=dom.window.document;assert.equal(d.documentElement.lang,es?'es':'en');assert.equal(d.querySelectorAll('link[rel=canonical]').length,1);assert.equal(d.querySelector('link[rel=canonical]').href,origin+path);for(const [lang,p]of [['en','/brand/'+slug],['es','/es/brand/'+slug],['x-default','/brand/'+slug]])assert.equal(d.querySelector('link[hreflang="'+lang+'"]').href,origin+p);assert.match(d.querySelector('meta[name=robots]').content,/max-image-preview:large/);assert.doesNotMatch(d.querySelector('meta[name=robots]').content,/noindex/);assert.ok(d.title.length<=60&&d.title.includes(name));assert.ok(d.querySelector('meta[name=description]').content.length<=155);const cards=[...d.querySelectorAll('[data-brand-product]')];assert.equal(cards.length,expected.length,path);for(const card of cards){const p=byId.get(card.dataset.brandProduct);assert.ok(p,slug+' cross-brand product');assert.ok(card.textContent.includes(p.size||''));assert.ok(card.querySelector('[data-brand-gender]').textContent.includes(p.gender));assert.ok(card.querySelector('[data-brand-condition]').textContent.trim());assert.ok(card.textContent.includes(es?require('../../assets/spanish-product-title.js').title(p.name,p.type):(p.displayName||p.name)));const type=es?require('../../assets/spanish-product-title.js').type(p.type||''):p.type;assert.ok(card.textContent.includes(type||p.type));assert.ok(card.textContent.includes(policy.retailPrice(p.price).toFixed(2)));assert.ok(card.textContent.includes(es?'Confirma la disponibilidad':'Confirm availability'));const f=unit.facts(p,policy.retailPrice(p.price));if(f)assert.ok(card.textContent.includes(f.perOunce.toFixed(2)));assert.equal(card.querySelector('a').getAttribute('href'),(es?'/es/productos/':'/products/')+p.slug);}
 const faq=d.querySelector(es?'.brand-collection-faq':'#brandFaq');assert.equal(faq.querySelectorAll('details').length,10);assert.doesNotMatch(faq.textContent,prohibited);const expectedPairs=es?c.BRAND_FAQS[slug].map(row=>row.map(x=>dictionary[x])):c.BRAND_FAQS[slug];for(const [q,a]of expectedPairs){assert.ok(faq.textContent.includes(q));assert.ok(faq.textContent.includes(a));}assert.ok(d.querySelector('[data-brand-resources] a[href*="/guides/"], [data-brand-resources] a[href*="/guias/"]'));assert.ok(d.querySelector('[data-brand-resources] a[href*="/shop/"], [data-brand-resources] a[href*="/tienda/"]'));assert.equal(d.querySelectorAll('footer').length,1);assert.ok(d.querySelector('main').compareDocumentPosition(d.querySelector('footer'))&4);assert.ok(d.querySelectorAll('#siteBrandDirectory').length<=1);for(const img of d.querySelectorAll('img'))assert.ok(img.getAttribute('src')?.trim());const schemas=[...d.querySelectorAll('script[type="application/ld+json"]')].map(el=>JSON.parse(el.textContent));assert.ok(schemas.flatMap(x=>nodes(x,'CollectionPage')).length);assert.ok(schemas.flatMap(x=>nodes(x,'BreadcrumbList')).length);assert.equal(schemas.flatMap(x=>nodes(x,'FAQPage')).length,1);const list=schemas.flatMap(x=>nodes(x,'ItemList')).find(n=>n.numberOfItems===expected.length);assert.ok(list,path+' ItemList matches visible catalog');
 }finally{dom.window.close();}const head=await mf.dispatchFetch(origin+path,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');}
 const alias=await mf.dispatchFetch(origin+'/es/marca/'+slug,{redirect:'manual'});assert.equal(alias.status,301);assert.equal(alias.headers.get('location'),origin+'/es/brand/'+slug);
 }}finally{await mf.dispose();}
});
test('Expansion language pairs occur once in canonical sitemaps, AI discovery and generated route resolvers; aliases stay out',()=>{
 for(const d of require('../data/brand-expansion49.json').filter(d=>d.status==='defer'))for(const file of ['public/sitemap.xml','public/sitemap-es.xml'])assert.ok(!read(file).includes('/brand/'+d.slug+'</loc>'));const routes={window:{}};vm.runInNewContext(read('assets/spanish-routes.js'),routes);const xmlEn=read('public/sitemap.xml'),xmlEs=read('public/sitemap-es.xml'),text=read('public/llms.txt')+read('public/llms-full.txt');assert.equal([...xmlEn.matchAll(/<loc>https:\/\/www\.perfumeregistry\.com\/brand\//g)].length,141);
 for(const {slug}of rollout.wave4){const en='/brand/'+slug,es='/es/brand/'+slug;assert.equal(routes.window.englishRouteToSpanish(en),es);assert.equal(routes.window.spanishRouteToEnglish(es),en);for(const [xml,p]of [[xmlEn,en],[xmlEs,es]]){assert.equal(xml.split('<loc>'+origin+p+'</loc>').length-1,1);assert.ok(xml.includes('hreflang="en" href="'+origin+en+'"'));assert.ok(xml.includes('hreflang="es" href="'+origin+es+'"'));assert.ok(!xml.includes('<loc>'+origin+'/es/marca/'+slug+'</loc>'));}assert.ok(text.includes(origin+en)&&text.includes(origin+es));}
});


test('All 19 expansion brands retain exact catalog membership, ten own-brand FAQs and labeled facts after EN/ES client re-render',()=>{
 for(const es of [false,true]){
  const dom=new JSDOM(read('index.html'),{url:origin+(es?'/es/brand/':'/brand/')+'nishane',runScripts:'outside-only'}),w=dom.window;
  try{
   w.setInterval=()=>0;w.setTimeout=()=>0;w.fetch=async()=>({ok:false});w.scrollTo=()=>{};
   for(const file of ['config','catalog-policy','core','product-unit-value','spanish-routes','view','collection-schema'])w.eval(read('assets/'+file+'.js'));
   w.catalogLoaded=true;w.document.documentElement.lang=es?'es':'en';w.document.getElementById('siteLanguage').value=es?'es':'en';
   for(const {slug,catalogBrand}of rollout.wave4){
    const products=catalog.filter(p=>rollout.key(p.brand)===rollout.key(catalogBrand)).map(p=>({...p,price:policy.retailPrice(p.price)})),wrong={...products[0],id:'unrelated-fixture',slug:'unrelated-fixture',brand:catalogBrand+' Other Brand'};
    w.history.replaceState({},'',(es?'/es/brand/':'/brand/')+slug);w.state.all=[...products,wrong];w.renderBrandHub(slug);w.renderBrandGrid();
    assert.ok(products.every(p=>require('../../assets/storefront-ui.js').valid(p)||p.catalog_status==='missing_from_supplier'),'only supplier-missing listings may be hidden');assert.equal(w.brandFilteredList().length,products.filter(require('../../assets/storefront-ui.js').valid).length,slug);assert.ok(!w.document.querySelector('#brandGrid [data-id="unrelated-fixture"]'));
    assert.ok(w.document.querySelector('#brandGrid .card-gender'));assert.ok(w.document.querySelector('#brandGrid .card-condition'));assert.ok(w.document.querySelector('#brandGrid .card-availability'));
    assert.ok(w.document.querySelector('#brandHeroWrap [data-brand-resources] a'));assert.match(w.document.querySelector('meta[name="robots"]').content,/max-image-preview:large/);
    assert.equal(w.document.querySelectorAll('#brandFaq details').length,10,slug);assert.doesNotMatch(w.document.querySelector('#brandFaq').textContent,prohibited);for(const pair of (es?w.BRAND_FAQS.spanish[slug]:w.BRAND_FAQS[slug]))for(const text of pair)assert.ok(w.document.querySelector('#brandFaq').textContent.includes(text),slug+' own-brand FAQ');
    assert.equal(products[0].price,policy.retailPrice(catalog.find(p=>p.id===products[0].id).price));
   }
  }finally{dom.window.close();}
 }
});

test('Wave 4 defers empty identities, skips existing identities, and keeps exact catalog-label matches',()=>{
 const c=config();for(const s of ['nabeel','zimaya','pendora-scents']){assert.equal(c.BRAND_HUBS[s],undefined);for(const file of ['sitemap.xml','sitemap-es.xml'])assert.ok(!read(file).includes('/brand/'+s+'</loc>'));}
 for(const s of ['cartier','ralph-lauren','nautica'])assert.ok(c.BRAND_HUBS[s]);
 assert.equal(rollout.wave4.find(d=>d.slug==='al-rehab').catalogBrand,'Al-Rehab');assert.equal(rollout.wave4.find(d=>d.slug==='mercedes-benz').catalogBrand,'Mercedes Benz');
});

test('Lean PDP config route-scopes brand copy and requires complete EN/ES brand page navigation without intercepting commerce or modified clicks',()=>{
 const handlers={},navigated=[],calls=[],source=read('assets/ssr-guide-navigation.js');
 const context={window:{go:p=>calls.push(p)},location:{href:origin+'/products/example',origin,assign:p=>navigated.push(p)},URL,document:{addEventListener:(name,fn)=>handlers[name]=fn}};
 vm.runInNewContext(source,context);handlers.DOMContentLoaded();
 for(const route of ['/brand/moschino','/es/brand/moschino','/es/marca/cartier','/brand/moschino?sort=price#brandGrid']){
  context.window.go(route);assert.equal(navigated.at(-1),route);let stopped=false,prevented=false;
  handlers.click({button:0,target:{closest:()=>({href:origin+route,target:'',hasAttribute:()=>false})},preventDefault(){prevented=true;},stopImmediatePropagation(){stopped=true;}});
  assert.ok(prevented&&stopped);assert.equal(navigated.at(-1),origin+route);
 }
 for(const route of ['/shop','/wishlist','/cart','/track-order','/brandish/moschino']){context.window.go(route);assert.equal(calls.at(-1),route);}
 for(const extra of [{ctrlKey:true},{metaKey:true},{shiftKey:true},{altKey:true},{button:1},{defaultPrevented:true}]){let blocked=false;handlers.click({button:0,target:{closest:()=>({href:origin+'/brand/moschino',target:'',hasAttribute:()=>false})},preventDefault(){blocked=true;},...extra});assert.equal(blocked,false);}
 const c={window:{},document:{getElementById(){},addEventListener(){}},location:{}};const lean=read('public/assets/config-product.js');vm.runInNewContext(lean,c);
 assert.deepEqual(Object.keys(c.window.BRAND_FAQS),[]);assert.equal(c.window.BRAND_HUBS.moschino.name,'Moschino');assert.equal(c.window.BRAND_HUBS.moschino.introHtml,undefined);assert.ok(Buffer.byteLength(lean)<220000);assert.ok(!lean.includes('What authenticity, shipping and return policies apply to'));
});
