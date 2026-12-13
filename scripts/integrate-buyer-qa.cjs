'use strict';
// New-only assets after the approved batches; no authored route map or Worker edits.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const qa=require('./lib/buyer-qa.cjs'),{shard}=require('./integrate-cycle138.cjs');
function extendHub(html,lang,rows){
 assert.ok(!html.includes('data-buyer-qa-hub'),'Duplicate buyer Q&A integration');
 const marker=/<p data-guide-empty\b/;assert.equal((html.match(new RegExp(marker.source,'g'))||[]).length,1);
 const section='<section data-buyer-qa-hub data-guide-group><h2>'+(lang==='es'?'Preguntas concretas antes de comprar':'Specific questions before buying')+'</h2><ul>'+rows.map(r=>'<li data-guide-card data-search="'+qa.esc((r[lang==='es'?'titleEs':'titleEn']+' '+r[lang]).toLowerCase())+'"><a href="'+r[lang]+'">'+qa.esc(r[lang==='es'?'titleEs':'titleEn'])+'</a></li>').join('')+'</ul></section>';
 return html.replace(marker,()=>section+'<p data-guide-empty').replace(/(id="guide-search-status"[^>]*>)(\d+)/,(_,p,n)=>p+(Number(n)+rows.length));
}
function integrate(root=path.resolve(__dirname,'..')){
 const pub=path.join(root,'public'),rows=qa.pairs(),links=qa.linkPlan(root),manifest=JSON.parse(fs.readFileSync(path.join(pub,'assets/guide-manifest.json'))),writes=new Map();
 assert.equal(manifest.version,1);const buckets=new Map(),allKeys=new Set(),allTargets=new Set();
 for(let i=0;i<256;i++){const rel='assets/spanish-seo/'+i.toString(16).padStart(2,'0')+'.json',text=fs.readFileSync(path.join(pub,rel),'utf8'),value=JSON.parse(text);buckets.set(i.toString(16).padStart(2,'0'),{rel,text,value,add:{}});for(const[k,r]of Object.entries(value)){allKeys.add(k);if(r.englishPath)allTargets.add(r.englishPath);if(r.spanishPath)allTargets.add('/es'+r.spanishPath);}}
 const known=require('./spanish-route-map.json'),protectedRows=require('./data/spanish-ranking-baseline.json').pages,protectedPaths=new Set(protectedRows.flatMap(r=>r.observed.chain.map(h=>new URL(h.url).pathname)));
 for(let i=0;i<rows.length;i++){const pair=rows[i],r=qa.data[i],sp=pair.es.slice(3);assert.equal(known[pair.en],undefined);assert.ok(!Object.values(known).includes(pair.es));assert.ok(!manifest.slugs.includes(r[0]),'Existing guide collision');
  for(const u of [pair.en,pair.es]){assert.ok(!allTargets.has(u),'Existing target collision');assert.ok(!protectedPaths.has(u),'Protected route collision');}
  for(const lang of ['en','es']){const rel=(lang==='en'?'guide-content/':'guide-content-es/')+r[0]+'.html';assert.ok(!fs.existsSync(path.join(pub,rel)),'Existing article collision');writes.set(rel,qa.render(r,lang,links[i]));}
  const record={title:r[3],description:r[6].split(/(?<=[.!?])\s/)[0],html:'<h1>'+qa.esc(r[3])+'</h1><p>'+qa.esc(r[6])+'</p>',index:true,englishPath:pair.en,spanishPath:sp};
  for(const key of [pair.en,sp]){assert.ok(!allKeys.has(key),'Existing alias collision');buckets.get(shard(key)).add[key]=record;allKeys.add(key);}manifest.slugs.push(r[0]);manifest.auditedSlugs.push(r[0]);
 }
 writes.set('assets/guide-manifest.json',JSON.stringify(manifest)+'\n');
 for(const b of buckets.values())if(Object.keys(b.add).length){const end=b.text.lastIndexOf('}');assert.ok(end>=0);const next=b.text.slice(0,end)+(Object.keys(b.value).length?',':'')+JSON.stringify(b.add).slice(1,-1)+b.text.slice(end);const parsed=JSON.parse(next);for(const[k,v]of Object.entries(b.value))assert.deepEqual(parsed[k],v);writes.set(b.rel,next);}
 for(const lang of ['en','es']){const rel='guide-content'+(lang==='es'?'-es':'')+'/index.html';writes.set(rel,extendHub(fs.readFileSync(path.join(pub,rel),'utf8'),lang,rows));}
 const sitemaps=new Map();for(const [file,lang]of [['sitemap.xml','en'],['sitemap-es.xml','es']]){const xml=fs.readFileSync(path.join(root,file),'utf8'),existing=new Set(require('./lib/sitemap-urlset.cjs').entries(xml,{serialize:false}).map(e=>e.location));for(const p of rows)assert.ok(!existing.has(qa.base+p[lang]),'Existing sitemap collision');const entries=rows.map(p=>'<url><loc>'+qa.base+p[lang]+'</loc>'+['en','es','x-default'].map(l=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+qa.base+p[l==='x-default'?'en':l]+'"/>').join('')+'</url>').join('\n');assert.ok(xml.includes('xmlns:xhtml='));sitemaps.set(file,xml.replace('</urlset>',()=>entries+'\n</urlset>'));}
 // Preflight is complete before any write; old article paths cannot be targets.
 for(const[rel,text]of writes){fs.mkdirSync(path.dirname(path.join(pub,rel)),{recursive:true});fs.writeFileSync(path.join(pub,rel),text);}
 fs.writeFileSync(path.join(pub,'assets/buyer-qa-pairs.json'),JSON.stringify(qa.marker()));
 for(const[file,text]of sitemaps){fs.writeFileSync(path.join(root,file),text);fs.writeFileSync(path.join(pub,file),text);}
 fs.writeFileSync(path.join(pub,'assets/buyer-qa-link-plan.json'),JSON.stringify(links));
 console.log('Buyer Q&A: 50 EN + 50 ES new articles / 50 pairs; old article bytes preserved.');
}
module.exports={integrate,extendHub};if(require.main===module)integrate();
