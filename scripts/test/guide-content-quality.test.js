'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const {load,allSlugs,render,slugs}=require('../generate-citation-guides.cjs');
const {record,tr}=require('../sync-guide-translations.cjs');
const corrections=require('../data/guide-core-corrections.json');

test('all 120 legacy brand topics remove unsupported authenticity, wear and universal preference claims',()=>{
 const guides=Object.values(load()).filter(g=>g.category==='Brand Topic Pages');
 assert.equal(guides.length,120);
 for(const g of guides){
  assert.ok(g.editorialBrandName,g.slug);
  const values=[g.title,g.metaDescription,...g.intro,...g.items.flatMap(i=>[i.name,i.tagline,i.body]),...g.faq.map(f=>f.a)];
  for(const language of ['en','es']){
   const text=values.map(s=>language==='es'?tr(s):s).join(' ');
   assert.doesNotMatch(text,/universally liked|foolproof|6[–-]8 hours|3[–-]5 hours|30[–-]60%|100% genuine|confirm authenticity|mismo familia|cuartos cercanos|jugo más rico|código.*confirma la autenticidad/i,g.slug);
  }
  assert.ok(!slugs.includes(g.slug),'Template correction must not manufacture reviewed status');
 }
});

test('core corrections retain their routes and exact bilingual authored sections',()=>{
 for(const entry of corrections){
  const g=load()[entry.slug];const update=require('../lib/cycle71-guides.cjs').bySlug.get(entry.slug);assert.equal(g.title,update?.title||entry.title[0]);assert.equal(tr(g.title),update?.titleEs||entry.title[1]);
  for(const [i,section]of entry.sections.entries()){
   assert.equal(g.items[i].body,section.text[0]);assert.equal(tr(g.items[i].body),section.text[1]);
  }
  const bodies=[...g.intro,...g.items.map(i=>i.body),...(g.faq||[]).map(f=>f.a)].join(' ');
  assert.doesNotMatch(bodies,/single fastest|#1 fake|4-8 characters|6 = 2026|Same family = harmony|Two sprays total|extends both the dry-down/);
 }
});

test('every guide keeps one headline and avoids renderer-generated empty buying sections in both languages',()=>{
 const guides=load(),catalog=require('../../products.json');
 for(const slug of allSlugs()){
  const g=guides[slug];
  for(const [language,html]of [['en',render(g,(g.cycle68Guide||g.cycle70Guide||g.cycle71Guide||g.cycle71Upgrade||g.cycle74Guide||g.cycle75Guide||g.cycle76Guide||g.cycle78Guide)?catalog:[])],['es',record(g).html]]){
   const dom=new JSDOM(html);
   try{
    const article=dom.window.document.querySelector('article');assert.ok(article,slug);
    assert.equal(article.querySelectorAll('h1').length,1,slug+' '+language);
    assert.equal(article.querySelectorAll('ul:empty').length,0,slug+' '+language);
    assert.equal(article.querySelectorAll('p:empty').length,0,slug+' '+language);
    for(const section of article.querySelectorAll('section')){
     const clone=section.cloneNode(true);clone.querySelectorAll('h2,h3').forEach(n=>n.remove());
     assert.ok(clone.textContent.trim()||clone.querySelector('table,img'),slug+' '+language+' empty section');
    }
   }finally{dom.window.close();}
  }
 }
});

test('polished Spanish guide titles are used in the article and schema',()=>{
 for(const [slug,title]of Object.entries(require('../data/spanish-guide-title-polish.json'))){
  const g=load()[slug],r=record(g);
  const current=((g.cycle74Guide||g.cycle75Guide||g.cycle76Guide||g.cycle78Guide)?g.titleEs:null)||require('../lib/cycle71-guides.cjs').bySlug.get(slug)?.titleEs||title;assert.equal(tr(g.title),current,slug);
  assert.equal(r.schema['@graph'][0].headline,current,slug);
  assert.ok(r.html.includes(current.replace(/&/g,'&amp;')),slug);
 }
});
