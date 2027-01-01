'use strict';
// Daily guides (tools/daily-guide.mjs + .github/workflows/daily-guide.yml).
// Content lives only in scripts/data/daily-guides.json; this build step renders
// it into guide-content[-es], extends the build-time guide manifest (which the
// Worker requires), injects public Spanish SEO shard records, appends sitemap
// entries and writes a canonical-pairs marker. Adding a guide therefore never
// edits protected pins (assets/config.js, _redirects, assets/spanish-routes.js,
// _worker.js) or committed snapshots.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),domain='https://www.perfumeregistry.com';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const routes=require('./spanish-route-map.json');
const editorial=require('./lib/daily-guide-editorial.cjs');
const retiredSlugs=new Set(require('./data/retired-guide-routes.json').map(r=>r.slug));
const SLUG=/^[a-z0-9]+(-[a-z0-9]+){2,9}$/;
function dataPath(){return process.env.DAILY_GUIDES_FILE||path.join(__dirname,'data/daily-guides.json');}
function loadData(file=dataPath()){if(!fs.existsSync(file))return[];const d=JSON.parse(fs.readFileSync(file,'utf8'));assert.ok(Array.isArray(d),'daily-guides.json must be a JSON array');return d;}
function shard(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(16).padStart(8,'0').slice(0,2)}
const words=s=>String(s||'').split(/\s+/).filter(Boolean).length;
function guideWords(g,lang){const sec=lang==='en'?g.sectionsEn:g.sectionsEs,ans=lang==='en'?g.directAnswerEn:g.directAnswerEs;let n=words(ans);for(const s of sec||[]){n+=words(s.heading);for(const p of s.paragraphs||[])n+=words(p);}return n;}
function pairsOf(guides){return guides.map(g=>({slug:g.slug,en:'/guides/'+g.slug,es:'/es/guias/'+g.esSlug})).sort((a,b)=>a.en.localeCompare(b.en));}
function validate(guides,{reviews}={}){
  const errors=[],{allSlugs}=require('./generate-citation-guides.cjs');
  const slugs=new Set(allSlugs()),esRoutes=new Set(Object.values(routes));
  const dailySlugs=new Set(guides.map(g=>g.slug)),seenSlug=new Set(),seenEs=new Set(),seenKw=new Set();
  const byId=new Map(require('../products.json').map(p=>[String(p.id),p]));
  const norm=s=>String(s||'').trim().toLowerCase();
  for(const g of guides){
    const bad=m=>errors.push((g.slug||'?')+': '+m);
    if(!SLUG.test(g.slug||''))bad('invalid slug');
    if(slugs.has(g.slug))bad('slug already used by an existing guide');
    if(retiredSlugs.has(g.slug))bad('slug is a retired guide');
    if(seenSlug.has(g.slug))bad('duplicate daily slug');seenSlug.add(g.slug);
    if(!SLUG.test(g.esSlug||''))bad('invalid esSlug');
    if(esRoutes.has('/es/guias/'+g.esSlug))bad('esSlug already used by an existing Spanish route');
    if(seenEs.has(g.esSlug))bad('duplicate daily esSlug');seenEs.add(g.esSlug);
    if(!g.titleEn||!g.titleEs||g.titleEn.length>110||g.titleEs.length>110)bad('titles missing or over 110 chars');
    if(!g.descriptionEn||!g.descriptionEs||g.descriptionEn.length>200||g.descriptionEs.length>200)bad('descriptions missing or over 200 chars');
    const kw=norm(g.primaryKeyword);
    if(!kw)bad('primaryKeyword missing');else if(seenKw.has(kw))bad('primaryKeyword already used by another daily guide');seenKw.add(kw);
    if(!Array.isArray(g.relatedKeywords)||g.relatedKeywords.length<2||g.relatedKeywords.length>8)bad('need 2-8 relatedKeywords');
    if(!g.directAnswerEn||!g.directAnswerEs)bad('direct answers missing in both languages');
    for(const lang of ['en','es']){const sec=lang==='en'?g.sectionsEn:g.sectionsEs;
      if(!Array.isArray(sec)||sec.length<3)bad(lang+' needs at least 3 sections');
      else for(const s of sec)if(!s.heading||!Array.isArray(s.paragraphs)||!s.paragraphs.length||s.paragraphs.some(p=>!String(p||'').trim()))bad(lang+' section missing heading or paragraphs');
      if(guideWords(g,lang)<editorial.MIN_BODY_WORDS)bad(lang+' body under '+editorial.MIN_BODY_WORDS+' words ('+guideWords(g,lang)+')');}
    const fe=g.faqsEn||[],fs=g.faqsEs||[];
    if(fe.length<5||fe.length>6||fs.length!==fe.length)bad('need matching 5-6 FAQs per language');
    else if([...fe,...fs].some(f=>!f.q||!f.a))bad('FAQ missing q or a');
    if(!Array.isArray(g.relatedGuides)||g.relatedGuides.length<3||g.relatedGuides.length>5)bad('need 3-5 relatedGuides');
    else for(const s of g.relatedGuides){if(s===g.slug)bad('relatedGuides includes self');else if(!slugs.has(s)&&!dailySlugs.has(s))bad('related guide not found: '+s);else if(retiredSlugs.has(s))bad('related guide is retired: '+s);}
    if(!Array.isArray(g.productSkus)||g.productSkus.length<1||g.productSkus.length>3)bad('need 1-3 productSkus');
    else for(const id of g.productSkus)if(!byId.has(String(id)))bad('product SKU not in catalog: '+id);
    if(!/^\d{4}-\d{2}-\d{2}/.test(g.date||''))bad('date missing (YYYY-MM-DD)');
    for(const s of g.sources||[])if(!/^https:\/\//.test(s.url||'')||!s.labelEn)bad('source needs https url and labelEn');
  }
  errors.push(...editorial.validateEditorial(guides,reviews?{reviews}:undefined));
  return errors;
}
function render(g,lang,ctx){
  const es=lang==='es',slug=g.slug,esSlug=g.esSlug;
  const title=es?g.titleEs:g.titleEn,description=es?g.descriptionEs:g.descriptionEn;
  const enUrl=domain+'/guides/'+slug,esUrl=domain+'/es/guias/'+esSlug,canonical=es?esUrl:enUrl;
  const meta=require('./lib/seo-presentation.cjs').createSeoPresentation().metadata(title,description);
  const faqs=es?g.faqsEs:g.faqsEn,date=String(g.date).slice(0,10),author=g.author||'Perfume Registry Editorial Team';
  const schema={'@context':'https://schema.org','@type':'Article',headline:title,description:meta.description,url:canonical,mainEntityOfPage:canonical,inLanguage:lang,author:{'@type':'Organization',name:author},publisher:{'@type':'Organization',name:'Perfume Registry'},datePublished:date,dateModified:date};
  const faqSchema={'@context':'https://schema.org','@type':'FAQPage',mainEntity:faqs.map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))};
  const skuList=(g.productSkus||[]).map(id=>ctx.byId.get(String(id))).filter(p=>p&&ctx.availability(p)==='in_stock');
  if(skuList.length!==(g.productSkus||[]).length)console.warn('Daily guide '+slug+': dropped unavailable example listings at build time');
  const sec=(es?g.sectionsEs:g.sectionsEn).map(s=>'<section><h2>'+esc(s.heading)+'</h2>'+s.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+'</section>').join('');
  const related='<section><h2>'+(es?'Guías relacionadas':'Related guides')+'</h2><ul>'+g.relatedGuides.map(s=>'<li><a href="'+esc(ctx.relatedHref(s,es))+'">'+esc(ctx.relatedTitle(s,es))+'</a></li>').join('')+'</ul></section>';
  const products=skuList.length?'<section><h2>'+(es?'Ejemplos del catálogo':'Catalog examples')+'</h2><p>'+(es?'Listados actuales del catálogo; confirma el formato, el tamaño y la disponibilidad en la ficha. Sin precios: los precios cambian y se confirman al pagar.':'Current catalog listings; confirm format, size and availability on the product page. No prices are stated here: prices change and are confirmed at checkout.')+'</p><ul>'+skuList.map(p=>'<li><a href="'+(es?'/es/productos/':'/products/')+esc(p.slug)+'">'+esc(p.name)+'</a> — '+esc(p.brand||'')+(p.size?' · '+esc(p.size):'')+(p.type?' · '+esc(p.type):'')+'</li>').join('')+'</ul></section>':'';
  const faqHtml='<section><h2>'+(es?'Preguntas y respuestas':'Questions and answers')+'</h2>'+faqs.map(f=>'<h3>'+esc(f.q)+'</h3><p>'+esc(f.a)+'</p>').join('')+'</section>';
  const sources=(g.sources||[]).length?'<section><h2>'+(es?'Fuentes y alcance':'Sources and scope')+'</h2><ul>'+g.sources.map(s=>'<li><a href="'+esc(s.url)+'">'+esc(es?(s.labelEs||s.labelEn):s.labelEn)+'</a></li>').join('')+'</ul></section>':'';
  const method=es?'<section><h2>Método editorial</h2><p>Ejemplos del catálogo son listados comerciales, no evidencia de laboratorio ni pruebas de uso independientes. Las preferencias y el rendimiento varían.</p></section>':'<section><h2>Editorial method</h2><p>Catalog examples are commercial listings, not independent laboratory evidence or hands-on testing. Preferences and performance vary.</p></section>';
  const otherUrl=es?enUrl:esUrl,otherLabel=es?'Read in English':'Español';
  return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(meta.title)+'</title><meta name="description" content="'+esc(meta.description)+'"><meta name="robots" content="index,follow"><link rel="canonical" href="'+canonical+'"><link rel="alternate" hreflang="en" href="'+enUrl+'"><link rel="alternate" hreflang="es" href="'+esUrl+'"><link rel="alternate" hreflang="x-default" href="'+enUrl+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:url" content="'+canonical+'"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script><script type="application/ld+json">'+JSON.stringify(faqSchema).replace(/</g,'\\u003c')+'</script><style>body{font:18px/1.7 system-ui,sans-serif;color:#222;background:#faf9f6;margin:auto;padding:24px;max-width:900px}a{color:#705016}h1{line-height:1.2}section{margin:28px 0}nav,footer{padding:20px 0;border-bottom:1px solid #ddd}small{color:#555}li{margin:12px 0}</style></head><body data-spanish-guide-path="'+(es?'/es/guias/'+esSlug:'')+'"><header><nav aria-label="Main"><a href="/">Perfume Registry</a> · <a href="/guides">Guides</a> · <a href="/shop">Shop</a> · <a href="'+otherUrl+'"'+(es?' lang="en" hreflang="en"':' lang="es" hreflang="es"')+'>'+otherLabel+'</a></nav></header><main><article data-guide-slug="'+esc(slug)+'"><h1>'+esc(title)+'</h1><p>By '+esc(author)+'<br><small>Published <time datetime="'+date+'">'+date+'</time> · Updated <time datetime="'+date+'">'+date+'</time></small></p><section><h2>'+(es?'Respuesta directa':'Direct answer')+'</h2><p>'+esc(es?g.directAnswerEs:g.directAnswerEn)+'</p></section>'+sec+related+products+faqHtml+sources+method+'</article></main><footer><a href="/about-us">About us</a> · <a href="/shipping-and-returns">Shipping and returns</a> · <a href="/privacy">Privacy</a></footer></body></html>';
}
function generate(){
  const guides=loadData(),pub=path.join(root,'public');
  if(!guides.length){console.log('Daily guides: 0 in data file; nothing to render.');return{written:0};}
  const errors=validate(guides);assert.deepEqual(errors,[],'Daily guide validation failed:\n'+errors.join('\n'));
  const library=require('./generate-citation-guides.cjs').load();
  const byId=new Map(require('../products.json').map(p=>[String(p.id),p]));
  const {availability}=require('./lib/product-feed.cjs');
  const dailyBySlug=new Map(guides.map(g=>[g.slug,g]));
  const ctx={byId,availability,
    relatedHref:(s,es)=>es?(dailyBySlug.has(s)?'/es/guias/'+dailyBySlug.get(s).esSlug:routes['/guides/'+s]):'/guides/'+s,
    relatedTitle:(s,es)=>es?(dailyBySlug.get(s)?.titleEs||library[s]?.titleEs||library[s]?.title||s):(dailyBySlug.get(s)?.titleEn||library[s]?.title||s)};
  const pairs=pairsOf(guides);
  for(const g of guides){
    for(const lang of ['en','es']){
      const dir=path.join(pub,lang==='es'?'guide-content-es':'guide-content');fs.mkdirSync(dir,{recursive:true});
      fs.writeFileSync(path.join(dir,g.slug+'.html'),render(g,lang,ctx));
    }
  }
  fs.mkdirSync(path.join(pub,'assets'),{recursive:true});
  fs.writeFileSync(path.join(pub,'assets/daily-guide-pairs.json'),JSON.stringify(pairs));
  // Worker EN serving requires manifest membership; extend the build-time manifest.
  const manifestFile=path.join(pub,'assets/guide-manifest.json');const manifest=fs.existsSync(manifestFile)?JSON.parse(fs.readFileSync(manifestFile,'utf8')):{slugs:Object.keys(library),auditedSlugs:Object.keys(library)};
  manifest.slugs=[...new Set([...manifest.slugs,...guides.map(g=>g.slug)])].sort();
  manifest.auditedSlugs=[...new Set([...manifest.auditedSlugs,...guides.map(g=>g.slug)])];
  fs.writeFileSync(manifestFile,JSON.stringify(manifest));
  // Spanish SEO shard records for the ES adapter (public copies only).
  const seoPresentation=require('./lib/seo-presentation.cjs').createSeoPresentation();
  for(const g of guides){
    for(const lang of ['en','es']){
      const es=lang==='es',key=es?'/guias/'+g.esSlug:'/guides/'+g.slug;
      const html=render(g,lang,ctx),article=html.match(/<article[\s\S]*<\/article>/)?.[0]||html;
      const title=es?g.titleEs:g.titleEn,meta=seoPresentation.metadata(title,es?g.descriptionEs:g.descriptionEn);
      const faqSchema={'@type':'FAQPage',mainEntity:(es?g.faqsEs:g.faqsEn).map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))};
      const articleSchema={'@type':'Article',headline:title,description:meta.description,inLanguage:lang};
      const record={title:meta.title,description:meta.description,html:article,index:true,schema:{'@context':'https://schema.org','@graph':[articleSchema,faqSchema]},englishPath:'/guides/'+g.slug,spanishPath:'/guias/'+g.esSlug};
      const file=path.join(pub,'assets/spanish-seo',shard(key)+'.json');fs.mkdirSync(path.dirname(file),{recursive:true});const bucket=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{};
      bucket[key]=record;fs.writeFileSync(file,JSON.stringify(bucket)+'\n');
    }
  }
  // Sitemap appends (additions only; root inputs + public copies, as approved batches do).
  for(const [name,pairsForLang] of [['sitemap.xml',pairs.map(p=>p.en)],['sitemap-es.xml',pairs.map(p=>p.es)]]){
    const entriesStr=pairs.map(p=>{const en=domain+p.en,es=domain+p.es;return '<url><loc>'+domain+(name==='sitemap.xml'?p.en:p.es)+'</loc><xhtml:link rel="alternate" hreflang="en" href="'+en+'"/><xhtml:link rel="alternate" hreflang="es" href="'+es+'"/><xhtml:link rel="alternate" hreflang="x-default" href="'+en+'"/></url>';}).join('\n');
    for(const target of [path.join(root,name),path.join(pub,name)]){
      if(!fs.existsSync(target))continue;
      let xml=fs.readFileSync(target,'utf8');assert.ok(xml.includes('xmlns:xhtml='),name+' missing xhtml namespace');
      const existing=new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
      const add=entriesStr.split('\n').filter(e=>{const loc=e.match(/<loc>([^<]+)<\/loc>/)[1];return !existing.has(loc);});
      if(add.length){xml=xml.replace('</urlset>',()=>add.join('\n')+'\n</urlset>');fs.writeFileSync(target,xml);}
    }
  }
  console.log('Daily guides rendered: '+guides.length+' ('+guides.map(g=>g.slug).join(', ')+')');
  return{written:guides.length};
}
module.exports={loadData,validate,generate,pairsOf,guideWords,render};
if(require.main===module){
  if(process.argv.includes('--check')){const errors=validate(loadData());if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}else console.log('Daily guides data valid.');}
  else generate();
}
