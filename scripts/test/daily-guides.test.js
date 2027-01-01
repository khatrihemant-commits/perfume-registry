'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const {pathToFileURL}=require('node:url');
const engine=require('../generate-daily-guides.cjs');
const guides=engine.loadData();
const {allSlugs}=require('../generate-citation-guides.cjs');
const byId=new Map(require('../../products.json').map(p=>[String(p.id),p]));
const avail=require('../lib/product-feed.cjs').availability;

test('Guide generator assigns one exact unused keyword target as primaryKeyword',async()=>{
  const generator=await import(pathToFileURL(path.join(root,'tools/daily-guide.mjs')).href);
  const targets=['best easiest cologne','victoria secret perfume sizes'];
  const used=new Set(['best easiest cologne']);
  assert.equal(generator.pickKeywordTarget(targets,used),'victoria secret perfume sizes');
  used.add('victoria secret perfume sizes');
  assert.equal(generator.pickKeywordTarget(targets,used),null);
  const topic=generator.applyKeywordTarget({primaryKeyword:'model rewrote this'},'victoria secret perfume sizes');
  assert.equal(topic.primaryKeyword,'victoria secret perfume sizes');
  const prompt=generator.topicPrompt({slugs:[],topics:[]},[],'victoria secret perfume sizes');
  assert.match(prompt,/MUST use this exact phrase as primaryKeyword: "victoria secret perfume sizes"/);
});

test('Daily guides data validates (unique slugs/keywords, >=1200 words each language, links, catalog SKUs)',()=>{
  assert.deepEqual(engine.validate(guides),[]);
  for(const g of guides){
    assert.ok(!allSlugs().includes(g.slug),g.slug+' must not collide with existing guides');
    assert.ok(engine.guideWords(g,'en') >=1200&&engine.guideWords(g,'es')>=1200,g.slug+' >=1200 words per language');
  }
});

test('Daily guide pages render with canonical, hreflang, schema and internal links',()=>{
  for(const g of guides){
    for(const lang of ['en','es']){
      const f='guide-content'+(lang==='es'?'-es':'')+'/'+g.slug+'.html';
      assert.ok(fs.existsSync(path.join(root,'public',f)),f+' exists');
      const html=require('../lib/brand-template-rewrite-retention.cjs').restoreGuide(f,fs.readFileSync(path.join(root,'public',f),'utf8'));
      const url='https://www.perfumeregistry.com'+(lang==='es'?'/es/guias/'+g.esSlug:'/guides/'+g.slug);
      const other='https://www.perfumeregistry.com'+(lang==='es'?'/guides/'+g.slug:'/es/guias/'+g.esSlug);
      assert.ok(html.includes('<html lang="'+lang+'"'),f+' lang');
      assert.ok(html.includes('data-guide-slug="'+g.slug+'"'),f+' slug marker');
      assert.ok(html.includes('rel="canonical" href="'+url+'"'),f+' canonical');
      assert.ok(html.includes('hreflang="'+lang+'" href="'+url+'"'),f+' self hreflang');
      assert.ok(html.includes('hreflang="'+(lang==='es'?'en':'es')+'" href="'+other+'"'),f+' sibling hreflang');
      if(lang==='es')assert.ok(html.includes('data-spanish-guide-path="/es/guias/'+g.esSlug+'"'),f+' ES path marker');
      const scripts=[...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)].map(m=>JSON.parse(m[1]));
      assert.ok(scripts.some(s=>s['@type']==='Article'),f+' Article schema');
      const faq=scripts.find(s=>s['@type']==='FAQPage');assert.ok(faq,f+' FAQ schema');
      assert.equal(faq.mainEntity.length,(lang==='en'?g.faqsEn:g.faqsEs).length,f+' FAQ schema matches visible FAQs');
      const routes=require('../spanish-route-map.json');
      for(const s of g.relatedGuides){
        const href=lang==='es'?(allSlugs().includes(s)?routes['/guides/'+s]:'/es/guias/'+guides.find(x=>x.slug===s).esSlug):'/guides/'+s;
        assert.ok(html.includes('href="'+href+'"'),f+' links related '+s);
      }
      for(const id of g.productSkus){
        const p=byId.get(String(id));assert.ok(p,id+' in catalog');
        if(avail(p)==='in_stock')assert.ok(html.includes((lang==='es'?'/es/productos/':'/products/')+p.slug),f+' links in-stock example '+id);
      }
    }
  }
});

test('Daily guides are in both sitemaps and the build-time guide manifest',()=>{
  if(!guides.length)return;
  // Root urlsets are the committed inputs the daily workflow publishes; built
  // public sitemaps are sitemapindex files whose shards derive from these.
  const en=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8'),es=fs.readFileSync(path.join(root,'sitemap-es.xml'),'utf8');
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'public/assets/guide-manifest.json'),'utf8'));
  const pairs=JSON.parse(fs.readFileSync(path.join(root,'public/assets/daily-guide-pairs.json'),'utf8'));
  assert.deepEqual(pairs,engine.pairsOf(guides));
  for(const g of guides){
    assert.ok(en.includes('<loc>https://www.perfumeregistry.com/guides/'+g.slug+'</loc>'),'EN sitemap has '+g.slug);
    assert.ok(es.includes('<loc>https://www.perfumeregistry.com/es/guias/'+g.esSlug+'</loc>'),'ES sitemap has '+g.esSlug);
    assert.ok(manifest.slugs.includes(g.slug),'manifest has '+g.slug);
  }
});
