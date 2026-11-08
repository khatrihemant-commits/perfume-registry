'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function config(){const c={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/config.js'),'utf8'),c);return c.window;}
function audit(){const c=config(),seenQ=new Map(),seenBody=new Map(),within=[],cross=[],templates=[];let count=0;
 for(const [brand,pairs]of Object.entries(c.BRAND_FAQS)){const local=new Set();for(const[q,a]of pairs){count++;const n=normalize(q);if(local.has(n))within.push({page:'/brand/'+brand,question:q});local.add(n);if(seenQ.has(n))cross.push({question:q,first:seenQ.get(n),second:'/brand/'+brand});else seenQ.set(n,'/brand/'+brand);}}
 for(const [slug,g]of Object.entries(c.GUIDES_DATA_RAW)){const local=new Set();for(const f of g.faq||[]){const n=normalize(f.q);if(local.has(n))within.push({page:'/guides/'+slug,question:f.q});local.add(n);if(seenQ.has(n))cross.push({question:f.q,first:seenQ.get(n),second:'/guides/'+slug});else seenQ.set(n,'/guides/'+slug);}
  // Exact body detection and brand-neutral template detection are separate from question duplication.
  let body=normalize(JSON.stringify({intro:g.intro,items:g.items,tips:g.tips}));
  if(seenBody.has(body))templates.push({type:'exact-body',first:seenBody.get(body),second:slug});else seenBody.set(body,slug);
 }
 const names=[...new Set(Object.values(c.BRAND_HUBS).map(b=>b.name))].sort((a,b)=>b.length-a.length);const neutral=new Map();
 for(const[slug,g]of Object.entries(c.GUIDES_DATA_RAW)){let text=JSON.stringify({intro:g.intro,items:g.items,tips:g.tips,table:g.table});for(const name of names)text=text.split(name).join('[BRAND]');const k=normalize(text);if(neutral.has(k))templates.push({type:'brand-swapped-body',first:neutral.get(k),second:slug});else neutral.set(k,slug);}
 const brandTemplateQuestions=[];const formats=new Map();
 for(const [brand,pairs]of Object.entries(c.BRAND_FAQS))for(const[q]of pairs){let text=q;for(const name of names)text=text.split(name).join('[BRAND]');const key=normalize(text);if(formats.has(key))brandTemplateQuestions.push({first:formats.get(key),second:brand,question:q});else formats.set(key,brand);}
 return {brandTemplateQuestions,canonicalBrandCount:Object.keys(c.BRAND_FAQS).length,brandFaqCount:count,configuredGuides:Object.keys(c.GUIDES_DATA_RAW).length,withinPageDuplicates:within,crossPageQuestionDuplicates:cross,bodyTemplateCandidates:templates,sourceReviewPending:Object.entries(c.GUIDES_DATA_RAW).filter(([s,g])=>!Array.isArray(g.sources)).map(([s])=>s)};
}
if(require.main===module){const report=audit();const out=path.join(root,'docs/guide-library-audit.json');if(process.argv.includes('--check')){if(report.withinPageDuplicates.length||report.crossPageQuestionDuplicates.length)throw Error('FAQ ownership duplicates detected');}else fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({brands:report.canonicalBrandCount,brandFaqs:report.brandFaqCount,within:report.withinPageDuplicates.length,cross:report.crossPageQuestionDuplicates.length,templateCandidates:report.bodyTemplateCandidates.length,sourceReviewPending:report.sourceReviewPending.length}));}
module.exports={config,normalize,audit};
