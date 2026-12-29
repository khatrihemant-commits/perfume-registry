'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),rows=require('../lib/approved-guide-batches.cjs').pairs(),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('only the 83 approved pairs are included; no existing registered guide route is reassigned',()=>{
 assert.equal(rows.filter(r=>r.batch==='cycle138').length,50);assert.equal(rows.filter(r=>r.batch==='refined').length,33);
 const routes=require('../spanish-route-map.json'),paths=rows.flatMap(r=>[r.en,r.es]);assert.equal(new Set(paths).size,166);
 for(const r of rows){assert.equal(routes[r.en],undefined);assert.ok(!Object.values(routes).includes(r.es));}
 for(const [p,h]of Object.entries(require('../cycle58-protected.json')))assert.equal(crypto.createHash('sha256').update(require('../lib/build-engine-config-boundary.cjs').historicalSource(p,read(p))).digest('hex'),h,p);
});
test('normal build integrates both batches after existing article writers and before sitemap eligibility and sharding',()=>{
 const build=read('build.sh'),command='node scripts/integrate-approved-guide-batches.cjs';assert.equal(build.split(command).length,2);
 assert.ok(build.indexOf(command)>build.indexOf('node scripts/generate-cycles-102-106.cjs'));
 assert.ok(build.indexOf(command)<build.indexOf('node scripts/audit-sitemap-purity.cjs'));
 assert.ok(build.indexOf(command)<build.indexOf('parallel_steps scripts/generate-sitemap-shards.cjs scripts/minify-public-assets.cjs'));
 assert.ok(!build.includes('node deliverables/guide-asset-integration/integrate.cjs'));
});
test('every approved route appears exactly once in its language inventory and both hubs expose the new links',()=>{
 for(const [lang,file,hub]of [['en','sitemap.xml','public/guide-content/index.html'],['es','sitemap-es.xml','public/guide-content-es/index.html']]){
  const xml=read(file),entries=require('../lib/sitemap-urlset.cjs').entries(xml,{serialize:false}).map(e=>e.location);assert.equal(new Set(entries).size,entries.length);
  const dom=new JSDOM(read(hub));try{for(const r of rows){assert.equal(entries.filter(u=>u==='https://www.perfumeregistry.com'+r[lang]).length,1);assert.equal([...dom.window.document.querySelectorAll('a')].filter(a=>a.getAttribute('href')===r[lang]).length,1);}}finally{dom.window.close();}
 }
 assert.deepEqual(JSON.parse(read('public/assets/approved-guide-pairs.json')),rows);
});
test('existing overlay collision guards and exact Cycle138/PR216 content hash boundaries remain enabled',()=>{
 const refined=read('deliverables/guide-asset-integration/integrate.cjs'),cycle=read('scripts/integrate-cycle138.cjs'),orchestrator=read('scripts/integrate-approved-guide-batches.cjs');
 assert.match(refined,/Existing English guide/);assert.match(refined,/Existing localized record or alias/);assert.match(cycle,/Existing HTML collision/);
 assert.ok(orchestrator.indexOf('cycle.integrate(root,false)')<orchestrator.indexOf('refined.apply(plan)'));
 assert.match(read('scripts/lib/approved-guide-batches.cjs'),/Approved Cycle138 HTML hash/);
});
test('new guide cards participate in existing client search and counts without hiding previous cards',()=>{
 for(const lang of ['en','es']){const dom=new JSDOM(read('public/guide-content'+(lang==='es'?'-es':'')+'/index.html'),{runScripts:'outside-only'});try{
 const d=dom.window.document;assert.equal(d.querySelectorAll('[data-guide-card]').length,491);assert.match(d.querySelector('#guide-search-status').textContent,/^491 /);
 dom.window.eval(read('assets/guide-hub.js'));d.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
 const input=d.querySelector('input[type=search]');input.value=rows[0][lang];input.dispatchEvent(new dom.window.Event('input'));
 assert.ok([...d.querySelectorAll('[data-guide-card]')].some(c=>!c.hidden&&c.querySelector('a').getAttribute('href')===rows[0][lang]));
 }finally{dom.window.close();}}
});
test('historical build comparison reverses only the exact approved hook relocation, rejecting unrelated edits',()=>{
 const {restore}=require('../lib/approved-guide-build-boundary.cjs'),pin=require('../data/approved-guide-build-boundary.json'),source=read('build.sh');
 assert.equal(crypto.createHash('sha256').update(restore(source)).digest('hex'),pin.beforeSHA256);assert.throws(()=>restore(source+'# unrelated\n'),/boundary change/);
});
