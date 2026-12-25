#!/usr/bin/env node
// Daily guide engine: draft EN+ES guide pairs with Groq's free API
// (openai/gpt-oss-120b, secret GROQ_API_KEY), run the generator's validation
// locally, second-AI review, and (unless --dry-run) append passing pairs to
// scripts/data/daily-guides.json and build-verify.
// Free-tier etiquette (the account may be shared with RangOutlet): sequential
// calls only, one draft call per guide, >=6s between calls, backoff on 429
// honouring Retry-After, at most 5 guides (<=10 calls) per run.
// Facts about products come only from the supplied catalog slice; every other
// factual claim needs a fetched official source URL listed in `sources`.
// Invoked by .github/workflows/daily-guide.yml; never reads or prints secrets.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const dry=process.argv.includes('--dry-run')||process.env.DAILY_GUIDES_DRY_RUN==='1';
const fromPending=process.env.DAILY_GUIDES_FROM_PENDING==='1';
const MAX_PER_RUN=Number(process.env.MAX_DAILY_GUIDES||5);
const MODEL=process.env.GROQ_MODEL||'openai/gpt-oss-120b';
const key=process.env.GROQ_API_KEY;
const dataFile=path.join(root,'scripts/data/daily-guides.json');
const pendingFile=path.join(root,'scripts/data/daily-guides-pending.json');
const runlogFile=path.join(root,'scripts/data/daily-guides-runlog.json');
const runlog=[];
function logRun(stage,msg){runlog.push({ts:new Date().toISOString(),stage,msg:String(msg)});console.log(stage+': '+msg);}
function writeRunlog(mode,extra={}){
  try{fs.writeFileSync(runlogFile,JSON.stringify({date:dateStr,model:MODEL,mode,dry,...extra,entries:runlog},null,2)+'\n');}catch(e){console.error('runlog write failed:',e.message);}
}
const engine=require(path.join(root,'scripts/generate-daily-guides.cjs'));
const routes=require(path.join(root,'scripts/spanish-route-map.json'));
const retired=new Set(require(path.join(root,'scripts/data/retired-guide-routes.json')).map(r=>r.slug));

const slugify=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,72).replace(/-$/,'');
const now=new Date(),dateStr=now.toISOString().slice(0,10);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

