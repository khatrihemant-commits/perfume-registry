'use strict';
// Read only production probe. Never submits indexing or modifies remote state.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),base='https://www.perfumeregistry.com';
const old=require('../deliverables/buyer-roadmap-pairs-21-25/pairs.json'),catalog=require('../products.json'),baseline=require('./data/spanish-ranking-baseline.json');
const local=process.argv.includes('--local'),worker=local?require('./audit-route-rendering.cjs').createWorker():null;
const targets=old.flatMap(p=>['en','es'].map(lang=>({kind:'guide',path:p[lang],en:p.en,es:p.es,lang})));
for(const id of ['401731','573839']){const p=catalog.find(p=>String(p.id)===id);for(const prefix of ['/products/','/es/productos/'])targets.push({kind:'cro',path:prefix+p.slug});}
for(const lang of ['de','fr']){const p=catalog.find(p=>String(p.id)==='565499');targets.push({kind:'redirect',path:'/'+lang+'/products/'+p.slug,location:base+'/products/'+p.slug});targets.push({kind:'missing',path:'/'+lang+'/products/unknown-verified-missing'});}
targets.push({kind:'missing',path:'/products/unknown-verified-missing'});
// Spread five samples over the complete unchanged 205 page baseline.
for(const i of [0,51,102,153,204]){const p=baseline.pages[i],end=p.observed.chain.at(-1);targets.push({kind:'protected',path:new URL(end.url).pathname,expected:{canonicals:p.observed.signature.canonicals,hreflang:p.observed.signature.hreflang}});}
async function probe(t){const result={...t,url:base+t.path};let dom;try{
 const response=await (worker?worker.dispatchFetch(result.url,{redirect:'manual'}):fetch(result.url,{redirect:'manual',signal:AbortSignal.timeout(15000)}));result.status=response.status;result.location=response.headers.get('location');
 if(t.kind==='redirect'){assert.equal(response.status,301);assert.equal(result.location,t.location);}
 else if(t.kind==='missing'){assert.equal(response.status,404);assert.equal(result.location,null);}
 else{assert.equal(response.status,200);assert.equal(result.location,null);dom=new JSDOM(await response.text());const d=dom.window.document;result.canonical=d.querySelector('link[rel=canonical]')?.href;assert.equal(result.canonical,result.url);
 result.hreflang=Object.fromEntries([...d.querySelectorAll('link[hreflang]')].map(x=>[x.hreflang,x.href]));for(const l of ['en','es','x-default'])assert.ok(result.hreflang[l]);
 if(t.kind==='guide')for(const l of ['en','es','x-default'])assert.equal(result.hreflang[l],base+t[l==='x-default'?'en':l]);
 if(t.kind==='protected'){assert.deepEqual([...d.querySelectorAll('link[rel=canonical]')].map(x=>x.href),t.expected.canonicals);assert.deepEqual(Object.entries(result.hreflang).sort(),t.expected.hreflang.slice().sort());result.parityScope='Exact pinned canonical and hreflang parity';delete result.expected;}
 if(t.kind==='cro'){const table=d.querySelector('[data-product-specifications]'),note=d.getElementById('pdp-order-clarity');assert.ok(table);assert.doesNotMatch(table.textContent,/unspecified|no especificado/i);assert.ok(note);assert.equal(d.getElementById('pdAddBtn').nextElementSibling,note);for(const token of ['$50','$7.95','30'])assert.ok(note.textContent.includes(token));assert.match(note.textContent,/unopened|sin abrir/);result.reassurance=note.textContent;}
 }
 result.passed=true;
}catch(e){result.passed=false;result.error=e.message;result.cause=e.cause?.code||e.cause?.message||null;result.httpObserved=typeof result.status==='number';}finally{dom?.window.close();}return result;}
(async()=>{const results=[];for(let i=0;i<targets.length;i+=5)results.push(...await Promise.all(targets.slice(i,i+5).map(probe)));const report={scope:local?'Local Worker probes only; not live HTTP evidence':'Live read only probes; network failures are not HTTP failures and never count as passed',gsc:'Not accessed: no authenticated Search Console interface in this session',results,passed:results.every(r=>r.passed)};await worker?.dispose();const out=process.argv.slice(2).find(x=>x!=='--local');if(out)fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');else console.log(JSON.stringify(report,null,2));process.exitCode=report.passed?0:1;})();
