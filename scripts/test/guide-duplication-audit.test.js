'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {textOf,shingles,jaccard,clusters,familyOf,summarize,pairwise,auditGuides}=require('../audit-guide-duplication.cjs');

test('shingles builds 8 word sets and ignores case',()=>{
  const a=shingles('One two three four five six seven eight nine ten');
  const b=shingles('one two three four five six seven eight nine ten');
  assert.equal(a.size,3);
  assert.deepEqual(a,b);
});

test('jaccard measures overlap',()=>{
  const a=new Set(['a b','b c','c d']),b=new Set(['a b','b c','x y']);
  assert.equal(jaccard(a,b),2/4);
  assert.equal(jaccard(new Set(),new Set()),0);
});

test('clusters groups connected similar pairs only',()=>{
  const c=clusters([['a','b',0.9],['b','c',0.8],['x','y',0.6]]);
  assert.deepEqual(c,[['a','b','c'],['x','y']]);
  assert.deepEqual(clusters([]),[]);
});

test('familyOf classifies known guide shapes',()=>{
  assert.equal(familyOf('armaf-vs-creed'),'vs');
  assert.equal(familyOf('afnan-perfume-questions-and-buying-guide'),'brand-question');
  assert.equal(familyOf('best-winter-colognes-for-men'),'listicle');
  assert.equal(familyOf('perfume-vs-cologne'),'vs');
  assert.equal(familyOf('how-to-spot-fake-perfume'),'other');
});

test('textOf joins searchable text and strips html',()=>{
  const g={title:'T',intro:['i1'],items:[{name:'n',tagline:'t',body:'b'}],tips:[{label:'l',text:'x'}],faq:[{q:'q',a:'a'}],content:'<p>Hello <strong>world</strong></p><script>bad()</script>'};
  const t=textOf(g);
  assert.match(t,/Hello world/);
  assert.doesNotMatch(t,/bad\(\)/);
  assert.equal(textOf(null),'');
});

test('summarize reports distribution',()=>{
  const s=summarize([['a','b',0.4],['a','c',0.6],['b','c',1]],3);
  assert.equal(s.pairs,3);
  assert.equal(s.max,1);
  assert.equal(s.pairsAboveHalf,2);
  assert.equal(summarize([],0).mean,0);
});

test('auditGuides flags boilerplate family and passes diverse library',()=>{
  const boilerplate=Object.fromEntries(Array.from({length:6},(_,i)=>['brand'+i+'-vs-other',{title:'X vs Y',intro:['Same shared intro paragraph with many words in common across every single guide in this family.'],faq:[{q:'Which lasts longer?',a:'Duration cannot be ranked reliably for two entire brands.'}]}]));
  const diverse={'real-guide-one':{title:'One',intro:['Completely different subject matter about citrus notes and summer wear.']},'real-guide-two':{title:'Two',intro:['Another genuinely distinct topic covering vintage bottle formats and storage.']}};
  const flagged=auditGuides(boilerplate,{family:'vs'});
  const clean=auditGuides(diverse,{});
  assert.ok(flagged.stats.mean>=0.5,JSON.stringify(flagged.stats));
  assert.equal(flagged.stats.pairsAboveHalf,flagged.stats.pairs);
  assert.ok(clean.stats.mean<0.5);
  assert.ok(flagged.clusters.length>=1);
});

test('pairwise returns sorted pairs',()=>{
  const m=new Map([['a',new Set(['x'])],['b',new Set(['x'])],['c',new Set(['x','y'])]]);
  const p=pairwise(m);
  assert.equal(p[0][2],1);
  assert.equal(p.length,3);
  assert.ok(p.every((pair,i)=>i===0||pair[2]<=p[i-1][2]));
});
