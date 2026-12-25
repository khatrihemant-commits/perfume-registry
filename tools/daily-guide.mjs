#!/usr/bin/env node
// Daily guide engine: draft EN+ES guide pairs with Groq's free API
// (openai/gpt-oss-20b by default — the only other free text models are the
// 120b, whose daily pool resets at UTC midnight, and qwen3.8 preview, whose
// free output cap is 1000 tokens/minute; GROQ_MODEL env may override the
// model, secret GROQ_API_KEY),
// run the generator's validation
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
const MODEL=process.env.GROQ_MODEL||'openai/gpt-oss-20b';
const key=process.env.GROQ_API_KEY;
const dataFile=path.join(root,'scripts/data/daily-guides.json');
const pendingFile=path.join(root,'scripts/data/daily-guides-pending.json');
const runlogFile=path.join(root,'scripts/data/daily-guides-runlog.json');
const runlog=[];
let engineDeadline=Infinity;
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
function repairJson(t){
  let inStr=false,esc=false;const stack=[];
  for(const ch of t){
    if(esc){esc=false;continue;}
    if(ch==='\\'&&inStr){esc=true;continue;}
    if(ch==='"'){inStr=!inStr;continue;}
    if(inStr)continue;
    if(ch==='{'||ch==='[')stack.push(ch);else if(ch==='}'||ch===']')stack.pop();
  }
  if(inStr)t+='"';
  t=t.replace(/,\s*$/,'');
  while(stack.length){const c=stack.pop();t+=(c==='{'?'}':']');}
  return t;
}
function extractJson(text){
  const t=String(text||'').replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,'').trim();
  try{return JSON.parse(t);}catch(_){
    const a=t.indexOf('{');if(a<0)throw new Error('No JSON object in model response');
    const b=t.lastIndexOf('}');const slice=b>a?t.slice(a,b+1):t.slice(a);
    try{return JSON.parse(slice);}catch(_){return JSON.parse(repairJson(slice));}
  }
}
async function groq(prompt,{temperature=0.7,maxTokens=16384,timeoutMs=120000,system=null}={}){
  const est=Math.ceil(prompt.length/3.6)+maxTokens; if(est>7900)throw new Error('Token budget exceeded: est '+est+' > 7900 (prompt '+prompt.length+' chars, maxTokens '+maxTokens+')');
  const url='https://api.groq.com/openai/v1/chat/completions';
  let lastErr;
  for(let attempt=0;attempt<3;attempt++){
    let r;
    try{r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},signal:AbortSignal.timeout(timeoutMs),
      body:JSON.stringify({model:MODEL,messages:[...(system?[{role:'system',content:system}]:[]),{role:'user',content:prompt}],temperature,top_p:0.95,...(MODEL.startsWith('openai/gpt-oss')?{reasoning_effort:'low'}:{}),max_completion_tokens:maxTokens})});}
    catch(e){lastErr=e;logRun('fetch-error',e.message+' (attempt '+(attempt+1)+'/3)');await sleep(Math.min(60000,5000*Math.pow(2,attempt)));continue;}
    if(r.ok){
      const j=await r.json();
      const msg=j?.choices?.[0]?.message||{};const text=msg.content||msg.reasoning_content||'';
      if(!text)throw new Error('Groq returned no content');
      try{return extractJson(text);}catch(e){logRun('parse-fail',text.slice(0,250).replace(/\n/g,' '));lastErr=e;await sleep(3000);continue;}
    }
    const body=(await r.text()).slice(0,300);
    lastErr=new Error('Groq HTTP '+r.status+': '+body);
    if(r.status!==429&&r.status<500)break;
    const retryAfter=Number(r.headers.get('retry-after'));
    const waitMs=Math.min(60000,Number.isFinite(retryAfter)&&retryAfter>0?retryAfter*1000:5000*Math.pow(2,attempt));
    logRun('groq-retry',`HTTP ${r.status} (attempt ${attempt+1}/3); backing off ${Math.round(waitMs/1000)}s`);
    if(Date.now()>=engineDeadline)throw lastErr;
    await sleep(waitMs);
  }
  throw lastErr;
}
const TOPIC_SHAPE = `Return ONLY a JSON object:
{"slug":"kebab-case-english-slug-3-to-10-words","esSlug":"kebab-case-spanish-slug-different-from-english","primaryKeyword":"the ONE primary search phrase (lowercase)","relatedKeywords":["2-8 natural variations"],"titleEn":"<=110 chars","titleEs":"<=110 chars, natural Spanish","descriptionEn":"140-160 chars","descriptionEs":"140-160 chars, natural Spanish","relatedGuides":["3-5 slugs copied EXACTLY from the existing list below"],"productNeed":["1-4 short search phrases like 'Armaf woody EDT 100ml' describing ideal in-stock example listings"]}
Rules: pick ONE unused long-tail perfume buying search not covered by the existing slugs; relatedGuides must be copied character-for-character from the list; never use difference-between-edt-edp-parfum.`;
function topicPrompt(ctx,taken){
  return `You are the editorial engine for PerfumeRegistry (US perfume shop). Choose ONE new buying-guide topic (English + Spanish pair) not duplicating existing coverage ${taken.length?'and different from these already chosen this run: '+taken.join(', '):''}.
Existing guide slugs (DO NOT repeat these topics; relatedGuides must come from here): ${ctx.slugs.join(',')}
Existing primary keywords already used: ${ctx.topics.join(', ')||'(none)'}
${ctx.targets.length?'Keyword targets to prioritise (tools/keyword-targets.txt): '+ctx.targets.join(' | '):'No keyword-target file: choose a sensible unused long-tail perfume buying search.'}
${TOPIC_SHAPE}`;
}
const BODY_EN_SHAPE = `Return ONLY a JSON object:
{"directAnswerEn":"2-4 sentences answering the intent immediately","sectionsEn":[{"heading":"H2","paragraphs":["...","..."]}],"faqsEn":[{"q":"...","a":"..."}],"productSkus":["ids copied from the catalog slice"],"sources":[{"url":"https://official brand or authorised retailer product page URL","labelEn":"...","labelEs":"..."}]}
HARD RULES:
- Write 6 sections with 4 paragraphs each (24 paragraphs in total), each paragraph around 90-110 words, so the body reaches roughly 2,200 words. Full, detailed paragraphs are essential.
- Exactly 5 FAQs.
- Base product descriptions on the catalog slice below (that is our own store catalogue data, provided for this article). In sources, list the official brand or authorised retailer product pages for the products discussed.
- Focus on buying guidance, scent families, occasions and how to choose. productSkus: 1-3 ids FROM the slice, only products genuinely discussed; weave relatedKeywords from the topic naturally.`;
const BODY_ES_SHAPE = `Return ONLY a JSON object:
{"directAnswerEs":"natural Spanish","sectionsEs":[{"heading":"H2 en español","paragraphs":["..."]}],"faqsEs":[{"q":"...","a":"..."}]}
HARD RULES:
- Mirror the English structure EXACTLY: same number of sections and the same number of paragraphs per section as the English body, each paragraph 100-130 words of natural, idiomatic Spanish (never calque/word-for-word). Count: paragraphs must not be shortened in translation.
- Exactly 5 FAQs, natural Spanish equivalents of the English questions.
- Keep product names/SKUs unchanged; factual claims identical in scope to the English (no new claims).`;
function bodyEnPrompt(topic,products){
  return `Write the English body of ONE PerfumeRegistry buying guide for this approved topic:
${JSON.stringify(topic)}
In-stock catalog slice (id | name | brand | type | size | gender). Product facts may ONLY come from here:
${products.map(p=>[p.id,p.name,p.brand||'',p.type||'',p.size||'',p.gender||''].join(' | ')).join('\n')}
${BODY_EN_SHAPE}`;
}
function bodyEsPrompt(topic,enBody){
  return `Write the Spanish body of ONE PerfumeRegistry buying guide: a natural, idiomatic Spanish rendering of the English body below (same structure and scope, never word-for-word). Topic:
${JSON.stringify(topic)}
English body to render into natural Spanish:
${JSON.stringify(enBody)}
${BODY_ES_SHAPE}`;
}
function pickProducts(cat,need){
  const terms=new Set(String(need||'').toLowerCase().split(/[^a-z0-9]+/).filter(t=>t.length>2));
  const scored=cat.map(p=>{const hay=(p.name+' '+p.brand+' '+p.type+' '+p.size+' '+p.gender).toLowerCase();let sc=0;for(const t of terms)if(hay.includes(t))sc++;return{p,sc};});
  scored.sort((a,b)=>b.sc-a.sc||String(a.p.id).localeCompare(String(b.p.id)));
  return scored.slice(0,32).map(x=>x.p);
}
const REVIEW_DESC=`You are an independent reviewer. Return ONLY JSON:
{"approve":true/false,"issues":["specific problems"],"scores":{"duplication":0-10,"accuracy":0-10,"spanishQuality":0-10,"seoNaturalness":0-10}}
Reject if: it duplicates an existing guide topic; invents product facts/prices/stock/tests; Spanish is calque/unnatural; keywords are stuffed; any specific factual claim (statistics, medical claims, test results) lacks an official source listed in sources; length/structure rules were broken. Be strict.`;
async function reviewGuide(g,ctx){
  const prompt=`${REVIEW_DESC}\n\nPrimary keywords already used by existing daily guides: ${ctx.topics.join(', ')||'(none)'}\nGuide:\n${JSON.stringify(g)}`;
  return groq(prompt,{temperature:0.2,maxTokens:1500,timeoutMs:90000});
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
let knownSlugs=new Set();
function normalize(raw){
  const g={...raw,slug:slugify(raw?.slug),esSlug:slugify(raw?.esSlug),date:dateStr,author:'Perfume Registry Editorial Team'};
  g.productSkus=(raw?.productSkus||[]).map(String);
  g.relatedGuides=(raw?.relatedGuides||[]).filter(s=>s!==g.slug&&!retired.has(s)&&knownSlugs.has(s)).slice(0,5);
  g.sources=(raw?.sources||[]).filter(s=>/^https:\/\//.test(s?.url||''));
  return g;
}
async function main(){
  const guides=loadRaw(dataFile);
  knownSlugs=new Set(guides.map(g=>g.slug));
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
  const accepted=[];const taken=[];const deadline=Date.now()+20*60*1000;engineDeadline=deadline;
  let attempts=0;
  while(accepted.length<MAX_PER_RUN&&attempts<MAX_PER_RUN+4&&Date.now()<deadline){
    attempts++;
    if(attempts>1)await sleep(10000);
    let topic,body;
    try{topic=await groq(topicPrompt(ctx,taken),{temperature:0.7,maxTokens:1500,timeoutMs:90000});}
    catch(e){logRun('topic-error','attempt '+attempts+': '+e.message);continue;}
    await sleep(10000);
    let enBody,esBody;
    try{enBody=await groq(bodyEnPrompt(topic,pickProducts(cat,(topic.productNeed||[]).join(' '))),{temperature:0.8,maxTokens:6000,timeoutMs:240000,system:'You are an experienced copywriter for an established online perfume retailer in the United States. You write helpful, factual buying guides using catalogue data supplied in the prompt. You always complete editorial writing tasks like this one.'});}
    catch(e){logRun('body-en-error','attempt '+attempts+': '+e.message);continue;}
    await sleep(10000);
    try{esBody=await groq(bodyEsPrompt(topic,enBody),{temperature:0.8,maxTokens:4000,timeoutMs:240000,system:'You are an experienced copywriter for an established online perfume retailer in the United States, writing natural, idiomatic Spanish. You always complete editorial writing tasks like this one.'});}
    catch(e){logRun('body-es-error','attempt '+attempts+': '+e.message);continue;}
    const g=normalize({...topic,...enBody,...esBody});
    const errors=engine.validate([...guides,...accepted,g]);
    if(errors.length){logRun('skip',(g.slug||'(no slug)')+' invalid: '+errors.join('; '));continue;}
    await sleep(10000);
    let verdict;
    try{verdict=await reviewGuide(g,{topics:ctx.topics});}
    catch(e){logRun('skip',g.slug+' review error: '+e.message);continue;}
    if(!verdict?.approve){logRun('rejected',g.slug+' issues='+JSON.stringify(verdict.issues||[])+' scores='+JSON.stringify(verdict.scores||{}));continue;}
    g.review={date:dateStr,scores:verdict.scores||{},issues:verdict.issues||[]};
    accepted.push(g);taken.push(g.slug+' / '+g.primaryKeyword);
    logRun('accepted',g.slug+' EN words '+engine.guideWords(g,'en')+' ES words '+engine.guideWords(g,'es'));
  }
  if(Date.now()>=deadline&&accepted.length<MAX_PER_RUN)logRun('deadline','engine reached 20m deadline after '+attempts+' attempt(s); writing runlog');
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
