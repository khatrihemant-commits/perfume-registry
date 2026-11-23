'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {audit,config}=require('../audit-guide-library.cjs');
const {allSlugs,slugs,load,render}=require('../generate-citation-guides.cjs');
const root=path.resolve(__dirname,'../..'),catalog=JSON.parse(fs.readFileSync(path.join(root,'products.json')));
test('42 canonical brands own five FAQs each without duplicate questions or guide overlaps',()=>{
 const report=audit();assert.equal(report.canonicalBrandCount,42);assert.equal(report.brandFaqCount,210);
 assert.deepEqual(report.withinPageDuplicates,[]);assert.deepEqual(report.crossPageQuestionDuplicates,[]);
 const c=config();assert.equal(c.BRAND_FAQS.mfk,c.BRAND_FAQS['maison-francis-kurkdjian']);assert.ok(!Object.keys(c.BRAND_FAQS).includes('mfk'));
 for(const pairs of Object.values(c.BRAND_FAQS))assert.equal(pairs.length,5);
 // Do not hide the remaining source and template review backlog behind a passing technical audit.
 assert.ok(report.bodyTemplateCandidates.length>0);assert.ok(report.sourceReviewPending.length>0);
});
test('all English guide routes have full HTML, truthful review status and matching Article/FAQ schema',()=>{
 const guides=load();assert.equal(allSlugs().length,221 + require('../data/reddit-customer-guides.json').length + require('../data/scent-exploration-guides.json').length);
 const xml=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 const expected=[...xml.matchAll(/<loc>https:\/\/www.perfumeregistry.com\/guides\/([^<]+)<\/loc>/g)].map(m=>m[1]).sort();
 assert.deepEqual(allSlugs().filter(s=>!guides[s].editorialWithdrawn),expected);
 for(const slug of allSlugs()){
  const g=guides[slug],html=render(g,catalog);
  assert.ok(html.includes('data-guide-slug="'+slug+'"'),slug);
  assert.equal((html.match(/<h1\b/g)||[]).length,1,slug);
  assert.ok(html.includes('rel="canonical" href="https://www.perfumeregistry.com/guides/'+slug+'"'));
  const scripts=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  if(g.editorialWithdrawn){assert.match(html,/noindex,follow/);assert.match(html,/temporarily withdrawn/);assert.equal(scripts.length,0);continue;}
  assert.equal(scripts[0].headline,g.title);assert.equal(scripts[0].datePublished,g.publishDate);
  assert.ok(slugs.includes(slug)||require('../restored-guide-manifest.json').includes(slug));
  const faq=scripts.find(s=>s['@type']==='FAQPage');assert.equal(faq?.mainEntity.length||0,g.faq?.length||0);
  if(g.table?.rows?.length)assert.ok(html.includes('<table>'),slug);
  for(const ref of g.faqReferences||[])assert.ok(html.includes('href="'+ref.url+'"'));
 }
});
