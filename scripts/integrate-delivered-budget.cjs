'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const lib=require('./lib/delivered-budget.cjs'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function integrate(root=path.resolve(__dirname,'..')){
 const pub=path.join(root,'public'),pairs=new Map(require('./sitemap-canonical-coverage.cjs').canonicalPairs(root));
 assert.ok(!pairs.has(lib.route.en)&&![...pairs.values()].includes(lib.route.es),'Existing canonical collision');
 const rows=lib.select(JSON.parse(fs.readFileSync(path.join(root,'products.json'))),pairs);
 const manifestPath=path.join(pub,'curated-content/manifest.json'),manifest=JSON.parse(fs.readFileSync(manifestPath));
 assert.ok(manifest.length<32&&!manifest.some(r=>r.key===lib.route.key||r.en===lib.route.en||r.es===lib.route.es),'Existing curated collision');
 const writes=new Map(),hashes={};
 for(const lang of ['en','es']){
  const rel='curated-content/'+lang+'-'+lib.route.key+'.html';assert.ok(!fs.existsSync(path.join(pub,rel)),'Existing asset collision');
  const html=lib.render(rows,lang);assert.ok(Buffer.byteLength(html)<1000000);writes.set(rel,html);hashes[lang]=sha(html);
  const hub='guide-content'+(lang==='es'?'-es':'')+'/index.html',old=fs.readFileSync(path.join(pub,hub),'utf8');assert.equal(old.split('</main>').length,2);assert.ok(!old.includes('data-delivered-budget-entry'));
  const block='<aside data-delivered-budget-entry><h2>'+(lang==='es'?'Compra con un presupuesto que incluya el envío':'Shop with shipping in your budget')+'</h2><p><a href="'+lib.route[lang]+'">'+(lang==='es'?'Opciones de menos de $50 con envío estándar en EE. UU., antes de impuestos':'Options under $50 with standard US shipping, before tax')+'</a></p></aside>';
  writes.set(hub,old.replace('</main>',()=>block+'</main>'));
  const file=lang==='en'?'sitemap.xml':'sitemap-es.xml',xml=fs.readFileSync(path.join(root,file),'utf8');assert.ok(!xml.includes('<loc>'+lib.base+lib.route[lang]+'</loc>'),'Existing sitemap collision');
  const entry='<url><loc>'+lib.base+lib.route[lang]+'</loc>'+['en','es','x-default'].map(l=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+lib.base+lib.route[l==='x-default'?'en':l]+'"/>').join('')+'</url>\n';assert.equal(xml.split('</urlset>').length,2);writes.set(file,xml.replace('</urlset>',()=>entry+'</urlset>'));
 }
 const marker={version:1,route:lib.route,hashes,count:rows.length};
 // Complete collision preflight before writing. No old article or Spanish shard is a target.
 for(const[rel,text]of writes){fs.writeFileSync(path.join(pub,rel),text);if(rel==='sitemap.xml'||rel==='sitemap-es.xml')fs.writeFileSync(path.join(root,rel),text);}
 manifest.push({...lib.route,count:rows.length});fs.writeFileSync(manifestPath,JSON.stringify(manifest));
 fs.writeFileSync(path.join(pub,'assets/delivered-budget.json'),JSON.stringify({marker,rows}));
 console.log('Delivered-budget pathway: 1 EN + 1 ES collection; '+rows.length+' catalog-eligible listings, 2 hub entry links; no old articles or Spanish shards edited.');return {marker,rows};
}
function canonicalPair(root){
 const file=path.join(root,'public/assets/delivered-budget.json');if(!fs.existsSync(file))return [];
 const {marker,rows}=JSON.parse(fs.readFileSync(file));assert.equal(marker.version,1);assert.deepEqual(marker.route,lib.route);assert.equal(marker.count,12);assert.equal(rows.length,12);
 for(const lang of ['en','es'])assert.equal(sha(fs.readFileSync(path.join(root,'public/curated-content',lang+'-'+lib.route.key+'.html'))),marker.hashes[lang],'Materialized budget page hash');
 const manifest=JSON.parse(fs.readFileSync(path.join(root,'public/curated-content/manifest.json')));assert.deepEqual(manifest.find(r=>r.key===lib.route.key),{...lib.route,count:12});return [[lib.route.en,lib.route.es]];
}
module.exports={integrate,canonicalPair};if(require.main===module)integrate();
