#!/usr/bin/env node
'use strict';
/* Generates only validated Spanish records, without contacting a translation service. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),write=(p,v)=>fs.writeFileSync(path.join(root,p),v);const domain='https://www.perfumeregistry.com';
const products=JSON.parse(read('products.json')),cache=JSON.parse(read('assets/spanish-catalog-progress.json'));
const {retailPrice,reviewedProduct,productImage,productCondition,productFAQ,productDescription}=require('../assets/catalog-policy.js');
const {availabilityPresentation,cleanProductName,offerValidFrom}=require('./lib/availability-presentation.cjs');
const translateProductTitle=require('../assets/spanish-product-title.js').title;
if(!cache.complete||cache.skipped.length||Object.keys(cache.products).length!==products.length)throw Error('Refusing to generate an incomplete Spanish SEO catalog');
const dictionary={...JSON.parse(read('assets/spanish-ui-dictionary.json')),...JSON.parse(read('assets/spanish-ui-overrides.json'))};
const source={window:{},document:{getElementById(){}}};vm.runInNewContext(fs.readFileSync(require('./lib/catalog-build-config.cjs').configPath(root),'utf8'),source);const guides=source.window.GUIDES_DATA_RAW,brands=source.window.BRAND_HUBS;
const routeContext={window:{}};vm.runInNewContext(read('assets/spanish-routes.js'),routeContext);const toSpanish=routeContext.window.englishRouteToSpanish;

const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=s=>dictionary[s]||s;const paragraph=s=>`<p>${esc(s)}</p>`;const heading=(n,s)=>`<h${n}>${esc(s)}</h${n}>`;
function shard(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0').slice(0,2)}
const productById=new Map(products.map(p=>[String(p.id),p]));
let shards=Array.from({length:256},()=>Object.create(null)),paths=new Set();
function add(url,title,description,html,index=true,schema=null){if(schema?.['@type']==='Product'){const item=productById.get(schema.sku),value=item&&require('../assets/product-unit-value.js').property(item,retailPrice(item.price),'es');if(item?.category)schema.category=item.category;schema.additionalProperty=[...seoPresentation.merchantProperties(item,true),...(value?[value]:[])];}if(schema)require('./normalize-business-identity.cjs').normalizeData(schema);if(paths.has(url))throw Error('Duplicate route '+url);paths.add(url);const spanishPath=toSpanish(url).slice(3)||'/';const meta=require('./lib/seo-presentation.cjs').createSeoPresentation().metadata(title,description);if(schema?.['@type']==='Product'){const p=productById.get(schema.sku);if(require('../assets/pdp-depth.js').quickName(p))meta.title=require('./lib/pdp-identity.cjs').identity(p,true).title;}shards[parseInt(shard(url),16)][url]={title:meta.title,description:meta.description,html,index,schema,englishPath:url,spanishPath,...(schema?.['@type']==='Product'?{...(reviewedProduct(productById.get(schema.sku),'es')?{editorialReference:reviewedProduct(productById.get(schema.sku),'es')}:{}),merchantEligible:!!productImage(productById.get(schema.sku)),product:((p)=>({size:p.size,type:require('../assets/spanish-product-title.js').type(p.type||''),condition:productCondition(p,'es'),unitValueHtml:require('../assets/product-unit-value.js').html(p,retailPrice(p.price),'es'),faq:productFAQ(p,'es'),category:p.category,imageAlt:seoPresentation.imageAlt({...p,name:translateProductTitle(p.name,p.type),type:require('../assets/spanish-product-title.js').type(p.type||'')}),discoveryHtml:require('./lib/spanish-ranking-retained-discovery.cjs').nav(p,seoPresentation),availabilityText:availabilityPresentation(p,true).text}))(productById.get(schema.sku))}:{})};}
function productOffer(p) {
 const price=retailPrice(p.price);
 if (p.price == null || !Number.isFinite(price) || price <= 0) throw Error('Invalid catalog offer price '+p.id);
 return {'@type':'Offer',url:domain+toSpanish('/products/'+p.slug),priceCurrency:'USD',price:price.toFixed(2),validFrom:offerValidFrom(p),itemCondition:'https://schema.org/NewCondition',...(availabilityPresentation(p).schema?{availability:availabilityPresentation(p).schema}:{}),
 shippingDetails:{'@type':'OfferShippingDetails',shippingDestination:{'@type':'DefinedRegion',addressCountry:'US'},shippingRate:{'@type':'MonetaryAmount',value:price>=50?'0.00':'7.95',currency:'USD'},deliveryTime:{'@type':'ShippingDeliveryTime',handlingTime:{'@type':'QuantitativeValue',minValue:1,maxValue:2,unitCode:'DAY'},transitTime:{'@type':'QuantitativeValue',minValue:3,maxValue:5,unitCode:'DAY'}},shippingSettingsLink:domain+'/shipping-and-returns'},
 hasMerchantReturnPolicy:{'@type':'MerchantReturnPolicy',applicableCountry:'US',returnPolicyCategory:'https://schema.org/MerchantReturnFiniteReturnWindow',merchantReturnDays:30,returnMethod:'https://schema.org/ReturnByMail',returnFees:'https://schema.org/ReturnFeesCustomerResponsibility',merchantReturnLink:domain+'/shipping-and-returns'},seller:{'@type':'Organization',name:'PerfumeRegistry'}};
}
const seoPresentation=require('./lib/seo-presentation.cjs').createSeoPresentation(require('./lib/seo-presentation.cjs').loadData());
const titleCounts=new Map();for(const p of products){const name=cleanProductName(p.brand,translateProductTitle(p.name||p.title,p.type));titleCounts.set(name,(titleCounts.get(name)||0)+1)}
for(const p of products){let id=String(p.id),entry=cache.products[id],src=String(p.desc||p.description||'').trim();if(!entry||entry.source_hash!==crypto.createHash('sha256').update(src).digest('hex'))throw Error('Missing or stale translation '+id);if(!p.slug||!/^[-a-z0-9]+$/.test(p.slug))throw Error('Unsafe product slug '+p.slug);let name=p.name||p.title,localizedName=cleanProductName(p.brand,translateProductTitle(name,p.type)),localizedDescription=productDescription({...p,name:translateProductTitle(name,p.type),type:require('../assets/spanish-product-title.js').type(p.type||''),desc:entry.description,description:''},'es');add('/products/'+p.slug,seoPresentation.productMeta({...p,name:localizedName},true).title,seoPresentation.productMeta({...p,name:localizedName},true).description,heading(1,localizedName)+paragraph(localizedDescription)+paragraph('Precio: USD '+productOffer(p).price)+paragraph(availabilityPresentation(p,true).text),true,{'@context':'https://schema.org','@type':'Product','@id':domain+'/products/'+p.slug+'#product',name:localizedName,description:localizedDescription,...seoPresentation.identifiers(p),offers:productOffer(p),...(p.brand?{brand:{'@type':'Brand',name:p.brand}}:{}),...(productImage(p)?{image:productImage(p)}:{})});}
for(const [slug,g] of Object.entries(guides)){
 const title=tr(g.title);let body=heading(1,title)+(g.intro||[]).map(s=>paragraph(tr(s))).join('');
 if(g.productsHeading)body+=heading(2,tr(g.productsHeading));
 for(const item of g.items||[])body+=heading(3,item.name)+(item.tagline?paragraph(tr(item.tagline)):'')+(item.body?paragraph(tr(item.body)):'');
 if(g.tipsHeading)body+=heading(2,tr(g.tipsHeading));for(const tip of g.tips||[])body+=heading(3,tr(tip.label))+paragraph(tr(tip.text));
 body+=`<p><a href="${toSpanish('/shop')}">Comprar fragancias</a></p>`;add('/guides/'+slug,`${title} | PerfumeRegistry`,tr(g.excerpt||g.title).slice(0,160),body);
}
function productLinks(list,limit=12){return '<ul>'+list.slice(0,limit).map(p=>`<li><a href="${esc(toSpanish('/products/'+p.slug))}">${esc(translateProductTitle(p.name,p.type))}</a></li>`).join('')+'</ul>'}
const englishBrandAliases={'montblanc':'mont-blanc','dolce-gabbana':'dolce-and-gabbana','mfk':'maison-francis-kurkdjian'};
function localizedBrandIntro(html){
 const d=new JSDOM('<body>'+html+'</body>');try{
  const walker=d.window.document.createTreeWalker(d.window.document.body,d.window.NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){const node=walker.currentNode,text=node.textContent.trim();if(!text||text==='·')continue;if(!dictionary[text])throw Error('Missing brand translation: '+text);node.textContent=node.textContent.replace(text,dictionary[text]);}
  for(const a of d.window.document.querySelectorAll('a[href^="/"]'))a.setAttribute('href',toSpanish(a.getAttribute('href')));
  return d.window.document.body.innerHTML;
 }finally{d.window.close();}
}
for(const [slug,b] of Object.entries(brands)){
 {
  const match=(b.matchers||[b.name]).map(n=>n.toLowerCase()),list=products.filter(p=>b.priorityRollout?seoPresentation.brandMatch(p.brand,b):match.includes(String(p.brand||'').toLowerCase())),faqs=source.window.BRAND_FAQS[slug==='mfk'?'maison-francis-kurkdjian':slug].map(([q,a])=>[tr(q),tr(a)]);
  const priorityGrid=b.priorityRollout?seoPresentation.brandCards(list.map(p=>({...p,displayName:translateProductTitle(p.name,p.type),displayType:require('../assets/spanish-product-title.js').type(p.type||'')})),true,p=>retailPrice(p.price),require('../assets/product-unit-value.js').facts,availabilityPresentation)+seoPresentation.brandResources(list,true):null;
  let html='<div class="brand-collection-page">'+heading(1,tr(b.heading))+(source.window.BRAND_FAQS.snapshots[slug==='mfk'?'maison-francis-kurkdjian':slug]?.es||'')+'<p>Compara las fragancias '+esc(b.name)+' por versión, concentración, tamaño y embalaje. Abre una ficha para consultar su precio y condición.</p><section class="catalog-discovery"><h2>Compara las fragancias '+esc(b.name)+' del catálogo</h2>'+(list.length?'<ul class="catalog-discovery__products" data-brand-shopping-grid style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px">'+list.map((p,i)=>'<li><a href="'+esc(toSpanish('/products/'+p.slug))+'" style="color:inherit;text-decoration:none;border:1px solid #dedbd5;padding:12px">'+(productImage(p)?'<img src="'+esc(productImage(p))+'" width="180" height="180" loading="'+(i<4?'eager':'lazy')+'" alt="'+esc(translateProductTitle(p.name,p.type))+'" style="width:100%;height:150px;object-fit:contain">':'')+'<span style="display:block">'+esc(translateProductTitle(p.name,p.type))+'</span><strong>USD '+retailPrice(p.price).toFixed(2)+'</strong></a></li>').join('')+'</ul>':'<p>No hay productos de esta marca en el catálogo actual. <a href="/es/tienda">Ver fragancias</a>.</p>').replace('<ul>','<ul class="catalog-discovery__products">')+'</section>'+seoPresentation.brandIndex(b,list.map(p=>({...p,name:translateProductTitle(p.name,p.type),type:require('../assets/spanish-product-title.js').type(p.type||'')})),true)+'<div class="brand-editorial" data-brand-long-copy>'+localizedBrandIntro(b.introHtml)+'</div><section class="brand-collection-faq">'+heading(2,'Preguntas sobre fragancias '+b.name)+faqs.map(([q,a])=>'<details><summary>'+esc(q)+'</summary>'+paragraph(a)+'</details>').join('')+'<p data-brand-policy-links><a href="/es/preguntas-frecuentes">Preguntas de la tienda</a> · <a href="/es/envios-y-devoluciones">Envíos y devoluciones</a></p></section><p><a href="/brand/'+esc(englishBrandAliases[slug]||(slug==='mfk'?'maison-francis-kurkdjian':slug))+'" lang="en" hreflang="en">Read in English</a></p></div>';
  if(priorityGrid)html=html.replace(/<ul class="catalog-discovery__products"[^>]*>[\s\S]*?<\/ul>/,priorityGrid);
  const canonicalSlug=slug==='mfk'?'maison-francis-kurkdjian':slug;const schema=require('./lib/brand-entity-graph.cjs').graph(canonicalSlug,b,require('../assets/brand-paa-facts.json')[canonicalSlug],list,true,toSpanish,faqs,p=>translateProductTitle(p.name||p.title,p.type));
  const brandMeta=seoPresentation.brandMeta(b.name,true);add('/brand/'+slug,brandMeta.title,brandMeta.description,html,list.length>0,schema);
 }
 if(englishBrandAliases[slug]){const esPath='/brand/'+slug,enPath='/brand/'+englishBrandAliases[slug],record=shards[parseInt(shard(esPath),16)][esPath];record.englishPath=enPath;record.spanishPath=toSpanish(slug==='mfk'?enPath:esPath).slice(3);shards[parseInt(shard(enPath),16)][enPath]=record;}
}
const titles={'/':'Perfumes y colonias de diseñador | PerfumeRegistry','/shop':'Comprar perfumes y colonias | PerfumeRegistry','/shop/mens-cologne':'Colonias para hombre | PerfumeRegistry','/shop/womens-perfume':'Perfumes para mujer | PerfumeRegistry','/shop/unisex-fragrances':'Fragancias unisex | PerfumeRegistry','/shop/gift-sets':'Sets de regalo de fragancias | PerfumeRegistry','/guides':'Guías de fragancias | PerfumeRegistry','/about-us':'Sobre nosotros | PerfumeRegistry','/faq':'Preguntas frecuentes | PerfumeRegistry','/privacy':'Política de privacidad | PerfumeRegistry','/terms':'Términos de servicio | PerfumeRegistry','/shipping-and-returns':'Envíos y devoluciones | PerfumeRegistry','/track-order':'Seguimiento de pedido | PerfumeRegistry','/wishlist':'Favoritos | PerfumeRegistry'};
const view={'/':'home','/shop':'shop','/about-us':'about','/faq':'faq','/privacy':'privacy','/terms':'terms','/shipping-and-returns':'shipping-returns'};
const dom=new JSDOM(read('index.html'));for(const [url,title] of Object.entries(titles)){
 let h=title.replace(/ \| PerfumeRegistry$/,''),body=heading(1,h),v=view[url],section=v&&dom.window.document.querySelector(`#view-${v}`);
 if(section&&url!=='/')for(const el of [...section.querySelectorAll('p,h2,h3,h4,li')].slice(0,30)){let t=el.textContent.trim();if(t&&t.length<1500){let text=tr(t);if(text!==t||!/[a-zA-Z]/.test(t))body+=paragraph(text);}}
 const category={'/shop/mens-cologne':'mens','/shop/womens-perfume':'womens','/shop/unisex-fragrances':'unisex','/shop/gift-sets':'gift-sets'}[url];
 if(category)body+=require('../assets/pdp-depth.js').categoryLinks(url.split('/').pop(),true);
 if(url==='/shop'||category){body+=paragraph('Explora fragancias y filtra la colección por marca, presentación y precio.');body+=productLinks(category?products.filter(p=>p.category===category):products);}
 if(url==='/')body='<div class="home-intro">'+heading(1,h)+'</div><div class="trust-bar"><p>Fragancias auténticas de diseñador · Solo enviamos dentro de EE. UU. · Envío estándar gratis $50+ · Devoluciones · Pago seguro</p></div><section id="homeCategoriesEs" aria-label="Comprar por categoría"><div class="cat-grid" id="categorySsrGrid">'+require('../assets/home-categories.js').cards(products,true)+'</div></section><section class="home-featured" aria-label="Selección destacada"><h2>Selección destacada</h2><p>Una selección de nuestro catálogo</p><a href="/es/tienda">Ver toda la selección →</a><div id="featuredSsrScroll" style="display:flex;gap:16px;overflow-x:auto">'+require('../assets/featured-picks.js').cards(products,true,true)+'</div></section>';
 if(url==='/')body+='<section class="home-brands"><h2>Comprar por marca</h2><div id="brandSsrPills" class="brand-pills">'+require('../assets/storefront-ui.js').brandLinks(products,brands,true)+'</div></section>';
 if(url==='/')body+='<section aria-label="Más para explorar"><h2>Más para explorar</h2><div id="moreSsrGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px">'+require('../assets/featured-picks.js').cards(require('../assets/featured-picks.js').more(products),true,true)+'</div></section>';
 if(url==='/'){const newsletter=dom.window.document.querySelector('#homeNewsletter').cloneNode(true);newsletter.querySelector('h2').textContent='Mantente al día';newsletter.querySelector('p').textContent='Recibe avisos de ofertas y novedades.';newsletter.querySelector('label').textContent='Correo electrónico';newsletter.querySelector('button').textContent='Suscribirse';body+=newsletter.outerHTML;}
 if(url==='/guides')body+='<ul>'+Object.entries(guides).map(([slug,g])=>`<li><a href="${esc(toSpanish('/guides/'+slug))}">${esc(tr(g.title))}</a></li>`).join('')+'</ul>';
 const collectionMeta=url==='/shop'||category?seoPresentation.collectionMeta(h,true):null;
 add(url,collectionMeta?.title||title,collectionMeta?.description||`${h} en PerfumeRegistry.`,body,!['/track-order','/wishlist'].includes(url));
}
// Three legacy guides are defined in view.js rather than GUIDES_DATA_RAW.
// Parse the object literal without executing the storefront bundle.
const acorn=require('acorn'),viewSource=read('assets/view.js'),ast=acorn.parse(viewSource,{ecmaVersion:'latest'});let guideObject=null;
(function walk(x){if(!x||typeof x!=='object')return;if(x.type==='ObjectExpression'&&x.properties.some(p=>(p.key?.value||p.key?.name)==='best-office-colognes-for-men'))guideObject=x;for(const v of Object.values(x))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v)})(ast);
if(!guideObject)throw Error('Legacy guides not found');
const legacy=vm.runInNewContext('('+viewSource.slice(guideObject.start,guideObject.end)+')');
const legacyTitles={'best-office-colognes-for-men':'Mejores colonias para oficina para hombre','longest-lasting-summer-perfumes':'Perfumes de verano más duraderos para mujer','top-winter-fragrances-for-women':'Mejores fragancias de invierno para mujer'};
const legacyDescriptions={'best-office-colognes-for-men':'Descubre colonias para hombre adecuadas para la oficina, con aromas frescos, amaderados y cítricos.','longest-lasting-summer-perfumes':'Explora perfumes de verano para mujer con aromas cítricos y florales de larga duración.','top-winter-fragrances-for-women':'Descubre fragancias de invierno para mujer con notas cálidas de vainilla y ámbar.'};
for(const [slug,g] of Object.entries(legacy)){
 if(paths.has('/guides/'+slug))continue;
 const title=legacyTitles[slug];if(!title)throw Error('Legacy guide needs reviewed Spanish title: '+slug);
 const doc=new JSDOM(g.content||'').window.document;let body=heading(1,title);
 for(const node of doc.querySelectorAll('h2,h3,p')){const text=node.textContent.trim();if(text)body+=/^H[23]$/.test(node.tagName)?heading(Number(node.tagName[1]),tr(text)):paragraph(tr(text));}
 add('/guides/'+slug,`${title} | PerfumeRegistry`,legacyDescriptions[slug],body);
}
// MFK is a legacy alias of the full brand name, not a second indexable hub.
const mfkCanonical=shards[parseInt(shard('/brand/maison-francis-kurkdjian'),16)]['/brand/maison-francis-kurkdjian'];
shards[parseInt(shard('/brand/mfk'),16)]['/brand/mfk']=mfkCanonical;
shards[parseInt(shard('/marca/mfk'),16)]['/marca/mfk']=mfkCanonical;
for(const [slug,b]of Object.entries(brands))if(b.priorityRollout){const en='/brand/'+slug,r=shards[parseInt(shard(en),16)][en],alias='/marca/'+slug;shards[parseInt(shard(alias),16)][alias]=r;}
// Index every route by both its English key and its Spanish key. The Spanish
// key also lets old /es/English-path requests redirect to the new canonical.
for(const en of paths){const record=shards[parseInt(shard(en),16)][en],es=record.spanishPath||en;if(es!==en){const bucket=shards[parseInt(shard(es),16)];if(bucket[es]&&bucket[es]!==record)throw Error('Spanish route collision: '+es);bucket[es]=record;}}
const dir=path.join(root,'assets/spanish-seo');fs.mkdirSync(dir,{recursive:true});for(let i=0;i<256;i++){let name=i.toString(16).padStart(2,'0');fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(shards[i])+'\n')}
const productIndexing=require('./lib/product-indexing-policy.cjs');const indexable=[...paths].filter(p=>{const r=shards[parseInt(shard(p),16)][p];if(!r.index)return false;const sku=r.schema?.['@type']==='Product'?String(r.schema.sku):null;const product=sku?productById.get(sku):null;return product?productIndexing.inSitemap(product):true;}).sort();
let urls=[];for(const en of indexable){const record=shards[parseInt(shard(en),16)][en],english=record.englishPath||en,e=domain+(english==='/'?'/':english),es=domain+'/es'+((record.spanishPath||en)==='/'?'':(record.spanishPath||en));const links=`<xhtml:link rel="alternate" hreflang="en" href="${esc(e)}"/><xhtml:link rel="alternate" hreflang="es" href="${esc(es)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${esc(e)}"/>`;urls.push(`<url><loc>${esc(es)}</loc>${links}</url>`)}
write('sitemap-es.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+[...new Set(urls)].join('\n')+'\n</urlset>\n');
require('./sync-guide-translations.cjs').sync();
console.log(`Generated ${paths.size} Spanish SEO records and ${urls.length} reciprocal sitemap URLs.`);
