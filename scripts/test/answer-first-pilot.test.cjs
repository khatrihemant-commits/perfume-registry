'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const {data,entry,apply}=require('../lib/answer-first-pilot.cjs');
const routes=require('../spanish-route-map.json');
const expected=['/es/guias/como-comprobar-fragancias-de-armaf','/es/guias/como-comprobar-fragancias-de-calvin-klein','/es/guias/hugo-boss-frente-a-calvin-klein','/guides/hugo-boss-vs-calvin-klein','/guides/carolina-herrera-vs-yves-saint-laurent'];
test('exact five route allowlist and no accidental counterpart activation',()=>{
 assert.deepEqual(Object.keys(data.pages).sort(),expected.sort());
 for(const [route,p]of Object.entries(data.pages))assert.equal(entry(p.slug,p.language).route,route);
 for(const [slug,lang]of [['is-armaf-authentic-how-to-verify','en'],['is-calvin-klein-authentic-how-to-verify','en'],['carolina-herrera-vs-yves-saint-laurent','es'],['bleu-de-chanel-edp-vs-parfum','es']]){
  assert.equal(entry(slug,lang),null);assert.equal(apply('exact unchanged bytes',slug,lang),'exact unchanged bytes');
 }
});
test('direct answer precedes concrete sections; templates cannot restore catalog tables; approved notices removed and identities survive',()=>{
 for(const [route,p]of Object.entries(data.pages)){
  const en='/guides/'+p.slug,es=routes[en],notice=p.language==='es'?'Revisión pendiente: original':'Editorial review status: original';
  const input='<!doctype html><html lang="'+p.language+'"><head><title>Existing title</title><link rel="canonical" href="https://www.perfumeregistry.com'+route+'"><link rel="alternate" hreflang="en" href="https://www.perfumeregistry.com'+en+'"><link rel="alternate" hreflang="es" href="https://www.perfumeregistry.com'+es+'"><script type="application/ld+json">'+JSON.stringify({'@graph':[{'@type':'Article',datePublished:'2024-01-01',dateModified:'2025-01-01'},{'@type':'FAQPage',mainEntity:[{text:'stale claim'}]},{'@type':'ItemList',itemListElement:[]}]})+'</script></head><body><main><article><h1>Original headline</h1><p>'+notice+'</p><table><tr><td>interrupting price</td></tr></table><p>old generic copy</p></article><section>late shared template</section></main></body></html>';
  const output=apply(input,p.slug,p.language),dom=new JSDOM(output);try{const d=dom.window.document,a=d.querySelector('article');
   assert.equal(a.children[0].tagName,'H1');assert.equal(a.children[1].getAttribute('data-pilot-direct-answer'),'');assert.equal(a.children[1].textContent,p.answer);
   assert.equal(d.title,'Existing title');assert.equal(d.querySelector('link[rel=canonical]').getAttribute('href'),'https://www.perfumeregistry.com'+route);
   assert.equal(d.querySelector('link[hreflang=es]').getAttribute('href'),'https://www.perfumeregistry.com'+es);
   assert.ok(!a.textContent.includes(notice));assert.equal(a.querySelector('[data-pilot-review]'),null);assert.doesNotMatch(a.textContent,/Editorial review status:|Revisión pendiente:|awaiting owner approval|pendiente de aprobación/);
   assert.equal(d.querySelectorAll('table').length,0);assert.ok(!d.body.textContent.includes('late shared template'));
   const schema=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);assert.equal(schema['@graph'].length,1);assert.equal(schema['@graph'][0].datePublished,'2024-01-01');assert.equal(schema['@graph'][0].dateModified,'2025-01-01');
   assert.equal(apply(output,p.slug,p.language),output,'idempotent final ownership');
   assert.ok(a.querySelector('[data-pilot-secondary]').textContent.length<a.textContent.length/2,'short secondary');
  }finally{dom.window.close();}
 }
});
test('copy has explicit research limits and official source ownership without new ASCII hyphens',()=>{
 for(const p of Object.values(data.pages)){
  assert.ok(p.unverified.length);for(const text of [p.answer,...p.sections.flatMap(s=>[s.heading,...s.paragraphs||[],...s.steps||[]])])assert.ok(!text.includes('-'),text);
  for(const s of p.sections)for(const id of s.sources||[])assert.match(data.sources[id].url,/^https:\/\/(?:armaf\.com|www\.(?:calvinklein\.(?:us|co\.uk)|hugoboss\.com|carolinaherrera\.com|yslbeautyus\.com))\//);
 }
});
