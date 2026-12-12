'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),{JSDOM}=require('jsdom');
const base='https://www.perfumeregistry.com',norm=s=>String(s||'').replace(/\s+/g,' ').trim(),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function signature(html){const dom=new JSDOM(html,{url:base});try{const d=dom.window.document,product=d.querySelector('#view-product #pdName'),core=product?d.querySelector('#view-product'):d.querySelector('main article')||d.querySelector('article')||d.querySelector('main');assert.ok(core,'Missing ranking core');const copy=core.cloneNode(true);
 // Current merchant facts are not ranking copy: never restore stale prices or
 // availability to satisfy this guard. Existing catalog/merchant guards validate them.
 const facts='#pdPrice,#pdAvailability,#pdCatalogChoices,#pdVerifiedCues,#pdUnitValue,#pdRelatedSection,#pdMobileBuyBar,.price,.card-unit-value,[data-cycle71-guide-hub],script,style,template,button,input,select,textarea';
 for(const n of copy.querySelectorAll(facts))n.remove();
 const text=norm(copy.textContent).replace(/(?:USD\s*|US\$\s*|\$\s*)\d[\d,.]*/g,'<CURRENT_PRICE>');
 return {title:d.title,h1:[...d.querySelectorAll('h1')].map(n=>norm(n.textContent)),headings:[...copy.querySelectorAll('h2,h3,h4,h5,h6')].map(n=>[n.tagName,norm(n.textContent)]),canonicals:[...d.querySelectorAll('link[rel="canonical"]')].map(n=>n.getAttribute('href')),hreflang:[...d.querySelectorAll('link[rel="alternate"][hreflang]')].map(n=>[n.hreflang,n.getAttribute('href')]).sort(),coreLinks:[...copy.querySelectorAll('a[href]')].map(n=>[norm(n.textContent),n.getAttribute('href')]),coreSHA256:sha(text)};
 }finally{dom.window.close();}}
async function observe(worker,url){const chain=[],seen=new Set();let current=url;for(let n=0;n<8;n++){assert.ok(!seen.has(current),'Redirect loop');seen.add(current);const r=await worker.dispatchFetch(current,{redirect:'manual'}),location=r.headers.get('location');chain.push({url:current,status:r.status,location});const html=await r.text();if([301,302,307,308].includes(r.status)){assert.ok(location);current=new URL(location,current).href;assert.equal(new URL(current).origin,base);continue;}return {chain,...(r.status===200?{signature:signature(html)}:{})};}throw Error('Ranking redirect chain exceeded limit');}
function assertUnchanged(expected,actual,url){assert.deepEqual(actual,expected,'Protected Spanish ranking content changed: '+url);}
function disposition(url){
 const policy=require('../data/spanish-ranking-protected.json'),baseline=require('../data/spanish-ranking-baseline.json');
 if(policy.pages.some(r=>r.url===url)||baseline.pages.some(r=>r.observed.chain.some(h=>h.url===url)))return 'PROTECTED';
 if(require('./consolidated-93-95.cjs').protectedRoute(url))return 'PROTECTED_LEGACY';
 if(policy.observedOutsideTop20.some(r=>r.url===url))return 'REVIEW_ELIGIBLE';
 return 'HOLD';
}
module.exports={signature,observe,assertUnchanged,disposition};
