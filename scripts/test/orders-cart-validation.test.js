'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const catalog=[{id:'123',slug:'fixture',name:'Fixture',brand:'Test',price:20},{id:'456',slug:'fixture-two',name:'Fixture two',price:40}];
test('server calculates catalog prices and does not trust client item fields',async()=>{
 const {calculateOrderLines}=await import('../../workers/orders-cart-validation.mjs');const result=calculateOrderLines([{id:'123',quantity:2,price:0.01,name:'wrong'}],catalog);
 assert.equal(result.items[0].price,30);assert.equal(result.items[0].name,'Fixture');assert.equal(result.subtotalCents,6000);assert.equal(result.shippingCents,0);assert.equal(result.totalCents,6000);
 const discounted=calculateOrderLines([{id:'123',quantity:1}],catalog,{validatedDiscountCents:300});assert.equal(discounted.totalCents,3495);
});
test('missing, duplicate, invalid, unavailable and ambiguous catalog entries fail closed',async()=>{
 const {calculateOrderLines}=await import('../../workers/orders-cart-validation.mjs');
 for(const [lines,products,options] of [
  [[{id:'missing',quantity:1}],catalog,{}],[[{id:'123',quantity:0}],catalog,{}],[[{id:'123',quantity:1},{id:'123',quantity:1}],catalog,{}],
  [[{id:'123',quantity:1}],[{...catalog[0],active:false}],{}],[[{id:'123',quantity:1}],[catalog[0],catalog[0]],{}],[[{id:'123',quantity:1}],catalog,{validatedDiscountCents:3001}]
 ])assert.throws(()=>calculateOrderLines(lines,products,options));
});
test('server retail price matches storefront tier and rounding around threshold',async()=>{
 const {calculateOrderLines}=await import('../../workers/orders-cart-validation.mjs'),{retailPrice}=require('../../assets/catalog-policy.js');
 for(const price of [0.99,10.01,29.99,30,30.01,99.95]){const item={id:'abc',slug:'fixture',price},order=calculateOrderLines([{id:'abc',quantity:1}],[item]);assert.equal(order.items[0].unitPrice,retailPrice(price));}
});
