'use strict';
// Offline guide duplication auditor. Measures pairwise text similarity across
// the published guide library so scaled, near-duplicate guide families can be
// caught before publication instead of by a search quality update.
//
// Usage:
//   node scripts/audit-guide-duplication.cjs            # write report, print summary
//   node scripts/audit-guide-duplication.cjs --enforce    # exit 1 if any family breaches threshold
//   node scripts/audit-guide-duplication.cjs --enforce --daily-only  # enforce only the daily guide threshold
//   node scripts/audit-guide-duplication.cjs --family vs  # audit one family only
//
// The report is written to reports/guide-duplication-audit.json.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');

function stripHtml(html){return String(html??'').replace(/<script\b[\s\S]*?<\/script>/gi,' ').replace(/<style\b[\s\S]*?<\/style>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();}

function textOf(g){
  if(!g||typeof g!=='object')return '';
  const parts=[g.title,g.metaDescription,g.h1,g.heading,
    ...(Array.isArray(g.intro)?g.intro:[]),
    ...(Array.isArray(g.items)?g.items.flatMap(i=>[i&&i.name,i&&i.tagline,i&&i.body]):[]),
    ...(Array.isArray(g.tips)?g.tips.map(t=>(t&&(t.label+' '+t.text))||''):[]),
    ...(Array.isArray(g.faq)?g.faq.map(f=>(f&&(f.q+' '+f.a))||''):[]),
    ...(g.content?[stripHtml(g.content)]:[]),
    ...(Array.isArray(g.prose)?g.prose:[]),
    ...(g.directAnswerEn?[g.directAnswerEn]:[]),...(g.directAnswerEs?[g.directAnswerEs]:[]),
    ...(Array.isArray(g.sectionsEn)?g.sectionsEn.flatMap(s=>[s.heading,...(s.paragraphs||[])]):[]),
    ...(Array.isArray(g.sectionsEs)?g.sectionsEs.flatMap(s=>[s.heading,...(s.paragraphs||[])]):[]),
    ...(Array.isArray(g.faqsEn)?g.faqsEn.flatMap(f=>[f.q,f.a]):[]),
    ...(Array.isArray(g.faqsEs)?g.faqsEs.flatMap(f=>[f.q,f.a]):[])];
  return parts.filter(Boolean).join(' ');
}

function shingles(text,n=8){
  const w=String(text||'').toLowerCase().split(/\s+/).filter(Boolean);
  const out=new Set();
  for(let i=0;i+n<=w.length;i++)out.add(w.slice(i,i+n).join(' '));
  return out;
}

function jaccard(a,b){
  if(!a.size&&!b.size)return 0;
  let inter=0;
  for(const s of a)if(b.has(s))inter++;
  return inter/(a.size+b.size-inter);
}

// Union-find over slugs; pairs must be [slugA, slugB, similarity] with similarity >= threshold.
function clusters(pairs){
  const parent=new Map();
  const find=s=>{
    if(!parent.has(s))parent.set(s,s);
    let root=s;while(parent.get(root)!==root)root=parent.get(root);
    let cur=s;while(parent.get(cur)!==cur){const next=parent.get(cur);parent.set(cur,root);cur=next;}
    return root;
  };
  for(const [a,b] of pairs){const ra=find(a),rb=find(b);if(ra!==rb)parent.set(ra,rb);}
  const groups=new Map();
  for(const s of [...parent.keys()]){const r=find(s);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(s);}
  return [...groups.values()].map(members=>members.sort());
}

function familyOf(slug){
  if(/-vs-/.test(slug))return 'vs';
  if(/questions-and-buying-guide$/.test(slug))return 'brand-question';
  if(/^(best-|top-|affordable-|luxury-)/.test(slug))return 'listicle';
  return 'other';
}

function pairwise(shingleMap){
  const slugs=[...shingleMap.keys()],pairs=[];
  for(let i=0;i<slugs.length;i++)for(let j=i+1;j<slugs.length;j++){
    const sim=jaccard(shingleMap.get(slugs[i]),shingleMap.get(slugs[j]));
    if(sim>0)pairs.push([slugs[i],slugs[j],Number(sim.toFixed(4))]);
  }
  pairs.sort((a,b)=>b[2]-a[2]);
  return pairs;
}

function summarize(pairs,count){
  if(!pairs.length)return{count,pairs:0,mean:0,median:0,p90:0,max:0};
  const vals=pairs.map(p=>p[2]).sort((a,b)=>a-b);
  const mean=vals.reduce((a,b)=>a+b,0)/vals.length;
  return{count,pairs:pairs.length,mean:Number(mean.toFixed(4)),median:vals[Math.floor(vals.length/2)],p90:vals[Math.floor(vals.length*0.9)],max:vals[vals.length-1],pairsAboveHalf:pairs.filter(p=>p[2]>=0.5).length};
}

function auditGuides(guides,{family=null,ngram=8,threshold=0.5}={}){
  const shingleMap=new Map();
  for(const [slug,g] of Object.entries(guides)){
    const text=textOf(g);
    if(!text)continue;
    if(family&&familyOf(slug)!==family)continue;
    shingleMap.set(slug,shingles(text,ngram));
  }
  const pairs=pairwise(shingleMap);
  return{
    guideCount:shingleMap.size,
    family:family||'all',
    ngram,
    stats:summarize(pairs,shingleMap.size),
    clusters:clusters(pairs.filter(p=>p[2]>=threshold)),
    topPairs:pairs.slice(0,25)
  };
}

async function main(){
  const args=process.argv.slice(2);
  const enforce=args.includes('--enforce');
  const dailyOnly=args.includes('--daily-only');
  const familyIndex=args.indexOf('--family');
  const family=familyIndex>=0?args[familyIndex+1]:null;
  const {load}=require('./generate-citation-guides.cjs');
  let guides;
  try{guides=load();}catch(error){console.error('Could not load guide library (run from a full worktree): '+error.message);process.exit(2);}
  const report=auditGuides(guides,{family});
  const vs=auditGuides(guides,{family:'vs'});
  let dailyGuides={};try{const daily=JSON.parse(fs.readFileSync(path.join(root,'scripts/data/daily-guides.json'),'utf8'));for(const g of daily)dailyGuides[g.slug]=g;}catch{}
  const daily=auditGuides(dailyGuides,{});
  const out={generatedAt:new Date().toISOString(),family:report.family,guideCount:report.guideCount,stats:report.stats,vsFamily:{guideCount:vs.guideCount,stats:vs.stats},dailyGuides:{guideCount:daily.guideCount,stats:daily.stats,clusters:daily.clusters,topPairs:daily.topPairs.slice(0,10)},clusters:report.clusters,topPairs:report.topPairs};
  const dir=path.join(root,'reports');fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'guide-duplication-audit.json'),JSON.stringify(out,null,2));
  console.log(`guide duplication audit: ${out.guideCount} guides (${out.family}), mean pairwise 8-gram Jaccard ${out.stats.mean}`);
  console.log(`vs family: ${vs.guideCount} guides, mean ${vs.stats.mean}, median ${vs.stats.median}, pairs>=0.5: ${vs.stats.pairsAboveHalf}/${vs.stats.pairs}`);
  console.log(`clusters >=0.5: ${out.clusters.length}; report: reports/guide-duplication-audit.json`);
  console.log(`daily guides: ${daily.guideCount} guides, mean ${daily.stats.mean}, max ${daily.stats.max}, pairs>=0.5: ${daily.stats.pairsAboveHalf}/${daily.stats.pairs}`);
  if(enforce&&!dailyOnly&&vs.stats.mean>=0.5){console.error('ENFORCE FAIL: vs family mean similarity '+vs.stats.mean+' >= 0.5');process.exit(1);}
  if(enforce&&(daily.stats.max>=0.30||daily.stats.mean>=0.15)){console.error('ENFORCE FAIL: daily guide duplication mean '+daily.stats.mean+' / max '+daily.stats.max+' exceeds the daily threshold');process.exit(1);}
}

module.exports={stripHtml,textOf,shingles,jaccard,clusters,familyOf,pairwise,summarize,auditGuides};

if(require.main===module)main().catch(error=>{console.error(error);process.exit(2);});
