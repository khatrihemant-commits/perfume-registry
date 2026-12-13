'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const read=p=>fs.readFileSync(path.resolve(__dirname,'../..',p),'utf8');
// Rendering tests use historical records, not an assumption of perpetual supplier availability.
const catalog=require('./fixtures/url-contract-products.json');
function fixture(product, pathname='/products/'+product.slug){
 const dom=new JSDOM(read('index.html'),{url:'https://www.perfumeregistry.com'+pathname,runScripts:'outside-only'}),w=dom.window;
 const related={...product,id:'related-fixture',slug:'related-fixture'};
 w.catalogLoaded=true;w.state={all:[product,related],bySlug:{[product.slug]:product},byId:{[product.id]:product}};
 w.setTimeout=()=>0;w.fetch=async()=>({ok:false});w.scrollTo=w.wireCardEvents=()=>{};
 w.eval(read('assets/catalog-policy.js'));w.eval(read('assets/view.js'));
 let cards=0,bundles=0;const cart=[],events=[];
 w.productCard=()=>{cards++;return '<div>Related</div>';};w.renderFrequentlyBoughtTogether=()=>{bundles++;return '';};
 w.fmt=p=>'$'+p;w.isWished=()=>false;w.addToCart=(id,qty)=>cart.push({id,qty});w.toast=w.openDrawer=()=>{};
 w.trackEvent=(name,payload)=>events.push({name,payload});
 return {dom,w,cart,events,counts:()=>({cards,bundles})};
}
const product=()=>({...catalog.find(p=>p.slug==='calvin-klein-obsession-eau-de-toilette-spray-6-7-oz')});
test('repeat PDP initialization reuses DOM and avoids recommendation/bundle work and image src writes',()=>{
 const p=product(),f=fixture(p),{w,dom}=f;
 try{
  w.renderProductDetail(p.slug);
  const faq=w.document.getElementById('pdFaqAccordion'),image=w.document.getElementById('pdImage'),before=f.counts();
  faq.querySelector('details').open=true;
  w.document.getElementById('pdQtyPlus').click();
  const mutations=[];const observer=new w.MutationObserver(rows=>mutations.push(...rows));observer.observe(image,{attributes:true,attributeFilter:['src']});
  w.renderProductDetail(p.slug);w.renderProductDetail(p.slug);
  assert.deepEqual(f.counts(),before);assert.equal(w.document.getElementById('pdFaqAccordion'),faq);assert.equal(faq.querySelector('details').open,true);
  assert.equal(w.document.getElementById('pdQtyVal').textContent,'2');w.document.getElementById('pdAddBtn').click();assert.deepEqual(f.cart,[{id:p.id,qty:2}]);
  assert.equal(observer.takeRecords().length,0);observer.disconnect();
  assert.equal(f.events.filter(e=>e.name==='view_item').length,3,'Retain existing tracking calls rather than silently removing analytics');
 }finally{dom.window.close();}
});
test('changed data, catalog, locale or removed owned nodes invalidate reuse',()=>{
 const p=product(),f=fixture(p),{w,dom}=f;
 try{
  w.renderProductDetail(p.slug);let calls=f.counts().bundles;
  p.price=Number(p.price)+1;w.renderProductDetail(p.slug);assert.equal(f.counts().bundles,++calls);assert.equal(w.document.getElementById('pdPrice').textContent,'$'+p.price);
  w.state.all=[...w.state.all];w.renderProductDetail(p.slug);assert.equal(f.counts().bundles,++calls);
  w.document.getElementById('siteLanguage').value='es';w.renderProductDetail(p.slug);assert.equal(f.counts().bundles,++calls);
  w.document.getElementById('pdFaqAccordion').remove();w.renderProductDetail(p.slug);assert.equal(f.counts().bundles,++calls);assert.ok(w.document.getElementById('pdFaqAccordion'));
 }finally{dom.window.close();}
});
test('hydration and repeated renders preserve exact URLs/canonicals for ranked products and the reported product',()=>{
 for(const id of ['574338','573039','562425',String(catalog.find(p=>p.slug==='givenchy-oblique-rwd-two-2-3-oz-eau-de-toilette-spray-refills-2-3-oz').id)]){
  const p={...catalog.find(p=>String(p.id)===id)};assert.ok(p.slug);
  const f=fixture(p,'/products/'+p.slug+'?srsltid=stability-test'),{w,dom}=f;
  try{
   const original=w.location.href,canonical='https://www.perfumeregistry.com/products/'+p.slug;
   // A similar name/other concentration must never replace this exact slug.
   w.state.all.unshift({...p,id:'wrong-tester',slug:p.slug+'-tester',type:'Tester',size:'Different size'});
   for(let n=0;n<3;n++){w.renderProductDetail(p.slug);assert.equal(w.location.href,original);assert.equal(w.document.querySelector('link[rel="canonical"]').href,canonical);}
   w.document.getElementById('pdAddBtn').click();assert.deepEqual(f.cart,[{id:p.id,qty:1}]);
  }finally{dom.window.close();}
 }
});
test('image src is not reassigned when a genuine rerender keeps the same image URL',()=>{
 const p=product(),f=fixture(p),{w,dom}=f;
 try{
  w.renderProductDetail(p.slug);const image=w.document.getElementById('pdImage'),observer=new w.MutationObserver(()=>{});observer.observe(image,{attributes:true,attributeFilter:['src']});
  p.price=Number(p.price)+1;w.renderProductDetail(p.slug);assert.equal(observer.takeRecords().length,0);
  p.image='https://example.com/new-product-image.jpg';w.renderProductDetail(p.slug);assert.equal(observer.takeRecords().length,1);observer.disconnect();
 }finally{dom.window.close();}
});

test('Cycle54 factual packaging, price cues and unit schema refresh across product navigation without stale SSR nodes',()=>{
 const p=product(),f=fixture(p),{w,dom}=f;try{
  w.BRAND_HUBS={fixture:{name:p.brand,matchers:[p.brand],spanishPath:'/es/marca/fixture'}};
  w.renderProductDetail(p.slug);assert.equal(w.document.querySelectorAll('#pdVerifiedCues').length,1);assert.doesNotMatch(w.document.querySelector('#pdVerifiedCues').textContent,/Packaging: Unspecified/);assert.equal(w.document.querySelector('[data-packaging]'),null);
  const second={...p,id:'second-fixture',slug:'second-fixture',name:'Example Tester',condition:'Tester',price:60};w.state.all=[p,second];w.state.bySlug[second.slug]=second;w.state.byId[second.id]=second;
  w.renderProductDetail(second.slug);assert.equal(w.document.querySelectorAll('#pdVerifiedCues').length,1);assert.match(w.document.querySelector('#pdVerifiedCues').textContent,/Packaging: Tester/);assert.match(w.document.querySelector('#pdVerifiedCues').textContent,/reaches the \$50/);
  const schema=JSON.parse(w.document.getElementById('ldDynamic').textContent);assert.equal(schema.inLanguage,'en');assert.equal(schema.offers.price,'60.00');assert.equal(schema.offers.unitPriceSpecification.price,Number((60/6.7).toFixed(2)));
  w.clearProductSchema();assert.equal(w.document.querySelector('#pdVerifiedCues'),null);
 }finally{dom.window.close();}
});
