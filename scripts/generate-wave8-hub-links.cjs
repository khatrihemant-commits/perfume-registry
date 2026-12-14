'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
function generate(root=path.resolve(__dirname,'..')){
 const plan=require(path.join(root,'deliverables/buyer-roadmap-pairs-56-60/hub-plan.json')),pairs=require('./integrate-roadmap-sixty.cjs').validated(root),blocked=[...new Set(require('./data/spanish-ranking-baseline.json').pages.flatMap(p=>p.observed.chain.map(h=>new URL(h.url).pathname)))].sort();
 const existing=[...new Set(['36-40','46-50','51-55'].flatMap(range=>Object.keys(require(path.join(root,'deliverables/buyer-roadmap-pairs-'+range+'/hub-plan.json')).hubs)))].sort();assert.deepEqual(plan.existingEnrichedHubsUntouched,existing);for(const route of Object.keys(plan.hubs))assert.ok(!existing.includes(route),'Previously enriched hub must remain untouched');
 assert.deepEqual(plan.protectedPaths,blocked);assert.equal(blocked.length,218);
 assert.equal(plan.details.length,6);assert.equal(plan.details.reduce((n,p)=>n+p.entries.length,0),12);
 for(const h of plan.details){assert.ok(!blocked.includes(h.route));const d=new JSDOM(plan.hubs[h.route]);try{assert.equal(d.window.document.querySelectorAll('[data-wave8-hub-guides]').length,1);assert.ok(!d.window.document.body.textContent.includes('-'));assert.equal(d.window.document.querySelectorAll('a').length,h.entries.length);for(const e of h.entries){const p=pairs.find(p=>p.pair===e.pair);assert.equal(e.route,p[h.lang]);assert.equal(e.title,p[h.lang==='en'?'titleEn':'titleEs']);assert.ok(p.products.some(p=>new URL(p[h.lang==='en'?'brandEn':'brandEs']).pathname===h.route));assert.ok(d.window.document.querySelector('a[href="'+e.route+'"]'));}}finally{d.window.close();}}
 assert.ok(fs.readFileSync(path.join(root,'_worker.js'),'utf8').includes('const WAVE8_HUB_GUIDES='+JSON.stringify(plan.hubs)+';'));return plan;
}
module.exports={generate};
