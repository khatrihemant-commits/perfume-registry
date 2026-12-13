'use strict';
// Read-only plan derivation; the only build write is a separate new asset.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const base='https://www.perfumeregistry.com',directory='deliverables/buyer-roadmap-pairs-36-40';
const slugs=['lancome','givenchy','prada','marc-jacobs','tom-ford','chanel','french-avenue','khadlaj','arabiyat-prestige','guerlain','parfums-de-marly','lattafa','armaf'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function plan(root=path.resolve(__dirname,'..')){
 const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/spanish-routes.js'),'utf8'),context);const es=context.window.englishRouteToSpanish;
 const protectedPaths=[...new Set(require(path.join(root,'scripts/data/spanish-ranking-baseline.json')).pages.flatMap(p=>p.observed.chain.map(h=>new URL(h.url).pathname)))].sort(),blocked=new Set(protectedPaths);
 const definitions=[...slugs.map(slug=>'/brand/'+slug),'/shop/mens-cologne','/shop/womens-perfume','/discover/curated-delivered-under-50'];
 const docs=[];for(const range of ['21-25','26-30','31-35','36-40'])for(const p of require(path.join(root,'deliverables/buyer-roadmap-pairs-'+range+'/pairs.json')))for(const lang of ['en','es']){
  const file=path.join(root,'deliverables/buyer-roadmap-pairs-'+range,p.files[lang]),text=fs.readFileSync(file,'utf8');assert.equal(require('node:crypto').createHash('sha256').update(text).digest('hex'),p.sha256[lang]);const d=new JSDOM(text);try{const links=new Set([...d.window.document.querySelectorAll('a[href]')].map(a=>new URL(a.getAttribute('href'),base).href));docs.push({pair:p.pair,lang,route:p[lang],title:p[lang==='en'?'titleEn':'titleEs'],links});}finally{d.window.close();}
 }
 const hubs={},details=[],skipped=[];for(const en of definitions)for(const lang of ['en','es']){
  const route=lang==='en'?en:(en==='/discover/curated-delivered-under-50'?'/es/descubrir/curated-delivered-under-50':es(en));if(blocked.has(route)){skipped.push({route,reason:'Protected ranking chain path'});continue;}
  const entries=docs.filter(d=>d.lang===lang&&d.links.has(base+route)).map(({pair,route,title})=>({pair,route,title}));if(!entries.length){skipped.push({route,reason:'No exact reciprocal manuscript link'});continue;}assert.ok(entries.length<=20);assert.equal(new Set(entries.map(e=>e.route)).size,entries.length);
  const heading=lang==='en'?'Buyer Guides & Comparisons':'Guías de compra y comparaciones',description=lang==='en'?'Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.':'Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.';
  for(const text of [heading,description,...entries.map(e=>e.title)])assert.ok(!text.includes('-'));
  const html='<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path="'+esc(route)+'" aria-label="'+esc(heading)+'"><h2>'+esc(heading)+'</h2><p>'+esc(description)+'</p><ul>'+entries.map(e=>'<li><a href="'+e.route+'">'+esc(e.title)+'</a></li>').join('')+'</ul></nav><!-- wave-buyer-guides:end -->';hubs[route]=html;details.push({route,lang,entries});
 }
 assert.ok(Object.keys(hubs).length<=32);for(const route of protectedPaths)assert.ok(!Object.hasOwn(hubs,route));assert.ok(Buffer.byteLength(JSON.stringify(hubs))<200000);
 return {version:1,waves:'Pairs 21 through 40',hubs,details,skipped,protectedPaths,protectedHubExclusions:protectedPaths.filter(p=>!/^\/es\/(?:productos|guias)\//.test(p))};
}
function generate(root=path.resolve(__dirname,'..')){const current=plan(root),pin=JSON.parse(fs.readFileSync(path.join(root,directory,'hub-plan.json'),'utf8'));assert.deepEqual(current,pin,'Unreviewed hub plan drift');const canonical=new Set(require('./sitemap-canonical-coverage.cjs').canonicalPairs(root).flat());for(const d of current.details){assert.ok(canonical.has(d.route),d.route);for(const e of d.entries)assert.ok(canonical.has(e.route),e.route);}assert.ok(fs.readFileSync(path.join(root,'_worker.js'),'utf8').includes('const WAVE_BUYER_GUIDE_HUBS='+JSON.stringify(current.hubs)+';'),'Worker map differs from reviewed plan');fs.writeFileSync(path.join(root,'public/assets/wave-buyer-guide-hubs.json'),JSON.stringify({version:1,hubs:current.hubs}));console.log(JSON.stringify({waveBuyerGuideHubs:current.details.length,reciprocalLinks:current.details.reduce((n,d)=>n+d.entries.length,0),protectedPathsExcluded:current.protectedPaths.length}));return current;}
module.exports={plan,generate};if(require.main===module)generate();
