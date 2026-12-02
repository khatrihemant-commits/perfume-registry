'use strict';
// Build only from committed exact-text translations. No translation/network calls during deployment.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');const {load,allSlugs,slugs}=require('./generate-citation-guides.cjs');const {clean}=require('./guide-link-policy.cjs');
const {retailPrice}=require('../assets/catalog-policy.js');
const {lastmod}=require('./guide-sitemap-date.cjs');
const routes=require('./spanish-route-map.json'),products=require('../products.json'),title=require('../assets/spanish-product-title.js').title;
const dict={...require('../assets/spanish-ui-dictionary.json'),...require('../assets/spanish-ui-overrides.json')};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tr(s){s=String(s??'').trim();if(!s||!/[a-zA-Z]/.test(s))return s;if(!Object.hasOwn(dict,s))throw Error('Missing Spanish guide translation: '+s.slice(0,140));return dict[s];}
function localizedHTML(html){return clean(String(html||'').split(/(<[^>]*>)/g).map(part=>part.startsWith('<')?part:(part.trim()?' '+esc(tr(part))+' ':part)).join('').replace(/href="(\/[^"]*)"/g,(all,p)=>{
 const target=routes[p]||(p.startsWith('/products/')?'/es/productos/'+p.slice(10):p.startsWith('/brand/')?'/es/marca/'+p.slice(7):'/es'+(p==='/'?'':p));return 'href="'+esc(target)+'"';
 }));}
