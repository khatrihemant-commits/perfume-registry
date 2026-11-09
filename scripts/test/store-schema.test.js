'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
test('homepage Store exposes its existing phone directly and uses an ISO country code',()=>{
 const dom=new JSDOM(fs.readFileSync(path.resolve(__dirname,'../../index.html'),'utf8'));
 try {
  const schemas=Array.from(dom.window.document.querySelectorAll('script[type="application/ld+json"]'),el=>JSON.parse(el.textContent));
  const store=schemas.find(s=>[].concat(s['@type']).includes('OnlineStore'));
  assert.ok(store);assert.equal(store.telephone,'+1-732-630-7166');assert.equal(store.priceRange,'$$-$$$');assert.equal(store.address.addressCountry,'US');
  assert.equal(store.contactPoint[0].telephone,store.telephone);
 }finally{dom.window.close()}
});

test('Spanish offers reflect confirmed shipping rates and customer-paid return postage',()=>{
 const root=path.resolve(__dirname,'../..');
 const products=JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8'));
 const records={};
 for(let i=0;i<256;i++)Object.assign(records,JSON.parse(fs.readFileSync(path.join(root,'assets/spanish-seo',i.toString(16).padStart(2,'0')+'.json'),'utf8')));
 let below=0,above=0;
 for(const p of products){
  const record=records['/products/'+p.slug];
  for(const r of [record,records[record.spanishPath]]){
   const offer=r.schema.offers;
   assert.equal(offer.shippingDetails.shippingDestination.addressCountry,'US');
   assert.equal(offer.shippingDetails.shippingRate.currency,'USD');
   assert.equal(offer.shippingDetails.shippingRate.value,require('../../assets/catalog-policy.js').retailPrice(p.price)>=50?'0.00':'7.95',p.slug);
   assert.equal(offer.hasMerchantReturnPolicy.returnFees,'https://schema.org/ReturnFeesCustomerResponsibility');
   assert.equal(offer.hasMerchantReturnPolicy.merchantReturnDays,30);
   assert.equal(offer.hasMerchantReturnPolicy.applicableCountry,'US');
  }
  if(Number(p.price)<50)below++;else above++;
 }
 assert.ok(below>0);assert.ok(above>0);
 const affected=records['/productos/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz'];assert.ok(affected.schema.offers.shippingDetails);
});

test('country microdata is a machine-readable ISO code, protected from UI translation',()=>{
 const root=path.resolve(__dirname,'../..');
 for(const file of ['index.html','page-template.html']){
  const dom=new JSDOM(fs.readFileSync(path.join(root,file),'utf8'));
  try{
   for(const el of dom.window.document.querySelectorAll('[itemprop="addressCountry"]')){
    assert.equal(el.tagName,'META');assert.equal(el.getAttribute('content'),'US');
   }
  }finally{dom.window.close()}
 }
 const code=fs.readFileSync(path.join(root,'assets/spanish-site.js'),'utf8');assert.ok(code.includes('[itemprop="addressCountry"]'));
 const shell=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.ok(shell.includes('Customer pays return postage.'));assert.ok(!shell.includes('$6.95'));
});
