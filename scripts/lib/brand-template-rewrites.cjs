'use strict';
// Authored brand template rewrites for all 120 Brand Topic Pages. Final source-owned projection after
// every historical editorial writer. No generated page is hand edited.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const data=require('../data/brand-template-rewrites.json'),legacyData=require('../data/legacy-guide-rewrites.json');
const legacySlugs=Object.keys(legacyData.pages).sort(),allPages={...data.pages,...legacyData.pages},allSlugs=[...Object.keys(data.pages),...legacySlugs].sort();
const root=path.resolve(__dirname,'../..'),proseDateSlugs=new Set(require('../integrate-comparison-release.cjs').rows.map(r=>r.en.slice('/guides/'.length)));
const batchSlugs=Object.keys(data.pages).sort(),retiredGuideSlugs=new Set(require('../data/retired-guide-routes.json').map(r=>r.slug)),liveSlugs=allSlugs.filter(slug=>!retiredGuideSlugs.has(slug));
const officialHosts=new Set(["afnanperfumes.com","armaf.com","armafperfume.com","carolinaherrera.com","chanel.com","creedboutique.com","dior.com","lattafa.com","manceraparfums.us","us.afnan.com","us.burberry.com","world.dolcegabbana.com","www.afnanperfumes.com","www.armaf.com","www.armafperfume.com","www.armani.com","www.burberry.com","www.bvlgari.com","www.calvinklein.co.uk","www.calvinklein.com","www.calvinklein.us","www.carolinaherrera.com","www.chanel.com","www.creedfragrance.com","www.dior.com","www.dolcegabbana.com","www.franciskurkdjian.com","www.giorgioarmanibeauty-usa.com","www.givenchy.com","www.givenchybeauty.com","www.gucci.com","www.hugoboss.com","www.lattafa.com","www.manceraparfums.com","www.montaleparfums.com","www.montblanc.com","www.prada-beauty.com","www.prada.com","www.pradabeauty.com","www.rabanne.com","www.tomfordbeauty.com","www.versace.com","www.yslbeautyus.com"]);
const banned=/universally liked|foolproof|6[–-]8 hours|3[–-]5 hours|30[–-]60%|100% genuine|confirm authenticity|mismo familia|cuartos cercanos|jugo más rico|código.*confirma la autenticidad/i;
const legacyMarkers=['cycle78Guide','cycle76Guide','cycle75Guide','cycle74Guide','cycle71Guide','cycle71Upgrade','cycle71Spec','cycle71Legacy','cycle70Guide','cycle68Guide','catalogBuyingGuide'];
function pairsFor(p){
 const pairs=[],add=(en,es)=>{if(en)pairs.push([en,es]);};
 add(p.title.en,p.title.es);add(p.metaDescription.en,p.metaDescription.es);
 p.intro.en.forEach((en,i)=>add(en,p.intro.es[i]));
 p.items.en.forEach((it,i)=>{const es=p.items.es[i];add(it.heading,es.heading);add(it.paragraph,es.paragraph);});
 p.faq.en.forEach((f,i)=>{const es=p.faq.es[i];add(f.q,es.q);add(f.a,es.a);});
 for(const s of p.sources)add(s.label.en,s.label.es);
 return pairs;
}
function translations(){const map={};for(const p of Object.values(allPages))for(const [en,es] of pairsFor(p)){assert.ok(en&&es,'Missing bilingual pair');if(Object.hasOwn(map,en))assert.equal(map[en],es,'Conflicting Spanish translation for shared English text: '+en);map[en]=es;}return map;}
function guide(base,slug){
 const p=allPages[slug];assert.ok(p&&base,'Unknown brand template rewrite: '+slug);
 const out={...base,
  title:p.title.en,metaDescription:p.metaDescription.en,excerpt:p.metaDescription.en,breadcrumb:p.title.en,
  intro:[...p.intro.en],
  items:p.items.en.map(it=>({name:it.heading,tagline:'',body:it.paragraph})),
  faq:p.faq.en.map(f=>({q:f.q,a:f.a})),
  tips:[],table:null,faqReferences:[],content:'',
  sources:p.sources.map(s=>({url:s.url,label:s.label.en})),
  featuredSkus:[...p.featuredSkus],
  brandTemplateRewrite:true
 };
 for(const key of legacyMarkers)delete out[key];
 return out;
}
function wordCount(value){return String(value).trim().split(/\s+/).filter(Boolean).length;}
function validate(){
 const routes=({...require('../spanish-route-map.json'),...require('../data/guide-spanish-routes-extra.json')}),catalog=require('../../products.json');
 assert.equal(batchSlugs.length,120,'Brand rewrite batches must contain exactly 120 pages');
 for(const language of ['en','es']){assert.ok(data.transparency?.[language],'Missing transparency notice '+language);assert.ok(!banned.test(data.transparency[language]),'Unsupported claim in transparency '+language);assert.ok(!/[–—]/.test(data.transparency[language]),'Dash in transparency '+language);}
 const headings=new Map(),questions=new Map(),hashes=new Set();
 for(const slug of batchSlugs){
  const p=data.pages[slug];assert.equal(p.slug,slug);
  assert.ok(typeof routes['/guides/'+slug]==='string'&&routes['/guides/'+slug].startsWith('/es/guias/'),'Missing Spanish route: '+slug);
  for(const field of ['title','metaDescription']){assert.ok(p[field].en&&p[field].es,slug+' '+field);assert.notEqual(p[field].en,p[field].es,slug+' '+field);assert.ok(!banned.test(p[field].en+p[field].es),slug+' '+field);}
  assert.ok(p.intro.en.length>=2&&p.intro.en.length===p.intro.es.length,slug+' intro');
  assert.ok(p.items.en.length>=6&&p.items.en.length===p.items.es.length,slug+' items');
  assert.ok(p.faq.en.length>=5&&p.faq.en.length===p.faq.es.length,slug+' faq');
  assert.ok(p.sources.length>=3,slug+' sources');
  assert.ok(p.featuredSkus.length>=1,slug+' featuredSkus');
  for(const id of p.featuredSkus)assert.ok(catalog.some(x=>String(x.id)===String(id)),'Unknown featured SKU '+id+' for '+slug);
  for(const language of ['en','es']){
   const text=[p.title[language],p.metaDescription[language],...p.intro[language],...p.items[language].flatMap(i=>[i.heading,i.paragraph]),...p.faq[language].flatMap(f=>[f.q,f.a]),...p.sources.map(s=>s.label[language])].join(' ');
   assert.ok(wordCount(text)>=1200,slug+' '+language+' word count '+wordCount(text));
   assert.ok(!/[–—]/.test(text),'Dash found in '+slug+' '+language);
   assert.ok(!banned.test(text),'Unsupported claim in '+slug+' '+language);
  }
  for(const [i,it] of p.items.en.entries()){
   assert.ok(it.heading&&it.paragraph&&p.items.es[i].heading&&p.items.es[i].paragraph,slug+' item '+i);
   assert.ok(!headings.has(it.heading),'Shared heading: '+it.heading);headings.set(it.heading,slug);
  }
  for(const [i,f] of p.faq.en.entries()){
   assert.ok(f.q&&f.a&&p.faq.es[i].q&&p.faq.es[i].a,slug+' faq '+i);
   assert.ok(!questions.has(f.q),'Shared FAQ question: '+f.q);questions.set(f.q,slug);
  }
  for(const s of p.sources){
   const url=new URL(s.url);assert.equal(url.protocol,'https:');assert.ok(officialHosts.has(url.hostname),'Non-official source '+url.hostname+' for '+slug);
   assert.ok(s.label.en&&s.label.es,'Source label missing in '+slug);
  }
  const normalized=JSON.stringify(p);assert.ok(!hashes.has(normalized),'Duplicate rewrite '+slug);hashes.add(normalized);
 }
 // New headings and FAQ questions must not collide with the other 115 legacy templates or existing guides.
 const all=require('../generate-citation-guides.cjs').loadLegacy();
 for(const [slug,g] of Object.entries(all)){
  if(allPages[slug])continue;
  for(const item of g.items||[])assert.ok(!headings.has(item.name),'Heading collides with '+slug+': '+item.name);
  for(const f of g.faq||[])assert.ok(!questions.has(f.q),'FAQ collides with '+slug+': '+f.q);
 }
 return {pages:batchSlugs.length};
}
function validateLegacy(){
 const routes=({...require('../spanish-route-map.json'),...require('../data/guide-spanish-routes-extra.json')}),catalog=require('../../products.json');
 const allowed=new Set(legacyData.officialHosts||[]);
 assert.ok(legacySlugs.length>=1,'Legacy rewrite batches must contain pages');
 const headings=new Map(),questions=new Map(),hashes=new Set(),rewrites=new Map();
 for(const slug of legacySlugs){
  const p=legacyData.pages[slug];assert.equal(p.slug,slug);
  assert.ok(typeof routes['/guides/'+slug]==='string'&&routes['/guides/'+slug].startsWith('/es/guias/'),'Missing Spanish route: '+slug);
  for(const field of ['title','metaDescription']){assert.ok(p[field].en&&p[field].es,slug+' '+field);assert.notEqual(p[field].en,p[field].es,slug+' '+field);assert.ok(!banned.test(p[field].en+p[field].es),slug+' '+field);}
  assert.ok(p.intro.en.length>=2&&p.intro.en.length===p.intro.es.length,slug+' intro');
  assert.ok(p.items.en.length>=6&&p.items.en.length===p.items.es.length,slug+' items');
  assert.ok(p.faq.en.length>=5&&p.faq.en.length===p.faq.es.length,slug+' faq');
  assert.ok(p.sources.length>=3,slug+' sources');
  assert.ok(p.featuredSkus.length>=1,slug+' featuredSkus');
  for(const id of p.featuredSkus)assert.ok(catalog.some(x=>String(x.id)===String(id)),'Unknown featured SKU '+id+' for '+slug);
  for(const language of ['en','es']){
   const text=[p.title[language],p.metaDescription[language],...p.intro[language],...p.items[language].flatMap(i=>[i.heading,i.paragraph]),...p.faq[language].flatMap(f=>[f.q,f.a]),...p.sources.map(s=>s.label[language])].join(' ');
   assert.ok(wordCount(text)>=1200,slug+' '+language+' word count '+wordCount(text));
   assert.ok(!/[–—]/.test(text),'Dash found in '+slug+' '+language);
   assert.ok(!banned.test(text),'Unsupported claim in '+slug+' '+language);
  }
  for(const [i,it] of p.items.en.entries()){
   assert.ok(it.heading&&it.paragraph&&p.items.es[i].heading&&p.items.es[i].paragraph,slug+' item '+i);
   assert.ok(!headings.has(it.heading),'Shared heading: '+it.heading);headings.set(it.heading,slug);
  }
  for(const [i,f] of p.faq.en.entries()){
   assert.ok(f.q&&f.a&&p.faq.es[i].q&&p.faq.es[i].a,slug+' faq '+i);
   assert.ok(!questions.has(f.q),'Shared FAQ question: '+f.q);questions.set(f.q,slug);
  }
  for(const s of p.sources){
   const url=new URL(s.url);assert.equal(url.protocol,'https:');assert.ok(allowed.has(url.hostname),'Non-official source '+url.hostname+' for '+slug);
   assert.ok(s.label.en&&s.label.es,'Source label missing in '+slug);
  }
  rewrites.set(slug,1);
 }
 function checkPairs(){const map={};for(const p of Object.values(allPages))for(const [en,es] of pairsFor(p)){assert.ok(en&&es,'Missing bilingual pair');if(Object.hasOwn(map,en))assert.equal(map[en],es,'Conflicting Spanish translation for shared English text: '+en);map[en]=es;}return map;}
 checkPairs();
 const all=require('../generate-citation-guides.cjs').loadLegacy();
 for(const [slug,g] of Object.entries(all)){
  if(allPages[slug])continue;
  for(const item of g.items||[])assert.ok(!headings.has(item.name),'Heading collides with '+slug+': '+item.name);
  for(const f of g.faq||[])assert.ok(!questions.has(f.q),'FAQ collides with '+slug+': '+f.q);
 }
 return {pages:legacySlugs.length};
}
function baseFromHtml(slug){
 const file=path.join(root,'public','guide-content',slug+'.html');assert.ok(fs.existsSync(file),'Missing existing guide page: '+slug);
 const html=fs.readFileSync(file,'utf8'),{JSDOM}=require('jsdom'),dom=new JSDOM(html);let author='Perfume Registry Editorial Team',publishDate='2026-01-01',modifiedDate='2026-12-30';
 try{const d=dom.window.document;for(const n of d.querySelectorAll('script[type="application/ld+json"]')){try{const v=JSON.parse(n.textContent),arr=v['@graph']||[v];for(const x of arr)if(x['@type']==='Article'){if(typeof x.author?.name==='string')author=x.author.name;if(typeof x.datePublished==='string')publishDate=x.datePublished;if(typeof x.dateModified==='string')modifiedDate=x.dateModified;}}catch(e){}}}finally{dom.window.close();}
 return {slug,title:slug,metaDescription:'',author,publishDate,modifiedDate,intro:[],items:[],faq:[],sources:[],featuredSkus:[],...(proseDateSlugs.has(slug)?{proseNoDashes:true}:{})};
}
function makeRenderer(){
 const {load,slugs:audited,render}=require('../generate-citation-guides.cjs');
 const {record}=require('../sync-guide-translations.cjs');
 const {page}=require('../generate-spanish-guide-pages.cjs');
 const catalog=JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8'));
 const guides=load(),backups={},added=[],synthetic=[];
 for(const slug of allSlugs){
  let base=guides[slug];if(!base){base=baseFromHtml(slug);guides[slug]=base;synthetic.push(slug);}
  backups[slug]={...base};const next=guide(base,slug);for(const key of legacyMarkers)delete base[key];Object.assign(base,next);
  if(!audited.includes(slug)){audited.push(slug);added.push(slug);}
 }
 const anchorTargets={'bottle-size-tester-gift-set-buying-checklist':['unboxed','size-3-4','size-1-7','size-6-7'],'compare-fragrance-formats-prices-policies':['listed-oz']};
 function renderSlug(slug){const g=guides[slug];assert.ok(g,'Missing guide base: '+slug);const r=record(g),anchors=anchorTargets[slug]||[],mark=html=>anchors.length?html.replace(/<article\b[^>]*>/,m=>m+anchors.map(a=>'<span id="'+a+'"></span>').join('')):html;return {en:mark(render(g,catalog)),es:mark(page(r)),record:r};}
 function close(){for(const slug of allSlugs){const base=guides[slug];if(!base)continue;for(const key of Object.keys(base))delete base[key];Object.assign(base,backups[slug]);}for(const slug of synthetic)delete guides[slug];for(const slug of added){const i=audited.lastIndexOf(slug);if(i>=0)audited.splice(i,1);}}
 return {renderSlug,close};
}
function renderAll(){
 const renderer=makeRenderer();
 try{const output={};for(const slug of allSlugs)output[slug]=renderer.renderSlug(slug);return output;}
 finally{renderer.close();}
}
module.exports={data,legacyData,batchSlugs,legacySlugs,allSlugs,liveSlugs,allPages,translations,guide,validate,validateLegacy,renderAll,makeRenderer};