function catalog(){
  const products=require(path.join(root,'products.json'));
  const avail=require(path.join(root,'scripts/lib/product-feed.cjs')).availability;
  return products.filter(p=>avail(p)==='in_stock'&&p.slug);
}
function loadRaw(file){if(!fs.existsSync(file))return[];return JSON.parse(fs.readFileSync(file,'utf8'));}
function existingWords(guides){
  const all=new Set(require(path.join(root,'scripts/generate-citation-guides.cjs')).allSlugs());
  const topics=new Set(guides.map(g=>String(g.primaryKeyword||'').trim().toLowerCase()));
  const titles=new Set();
  const lib=require(path.join(root,'scripts/generate-citation-guides.cjs')).load();
  for(const s of all){titles.add(s);const t=lib[s]?.title;if(t)titles.add(t.toLowerCase());}
  return{slugs:new Set([...all,...guides.map(g=>g.slug)]),topics,titles,esRoutes:new Set(Object.values(routes))};
}
function keywordTargets(){
  const f=path.join(root,'tools/keyword-targets.txt');if(!fs.existsSync(f))return[];
  return fs.readFileSync(f,'utf8').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
}
function sampleProducts(cat,n=260){
  // Deterministic-ish spread across brands so prompts stay bounded.
  const byBrand=new Map();
  for(const p of cat){const b=p.brand||'?';if(!byBrand.has(b))byBrand.set(b,[]);byBrand.get(b).push(p);}
  const out=[];const brands=[...byBrand.keys()].sort();
  let i=0;while(out.length<n&&brands.length){const b=brands[i%brands.length];const arr=byBrand.get(b);if(arr.length)out.push(arr.shift());else brands.splice(i%brands.length,1);i++;}
  return out;
}
function extractJson(text){
  const t=String(text||'').replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,'').trim();
  try{return JSON.parse(t);}catch(_){
    const a=t.indexOf('{'),b=t.lastIndexOf('}');
    if(a<0||b<=a)throw new Error('No JSON object in model response');
    return JSON.parse(t.slice(a,b+1));
  }
}
async function groq(prompt,{temperature=0.7,maxTokens=16384}={}){
  const url='https://api.groq.com/openai/v1/chat/completions';
  let lastErr;
  for(let attempt=0;attempt<4;attempt++){
    const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},
      body:JSON.stringify({model:MODEL,messages:[{role:'user',content:prompt}],temperature,top_p:0.95,max_completion_tokens:maxTokens})});
    if(r.ok){
      const j=await r.json();
      const text=j?.choices?.[0]?.message?.content||'';
      if(!text)throw new Error('Groq returned no content');
      return extractJson(text);
    }
    const body=(await r.text()).slice(0,300);
    lastErr=new Error('Groq HTTP '+r.status+': '+body);
    if(r.status!==429&&r.status<500)break;
    const retryAfter=Number(r.headers.get('retry-after'));
    const waitMs=Number.isFinite(retryAfter)&&retryAfter>0?retryAfter*1000:Math.min(60000,5000*Math.pow(2,attempt));
    logRun('groq-retry',`HTTP ${r.status} (attempt ${attempt+1}/4); backing off ${Math.round(waitMs/1000)}s`);
    await sleep(waitMs);
  }
  throw lastErr;
}
const GUIDE_SHAPE=`Return ONLY a JSON object with this exact shape:
{
 "slug":"kebab-case-english-slug-3-to-10-words",
 "esSlug":"kebab-case-spanish-slug-different-from-english",
 "primaryKeyword":"the ONE primary search phrase this guide targets (lowercase)",
 "relatedKeywords":["2-8 natural variations woven into headings/body, never stuffed"],
 "titleEn":"<=110 chars","titleEs":"<=110 chars (natural Spanish)",
 "descriptionEn":"140-160 chars","descriptionEs":"140-160 chars (natural Spanish)",
 "directAnswerEn":"2-4 sentences answering the search intent immediately",
 "directAnswerEs":"natural Spanish equivalent, not word-for-word",
 "sectionsEn":[{"heading":"H2","paragraphs":["...","..."]}, ...at least 3 sections...],
 "sectionsEs":[{"heading":"H2 en español","paragraphs":["..."]}, ...same structure, natural Spanish...],
 "faqsEn":[{"q":"...","a":"..."} x5-6],
 "faqsEs":[{"q":"...","a":"..."} matching count],
 "relatedGuides":["existing EN guide slugs only this guide genuinely relates to"],
 "productSkus":["catalog product id strings for IN-STOCK examples this guide discusses"],
 "sources":[{"url":"https://official URL actually fetched and used","labelEn":"...","labelEs":"..."}]
}
HARD RULES:
- EN body (direct answer + sections only) >=1000 words; ES body also >=1000 words of natural, non-calque Spanish.
- Facts about specific products (notes, longevity, occasions, winners) ONLY from the catalog slice given, and phrase as catalogue positioning, never as hands-on lab fact. Any other factual claim (IFRA, regulation, brand history, concentrations in law) MUST go in sources with a real official https URL you fetched; if you cannot fetch/verify it, OMIT the claim.
- Never invent prices, discounts, stock, or test results. Never state a product is currently in stock beyond the supplied slice (the renderer re-checks).
- One unused primaryKeyword. Skip any angle already covered by the existing-slug list or titles given.
- relatedGuides: 3-5 slugs FROM the existing-slug list (never invent, never the retired difference-between-edt-edp-parfum).
- productSkus: 1-3 ids FROM the catalog slice, only products the guide genuinely discusses.`;
function draftPrompt(ctx,taken){
  return `You are the editorial engine for PerfumeRegistry (US perfume shop). Draft ONE new buying-guide pair (English + Spanish) that does not duplicate existing coverage ${taken.length?'and differs from these already chosen this run: '+taken.join(', '):''}.

Existing guide slugs (DO NOT repeat these topics): ${ctx.slugs.join(', ')}
Existing primary keywords already used: ${ctx.topics.join(', ')||'(none)'}
${ctx.targets.length?'Keyword targets to prioritise (tools/keyword-targets.txt): '+ctx.targets.join(' | '):'No keyword-target file: choose a sensible unused long-tail perfume buying search.'}

In-stock catalog slice (id | name | brand | type | size | gender). Product facts may ONLY come from here:
${ctx.products.map(p=>[p.id,p.name,p.brand||'',p.type||'',p.size||'',p.gender||''].join(' | ')).join('\n')}

${GUIDE_SHAPE}

Return JSON only: the single guide object.`;
}
const REVIEW_DESC=`You are an independent reviewer. Return ONLY JSON:
{"approve":true/false,"issues":["specific problems"],"scores":{"duplication":0-10,"accuracy":0-10,"spanishQuality":0-10,"seoNaturalness":0-10}}
Reject if: it duplicates an existing guide topic; invents product facts/prices/stock/tests; Spanish is calque/unnatural; keywords are stuffed; any factual claim lacks a real fetched official source; length/structure rules were broken. Be strict.`;
async function reviewGuide(g,ctx){
  const prompt=`${REVIEW_DESC}\n\nExisting guide slugs: ${ctx.slugs.join(', ')}\nGuide:\n${JSON.stringify(g)}`;
  return groq(prompt,{temperature:0.2,maxTokens:2048});
}
function sh(cmd,args,{cwd=root}={}){
  const r=spawnSync(cmd,args,{cwd,encoding:'utf8',maxBuffer:64*1024*1024});
  if(r.status!==0)throw new Error(cmd+' '+args.join(' ')+' failed:\n'+(r.stdout||'')+(r.stderr||''));
  return (r.stdout||'');
}
function buildVerify(){
  sh('bash',['build.sh']);
  sh('node',['--test','scripts/test/daily-guides.test.js','scripts/test/cycle138-additive.test.js','scripts/test/guide-content-quality.test.js','scripts/test/cycle71.test.js']);
}
function normalize(raw){
  const g={...raw,slug:slugify(raw?.slug),esSlug:slugify(raw?.esSlug),date:dateStr,author:'Perfume Registry Editorial Team'};
  g.productSkus=(raw?.productSkus||[]).map(String);
  g.relatedGuides=(raw?.relatedGuides||[]).filter(s=>s!==g.slug&&!retired.has(s)).slice(0,5);
  g.sources=(raw?.sources||[]).filter(s=>/^https:\/\//.test(s?.url||''));
  return g;
}
async function main(){
  const guides=loadRaw(dataFile);
  if(fromPending){
    // Publish previously drafted+reviewed guides kept in the pending file.
    const pending=loadRaw(pendingFile).filter(p=>!guides.some(g=>g.slug===p.slug));
    if(!pending.length){writeRunlog('publish',{accepted:[]});console.log('Pending file has no unpublished guides.');return;}
    const errors=engine.validate([...guides,...pending]);
    if(errors.length){writeRunlog('publish',{accepted:pending.map(g=>g.slug),validationErrors:errors});throw new Error('Pending validation failed:\n'+errors.join('\n'));}
    console.log('Publishing',pending.length,'reviewed pending guide(s):',pending.map(g=>g.slug).join(', '));
    fs.writeFileSync(dataFile,JSON.stringify([...guides,...pending],null,2)+'\n');
    console.log('Verifying build + tests...');
    buildVerify();
    // Prune published entries from pending (keep any that failed to be included).
    fs.writeFileSync(pendingFile,JSON.stringify([],null,2)+'\n');
    writeRunlog('publish',{accepted:pending.map(g=>g.slug)});
    console.log('DONE. Published slugs:',pending.map(g=>g.slug).join(', '));
    return;
  }
  if(!key){console.error('GROQ_API_KEY is not set. Nothing published. Create a free key at console.groq.com (API Keys -> Create API Key), then add it in this repo under Settings -> Secrets and variables -> Actions -> New repository secret (name: GROQ_API_KEY), then re-run.');process.exit(2);}
  const cat=catalog();const ex=existingWords(guides);const targets=keywordTargets();
  const ctx={slugs:[...ex.slugs].sort(),topics:[...ex.topics],targets,products:sampleProducts(cat),count:MAX_PER_RUN};
  console.log(`Drafting up to ${MAX_PER_RUN} guides (model ${MODEL}, free tier, sequential)...`);
  const accepted=[];const taken=[];
  let attempts=0;
  while(accepted.length<MAX_PER_RUN&&attempts<MAX_PER_RUN+3){
    attempts++;
    if(attempts>1)await sleep(6000);
    let raw;
    try{raw=await groq(draftPrompt(ctx,taken),{temperature:0.7,maxTokens:16384});}
    catch(e){logRun('draft-error','attempt '+attempts+': '+e.message);continue;}
    const g=normalize(raw);
    const errors=engine.validate([...guides,...accepted,g]);
    if(errors.length){logRun('skip',(g.slug||'(no slug)')+' invalid: '+errors.join('; '));continue;}
    await sleep(6000);
    let verdict;
    try{verdict=await reviewGuide(g,{slugs:ctx.slugs});}
    catch(e){logRun('skip',g.slug+' review error: '+e.message);continue;}
    if(!verdict?.approve){logRun('rejected',g.slug+' issues='+JSON.stringify(verdict.issues||[])+' scores='+JSON.stringify(verdict.scores||{}));continue;}
    g.review={date:dateStr,scores:verdict.scores||{},issues:verdict.issues||[]};
    accepted.push(g);taken.push(g.slug+' / '+g.primaryKeyword);
    logRun('accepted',g.slug+' EN words '+engine.guideWords(g,'en')+' ES words '+engine.guideWords(g,'es'));
  }
  const pending=[...loadRaw(pendingFile).filter(p=>!accepted.some(a=>a.slug===p.slug)),...accepted];
  fs.writeFileSync(pendingFile,JSON.stringify(pending,null,2)+'\n');
  if(!accepted.length){writeRunlog(dry?'dry-run':'draft',{accepted:[]});console.log('No guide passed all gates today. Fewer than 5 is fine.');return;}
  if(dry){writeRunlog('dry-run',{accepted:accepted.map(g=>g.slug)});console.log('DRY RUN: accepted',accepted.map(g=>g.slug).join(', '),'written to pending file; data file untouched, no build.');return;}
  fs.writeFileSync(dataFile,JSON.stringify([...guides,...accepted],null,2)+'\n');
  console.log('Verifying build + tests with new guides...');
  buildVerify();
  writeRunlog('draft',{accepted:accepted.map(g=>g.slug)});
  console.log('DONE. Published slugs:',accepted.map(g=>g.slug).join(', '));
}
main().catch(e=>{console.error(e.message);process.exit(1);});
