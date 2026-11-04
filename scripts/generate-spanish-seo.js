#!/usr/bin/env node
'use strict';
/* Generates only validated Spanish records, without contacting a translation service. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),write=(p,v)=>fs.writeFileSync(path.join(root,p),v);const domain='https://www.perfumeregistry.com';
const products=JSON.parse(read('products.json')),cache=JSON.parse(read('assets/spanish-catalog-progress.json'));
if(!cache.complete||cache.skipped.length||Object.keys(cache.products).length!==products.length)throw Error('Refusing to generate an incomplete Spanish SEO catalog');
const dictionary={...JSON.parse(read('assets/spanish-ui-dictionary.json')),...JSON.parse(read('assets/spanish-ui-overrides.json'))};
const source={window:{},document:{getElementById(){}}};vm.runInNewContext(read('assets/config.js'),source);const guides=source.window.GUIDES_DATA_RAW,brands=source.window.BRAND_HUBS;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=s=>dictionary[s]||s;const paragraph=s=>`<p>${esc(s)}</p>`;const heading=(n,s)=>`<h${n}>${esc(s)}</h${n}>`;
function shard(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0').slice(0,2)}
let shards=Array.from({length:256},()=>Object.create(null)),paths=new Set();
function add(url,title,description,html,index=true,schema=null){if(paths.has(url))throw Error('Duplicate route '+url);paths.add(url);shards[parseInt(shard(url),16)][url]={title,description,html,index,schema};}
const titleCounts=new Map();for(const p of products){const name=p.name||p.title;titleCounts.set(name,(titleCounts.get(name)||0)+1)}
for(const p of products){let id=String(p.id),entry=cache.products[id],src=String(p.desc||p.description||'').trim();if(!entry||entry.source_hash!==crypto.createHash('sha256').update(src).digest('hex'))throw Error('Missing or stale translation '+id);if(!p.slug||!/^[-a-z0-9]+$/.test(p.slug))throw Error('Unsafe product slug '+p.slug);let name=p.name||p.title;add('/products/'+p.slug,`${name}${titleCounts.get(name)>1?' | SKU '+id:''} | PerfumeRegistry`,entry.description.slice(0,160),heading(1,name)+paragraph(entry.description),true,{'@context':'https://schema.org','@type':'Product',name,description:entry.description,sku:id,...(p.brand?{brand:{'@type':'Brand',name:p.brand}}:{}),...(typeof p.image==='string'&&/^https:\/\//.test(p.image)?{image:p.image}:{})});}
for(const [slug,g] of Object.entries(guides)){
 const title=tr(g.title);let body=heading(1,title)+(g.intro||[]).map(s=>paragraph(tr(s))).join('');
 if(g.productsHeading)body+=heading(2,tr(g.productsHeading));
 for(const item of g.items||[])body+=heading(3,item.name)+(item.tagline?paragraph(tr(item.tagline)):'')+(item.body?paragraph(tr(item.body)):'');
 if(g.tipsHeading)body+=heading(2,tr(g.tipsHeading));for(const tip of g.tips||[])body+=heading(3,tr(tip.label))+paragraph(tr(tip.text));
 body+=`<p><a href="/es/shop">Comprar fragancias</a></p>`;add('/guides/'+slug,`${title} | PerfumeRegistry`,tr(g.excerpt||g.title).slice(0,160),body);
}
function productLinks(list){return '<ul>'+list.slice(0,12).map(p=>`<li><a href="/es/products/${esc(p.slug)}">${esc(p.name)}</a></li>`).join('')+'</ul>'}
const englishBrandAliases={'montblanc':'mont-blanc','dolce-gabbana':'dolce-and-gabbana'};
for(const [slug,b] of Object.entries(brands)){const title=`Perfumes y colonias ${b.name} | PerfumeRegistry`,match=(b.matchers||[b.name]).map(x=>x.toLowerCase());const list=products.filter(p=>match.includes(String(p.brand||'').toLowerCase()));add('/brand/'+slug,title,`Explora las fragancias ${b.name} en PerfumeRegistry.`,heading(1,`Fragancias ${b.name}`)+paragraph(`Explora la colección ${b.name} en PerfumeRegistry.`)+productLinks(list)+`<p><a href="/es/shop">Ver fragancias</a></p>`);
 if(englishBrandAliases[slug]){const esPath='/brand/'+slug,enPath='/brand/'+englishBrandAliases[slug],record=shards[parseInt(shard(esPath),16)][esPath];record.englishPath=enPath;record.spanishPath=esPath;shards[parseInt(shard(enPath),16)][enPath]=record;}
}
const titles={'/':'Perfumes y colonias de diseñador | PerfumeRegistry','/shop':'Comprar perfumes y colonias | PerfumeRegistry','/shop/mens-cologne':'Colonias para hombre | PerfumeRegistry','/shop/womens-perfume':'Perfumes para mujer | PerfumeRegistry','/shop/unisex-fragrances':'Fragancias unisex | PerfumeRegistry','/shop/gift-sets':'Sets de regalo de fragancias | PerfumeRegistry','/guides':'Guías de fragancias | PerfumeRegistry','/about-us':'Sobre nosotros | PerfumeRegistry','/faq':'Preguntas frecuentes | PerfumeRegistry','/privacy':'Política de privacidad | PerfumeRegistry','/terms':'Términos de servicio | PerfumeRegistry','/shipping-and-returns':'Envíos y devoluciones | PerfumeRegistry','/track-order':'Seguimiento de pedido | PerfumeRegistry','/wishlist':'Favoritos | PerfumeRegistry'};
const view={'/':'home','/shop':'shop','/about-us':'about','/faq':'faq','/privacy':'privacy','/terms':'terms','/shipping-and-returns':'shipping-returns'};
const dom=new JSDOM(read('index.html'));for(const [url,title] of Object.entries(titles)){
 let h=title.replace(/ \| PerfumeRegistry$/,''),body=heading(1,h),v=view[url],section=v&&dom.window.document.querySelector(`#view-${v}`);
 if(section)for(const el of [...section.querySelectorAll('p,h2,h3,h4,li')].slice(0,30)){let t=el.textContent.trim();if(t&&t.length<1500){let text=tr(t);if(text!==t||!/[a-zA-Z]/.test(t))body+=paragraph(text);}}
 const category={'/shop/mens-cologne':'mens','/shop/womens-perfume':'womens','/shop/unisex-fragrances':'unisex','/shop/gift-sets':'gift-sets'}[url];
 if(url==='/'||url==='/shop'||category){body+=paragraph('Explora fragancias y filtra la colección por marca, notas y precio.');body+=productLinks(category?products.filter(p=>p.category===category):products);}
 if(url==='/guides')body+='<ul>'+Object.entries(guides).map(([slug,g])=>`<li><a href="/es/guides/${esc(slug)}">${esc(tr(g.title))}</a></li>`).join('')+'</ul>';
 add(url,title,`${h} en PerfumeRegistry.`,body,!['/track-order','/wishlist'].includes(url));
}
const dir=path.join(root,'assets/spanish-seo');fs.mkdirSync(dir,{recursive:true});for(let i=0;i<256;i++){let name=i.toString(16).padStart(2,'0');fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(shards[i])+'\n')}
const indexable=[...paths].filter(p=>shards[parseInt(shard(p),16)][p].index).sort();
let urls=[];for(const en of indexable){const record=shards[parseInt(shard(en),16)][en],english=record.englishPath||en,e=domain+(english==='/'?'/':english),es=domain+'/es'+(en==='/'?'':en);const links=`<xhtml:link rel="alternate" hreflang="en" href="${esc(e)}"/><xhtml:link rel="alternate" hreflang="es" href="${esc(es)}"/>`;urls.push(`<url><loc>${esc(e)}</loc>${links}</url>`,`<url><loc>${esc(es)}</loc>${links}</url>`)}
write('sitemap-es.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+urls.join('\n')+'\n</urlset>\n');
console.log(`Generated ${paths.size} Spanish SEO records and ${urls.length} reciprocal sitemap URLs.`);
