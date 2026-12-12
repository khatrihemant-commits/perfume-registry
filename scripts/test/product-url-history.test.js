'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const {compile}=require('../generate-product-url-aliases.cjs'),{createWorker}=require('../audit-route-rendering.cjs');
const history=require('../data/product-url-history.json'),catalog=require('../../products.json');
test('all unambiguous historical aliases point to a stable SKU, never fuzzy names or multi-owner slugs',()=>{
 const result=compile(history,catalog),live=new Set(catalog.map(p=>p.slug));let active=0;const ids=new Set(catalog.map(p=>String(p.id)));
 for(const [slug,id]of Object.entries(result.aliases)){assert.equal(live.has(slug),false);assert.deepEqual(history.owners[slug],[id]);if(ids.has(id))active++;}
 assert.equal(active,result.summary.recoverable);assert.ok(active>10000);
 for(const slug of result.ambiguous)assert.equal(Object.hasOwn(result.aliases,slug),false);
 const fixture=compile({version:1,owners:{old:['a'],conflict:['a','b'],current:['b'],retired:['gone']}},[{id:'a',slug:'current'}]);assert.deepEqual(Object.keys(fixture.aliases).sort(),['old','retired']);assert.deepEqual(fixture.summary,{recoverable:1,removed:1,ambiguous:1});
});
test('historical URL allocator preserves existing URLs and prevents reassignment across supplier refreshes',()=>{
 const code=`from scripts.product_url_history import SlugAllocator, merge_history
h={'version':1,'owners':{'old':['1'],'ambiguous':['1','2']}}
prior=[{'id':'1','slug':'stable'},{'id':'2','slug':'stable-2'}]
a=SlugAllocator(prior,h)
assert a.allocate('2','stable')=='stable-2'
assert a.allocate('1','renamed-title')=='stable'
assert a.allocate('3','old')=='old-2'
assert a.allocate('4','ambiguous')=='ambiguous-2'
try: a.allocate('1','another')
except ValueError: pass
else: raise AssertionError('duplicate ID accepted')
b=SlugAllocator(prior,h)
assert b.allocate('new','stable')=='stable-3'
m=merge_history(h,prior)
assert m['owners']['stable']==['1'] and 'stable' not in h['owners']
assert merge_history(m,prior)==m
`;
 const r=spawnSync('python3',['-c',code],{cwd:require('node:path').resolve(__dirname,'../..'),encoding:'utf8'});assert.equal(r.status,0,r.stderr);
});
test('sample historical links resolve in one hop in both languages and quarantined links do not redirect',async()=>{
 const result=compile(history,catalog),byId=new Map(catalog.map(p=>[String(p.id),p]));const active=Object.entries(result.aliases).filter(([,id])=>byId.has(id));
 const samples=active.filter((_,i)=>i%Math.max(1,Math.floor(active.length/20))===0).slice(0,20);
 const mf=createWorker();try{for(const [slug,id]of samples)for(const prefix of ['/products/','/es/productos/'])for(const method of ['GET','HEAD']){
  const r=await mf.dispatchFetch('https://www.perfumeregistry.com'+prefix+slug+'?srsltid=google',{method,redirect:'manual'});assert.equal(r.status,301,slug);assert.equal(r.headers.get('location'),'https://www.perfumeregistry.com'+prefix+byId.get(id).slug);assert.equal(await r.text(),'');
 }
 const live=new Set(catalog.map(p=>p.slug));const ambiguous=result.ambiguous.find(s=>!live.has(s));if(ambiguous){const r=await mf.dispatchFetch('https://www.perfumeregistry.com/products/'+ambiguous,{redirect:'manual'});assert.equal(r.status,200);assert.equal(r.headers.get('location'),null);assert.match(r.headers.get('x-robots-tag'),/noindex/);assert.match(await r.text(),/multiple recorded identities/);}
 }finally{await mf.dispose();}
});
