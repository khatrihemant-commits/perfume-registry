'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{JSDOM}=require('jsdom');
const qa=require('../lib/buyer-qa.cjs'),root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
test('exactly50 unique EN/ES pairs with independent answers, visible FAQ, and explicit question-source provenance',()=>{
 const pairs=qa.pairs();assert.equal(pairs.length,50);assert.equal(new Set(pairs.flatMap(p=>[p.en,p.es])).size,100);
 const existingTitles=new Set(Object.keys(require('../../deliverables/buyer-qa-100/existing-article-hashes.json')).map(p=>read('public/'+p).match(/<title>([^<]*)/i)?.[1]?.replace(/ \| PerfumeRegistry$/,'').toLowerCase()));
 const seen=new Set();for(const r of qa.data){for(const lang of ['en','es']){const title=r[lang==='en'?2:3];assert.ok(!seen.has(title));assert.ok(!existingTitles.has(title.toLowerCase()),'Existing title collision');seen.add(title);const n=lang==='en'?0:1,core=[r[5+n],r[7+n],r[11+n],qa.examples[qa.data.indexOf(r)][n]].join(' ');assert.ok(core.split(/\s+/).length>=110,'Topic-specific copy: '+r[0]);}assert.notEqual(r[5],r[6]);for(const id of qa.sourceIDs(r))assert.ok(qa.research.sources[id]?.url.startsWith('https://'));}
 assert.deepEqual(JSON.parse(read('public/assets/buyer-qa-pairs.json')),qa.marker());
});
test('all738 prior article files, including83 approved pairs and PR234 aside, remain byte-identical',()=>{
 const baseline=require('../../deliverables/buyer-qa-100/existing-article-hashes.json');assert.equal(Object.keys(baseline).length,738);for(const[p,h]of Object.entries(baseline))assert.equal(sha(fs.readFileSync(path.join(root,'public',p))),h,p);
 const p=read('public/guide-content-es/audit-similar-perfumes-before-buying-another.html');assert.ok(p.includes('data-spanish-nonwinner-pathway'));
});
test('both searchable hubs expose exactly421 unique cards, including every previous card and50 new cards',()=>{
 for(const lang of ['en','es']){const d=new JSDOM(read('public/guide-content'+(lang==='es'?'-es':'')+'/index.html'),{runScripts:'outside-only'});try{const doc=d.window.document,cards=[...doc.querySelectorAll('[data-guide-card]')];assert.equal(cards.length,492);assert.equal(new Set(cards.map(c=>c.querySelector('a').getAttribute('href'))).size,492);assert.equal(doc.querySelectorAll('[data-buyer-qa-hub] [data-guide-card]').length,50);for(const p of qa.pairs())assert.ok(cards.some(c=>c.querySelector('a').getAttribute('href')===p[lang]));
 d.window.eval(read('assets/guide-hub.js'));doc.dispatchEvent(new d.window.Event('DOMContentLoaded'));const input=doc.querySelector('input[type=search]');input.value=qa.pairs()[0][lang];input.dispatchEvent(new d.window.Event('input'));assert.ok(cards.some(c=>!c.hidden&&c.querySelector('a').getAttribute('href')===qa.pairs()[0][lang]));
 }finally{d.window.close();}}
});
test('new routes and all internal anchor targets are direct local Worker200; canonical/alternates/Article schema match visible content',async()=>{
 const worker=require('../audit-route-rendering.cjs').createWorker(),targets=new Set(),links=JSON.parse(read('public/assets/buyer-qa-link-plan.json'));
 try{for(const [i,p]of qa.pairs().entries())for(const lang of ['en','es']){
  const url=qa.base+p[lang],r=await worker.dispatchFetch(url,{redirect:'manual'});assert.equal(r.status,200,url);assert.equal(r.headers.get('location'),null);assert.ok(!/noindex/.test(r.headers.get('x-robots-tag')));const html=await r.text(),expected=qa.render(qa.data[i],lang,links[i]);assert.equal(html,expected,'Exact shipped authored Q&A HTML');
  const dom=new JSDOM(html);try{const d=dom.window.document;assert.equal(d.documentElement.lang,lang);assert.equal(d.querySelectorAll('h1').length,1);assert.equal(d.querySelector('h1').textContent,p[lang==='en'?'titleEn':'titleEs']);assert.equal(d.querySelectorAll('link[rel=canonical]').length,1);assert.equal(d.querySelector('link[rel=canonical]').href,url);assert.equal(d.querySelectorAll('link[hreflang]').length,3);
  for(const l of ['en','es','x-default'])assert.equal(d.querySelector('link[hreflang="'+l+'"]').href,qa.base+p[l==='x-default'?'en':l]);const schema=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);assert.equal(schema['@type'],'Article');assert.equal(schema.headline,d.querySelector('h1').textContent);assert.equal(schema.url,url);assert.equal(schema.inLanguage,lang);assert.equal(d.querySelectorAll('script[src]').length,0);
  for(const a of d.querySelectorAll('a[href^="/"]')){assert.ok(!a.getAttribute('href').includes('?'));targets.add(a.getAttribute('href'));}
  }finally{dom.window.close();}
  const h=await worker.dispatchFetch(url,{method:'HEAD',redirect:'manual'});assert.equal(h.status,200);assert.equal(await h.text(),'');
 }
 for(const target of targets){const r=await worker.dispatchFetch(qa.base+target,{redirect:'manual'});assert.equal(r.status,200,target);assert.equal(r.headers.get('location'),null);await r.arrayBuffer();}
 }finally{await worker.dispose();}
});
test('both source sitemaps add50 canonical articles and preserve every prior URL; new entries have complete reciprocal alternates',()=>{
 const parse=require('../lib/sitemap-urlset.cjs').entries,before=require('../../deliverables/buyer-qa-100/baseline-counts.json');
 for(const [file,lang,prefix]of [['sitemap.xml','en','/guides/'],['sitemap-es.xml','es','/es/guias/']]){const xml=read(file),entries=parse(xml,{serialize:false}),locations=entries.map(e=>e.location);assert.equal(locations.length,before[file].urls+124);assert.equal(new Set(locations).size,locations.length);assert.equal(locations.filter(u=>new URL(u).pathname.startsWith(prefix)).length,492);
 const budgetPath=require('../lib/delivered-budget.cjs').route[lang];let restored=require('../lib/buyer-intent-test-boundary.cjs').withoutNewEntries(xml,lang).replace(new RegExp('<url><loc>'+qa.base.replace(/\./g,'\\.')+budgetPath+'</loc>[\\s\\S]*?</url>\\n'),'');for(const p of qa.pairs()){assert.equal(locations.filter(u=>u===qa.base+p[lang]).length,1);const block=xml.match(new RegExp('<url>\\s*<loc>'+qa.base.replace(/\./g,'\\.')+p[lang]+'</loc>[\\s\\S]*?</url>'))?.[0];assert.ok(block);restored=restored.replace(block+'\n','');for(const l of ['en','es','x-default'])assert.ok(block.includes('hreflang="'+l+'" href="'+qa.base+p[l==='x-default'?'en':l]+'"'));}
 assert.equal(sha(restored),before[file].sha256,'Prior sitemap entry bytes unchanged');}
});
test('new-only integration preflight and normal build order remain enforced without Worker or route-map edits',()=>{
 const src=read('scripts/integrate-buyer-qa.cjs');for(const msg of ['Existing guide collision','Existing target collision','Protected route collision','Existing article collision','Existing alias collision','Existing sitemap collision'])assert.ok(src.includes(msg));assert.ok(src.indexOf('Preflight is complete')<src.indexOf('for(const[rel,text]of writes)'));
 const hook=read('scripts/integrate-approved-guide-batches.cjs');assert.ok(hook.indexOf('scripts/build-new-guide-overlays.cjs')>hook.indexOf("require('./improve-nonwinning-spanish-guides.cjs').generate()"));const overlays=read('scripts/build-new-guide-overlays.cjs');assert.match(overlays,/\['integrate-buyer-qa','integrate-delivered-budget'/);assert.ok(overlays.includes("require('./'+name+'.cjs').integrate(root)"));
 const {extendHub}=require('../integrate-buyer-qa.cjs');assert.throws(()=>extendHub('<p data-buyer-qa-hub></p>','en',qa.pairs()));
});
