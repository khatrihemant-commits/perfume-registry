'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {inventory,inspect}=require('../audit-search-metadata.cjs');
const {shoppingLinks}=require('../lib/guide-shopping-links.cjs');
const {createWorker}=require('../audit-route-rendering.cjs');
const {JSDOM}=require('jsdom');
test('canonical brand/category and mapped guide source metadata have no exact duplicates or missing fields',()=>{
 const r=inspect(inventory());assert.deepEqual(r.errors,[]);assert.equal(r.counts.category,4);assert.equal(r.counts.guide,285);assert.equal(r.counts.brand,141);
 assert.ok(inspect([{kind:'guide',path:'/a',title:'Same',description:'Same',heading:'Same'},{kind:'guide',path:'/b',title:'Same',description:'Same',heading:''}]).errors.length>=3);
});
test('shopping links use referenced existing product collections and real note-filter UI, not invented note pages',()=>{
 const links=shoppingLinks({title:'Vanilla guide',featuredSkus:['1']},[{id:'1',brand:'Example',category:'unisex'},{id:'2',brand:'Other',category:'mens'}],{example:{name:'Example'}},{vanilla:{keywords:['vanilla']}});
 assert.deepEqual(links.map(l=>l.href),['/brand/example','/shop/unisex-fragrances']);
 assert.deepEqual(shoppingLinks({title:'Unrelated',featuredSkus:[]},[],{},{}),[]);
});
test('category initial H1 is editorial heading rather than SERP title, with full description and brand discovery links',async()=>{
 const mf=createWorker();
 try{
  const r=await mf.dispatchFetch('https://www.perfumeregistry.com/shop/mens-cologne');assert.equal(r.status,200);
  const dom=new JSDOM(await r.text());try{
   assert.equal(dom.window.document.querySelector('#view-shop h1').textContent,require('../../assets/organic-growth-hubs.json')['/shop/mens-cologne'].heading);
   assert.match(dom.window.document.querySelector('meta[name=description]').content,/Compare|Browse top brands/);
  }finally{dom.window.close();}
  const b=await mf.dispatchFetch('https://www.perfumeregistry.com/brand/dior'),html=await b.text();
  assert.match(html,/href="\/catalog\/page\/1"/);assert.doesNotMatch(html,/href="\/shop#noteFilterPills"/);assert.match(html,/href="\/shop\/mens-cologne"/);
 }finally{await mf.dispose();}
});
