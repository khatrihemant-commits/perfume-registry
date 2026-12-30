'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {JSDOM}=require('jsdom');
const lib=require('../lib/brand-template-rewrites.cjs'),retention=require('../lib/brand-template-rewrite-retention.cjs');
const historical=require('../lib/historical-guide-retention.cjs'),source=require('../generate-citation-guides.cjs');
const root=path.resolve(__dirname,'../..'),routes=require('../spanish-route-map.json'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const expected=['best-armaf-fragrances-under-50','best-calvin-klein-gift','best-carolina-herrera-for-the-office','best-carolina-herrera-gift','best-chanel-for-the-office','best-chanel-gift','best-dior-fragrances-under-50','dior-vs-chanel','is-armaf-authentic-how-to-verify','is-calvin-klein-authentic-how-to-verify'];
function dom(file){return new JSDOM(fs.readFileSync(path.join(root,'public',file),'utf8'));}
function schemaNodes(d){return [...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>{const v=JSON.parse(n.textContent);return v['@graph']||[v];});}
test('brand template batches 1 and 2 have ten unique bilingual rewrites, official sources and unchanged routes',()=>{
 assert.deepEqual(lib.batchSlugs,expected);
 assert.deepEqual(lib.validate(),{pages:10});
 assert.match(lib.data.reviewedBy,/AI editorial draft; owner approval pending/);
 assert.match(lib.data.reviewedAt,/^\d{4}-\d{2}-\d{2}$/);
 const templates=source.loadLegacy();
 for(const slug of expected){
  assert.ok(routes['/guides/'+slug].startsWith('/es/guias/'),slug);
  assert.equal(templates[slug].category,'Brand Topic Pages',slug);
  assert.ok(!source.slugs.includes(slug),'Published rewrite must not silently manufacture source reviewed status: '+slug);
  const g=lib.guide(templates[slug],slug),p=lib.data.pages[slug];
  assert.equal(g.title,p.title.en);assert.equal(g.metaDescription,p.metaDescription.en);
  assert.equal(g.faq.length,p.faq.en.length);assert.deepEqual(g.sources.map(s=>s.url),p.sources.map(s=>s.url));
 }
});
test('built batch pages carry authored bilingual content, official sources and matching schema',()=>{
 for(const slug of expected){
  const p=lib.data.pages[slug];
  for(const [language,dir]of [['en','guide-content'],['es','guide-content-es']]){
   const d=dom(dir+'/'+slug+'.html').window.document,article=d.querySelector('article');
   assert.equal(d.querySelectorAll('h1').length,1,slug+' '+language);
   assert.equal(article.querySelector('h1').textContent,p.title[language],slug+' '+language);
   assert.ok(d.title===p.title[language]||p.title[language].startsWith(d.title),'Title changed unexpectedly: '+slug+' '+language);
   const description=d.querySelector('meta[name="description"]').content;
   assert.ok(description.length>60&&description.length<=155,slug+' '+language);
   assert.ok(description.includes(p.metaDescription[language].slice(0,30)),slug+' '+language);
   assert.doesNotMatch(d.body.textContent,/Editorial review status: This|Revisión pendiente: Esta|data-answer-first-pilot|data-pilot-direct-answer/);
   const notice=article.querySelector('[data-editorial-transparency]');
   assert.ok(notice,slug+' '+language+' transparency notice');
   assert.equal(notice.textContent,lib.data.transparency[language],slug+' '+language+' notice text');
   assert.match(notice.textContent,language==='en'?/AI-assisted editorial draft/:/borrador editorial asistido por IA/,slug+' '+language);
   assert.equal(d.querySelectorAll('#siteBrandDirectory').length,1,slug+' '+language);
   assert.equal(d.querySelectorAll('[data-curated-bridge]').length,1,slug+' '+language);
   for(const item of p.items[language]){assert.ok(article.textContent.includes(item.heading),slug+' '+language+' heading');assert.ok(article.textContent.includes(item.paragraph),slug+' '+language+' paragraph');}
   for(const f of p.faq[language]){assert.ok(article.textContent.includes(f.q),slug+' '+language+' question');assert.ok(article.textContent.includes(f.a),slug+' '+language+' answer');}
   for(const s of p.sources){const link=article.querySelector('a[href="'+s.url+'"]');assert.ok(link,slug+' '+language+' source '+s.url);assert.equal(link.textContent.trim(),s.label[language]);}
   const nodes=schemaNodes(d),articleNode=nodes.find(n=>n['@type']==='Article'),faq=nodes.find(n=>n['@type']==='FAQPage');
   assert.equal(articleNode.headline,p.title[language],slug+' '+language);
   assert.ok(faq,slug+' '+language);
   assert.deepEqual(faq.mainEntity.map(q=>q.name),p.faq[language].map(f=>f.q));
   const canonical='https://www.perfumeregistry.com'+(language==='es'?routes['/guides/'+slug]:'/guides/'+slug);
   assert.equal(d.querySelector('link[rel="canonical"]').getAttribute('href'),canonical);
   assert.match(d.querySelector('meta[name="robots"]').content,/index,follow/);
   const words=article.textContent.trim().split(/\s+/).length;assert.ok(words>=1200,slug+' '+language+' words '+words);
   assert.ok(!/[–—]/.test(article.textContent),'Unexpected dash in '+slug+' '+language);
  }
 }
});
test('guide hubs, feeds, hub-content links and llms use the authored titles and descriptions',()=>{
 const base='https://www.perfumeregistry.com';
 for(const [file,lang,target]of [['guide-content/index.html','en',s=>'/guides/'+s],['guide-content-es/index.html','es',s=>routes['/guides/'+s]]]){
  const jd=new JSDOM(fs.readFileSync(path.join(root,'public',file),'utf8'));
  try{const d=jd.window.document;
   for(const slug of expected){const p=lib.data.pages[slug],links=[...d.querySelectorAll('li[data-guide-card] a[href]')].filter(a=>a.getAttribute('href')===target(slug));assert.ok(links.length>=1,file+' '+slug);for(const a of links){const card=a.closest('li');assert.equal(a.textContent,p.title[lang],file+' '+slug);assert.equal(card.querySelector('p').textContent,p.metaDescription[lang],file+' '+slug);assert.equal(card.getAttribute('data-search'),p.title[lang].toLowerCase()+' '+slug,file+' '+slug);}}
  }finally{jd.window.close();}
 }
 const decode=x=>x.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
 for(const [file,lang,target]of [['public/guides-feed.xml','en',s=>'/guides/'+s],['public/guides-es-feed.xml','es',s=>routes['/guides/'+s]],['public/guides-es.xml','es',s=>routes['/guides/'+s]]]){
  if(!fs.existsSync(path.join(root,file)))continue;const xml=fs.readFileSync(path.join(root,file),'utf8');
  for(const slug of expected){const p=lib.data.pages[slug],url=base+target(slug),items=xml.match(/<item>[\s\S]*?<\/item>/g)||[],item=items.find(x=>x.includes('<guid isPermaLink="true">'+url+'</guid>')||x.includes('<link>'+url+'</link>'));assert.ok(item,file+' '+slug);assert.equal(decode((item.match(/<title>([\s\S]*?)<\/title>/)||[])[1]),p.title[lang],file+' '+slug);assert.equal(decode((item.match(/<description>([\s\S]*?)<\/description>/)||[])[1]),p.metaDescription[lang],file+' '+slug);}
 }
 for(const file of ['public/llms.txt','public/llms-full.txt']){
  if(!fs.existsSync(path.join(root,file)))continue;const text=fs.readFileSync(path.join(root,file),'utf8');
  for(const slug of expected)assert.ok(text.includes('- ['+lib.data.pages[slug].title.en+']('+base+'/guides/'+slug+')'),file+' '+slug);
 }
 const hubDir=path.join(root,'public/hub-content');
 if(fs.existsSync(hubDir))for(const name of fs.readdirSync(hubDir).filter(n=>n.endsWith('.html'))){
  const raw=fs.readFileSync(path.join(hubDir,name),'utf8');if(!expected.some(slug=>raw.includes('/guides/'+slug)||raw.includes(routes['/guides/'+slug])))continue;
  const jd=new JSDOM(raw);try{const d=jd.window.document;for(const a of d.querySelectorAll('a[href]')){const href=a.getAttribute('href');for(const slug of expected){const p=lib.data.pages[slug];if(href==='/guides/'+slug)assert.equal(a.textContent,p.title.en,name+' '+slug);else if(href===routes['/guides/'+slug])assert.equal(a.textContent,p.title.es,name+' '+slug);}}}finally{jd.window.close();}
 }
});
test('published Spanish lookup aliases match the rewritten standalone page',()=>{
 const found=new Map();
 for(let i=0;i<256;i++){
  const name=i.toString(16).padStart(2,'0')+'.json',bucket=JSON.parse(fs.readFileSync(path.join(root,'public/assets/spanish-seo',name),'utf8'));
  for(const [key,record]of Object.entries(bucket)){
   const slug=String(record?.englishPath||'').startsWith('/guides/')?record.englishPath.slice('/guides/'.length):null;
   if(!expected.includes(slug))continue;
   found.set(key,{name,slug,record});
  }
 }
 assert.equal(found.size,30,'Each batch page must keep its English route, Spanish route and Spanish aliases');
 for(const slug of expected){
  const d=dom('guide-content-es/'+slug+'.html').window.document;
  const records=[...found.values()].filter(x=>x.slug===slug);
  assert.ok(records.length>=2,slug+' aliases');
  for(const {record} of records){
   assert.equal(record.englishPath,'/guides/'+slug);
   assert.equal(record.spanishPath,routes['/guides/'+slug].slice(3));
   assert.equal(record.title,d.title);
   assert.equal(record.description,d.querySelector('meta[name="description"]').content);
   assert.equal(record.html,d.querySelector('main').innerHTML);
   assert.deepEqual(record.schema['@graph'],schemaNodes(d));
  }
 }
});
test('brand rewrite predecessor retention restores exact built outputs and rejects unrelated changes',()=>{
 assert.equal(Object.keys(retention.evidence.guides).length,20);
 assert.equal(Object.values(retention.evidence.records.published).reduce((n,x)=>n+Object.keys(x).length,0),30);
 const pin=require('../../deliverables/buyer-roadmap-pairs-61-65/retention.json');
 for(const [file,row]of Object.entries(retention.evidence.guides)){
  const built=fs.readFileSync(path.join(root,'public',file),'utf8');
  assert.equal(sha(built),row.afterSHA256,file);
  assert.equal(retention.restoreGuide(file,row.before),row.before,file);
  assert.equal(retention.restoreGuide(file,built),row.before,file);
  assert.throws(()=>retention.restoreGuide(file,built+'<!-- unapproved -->'),/outside exact approved transformation/,file);
  assert.equal(historical.verifyFile(root,file,pin.files[file]),true,file);
 }
 assert.equal(retention.restoreGuide('guide-content/unrelated.html','unchanged'),'unchanged');
 for(const [name,entries]of Object.entries(retention.evidence.records.published)){
  const current=JSON.parse(fs.readFileSync(path.join(root,'public/assets/spanish-seo',name),'utf8'));
  const restored=JSON.parse(retention.restoreShard('published',name,fs.readFileSync(path.join(root,'public/assets/spanish-seo',name))).toString());
  for(const [key,row]of Object.entries(entries)){
   assert.equal(sha(JSON.stringify(current[key])),row.afterSHA256,name+' '+key);
   assert.deepEqual(restored[key],row.before,name+' '+key);
   const changed=JSON.parse(JSON.stringify(current));changed[key].title+=' unapproved';
   assert.throws(()=>retention.restoreShard('published',name,Buffer.from(JSON.stringify(changed)+'\n')),/outside exact approved projection/,name+' '+key);
   const missing=JSON.parse(JSON.stringify(current));delete missing[key];
   assert.throws(()=>retention.restoreShard('published',name,Buffer.from(JSON.stringify(missing)+'\n')),/outside exact approved projection/,name+' '+key);
  }
 }
 assert.equal(retention.restoreShard('published','00.json',Buffer.from('{}\n')).toString(),'{}\n');
 assert.equal(retention.restoreShard('source','a7.json',Buffer.from('{}\n')).toString(),'{}\n');
 const baselineFile='scripts/data/spanish-ranking-baseline.json',currentBaseline=fs.readFileSync(path.join(root,baselineFile),'utf8');
 const baselinePin=require('../data/brand-template-rewrite-baseline-advance.json');
 const preBrand=retention.restoreBaseline(baselineFile,currentBaseline);
 assert.equal(sha(preBrand),baselinePin.beforeSHA256);
 assert.equal(retention.restoreBaseline(baselineFile,preBrand),preBrand);
 const pilot=require('../lib/answer-first-pilot-retention.cjs');
 assert.equal(pilot.restoreBaseline(baselineFile,preBrand),JSON.stringify({...JSON.parse(preBrand),pages:JSON.parse(pilot.restoreBaseline(baselineFile,preBrand)).pages},null,2)+'\n');
 assert.equal(pilot.restoreBaseline(baselineFile,pilot.restoreBaseline(baselineFile,currentBaseline)),pilot.restoreBaseline(baselineFile,currentBaseline));
 assert.throws(()=>pilot.restoreBaseline(baselineFile,currentBaseline+' '),/Unreviewed .* observation baseline change/);
});
