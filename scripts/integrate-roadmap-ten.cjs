'use strict';
// New-only article overlay: NEVER targets existing Spanish lookup buckets.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const base='https://www.perfumeregistry.com',sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const rows=require('../deliverables/buyer-roadmap-pairs-6-10-publication/pairs.json');
function validated(root){return require('./lib/guide-validation-cache.cjs').memo(root,rows,'deliverables/buyer-roadmap-pairs-6-10-publication',()=>validatedUncached(root));}
function validatedUncached(root){
 assert.equal(rows.length,5);const seen=new Set();
 return rows.map(r=>{for(const lang of ['en','es']){assert.match(r[lang],lang==='en'?/^\/guides\/[a-z0-9-]+$/:/^\/es\/guias\/[a-z0-9-]+$/);assert.ok(!seen.has(r[lang]));seen.add(r[lang]);assert.match(r.files[lang],/^articles\/(en|es)-[a-z0-9-]+\.html$/);const html=fs.readFileSync(path.join(root,'deliverables/buyer-roadmap-pairs-6-10-publication',r.files[lang]));assert.equal(sha(html),r.sha256[lang]);}const {JSDOM}=require('jsdom');for(const lang of ['en','es']){const dom=new JSDOM(fs.readFileSync(path.join(root,'deliverables/buyer-roadmap-pairs-6-10-publication',r.files[lang]),'utf8'));const doc=dom.window.document;assert.equal(doc.querySelector('meta[name=robots]').content,'index,follow');assert.equal(doc.querySelectorAll('[data-guide-slug]').length,1);assert.equal(doc.querySelector('[data-guide-slug]').getAttribute('data-guide-slug'),r.en.slice(8));assert.equal(doc.querySelector('link[rel=canonical]').href,base+r[lang]);assert.ok(!doc.body.textContent.includes('-'),'Visible ASCII hyphen');assert.ok(!doc.title.includes('-'));assert.ok(!doc.querySelector('meta[name=description]').content.includes('-'));for(const el of doc.querySelectorAll('[aria-label],[alt],[title]'))for(const attr of ['aria-label','alt','title'])assert.ok(!(el.getAttribute(attr)||'').includes('-'));dom.window.close();}return r;});
}
function integrate(root=path.resolve(__dirname,'..')){
 const pairs=validated(root),pub=path.join(root,'public'),manifest=JSON.parse(fs.readFileSync(path.join(pub,'assets/guide-manifest.json'))),writes=new Map();
 assert.equal(manifest.version,1);assert.ok(!fs.existsSync(path.join(pub,'assets/roadmap-ten-pairs.json')),'Existing roadmap-ten integration');
 const existing=new Map(require('./sitemap-canonical-coverage.cjs').canonicalPairs(root));
 const records=[];for(let i=0;i<256;i++)records.push(...Object.values(JSON.parse(fs.readFileSync(path.join(pub,'assets/spanish-seo',i.toString(16).padStart(2,'0')+'.json')))));
 const protectedPaths=new Set(require('./data/spanish-ranking-baseline.json').pages.flatMap(p=>p.observed.chain.map(h=>new URL(h.url).pathname)));
 for(const p of pairs){const slug=p.en.slice(8);assert.ok(!manifest.slugs.includes(slug),'Existing guide slug');
  for(const u of [p.en,p.es]){assert.ok(!protectedPaths.has(u),'Protected collision');assert.ok(!existing.has(u)&&![...existing.values()].includes(u),'Canonical collision');assert.ok(!records.some(r=>r.englishPath===u||'/es'+r.spanishPath===u),'Lookup collision');}
  for(const lang of ['en','es']){const rel='guide-content'+(lang==='es'?'-es':'')+'/'+slug+'.html';assert.ok(!fs.existsSync(path.join(pub,rel)),'Existing article collision');writes.set(rel,fs.readFileSync(path.join(root,'deliverables/buyer-roadmap-pairs-6-10-publication',p.files[lang]),'utf8'));}
  manifest.slugs.push(slug);manifest.auditedSlugs.push(slug);
 }
 writes.set('assets/guide-manifest.json',JSON.stringify(manifest)+'\n');
 for(const lang of ['en','es']){
  const rel='guide-content'+(lang==='es'?'-es':'')+'/index.html',html=fs.readFileSync(path.join(pub,rel),'utf8');assert.ok(!html.includes('data-roadmap-ten-hub'));assert.equal(html.split('<p data-guide-empty').length,2);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const block='<section data-roadmap-ten-hub data-guide-group><h2>'+(lang==='es'?'Compara la ficha antes de pagar':'Compare the listing before checkout')+'</h2><ul>'+pairs.map(p=>'<li data-guide-card data-search="'+esc(p[lang==='es'?'titleEs':'titleEn'].toLowerCase())+'"><a href="'+p[lang]+'">'+esc(p[lang==='es'?'titleEs':'titleEn'])+'</a></li>').join('')+'</ul></section>';
  writes.set(rel,html.replace('<p data-guide-empty',()=>block+'<p data-guide-empty').replace(/(id="guide-search-status"[^>]*>)(\d+)/,(_,a,n)=>a+(Number(n)+pairs.length)));
  const file=lang==='en'?'sitemap.xml':'sitemap-es.xml',xml=fs.readFileSync(path.join(root,file),'utf8');assert.equal(xml.split('</urlset>').length,2);
  for(const p of pairs)assert.ok(!xml.includes('<loc>'+base+p[lang]+'</loc>'),'Sitemap collision');
  const entries=pairs.map(p=>'<url><loc>'+base+p[lang]+'</loc>'+['en','es','x-default'].map(l=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+base+p[l==='x-default'?'en':l]+'"/>').join('')+'</url>\n').join('');writes.set(file,xml.replace('</urlset>',()=>entries+'</urlset>'));
 }
 // No writes until every collision and manuscript hash check has passed.
 for(const[rel,html]of writes){fs.writeFileSync(path.join(pub,rel),html);if(rel==='sitemap.xml'||rel==='sitemap-es.xml')fs.writeFileSync(path.join(root,rel),html);}
 fs.writeFileSync(path.join(pub,'assets/roadmap-ten-pairs.json'),JSON.stringify(pairs));
 console.log('Roadmap-ten: 5 EN + 5 ES guides; 0 prior article / lookup-shard writes.');
}
function canonicalPairs(root){const f=path.join(root,'public/assets/roadmap-ten-pairs.json');if(!fs.existsSync(f))return [];const pairs=validated(root);assert.deepEqual(JSON.parse(fs.readFileSync(f)),pairs);for(const p of pairs)for(const lang of ['en','es'])assert.equal(sha(fs.readFileSync(path.join(root,'public/guide-content'+(lang==='es'?'-es':'')+'/'+p.en.slice(8)+'.html'))),p.sha256[lang]);return pairs.map(p=>[p.en,p.es]);}
module.exports={integrate,canonicalPairs,validated,rows};if(require.main===module)integrate();
