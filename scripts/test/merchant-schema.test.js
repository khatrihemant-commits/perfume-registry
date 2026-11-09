'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{inspect,products}=require('../audit-merchant-schema.cjs');
function valid(){return {'@type':'Product',name:'Example',image:'https://images.example.com/bottle.jpg',description:'Real catalog facts',brand:{'@type':'Brand',name:'Example'},offers:{price:'45.89',priceCurrency:'USD',shippingDetails:{shippingRate:{value:'7.95'},shippingDestination:{addressCountry:'US'},deliveryTime:{}},hasMerchantReturnPolicy:{returnPolicyCategory:'https://schema.org/MerchantReturnFiniteReturnWindow',merchantReturnDays:30,returnFees:'https://schema.org/ReturnFeesCustomerResponsibility'}}};}
test('merchant checker catches every screenshot field and accepts brand without inventing GTIN',()=>{
 const p=valid();assert.deepEqual(inspect(p).errors,[]);assert.equal(p.gtin,undefined);
 for(const key of ['image','description','brand']){const bad=valid();delete bad[key];assert.ok(inspect(bad).errors.length,key);}
 for(const key of ['shippingDetails','hasMerchantReturnPolicy']){const bad=valid();delete bad.offers[key];assert.ok(inspect(bad).errors.some(e=>e.includes(key)),key);}
});
test('all nested Product entities are audited, including a second incomplete Product',()=>{
 const graph={'@graph':[valid(),{'@type':'Product',name:'Broken'}]};const list=products(graph);assert.equal(list.length,2);assert.ok(list.flatMap(p=>inspect(p).errors).some(e=>e.includes('image')));
 assert.equal(products({'@type':'ItemList',itemListElement:[{'@type':'ListItem',name:'Example',url:'/products/test'}]}).length,0);
});
test('placeholder/logo images are disclosed as data gaps, not silently accepted as product photography',()=>{
 const p=valid();p.image='https://example.com/assets/logo.png';assert.ok(inspect(p).warnings.length);p.image='https://example.com/noimage_n1.gif';assert.ok(inspect(p).warnings.length);
});
