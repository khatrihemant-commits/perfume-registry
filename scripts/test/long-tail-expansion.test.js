'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),lib=require('../lib/long-tail-expansion.cjs'),catalog=require('../../products.json'),scale=require('../lib/catalog-scale.cjs'),unit=require('../../assets/product-unit-value.js'),{retailPrice}=require('../../assets/catalog-policy.js');
test('Cycle61–62 expansion activates only substantial literal catalog predicates without duplicate memberships',()=>{
 const plan=scale.plan(catalog),p=plan.expansion,signatures=new Set();assert.equal(p.rows.length,22);assert.equal(p.pages.length,21);assert.equal(p.rows.find(r=>r.key==='afnan-9pm').state,'deferred');for(const h of p.pages){assert.ok(h.items.length>=12);assert.ok(!signatures.has(lib.signature(h.items)));signatures.add(lib.signature(h.items));const definition=lib.definitions.find(d=>'scale-intent-'+d.key===h.key);assert.ok(h.items.every(definition.test));assert.equal(h.items.length,plan.products.filter(definition.test).length);assert.ok(!plan.filters.filter(x=>x!==h).some(x=>lib.signature(x.items)===lib.signature(h.items)),h.key);}
});
test('exactly matching existing membership reuses its intent owner and zero/small cohorts never publish',()=>{
 const d=lib.definitions[0],items=catalog.filter(d.test),owner={en:'/brand/existing',es:'/es/marca/existing',items};const p=lib.expand(items,[owner],new Map());assert.equal(p.rows[0].state,'reuse');assert.equal(p.rows[0].en,owner.en);assert.ok(!p.pages.some(h=>h.key==='scale-intent-'+d.key));const empty=lib.expand([],[],new Map());assert.equal(empty.pages.length,0);assert.ok(empty.rows.every(r=>r.state==='deferred'&&r.en===null));
});
test('bilingual commercial copy uses actual prices, strict literal unit facts and unspecified packaging, not market-superiority claims',()=>{
 for(const es of [false,true])for(const p of [catalog.find(p=>unit.facts(p,retailPrice(p.price))),{id:'fixture',name:'Set',type:'Gift Set',price:20,size:'3 pieces'}]){const html=lib.context(p,es);assert.ok(html.includes(retailPrice(p.price).toFixed(2)));assert.ok(html.includes(p.size));if(!unit.facts(p,retailPrice(p.price)))assert.match(html,/unavailable|no está disponible/);assert.doesNotMatch(html,/better than Jomashop|lower than Jomashop|lowest price guaranteed|precio más bajo garantizado/i);}
 const ordinary=lib.context({id:'x',type:'Spray',price:10,size:'1 oz'},false);assert.match(ordinary,/Unspecified/);
});
