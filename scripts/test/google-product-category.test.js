'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {googleProductCategory:category,categories}=require('../lib/google-product-category.cjs');
test('Google taxonomy mapping prioritizes product function over perfume branding',()=>{
 for(const [type,id] of [['Eau De Parfum Spray (Tester) 3.4 oz','479'],['Mini EDT .1 oz','479'],['Body Mist 8 oz','479'],['Deodorant Body Spray 5 oz','484'],['Body Lotion 8 oz','2592'],['Shower Gel 8 oz','2915'],['After Shave Lotion 2 oz','2915'],['Gift Set -- EDP + Body Lotion','2915'],['Bakhoor Incense','536'],['Scented Candle','536'],['Home Diffuser','536'],['Alcohol Free Mist for Dogs','503733'],['Refillable Perfume Travel Atomizer','2915'],['','2915']])assert.equal(category({type,name:'Perfume brand'}),id,type);
});
test('every eligible shipped XML item has exactly one supported Google category',()=>{
 const {JSDOM}=require('jsdom'),fs=require('node:fs');
 const dom=new JSDOM(fs.readFileSync(require('node:path').resolve(__dirname,'../../feed.xml'),'utf8'),{contentType:'application/xml'});
 try{const items=[...dom.window.document.querySelectorAll('item')];assert.ok(items.length>10000);for(const item of items){const nodes=item.getElementsByTagNameNS('http://base.google.com/ns/1.0','google_product_category');assert.equal(nodes.length,1);assert.ok(Object.values(categories).includes(nodes[0].textContent));}}finally{dom.window.close();}
});
