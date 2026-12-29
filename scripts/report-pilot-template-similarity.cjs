'use strict';
// Offline description, never an indexing or causation score. Writes only stdout.
const fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
function report(root,language='en'){
 if(!['en','es'].includes(language))throw Error('Expected en or es');
 const guides=require(path.join(root,'scripts/generate-citation-guides.cjs')).load();
 const approved=new Map(require(path.join(root,'scripts/lib/approved-guide-batches.cjs')).pairs().map(p=>[p.en.slice(8),'approved:'+p.batch]));
 const buyer=new Set(require(path.join(root,'scripts/data/buyer-qa-2026.json')).map(r=>r[0]));
 const products=require(path.join(root,'products.json')),brands=[...new Set(products.map(p=>p.brand.toLowerCase()))].filter(s=>s.length>=3).sort((a,b)=>b.length-a.length);
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),brandPattern=new RegExp('\\b(?:'+brands.map(escape).join('|')+')\\b','gu');
 const dir=path.join(root,'public/guide-content'+(language==='es'?'-es':'')),rows=[],overlays={};
 const flags=['cycle78Guide','cycle76Guide','cycle75Guide','cycle74Guide','cycle71Guide','cycle70Guide','cycle68Guide','catalogBuyingGuide'];
 const grams=text=>{const words=text.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[],s=new Set();for(let i=0;i+4<words.length;i++)s.add(words.slice(i,i+5).join(' '));return s;};
 for(const file of fs.readdirSync(dir).filter(n=>n.endsWith('.html')&&n!=='index.html')){
  const slug=file.slice(0,-5),dom=new JSDOM(fs.readFileSync(path.join(dir,file),'utf8'));try{const d=dom.window.document,article=d.querySelector('article');if(!article)throw Error('Missing article '+slug);
   const tags=new Set([...d.querySelectorAll('*')].flatMap(n=>n.getAttributeNames()).filter(a=>/^data-cycle\d+|^data-buyer-qa/.test(a)));for(const tag of tags)overlays[tag]=(overlays[tag]||0)+1;
   const clone=article.cloneNode(true);clone.querySelectorAll('table,nav,aside,script,style').forEach(n=>n.remove());const text=clone.textContent.replace(/\s+/g,' ').trim();
   const g=guides[slug],family=g?(flags.find(f=>g[f])||'legacy renderer'):approved.get(slug)||(buyer.has(slug)?'buyer question renderer':'release and roadmap article HTML');
   rows.push({slug,family,raw:grams(text),normalized:grams(text.toLowerCase().replace(brandPattern,'BRAND')),words:text.split(/\s+/).length});
  }finally{dom.window.close();}
 }
 function similarity(a,b){let common=0;for(const x of a)if(b.has(x))common++;const total=a.size+b.size-common;return total?common/total:1;}
 const median=a=>{a.sort((x,y)=>x-y);return a.length?(a[Math.floor((a.length-1)/2)]+a[Math.ceil((a.length-1)/2)])/2:null;};
 const families=[...new Set(rows.map(r=>r.family))].sort().map(family=>{const group=rows.filter(r=>r.family===family),raw=[],normalized=[];for(let i=0;i<group.length;i++)for(let j=0;j<i;j++){raw.push(similarity(group[i].raw,group[j].raw));normalized.push(similarity(group[i].normalized,group[j].normalized));}return {family,guides:group.length,pairsCompared:raw.length,medianRawJaccard:median(raw),medianBrandNormalizedJaccard:median(normalized)};});
 const pilots=new Set(Object.values(require('./data/answer-first-pilot.json').pages).map(p=>p.slug));
 const nearest=rows.filter(r=>pilots.has(r.slug)).map(r=>({slug:r.slug,family:r.family,nearest:rows.filter(x=>x!==r).map(x=>({slug:x.slug,rawJaccard:similarity(r.raw,x.raw),brandNormalizedJaccard:similarity(r.normalized,x.normalized)})).sort((a,b)=>b.brandNormalizedJaccard-a.brandNormalizedJaccard).slice(0,3)}));
 const brandTopics=Object.values(guides).filter(g=>g.category==='Brand Topic Pages').reduce((a,g)=>{const kind=g.slug.endsWith('-for-the-office')?'office':g.slug.includes('-fragrances-under-50')?'budget':g.slug.startsWith('is-')?'authenticity':g.slug.endsWith('-gift')?'gift':'brand comparison';a[kind]=(a[kind]||0)+1;return a;},{});
 const brandTopicSimilarity=Object.keys(brandTopics).map(kind=>{
  const slugs=new Set(Object.values(guides).filter(g=>g.category==='Brand Topic Pages').filter(g=>(g.slug.endsWith('-for-the-office')?'office':g.slug.includes('-fragrances-under-50')?'budget':g.slug.startsWith('is-')?'authenticity':g.slug.endsWith('-gift')?'gift':'brand comparison')===kind).map(g=>g.slug));
  const group=rows.filter(r=>slugs.has(r.slug)),raw=[],normalized=[];for(let i=0;i<group.length;i++)for(let j=0;j<i;j++){raw.push(similarity(group[i].raw,group[j].raw));normalized.push(similarity(group[i].normalized,group[j].normalized));}
  return {kind,guides:group.length,pairsCompared:raw.length,medianRawJaccard:median(raw),medianBrandNormalizedJaccard:median(normalized)};
 });
 return {language,scope:'Single language baseline HTML only. Primary render families partition guides; additive overlay counts overlap. Brand topic subfamilies overlap primary families.',method:'Pairwise Jaccard of word 5 grams in article text after removing table, nav, aside, script and style. Second metric substitutes catalog brand names only. Median over every within-family pair. Not a plagiarism, quality, indexing or causal traffic score.',guideTopics:rows.length,families,legacyBrandTopicSubfamilies:brandTopics,brandTopicSimilarity,additiveOverlayGuideCounts:overlays,pilotNearestNeighbors:nearest};
}
module.exports={report};if(require.main===module)console.log(JSON.stringify(report(path.resolve(process.argv[2]),process.argv[3]||'en'),null,2));
