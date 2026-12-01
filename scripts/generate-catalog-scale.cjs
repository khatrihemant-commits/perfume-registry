'use strict';
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..'),base='https://www.perfumeregistry.com',catalog=require('../products.json'),{plan}=require('./lib/catalog-scale.cjs'),{render}=require('./generate-catalog-hubs.cjs');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function generate(){const p=plan(catalog),file=path.join(root,'public/hub-content/manifest.json'),manifest=JSON.parse(fs.readFileSync(file));manifest.hubs=manifest.hubs.filter(h=>!h.key.startsWith('scale-'));
 const oldPairs=require('./sitemap-canonical-coverage.cjs').canonicalPairs(root).filter(([en])=>!en.startsWith('/discover/scale-'));
 for(const h of p.pages){if(h.items.length<1)throw Error('Below existing route membership threshold: '+h.key);for(const es of [false,true]){
  // Each bounded listing page exposes every assigned SKU, not only featured cards.
  let html=render(h,es,[]),prefix=es?'/es/productos/':'/products/';
  const links=h.kind==='directory'?[...oldPairs,...(es?[]:[['/ai','/es']]),...p.pages.map(x=>[x.en,x.es])].filter(([en])=>!en.startsWith('/products/')&&en!==h.en).map(pair=>'<li><a href="'+pair[es?1:0]+'">'+esc(pair[es?1:0])+'</a></li>').join(''):h.items.map(x=>'<li><a href="'+prefix+x.slug+'">'+esc(x.name)+' · SKU '+esc(x.id)+'</a></li>').join('');
  const title=es?h.titleEs:h.titleEn;html=html.replace(/<title>[\s\S]*?<\/title>/,'<title>'+esc(title)+'</title>').replace('</main>','<nav data-complete-membership><h2>'+(es?'Directorio completo':'Complete directory')+'</h2><ul>'+links+'</ul><a href="'+(es?p.index.es:p.index.en)+'">'+(es?'Todas las colecciones':'All collections')+'</a></nav></main>');
  fs.writeFileSync(path.join(root,'public/hub-content/'+(es?'es-':'en-')+h.key+'.html'),html);
 }manifest.hubs.push({key:h.key,en:h.en,es:h.es,count:h.items.length});}
 fs.writeFileSync(file,JSON.stringify(manifest));
 for(const [file,locale]of [['sitemap.xml','en'],['sitemap-es.xml','es']]){let xml=fs.readFileSync(path.join(root,file),'utf8').replace(/<url><loc>https:\/\/www\.perfumeregistry\.com\/ai<\/loc>[\s\S]*?<\/url>/g,'').replace(/\s*<url><loc>https:\/\/www\.perfumeregistry\.com\/(?:discover|es\/descubrir)\/scale-[^<]+<\/loc>[\s\S]*?<\/url>/g,'');const entries=p.pages.map(h=>'<url><loc>'+base+h[locale]+'</loc>'+[['en',h.en],['es',h.es],['x-default',h.en]].map(([lang,url])=>'<xhtml:link rel="alternate" hreflang="'+lang+'" href="'+base+url+'"/>').join('')+'</url>').join('\n');xml=xml.replace('</urlset>',entries+'\n</urlset>').replace(/[ \t]+$/gm,'');if(Buffer.byteLength(xml)>50*1024*1024||(xml.match(/<loc>/g)||[]).length>50000)throw Error('Sitemap limit');fs.writeFileSync(path.join(root,file),xml);fs.writeFileSync(path.join(root,'public',file),xml);}
 console.log('Catalog scale active:',p.pages.length,'pairs');return p;
}
module.exports={generate};if(require.main===module)generate();