function shard(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(16).padStart(8,'0').slice(0,2);}
function recordLegacy(g){if(g.cycle71Guide)return require('./lib/cycle71-guides.cjs').record(g,products,true);if(g.cycle70Guide)return require('./lib/cycle70-guides.cjs').record(g,products,true);if(g.cycle68Guide)return require('./lib/cycle68-guides.cjs').record(g,products,true);if(g.catalogBuyingGuide)return require('./lib/catalog-buying-guides.cjs').record(g,products,true);const en='/guides/'+g.slug,es=routes[en];
 if(g.editorialWithdrawn)return {title:tr(g.title)+' | PerfumeRegistry',description:tr(g.metaDescription),html:'<article><h1>'+esc(tr(g.title))+'</h1><p>'+esc(tr(g.intro[0]))+'</p><a href="/es/guias">Ver guías revisadas</a></article>',index:false,schema:null,englishPath:en,spanishPath:es.slice(3)};if(!es||!es.startsWith('/es/guias/'))throw Error('Missing Spanish route: '+en);
 const h=(n,s)=>`<h${n}>${esc(tr(s))}</h${n}>`,p=s=>`<p>${esc(tr(s))}</p>`;
 let html='<article>'+h(1,g.title)+'<p>Por el equipo editorial de Perfume Registry. Publicado: '+esc((g.proseNoDashes||g.slug==='best-beginner-fragrances-for-men')?new Date(g.publishDate).toLocaleDateString('es-ES',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}):g.publishDate.slice(0,10))+'. Actualizado: '+esc((g.proseNoDashes||g.slug==='best-beginner-fragrances-for-men')?new Date(g.modifiedDate).toLocaleDateString('es-ES',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}):g.modifiedDate.slice(0,10))+'.</p>';
 html+=require('./lib/query-intent.cjs').render(g,products,true);
 if(g.content)html+=localizedHTML(require('./lib/query-intent.cjs').stripEmbeddedByline(g.content).replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi,''));
 html+=(g.intro||[]).map(p).join('');for(const i of g.items||[])html+=h(2,i.name)+(i.tagline?p(i.tagline):'')+(i.body?p(i.body):'');
 if(g.tips?.length){html+=h(2,g.tipsHeading||'');for(const t of g.tips)html+=h(3,t.label)+p(t.text);}
 if(g.table?.rows?.length)html+=h(2,g.table.heading)+'<table><caption>'+esc(tr(g.table.heading))+'</caption><thead><tr>'+(g.table.cols||[]).map(c=>'<th scope="col">'+esc(tr(c))+'</th>').join('')+'</tr></thead><tbody>'+g.table.rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(tr(c))+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 if(g.faq?.length){html+='<h2>Preguntas y respuestas</h2>';for(const f of g.faq)html+=h(3,f.q)+p(f.a);}
 if(g.faqReferences?.length)html+='<nav aria-label="Respuestas relacionadas">'+g.faqReferences.map(f=>'<p><a href="'+esc(routes[f.url]||(f.url.startsWith('/brand/')?'/es/marca/'+f.url.slice(7):f.url))+'">'+esc(tr(f.question))+'</a></p>').join('')+'</nav>';
 if(g.sources?.length){html+='<h2>Fuentes y alcance</h2><ul>'+g.sources.map(s=>'<li><a href="'+esc(s.url)+'">'+esc(tr(s.label))+'</a></li>').join('')+'</ul>';}
 html+='<h2>Método editorial</h2><p>Las descripciones del catálogo no son pruebas independientes ni ensayos de uso. Perfume Registry vende fragancias; los enlaces de compra se ofrecen para facilitar la consulta. Las preferencias y el rendimiento varían.</p>';
 if(!slugs.includes(g.slug))html+='<p><strong>Revisión pendiente:</strong> Esta guía anterior todavía necesita una revisión individual de sus afirmaciones y fuentes. Su traducción y sus datos estructurados no certifican su exactitud.</p>';
 const list=(g.featuredSkus||[]).map(id=>products.find(p=>String(p.id)===id)).filter(Boolean);
 if(list.length)html+='<h2>'+esc(tr(g.productsHeading||'Related catalog listings'))+'</h2>'+(g.showCatalogPrices?'<p>Precios del catálogo al generar la página, no una cotización en tiempo real. Confirma el precio actual en la página del producto y al pagar; envío e impuestos aplicables se calculan aparte.</p>':'')+'<ul>'+list.map(p=>'<li><a href="/es/productos/'+esc(p.slug)+'">'+esc(title(p.name,p.type))+'</a>'+(g.showCatalogPrices?((g.proseNoDashes||g.slug==='best-beginner-fragrances-for-men')?' : USD ':' — USD ')+retailPrice(p.price).toFixed(2):'')+'</li>').join('')+'</ul>';
 html+=localizedHTML(g.ctaText)+'<p><a href="/es/guias">Ver todas las guías</a> · <a href="'+en+'" lang="en">Read in English</a></p></article>';
 if(!g.table?.rows?.length&&list.length>1)html+='<section data-catalog-comparison><h2>Comparación de fichas exactas</h2><p>Datos del catálogo, no pruebas de uso. No inferimos notas a partir de la concentración.</p><table><caption>Comparación de fichas exactas</caption><thead><tr><th scope="col">Ficha</th><th scope="col">Presentación</th><th scope="col">Tamaño</th></tr></thead><tbody>'+list.map(p=>'<tr><td><a href="/es/productos/'+esc(p.slug)+'">'+esc(title(p.name,p.type))+'</a></td><td>'+esc(require('../assets/spanish-product-title.js').type(p.type||''))+'</td><td>'+esc(p.size||'No indicado')+'</td></tr>').join('')+'</tbody></table></section>';
 html+=require('./lib/intent-pathways.cjs').render(g,load(),routes,true,tr);
 html+=require('./lib/buyer-decisions.cjs').render(g,true);
 const meta=require('./lib/seo-presentation.cjs').createSeoPresentation().metadata(tr(g.title),tr(g.title)+'. '+tr(g.metaDescription||g.excerpt||g.title));
 const article={'@type':'Article',headline:tr(g.title),description:tr(g.metaDescription||g.excerpt||g.title),datePublished:g.publishDate,dateModified:g.modifiedDate,inLanguage:'es',author:{'@type':'Organization',name:'PerfumeRegistry Editorial Team'},mainEntityOfPage:'https://www.perfumeregistry.com'+es};
 const graph=[article];require('./normalize-business-identity.cjs').normalizeData(article);if(g.faq?.length)graph.push({'@type':'FAQPage',mainEntity:g.faq.map(f=>({'@type':'Question',name:tr(f.q),acceptedAnswer:{'@type':'Answer',text:tr(f.a)}}))});
 return {title:meta.title,description:meta.description,html:clean(html),index:true,schema:{'@context':'https://schema.org','@graph':graph},englishPath:en,spanishPath:es.slice(3)};
}
function record(g){const r=recordLegacy(g);const input=r.html+(r.schema?(r.schema['@graph']||[r.schema]).map(n=>'<script type="application/ld+json">'+JSON.stringify(n).replace(/</g,'\\u003c')+'</script>').join(''):'');r.html=require('./lib/cycle71-guides.cjs').enhance(input,g,products,true);{const {JSDOM}=require('jsdom'),dom=new JSDOM(r.html);if(g.cycle71Upgrade){r.title=g.titleEs;r.description=(g.titleEs+'. '+require('./lib/cycle71-guides.cjs').answer(g.cycle71Spec,true)).slice(0,170);}const nodes=[...dom.window.document.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>{const v=JSON.parse(n.textContent);return v['@graph']||[v];});r.schema=nodes.length?{'@context':'https://schema.org','@graph':nodes}:null;dom.window.document.querySelectorAll('script').forEach(n=>n.remove());r.html=dom.window.document.body.innerHTML;dom.window.close();}return r;}
function sync(){const dir=path.join(root,'assets/spanish-seo'),buckets={};for(let i=0;i<256;i++){const id=i.toString(16).padStart(2,'0');buckets[id]=JSON.parse(fs.readFileSync(path.join(dir,id+'.json')));for(const key of Object.keys(buckets[id]))if(key.startsWith('/guides/')||key.startsWith('/guias/'))delete buckets[id][key];}
 for(const slug of allSlugs()){const en='/guides/'+slug,r=record(load()[slug]);buckets[shard(en)][en]=r;buckets[shard(r.spanishPath)][r.spanishPath]=r;}
 for(const [alias,en]of Object.entries(require('./spanish-guide-aliases.json'))){const r=buckets[shard(en)][en];if(!r)throw Error('Alias owner missing: '+en);buckets[shard(alias)][alias]=r;}
 const listing={title:'Guías de fragancias | PerfumeRegistry',description:'Busca por marca, edición o duda de compra.',html:'<h1>Guías de fragancias</h1>'+require('./lib/cycle71-hub.cjs').fragment(load(),true),index:true,englishPath:'/guides',spanishPath:'/guias'};
 buckets[shard('/guides')]['/guides']=listing;buckets[shard('/guias')]['/guias']=listing;
 for(const[id,b]of Object.entries(buckets)){const file=path.join(dir,id+'.json'),text=JSON.stringify(b)+'\n';if(fs.readFileSync(file,'utf8')!==text)fs.writeFileSync(file,text);}
 // Preserve all existing non-guide sitemap entries. Replace guide entries only with canonical language pairs.
 const file=path.join(root,'sitemap-es.xml');let xml=fs.readFileSync(file,'utf8');xml=xml.replace(/\s*<url><loc>https:\/\/www\.perfumeregistry\.com\/(?:guides\/|es\/(?:guias|guides)\/)[^<]*<\/loc>[\s\S]*?<\/url>/g,'');
 const entries=allSlugs().filter(slug=>!load()[slug].editorialWithdrawn).map(slug=>{const en='https://www.perfumeregistry.com/guides/'+slug,es='https://www.perfumeregistry.com'+routes['/guides/'+slug];const alt=`<xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="es" href="${es}"/><xhtml:link rel="alternate" hreflang="x-default" href="${en}"/>`;return `<url><loc>${es}</loc>${lastmod(load()[slug])}${alt}</url>`;});
 fs.writeFileSync(file,xml.replace('</urlset>',entries.join('\n')+'\n</urlset>'));console.log(`Synchronized ${allSlugs().length} translated guide pairs and sitemap-es.xml.`);
}
module.exports={tr,record,sync};if(require.main===module)sync();
