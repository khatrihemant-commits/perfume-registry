'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { inspect } = require('../audit-ranked-products.cjs');
test('public monitor checks permanent redirects, canonical, noindex and loops', async () => {
  const original = global.fetch;
  const target = 'https://www.perfumeregistry.com/products/example';
  let mode = 'pass';
  global.fetch = async url => {
    if (url !== target) return new Response(null, { status: mode === 'temporary' ? 302 : 301, headers: { location: mode === 'loop' ? url : target } });
    return new Response(`<link rel="canonical" href="${mode === 'canonical' ? target + '-wrong' : target}">${mode === 'noindex' ? '<meta name="robots" content="noindex">' : ''}`, { status: 200 });
  };
  try {
    assert.equal((await inspect(target + '-old', target)).ok, true);
    for (mode of ['temporary', 'loop', 'canonical', 'noindex']) assert.equal((await inspect(target + '-old', target)).ok, false, mode);
    global.fetch = async () => { throw new Error('network unavailable'); };
    const failure = await inspect(target, target);
    assert.equal(failure.ok, false);
    assert.equal(failure.error, 'network unavailable');
  } finally { global.fetch = original; }
});

test('two permanent redirects are a failure in both result status and printed output',async()=>{
 const {formatResult}=require('../audit-ranked-products.cjs');
 const original=global.fetch;
 const old='https://rangoutlet.com/products/old',alias='https://www.perfumeregistry.com/products/old',target='https://www.perfumeregistry.com/products/current';
 global.fetch=async url=>url===old?new Response(null,{status:301,headers:{location:alias}}):url===alias?new Response(null,{status:301,headers:{location:target}}):new Response(`<link rel="canonical" href="${target}">`,{status:200});
 try{
  const r=await inspect(old,target);
  assert.equal(r.ok,false);assert.equal(r.extraHops,true);
  assert.deepEqual(r.issues,['EXTRA_REDIRECT_HOPS']);
  assert.match(formatResult(r),/^FAIL /);assert.match(formatResult(r),/301 -> 301 -> 200/);
  assert.match(formatResult(r),/EXTRA_REDIRECT_HOPS/);
 }finally{global.fetch=original;}
});

test('missing ranked products remain failures, with checkout inventory context and no fake success',async()=>{
 const {formatResult}=require('../audit-ranked-products.cjs');
 const original=global.fetch,target='https://www.perfumeregistry.com/products/missing';
 global.fetch=async()=>new Response('Not found',{status:404});
 try{
  const r={id:'562425',catalogPresence:'absent',...await inspect(target,target)};
  assert.equal(r.ok,false);assert.ok(r.issues.includes('HTTP_404'));
  const text=formatResult(r);assert.match(text,/^FAIL /);assert.match(text,/SKU absent from checked-out catalog/);
  assert.match(text,/ranked-page alert remains active/);
  // Listing the SKU also cannot turn a broken public page green.
  assert.match(formatResult({...r,catalogPresence:'listed'}),/^FAIL /);
 }finally{global.fetch=original;}
});

test('permanent redirects ending at a missing page retain the final 404 diagnosis',async()=>{
 const original=global.fetch,target='https://www.perfumeregistry.com/products/missing',old='https://rangoutlet.com/products/missing';
 global.fetch=async url=>url===old?new Response(null,{status:301,headers:{location:target}}):new Response('Not found',{status:404});
 try{
  const r=await inspect(old,target);assert.equal(r.ok,false);assert.equal(r.extraHops,false);
  assert.deepEqual(r.issues,['HTTP_404']);
 }finally{global.fetch=original;}
});

test('wrong canonicals, noindex directives and server failures remain failures',async()=>{
 const original=global.fetch,target='https://www.perfumeregistry.com/products/expected';
 try{
  for(const [status,html,headers,issue]of [
   [200,`<link rel="canonical" href="${target}-tester">`,{},'WRONG_CANONICAL'],
   [200,`<link rel="canonical" href="${target}">`,{'x-robots-tag':'noindex'},'NOINDEX'],
   [503,'Unavailable',{},'HTTP_503']
  ]){
   global.fetch=async()=>new Response(html,{status,headers});
   const r=await inspect(target,target);assert.equal(r.ok,false);assert.ok(r.issues.includes(issue));
  }
 }finally{global.fetch=original;}
});

test('a 200 page must describe exactly the expected SKU when identity checking is requested',async()=>{
 const original=global.fetch,target='https://www.perfumeregistry.com/products/expected';
 const page=schemas=>`<link rel="canonical" href="${target}">${schemas.map(s=>`<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('')}`;
 try{
  for(const [schemas,ok]of [
   [[{'@type':'Product',sku:'562425'}],true],
   [[{'@graph':[{'@type':'Product',sku:562425}]}],true],
   [[{'@type':'Product',sku:'different-size'}],false],
   [[],false],
   [[{'@type':'Product',sku:'562425'},{'@type':'Product',sku:'wrong-tester'}],false]
  ]){
   global.fetch=async()=>new Response(page(schemas),{status:200});
   const r=await inspect(target,target,'562425');assert.equal(r.ok,ok);
   if(!ok)assert.ok(r.issues.includes('WRONG_OR_MISSING_PRODUCT_SKU'));
  }
 }finally{global.fetch=original;}
});
