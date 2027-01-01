'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {JSDOM}=require('jsdom');
const lib=require('../lib/brand-template-rewrites.cjs'),retention=require('../lib/brand-template-rewrite-retention.cjs');
const historical=require('../lib/historical-guide-retention.cjs'),source=require('../generate-citation-guides.cjs');
const root=path.resolve(__dirname,'../..'),routes=require('../spanish-route-map.json'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const retiredRows=require('../data/retired-guide-routes.json'),retiredSlugs=new Set(retiredRows.map(r=>r.slug));
const expected=["afnan-vs-yves-saint-laurent","armaf-vs-creed","best-afnan-for-the-office","best-afnan-fragrances-under-50","best-afnan-gift","best-armaf-for-the-office","best-armaf-fragrances-under-50","best-armaf-gift","best-burberry-for-the-office","best-burberry-fragrances-under-50","best-burberry-gift","best-bvlgari-for-the-office","best-bvlgari-fragrances-under-50","best-bvlgari-gift","best-calvin-klein-for-the-office","best-calvin-klein-fragrances-under-50","best-calvin-klein-gift","best-carolina-herrera-for-the-office","best-carolina-herrera-fragrances-under-50","best-carolina-herrera-gift","best-chanel-for-the-office","best-chanel-fragrances-under-50","best-chanel-gift","best-creed-for-the-office","best-creed-fragrances-under-50","best-creed-gift","best-dior-for-the-office","best-dior-fragrances-under-50","best-dior-gift","best-dolce-gabbana-for-the-office","best-dolce-gabbana-fragrances-under-50","best-dolce-gabbana-gift","best-giorgio-armani-for-the-office","best-giorgio-armani-fragrances-under-50","best-giorgio-armani-gift","best-givenchy-for-the-office","best-givenchy-fragrances-under-50","best-givenchy-gift","best-gucci-for-the-office","best-gucci-fragrances-under-50","best-gucci-gift","best-hugo-boss-for-the-office","best-hugo-boss-fragrances-under-50","best-hugo-boss-gift","best-lattafa-for-the-office","best-lattafa-fragrances-under-50","best-lattafa-gift","best-mancera-for-the-office","best-mancera-fragrances-under-50","best-mancera-gift","best-mfk-for-the-office","best-mfk-fragrances-under-50","best-mfk-gift","best-montale-for-the-office","best-montale-fragrances-under-50","best-montale-gift","best-montblanc-for-the-office","best-montblanc-fragrances-under-50","best-montblanc-gift","best-paco-rabanne-for-the-office","best-paco-rabanne-fragrances-under-50","best-paco-rabanne-gift","best-prada-for-the-office","best-prada-fragrances-under-50","best-prada-gift","best-tom-ford-for-the-office","best-tom-ford-fragrances-under-50","best-tom-ford-gift","best-versace-for-the-office","best-versace-fragrances-under-50","best-versace-gift","best-yves-saint-laurent-for-the-office","best-yves-saint-laurent-fragrances-under-50","best-yves-saint-laurent-gift","burberry-vs-giorgio-armani","bvlgari-vs-hugo-boss","calvin-klein-vs-hugo-boss","carolina-herrera-vs-yves-saint-laurent","chanel-vs-dior","creed-vs-tom-ford","dior-vs-chanel","dolce-gabbana-vs-versace","giorgio-armani-vs-burberry","givenchy-vs-dior","gucci-vs-burberry","hugo-boss-vs-calvin-klein","is-afnan-authentic-how-to-verify","is-armaf-authentic-how-to-verify","is-burberry-authentic-how-to-verify","is-bvlgari-authentic-how-to-verify","is-calvin-klein-authentic-how-to-verify","is-carolina-herrera-authentic-how-to-verify","is-chanel-authentic-how-to-verify","is-creed-authentic-how-to-verify","is-dior-authentic-how-to-verify","is-dolce-gabbana-authentic-how-to-verify","is-giorgio-armani-authentic-how-to-verify","is-givenchy-authentic-how-to-verify","is-gucci-authentic-how-to-verify","is-hugo-boss-authentic-how-to-verify","is-lattafa-authentic-how-to-verify","is-mancera-authentic-how-to-verify","is-mfk-authentic-how-to-verify","is-montale-authentic-how-to-verify","is-montblanc-authentic-how-to-verify","is-paco-rabanne-authentic-how-to-verify","is-prada-authentic-how-to-verify","is-tom-ford-authentic-how-to-verify","is-versace-authentic-how-to-verify","is-yves-saint-laurent-authentic-how-to-verify","lattafa-vs-armaf","mancera-vs-creed","mfk-vs-creed","montale-vs-lattafa","montblanc-vs-armaf","paco-rabanne-vs-yves-saint-laurent","prada-vs-dior","tom-ford-vs-creed","versace-vs-dior","yves-saint-laurent-vs-dior"];
const liveExpected=expected.filter(slug=>!retiredSlugs.has(slug));
function dom(file){return new JSDOM(fs.readFileSync(path.join(root,'public',file),'utf8'));}
function schemaNodes(d){return [...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>{const v=JSON.parse(n.textContent);return v['@graph']||[v];});}
test('brand template batches have 120 unique bilingual rewrites, official sources and unchanged routes',()=>{
 assert.deepEqual(lib.batchSlugs,expected);
 assert.deepEqual(lib.validate(),{pages:120});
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
test('no live rewritten guide keeps a draft or pending-approval notice',()=>{
 const notice=/AI[- ]assisted editorial draft|pending owner approval|borrador editorial asistido|pendiente de aprobaci/i;
 for(const slug of lib.liveSlugs)for(const [language,dir]of [['en','guide-content'],['es','guide-content-es']]){
  const html=fs.readFileSync(path.join(root,'public',dir,slug+'.html'),'utf8');
  assert.ok(!html.includes('data-editorial-transparency'),slug+' '+language+' notice attribute');
  assert.doesNotMatch(html,notice,slug+' '+language+' draft notice');
 }
});
test('built batch pages carry authored bilingual content, official sources and matching schema',()=>{
 for(const slug of liveExpected){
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
   assert.equal(article.querySelector('[data-editorial-transparency]'),null,slug+' '+language+' transparency notice');
   assert.doesNotMatch(article.textContent,/AI[- ]assisted editorial draft|pending owner approval|borrador editorial asistido|pendiente de aprobaci/i,slug+' '+language+' draft notice');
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
   for(const slug of liveExpected){const p=lib.data.pages[slug],links=[...d.querySelectorAll('li[data-guide-card] a[href]')].filter(a=>a.getAttribute('href')===target(slug));assert.ok(links.length>=1,file+' '+slug);for(const a of links){const card=a.closest('li');assert.equal(a.textContent,p.title[lang],file+' '+slug);assert.equal(card.querySelector('p').textContent,p.metaDescription[lang],file+' '+slug);assert.equal(card.getAttribute('data-search'),p.title[lang].toLowerCase()+' '+slug,file+' '+slug);}}
  }finally{jd.window.close();}
 }
 const decode=x=>x.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
 for(const [file,lang,target]of [['public/guides-feed.xml','en',s=>'/guides/'+s],['public/guides-es-feed.xml','es',s=>routes['/guides/'+s]],['public/guides-es.xml','es',s=>routes['/guides/'+s]]]){
  if(!fs.existsSync(path.join(root,file)))continue;const xml=fs.readFileSync(path.join(root,file),'utf8');
  for(const slug of liveExpected){const p=lib.data.pages[slug],url=base+target(slug),items=xml.match(/<item>[\s\S]*?<\/item>/g)||[],item=items.find(x=>x.includes('<guid isPermaLink="true">'+url+'</guid>')||x.includes('<link>'+url+'</link>'));assert.ok(item,file+' '+slug);assert.equal(decode((item.match(/<title>([\s\S]*?)<\/title>/)||[])[1]),p.title[lang],file+' '+slug);assert.equal(decode((item.match(/<description>([\s\S]*?)<\/description>/)||[])[1]),p.metaDescription[lang],file+' '+slug);}
 }
 for(const file of ['public/llms.txt','public/llms-full.txt']){
  if(!fs.existsSync(path.join(root,file)))continue;const text=fs.readFileSync(path.join(root,file),'utf8');
  for(const slug of liveExpected)assert.ok(text.includes('- ['+lib.data.pages[slug].title.en+']('+base+'/guides/'+slug+')'),file+' '+slug);
 }
 const hubDir=path.join(root,'public/hub-content');
 if(fs.existsSync(hubDir))for(const name of fs.readdirSync(hubDir).filter(n=>n.endsWith('.html'))){
  const raw=fs.readFileSync(path.join(hubDir,name),'utf8');if(!liveExpected.some(slug=>raw.includes('/guides/'+slug)||raw.includes(routes['/guides/'+slug])))continue;
  const jd=new JSDOM(raw);try{const d=jd.window.document;for(const a of d.querySelectorAll('a[href]')){const href=a.getAttribute('href');for(const slug of liveExpected){const p=lib.data.pages[slug];if(href==='/guides/'+slug)assert.equal(a.textContent,p.title.en,name+' '+slug);else if(href===routes['/guides/'+slug])assert.equal(a.textContent,p.title.es,name+' '+slug);}}}finally{jd.window.close();}
 }
});
test('published Spanish lookup aliases match the rewritten standalone page',()=>{
 const found=new Map();
 for(let i=0;i<256;i++){
  const name=i.toString(16).padStart(2,'0')+'.json',bucket=JSON.parse(fs.readFileSync(path.join(root,'public/assets/spanish-seo',name),'utf8'));
  for(const [key,record]of Object.entries(bucket)){
   const slug=String(record?.englishPath||'').startsWith('/guides/')?record.englishPath.slice('/guides/'.length):null;
   if(!liveExpected.includes(slug))continue;
   found.set(key,{name,slug,record});
  }
 }
 assert.equal(found.size,liveExpected.length*3,'Each live batch page must keep its English route, Spanish route and Spanish aliases');
 for(const slug of liveExpected){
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
 assert.equal(Object.keys(retention.evidence.guides).length,1004);
 assert.equal(Object.values(retention.evidence.records.published).reduce((n,x)=>n+Object.keys(x).length,0),995);
 const pin=require('../../deliverables/buyer-roadmap-pairs-61-65/retention.json');
 const retiredFiles=new Set(retiredRows.flatMap(r=>['guide-content/'+r.slug+'.html','guide-content-es/'+r.slug+'.html'])),isRetiredKey=key=>retiredRows.some(r=>key===r.en||'/es'+key===r.es||key==='/guias/'+r.slug);
 for(const [file,row]of Object.entries(retention.evidence.guides)){
  if(retiredFiles.has(file)){assert.ok(!fs.existsSync(path.join(root,'public',file)),'Retired guide file must not be published: '+file);continue;}
  const built=fs.readFileSync(path.join(root,'public',file),'utf8');
  assert.equal(sha(built),row.afterSHA256,file);
  assert.equal(retention.restoreGuide(file,row.before),row.before,file);
  assert.equal(retention.restoreGuide(file,built),row.before,file);
  assert.throws(()=>retention.restoreGuide(file,built+'<!-- unapproved -->'),/outside exact approved transformation/,file);
  if(pin.files[file])assert.equal(historical.verifyFile(root,file,pin.files[file]),true,file);
 }
 assert.equal(retention.restoreGuide('guide-content/unrelated.html','unchanged'),'unchanged');
 for(const [name,entries]of Object.entries(retention.evidence.records.published)){
  const current=JSON.parse(fs.readFileSync(path.join(root,'public/assets/spanish-seo',name),'utf8'));
  const restored=JSON.parse(retention.restoreShard('published',name,fs.readFileSync(path.join(root,'public/assets/spanish-seo',name))).toString());
  for(const [key,row]of Object.entries(entries)){
   if(isRetiredKey(key)&&!current[key]){assert.equal(restored[key],undefined,name+' '+key);continue;}
   assert.equal(sha(JSON.stringify(current[key])),row.afterSHA256,name+' '+key);
   assert.deepEqual(restored[key],row.before,name+' '+key);
   const changed=JSON.parse(JSON.stringify(current));changed[key].title+=' unapproved';
   assert.throws(()=>retention.restoreShard('published',name,Buffer.from(JSON.stringify(changed)+'\n')),/outside exact approved projection/,name+' '+key);
   if(!isRetiredKey(key)){const missing=JSON.parse(JSON.stringify(current));delete missing[key];
   assert.throws(()=>retention.restoreShard('published',name,Buffer.from(JSON.stringify(missing)+'\n')),/outside exact approved projection/,name+' '+key);}
  }
 }
 const emptyPub=Array.from({length:256},(_,i)=>i.toString(16).padStart(2,'0')+'.json').find(n=>!retention.evidence.records.published[n]);
 const emptySrc=Array.from({length:256},(_,i)=>i.toString(16).padStart(2,'0')+'.json').find(n=>!retention.evidence.records.source[n]);
 assert.ok(emptyPub&&emptySrc);
 assert.equal(retention.restoreShard('published',emptyPub,Buffer.from('{}\n')).toString(),'{}\n');
 assert.equal(retention.restoreShard('source',emptySrc,Buffer.from('{}\n')).toString(),'{}\n');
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
