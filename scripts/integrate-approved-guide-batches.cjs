'use strict';
// Build-only integration. Never writes authored config, Worker, articles or source route maps.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
function integrate(){
 const rows=require('./lib/approved-guide-batches.cjs').pairs(),pub=path.join(root,'public');
 const refined=require('../deliverables/guide-asset-integration/integrate.cjs'),cycle=require('./integrate-cycle138.cjs');
 // Both collision checks finish before either overlay writes. Cross-package paths
 // and approved content hashes are checked by pairs() above.
 const plan=refined.plan({publicDir:pub,packageDir:path.join(root,'deliverables/fragrance-guides-publication')});
 cycle.integrate(root,false);
 refined.apply(plan);cycle.integrate(root,true);
 for(const lang of ['en','es']){
  const file=path.join(pub,'guide-content'+(lang==='es'?'-es':'')+'/index.html');
  fs.writeFileSync(file,extendHub(fs.readFileSync(file,'utf8'),lang,rows));
 }
 fs.writeFileSync(path.join(pub,'assets/approved-guide-pairs.json'),JSON.stringify(rows));
 // Append only the 83 approved pairs. Existing entry bytes and non-guide
 // inventory are retained; all new entries have reciprocal en/es/default links.
 const base='https://www.perfumeregistry.com';
 for(const [name,lang] of [['sitemap.xml','en'],['sitemap-es.xml','es']]){
  const file=path.join(root,name),xml=fs.readFileSync(file,'utf8');
  const existing=new Set(require('./lib/sitemap-urlset.cjs').entries(xml,{serialize:false}).map(e=>e.location));
  const entries=rows.filter(r=>!existing.has(base+r[lang])).map(r=>'<url><loc>'+base+r[lang]+'</loc>'+[['en',r.en],['es',r.es],['x-default',r.en]].map(([l,p])=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+base+p+'"/>').join('')+'</url>').join('\n');
  assert.ok(xml.includes('xmlns:xhtml='));
  const next=xml.replace('</urlset>',()=>entries+'\n</urlset>');
  fs.writeFileSync(file,next);fs.writeFileSync(path.join(pub,name),next);
 }
 require('./improve-nonwinning-spanish-guides.cjs').generate();
 // Isolate the new-only batch from the approved overlays' retained lookup data.
 require('node:child_process').execFileSync(process.execPath,[path.join(root,'scripts/integrate-buyer-qa.cjs')],{cwd:root,stdio:'inherit'});
 require('node:child_process').execFileSync(process.execPath,[path.join(root,'scripts/integrate-delivered-budget.cjs')],{cwd:root,stdio:'inherit'});
 require('node:child_process').execFileSync(process.execPath,[path.join(root,'scripts/integrate-buyer-intent.cjs')],{cwd:root,stdio:'inherit'});
 require('node:child_process').execFileSync(process.execPath,[path.join(root,'scripts/integrate-comparison-release.cjs')],{cwd:root,stdio:'inherit'});
 require('node:child_process').execFileSync(process.execPath,[path.join(root,'scripts/integrate-roadmap-five.cjs')],{cwd:root,stdio:'inherit'});
 require('node:child_process').execFileSync(process.execPath,[path.join(root,'scripts/integrate-roadmap-ten.cjs')],{cwd:root,stdio:'inherit'});
 require('node:child_process').execFileSync(process.execPath,[path.join(root,'scripts/integrate-roadmap-fifteen.cjs')],{cwd:root,stdio:'inherit'});
 require('node:child_process').execFileSync(process.execPath,[path.join(root,'scripts/integrate-roadmap-twenty.cjs')],{cwd:root,stdio:'inherit'});
 require('node:child_process').execFileSync(process.execPath,[path.join(root,'scripts/integrate-roadmap-twentyfive.cjs')],{cwd:root,stdio:'inherit'});
 require('node:child_process').execFileSync(process.execPath,[path.join(root,'scripts/integrate-roadmap-thirty.cjs')],{cwd:root,stdio:'inherit'});
 console.log('Approved guide batches: 83 pairs / 166 articles; both hubs extended.');
}
function extendHub(html,lang,rows){
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 assert.ok(!html.includes('data-approved-guide-batches'),'Duplicate integration');
 const marker=/<p data-guide-empty\b/;assert.equal((html.match(new RegExp(marker.source,'g'))||[]).length,1,'Unique searchable hub insertion point');
 const section='<section data-approved-guide-batches data-guide-group><h2>'+(lang==='es'?'Más guías de fragancias':'More fragrance guides')+'</h2><ul>'+rows.map(r=>'<li data-guide-card data-search="'+esc((r[lang==='en'?'titleEn':'titleEs']+' '+r[lang]).toLowerCase())+'"><a href="'+esc(r[lang])+'">'+esc(r[lang==='en'?'titleEn':'titleEs'])+'</a></li>').join('')+'</ul></section>';
 assert.equal((html.match(/id="guide-search-status"/g)||[]).length,1);
 return html.replace(marker,()=>section+'<p data-guide-empty').replace(/(id="guide-search-status"[^>]*>)(\d+)/,(_,prefix,n)=>prefix+(Number(n)+rows.length));
}
module.exports={integrate,extendHub};if(require.main===module)integrate();
