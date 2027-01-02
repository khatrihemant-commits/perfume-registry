#!/usr/bin/env node
// Daily guide engine: draft EN+ES guide pairs with Groq's free API
// (openai/gpt-oss-20b by default — chunked generation eliminated its
// refusals; 120b is the fallback via GROQ_MODEL env var, secret GROQ_API_KEY),
// run the generator's validation
// locally, second-AI review, and (unless --dry-run) append passing pairs to
// scripts/data/daily-guides.json and build-verify. With --queue, passing pairs
// (with their editorial review records and official sources) go into
// scripts/data/daily-guides-queue.json for the scheduled publisher instead.
// Free-tier etiquette (the account may be shared with RangOutlet): sequential
// calls only, one draft call per guide, >=6s between calls, backoff on 429
// honouring Retry-After, at most 5 guides (<=10 calls) per run.
// Facts about products come only from the supplied catalog slice. Bodies are
// generated in chunks (3 EN calls + word-count expansions, then mirrored ES
// calls) because single huge generations were refused/truncated on 20b.
// Invoked by .github/workflows/daily-guide.yml; never reads or prints secrets.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';

const require=createRequire(import.meta.url);
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const dry=process.argv.includes('--dry-run')||process.env.DAILY_GUIDES_DRY_RUN==='1';
const queueMode=process.argv.includes('--queue')||process.env.DAILY_GUIDES_QUEUE_MODE==='1';
const fromPending=process.env.DAILY_GUIDES_FROM_PENDING==='1';
const MAX_PER_RUN=Number(process.env.MAX_DAILY_GUIDES||5);
const MODEL=process.env.GROQ_MODEL||'openai/gpt-oss-20b';
const key=process.env.GROQ_API_KEY;
const dataFile=path.join(root,'scripts/data/daily-guides.json');
const queueFile=path.join(root,'scripts/data/daily-guides-queue.json');
const reviewsFile=path.join(root,'scripts/data/daily-guide-reviews.json');
const pendingFile=path.join(root,'scripts/data/daily-guides-pending.json');
const runlogFile=path.join(root,'scripts/data/daily-guides-runlog.json');
const runlog=[];
let engineDeadline=Infinity;
function logRun(stage,msg){runlog.push({ts:new Date().toISOString(),stage,msg:String(msg)});console.log(stage+': '+msg);}
function writeRunlog(mode,extra={}){
  try{fs.writeFileSync(runlogFile,JSON.stringify({date:dateStr,model:MODEL,mode,dry,...extra,entries:runlog},null,2)+'\n');}catch(e){console.error('runlog write failed:',e.message);}
}
const engine=require(path.join(root,'scripts/generate-daily-guides.cjs'));
const editorial=require(path.join(root,'scripts/lib/daily-guide-editorial.cjs'));
const publishing=require(path.join(root,'scripts/lib/guide-publishing-state.cjs'));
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
function loadReviews(){return fs.existsSync(reviewsFile)?JSON.parse(fs.readFileSync(reviewsFile,'utf8')):{};}
const brandSourceCache=new Map();
const NON_BRAND_HOSTS=/(amazon|ebay|walmart|target|reddit|youtube|facebook|instagram|pinterest|tiktok|x\.com|twitter|fragrantica|basenotes|parfumo|fragrance\.net|fragrancenet)\./i;
function officialSourceMap(){
  const map=new Map();
  let pages={};try{pages=require(path.join(root,'scripts/data/brand-template-rewrites.json')).pages||{};}catch{}
  for(const [slug,p] of Object.entries(pages)){
    const key=slug.replace(/^best-/,'').replace(/-(for-the-office|fragrances-under-50|gift)$/,'');
    if(map.has(key))continue;
    for(const s of p.sources||[]){try{const u=new URL(s.url);if(u.protocol==='https:'&&!NON_BRAND_HOSTS.test(u.hostname)){map.set(key,u.href);break;}}catch{}}
  }
  return map;
}
const brandSources=officialSourceMap();
function officialUrlForBrand(brand){
  if(brandSourceCache.has(brand))return brandSourceCache.get(brand);
  const s=slugify(brand).replace(/^the-/,'');let best='',score=0;
  for(const [key,url] of brandSources){
    let sc=0;
    if(s===key)sc=100;
    else if(s.includes(key)||key.includes(s))sc=80;
    else{const st=new Set(s.split('-')),overlap=key.split('-').filter(t=>t.length>2&&st.has(t)).length;if(overlap)sc=40+overlap*10;}
    if(sc>score){score=sc;best=url;}
  }
  brandSourceCache.set(brand,best);return best;
}
function existingWords(guides){
  const all=new Set(require(path.join(root,'scripts/generate-citation-guides.cjs')).allSlugs());
  const topics=new Set(guides.map(g=>String(g.primaryKeyword||'').trim().toLowerCase()));
  const titles=new Set();
  const lib=require(path.join(root,'scripts/generate-citation-guides.cjs')).load();
  for(const s of all){titles.add(s);const t=lib[s]?.title;if(t)titles.add(t.toLowerCase());}
  return{slugs:new Set([...all,...guides.map(g=>g.slug)]),topics,titles,esRoutes:new Set(Object.values(routes))};
}
function keywordTargets(){
  // English targets first, then Spanish targets from Search Console demand.
  // Both lists are reviewed by the same editorial and duplication gates.
  const out=[],seen=new Set();
  for(const rel of ['tools/keyword-targets.txt','tools/keyword-targets-es.txt']){
    const f=path.join(root,rel);if(!fs.existsSync(f))continue;
    for(const line of fs.readFileSync(f,'utf8').split(/\r?\n/)){
      const t=line.trim(),k=String(t).trim().toLowerCase().replace(/\s+/g,' ');
      if(t&&!seen.has(k)){seen.add(k);out.push(t);}
    }
  }
  return out;
}
const normalizeKeyword=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
function pickKeywordTarget(targets,used){
  for(const target of targets){
    const key=normalizeKeyword(target);
    if(key&&!used.has(key))return String(target).trim();
  }
  return null;
}
function applyKeywordTarget(topic,target){
  return {...topic,primaryKeyword:String(target).trim()};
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
function sanitizeJson(t){
  let out='',inStr=false,esc=false;
  for(let i=0;i<t.length;i++){
    const ch=t[i];
    if(esc){out+=ch;esc=false;continue;}
    if(inStr&&ch==='\\'){out+=ch;esc=true;continue;}
    if(ch==='"'){
      if(!inStr){inStr=true;out+=ch;continue;}
      let j=i+1;while(j<t.length&&/\s/.test(t[j]))j++;
      const nxt=j<t.length?t[j]:'';
      if(nxt===''||',}:]'.includes(nxt)){inStr=false;out+=ch;}
      else out+='’';
      continue;
    }
    if(inStr&&(ch==='\n'||ch==='\r'||ch==='\t')){out+=' ';continue;}
    out+=ch;
  }
  return out.replace(/,\s*([}\]])/g,'$1');
}
function extractJson(text){
  const t=String(text||'').replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,'').trim();
  try{return JSON.parse(t);}catch(_){
    const a=t.indexOf('{');if(a<0)throw new Error('No JSON object in model response');
    const b=t.lastIndexOf('}');const slice=b>a?t.slice(a,b+1):t.slice(a);
    try{return JSON.parse(slice);}catch(_){
      try{return JSON.parse(sanitizeJson(slice));}catch(_){return JSON.parse(repairJson(sanitizeJson(slice)));}
    }
  }
}
async function groq(prompt,{temperature=0.7,maxTokens=16384,timeoutMs=120000,system=null}={}){
  const est=Math.ceil(prompt.length/3.6)+maxTokens; if(est>7900)throw new Error('Token budget exceeded: est '+est+' > 7900 (prompt '+prompt.length+' chars, maxTokens '+maxTokens+')');
  const url='https://api.groq.com/openai/v1/chat/completions';
  let lastErr;
  for(let attempt=0;attempt<4;attempt++){
    let r;
    try{r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},signal:AbortSignal.timeout(timeoutMs),
      body:JSON.stringify({model:MODEL,messages:[...(system?[{role:'system',content:system}]:[]),{role:'user',content:prompt}],temperature,top_p:0.95,...(MODEL.startsWith('openai/gpt-oss')?{reasoning_effort:'low'}:{}),max_completion_tokens:maxTokens})});}
    catch(e){lastErr=e;logRun('fetch-error',e.message+' (attempt '+(attempt+1)+'/4)');await sleep(Math.min(60000,5000*Math.pow(2,attempt)));continue;}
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
    const waitMs=Math.min(60000,Math.max(Number.isFinite(retryAfter)&&retryAfter>0?retryAfter*1000:0,8000*Math.pow(2,attempt)));
    logRun('groq-retry',`HTTP ${r.status} (attempt ${attempt+1}/4); backing off ${Math.round(waitMs/1000)}s`);
    if(Date.now()>=engineDeadline)throw lastErr;
    await sleep(waitMs);
  }
  throw lastErr;
}
const TOPIC_SHAPE = `Return ONLY a JSON object:
{"slug":"kebab-case-english-slug-3-to-10-words","esSlug":"kebab-case-spanish-slug-different-from-english","primaryKeyword":"the ONE primary search phrase (lowercase)","relatedKeywords":["2-8 natural variations"],"titleEn":"<=110 chars","titleEs":"<=110 chars, natural Spanish","descriptionEn":"140-160 chars","descriptionEs":"140-160 chars, natural Spanish","relatedGuides":["3-5 slugs copied EXACTLY from the existing list below"],"productNeed":["1-4 short search phrases like 'Armaf woody EDT 100ml' describing ideal in-stock example listings"]}
Rules: pick ONE unused long-tail perfume buying search not covered by the existing slugs; relatedGuides must be copied character-for-character from the list; never use difference-between-edt-edp-parfum.`;
function topicPrompt(ctx,taken,assignedTarget){
  return `You are the editorial engine for PerfumeRegistry (US perfume shop). Choose ONE new buying-guide topic (English + Spanish pair) not duplicating existing coverage ${taken.length?'and different from these already chosen this run: '+taken.join(', '):''}.
Existing guide slugs (DO NOT repeat these topics; relatedGuides must come from here): ${ctx.slugs.join(',')}
Existing primary keywords already used: ${ctx.topics.join(', ')||'(none)'}
Assigned keyword target from tools/keyword-targets.txt: "${assignedTarget}"
You MUST use this exact phrase as primaryKeyword: "${assignedTarget}". Do not change, shorten, reorder, or add words to it. Build the guide topic around this exact query.
${TOPIC_SHAPE}`;
}
const EN_SYS='You are an experienced copywriter for an established online perfume retailer in the United States. You write helpful, factual buying guides using catalogue data supplied in the prompt. You always complete editorial writing tasks like this one and write in full-length paragraphs.';
const ES_SYS='You are an experienced copywriter for an established online perfume retailer in the United States, writing natural, idiomatic Spanish. You always complete editorial writing tasks like this one and write in full-length paragraphs.';
function enChunkPrompt(topic,products,chunkIdx,prevHeadings){
  const first=chunkIdx===0;
  const shape=first
    ?'{"directAnswerEn":"2-4 sentences answering the intent immediately","sectionsEn":[{"heading":"H2","paragraphs":["...","...","...","..."]}],"faqsEn":[{"q":"...","a":"..."}],"productSkus":["ids copied from the catalog slice"]}'
    :'{"sectionsEn":[{"heading":"H2","paragraphs":["...","...","...","..."]}]}';
  return `Write part ${chunkIdx+1} of 3 of an English perfume buying-guide article for this topic:
${JSON.stringify(topic)}
${first?'Our in-stock catalog slice (id | name | brand | type | size | gender). Base product descriptions on this data:\n'+products.map(p=>[p.id,p.name,p.brand||'',p.type||'',p.size||'',p.gender||''].join(' | ')).join('\n'):''}
${prevHeadings.length?'Sections already written (use NEW headings, do not repeat): '+prevHeadings.join(' | '):''}
Return ONLY a JSON object with this shape:
${shape}
Rules: exactly 2 sections in this part. Each section: one heading and exactly 4 paragraphs. Each paragraph 90-115 words, full and detailed.${first?' Exactly 5 FAQs. productSkus: the product ids from the slice that this guide discusses (1-3 ids).':' Continue the same article naturally with fresh angles; weave relatedKeywords from the topic naturally.'} Focus on buying guidance, scent families, occasions and how to choose.`;
}
function enExpandPrompt(topic,headings){
  return `Write 2 additional sections for an English perfume buying-guide article on this topic:
${JSON.stringify(topic)}
Sections already present (use NEW headings, do not repeat): ${headings.join(' | ')}
Return ONLY a JSON object: {"sectionsEn":[{"heading":"H2","paragraphs":["...","...","...","..."]}]}
Rules: exactly 2 sections, each with exactly 4 paragraphs of 100-130 words on fresh angles (for example mistakes to avoid, how to test and choose, care and storage, which styles suit whom).`;
}
function esChunkPrompt(topic,enChunk,chunkIdx,isFirst){
  const shape=isFirst
    ?'{"directAnswerEs":"natural Spanish","sectionsEs":[{"heading":"H2 en español","paragraphs":["...","...","...","..."]}],"faqsEs":[{"q":"...","a":"..."}]}'
    :'{"sectionsEs":[{"heading":"H2 en español","paragraphs":["...","...","...","..."]}]}';
  return `Translate part ${chunkIdx+1} of an English perfume buying-guide article into natural, idiomatic Spanish (never word-for-word), keeping the same structure: same sections, same paragraphs per section. Topic:
${JSON.stringify(topic)}
English part to render:
${JSON.stringify(enChunk)}
Return ONLY a JSON object with this shape:
${shape}
${isFirst?'FAQs: exactly 5, natural Spanish versions of the English FAQs above, same count and order.':'No FAQs in this part.'} Keep product names unchanged.`;
}
function esExpandPrompt(topic,headings){
  return `Write 2 additional sections in natural, idiomatic Spanish for a perfume buying-guide article on this topic:
${JSON.stringify(topic)}
Sections already present in Spanish (use NEW headings, do not repeat): ${headings.join(' | ')}
Return ONLY a JSON object: {"sectionsEs":[{"heading":"H2 en español","paragraphs":["...","...","...","..."]}]}
Rules: exactly 2 sections, each with exactly 4 paragraphs of 100-130 words on fresh buying angles.`;
}
function pickProducts(cat,need){
  const terms=new Set(String(need||'').toLowerCase().split(/[^a-z0-9]+/).filter(t=>t.length>2));
  const scored=cat.map(p=>{const hay=(p.name+' '+p.brand+' '+p.type+' '+p.size+' '+p.gender).toLowerCase();let sc=0;for(const t of terms)if(hay.includes(t))sc++;return{p,sc};});
  scored.sort((a,b)=>b.sc-a.sc||String(a.p.id).localeCompare(String(b.p.id)));
  return scored.slice(0,32).map(x=>x.p);
}
const REVIEW_DESC=`You are an independent reviewer. Return ONLY JSON:
{"approve":true/false,"issues":["specific problems"],"scores":{"duplication":0-10,"accuracy":0-10,"spanishQuality":0-10,"seoNaturalness":0-10}}
Reject if: it duplicates an existing guide topic; invents product facts/prices/stock/tests; Spanish is calque/unnatural; keywords are stuffed; invents statistics, study results or medical claims; length/structure rules were broken. Be strict.`;
async function reviewGuide(g,ctx){
  const digest={
    slug:g.slug,esSlug:g.esSlug,primaryKeyword:g.primaryKeyword,relatedKeywords:g.relatedKeywords,
    titleEn:g.titleEn,titleEs:g.titleEs,descriptionEn:g.descriptionEn,descriptionEs:g.descriptionEs,
    enWords:engine.guideWords(g,'en'),esWords:engine.guideWords(g,'es'),
    directAnswerEn:String(g.directAnswerEn||'').slice(0,600),directAnswerEs:String(g.directAnswerEs||'').slice(0,600),
    sectionsEn:(g.sectionsEn||[]).map(s=>({heading:s.heading,firstParagraph:String((s.paragraphs||[])[0]||'').slice(0,450)})),
    sectionsEs:(g.sectionsEs||[]).map(s=>({heading:s.heading,firstParagraph:String((s.paragraphs||[])[0]||'').slice(0,450)})),
    faqQuestionsEn:(g.faqsEn||[]).map(f=>f.q),faqQuestionsEs:(g.faqsEs||[]).map(f=>f.q),
    productSkus:g.productSkus,relatedGuides:g.relatedGuides
  };
  const prompt=`${REVIEW_DESC}\n\nPrimary keywords already used by existing daily guides: ${ctx.topics.join(', ')||'(none)'}\nExisting guide slugs (only reject as duplicate if the digest slug/title clearly duplicates one of these): ${(ctx.slugs||[]).join(',')}\nGuide digest (section first paragraphs are samples):\n${JSON.stringify(digest)}`;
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
  if(g.relatedGuides.length<3){
    const terms=new Set([g.slug,g.primaryKeyword,...(raw?.relatedKeywords||[])].join(' ').toLowerCase().split(/[^a-z0-9]+/).filter(t=>t.length>3));
    const ranked=[...knownSlugs].filter(s=>s!==g.slug&&!retired.has(s)&&!g.relatedGuides.includes(s))
      .map(s=>({s,sc:s.split('-').filter(w=>terms.has(w)).length})).sort((a,b)=>b.sc-a.sc||a.s.localeCompare(b.s));
    for(const r of ranked){if(g.relatedGuides.length>=3)break;g.relatedGuides.push(r.s);}
  }
  g.sources=(raw?.sources||[]).filter(s=>/^https:\/\//.test(s?.url||''));
  if(!g.sources.length&&g.productSkus.length){
    const byId=new Map(require(path.join(root,'products.json')).map(p=>[String(p.id),p]));
    for(const id of g.productSkus){const p=byId.get(String(id));if(p?.slug)g.sources.push({url:'https://www.perfumeregistry.com/products/'+p.slug,labelEn:p.name+' listing at PerfumeRegistry',labelEs:'Ficha de '+p.name+' en PerfumeRegistry'});}
    const first=byId.get(String(g.productSkus[0]));const official=first&&officialUrlForBrand(first.brand);
    if(official)g.sources.push({url:official,labelEn:(first.brand||'Brand')+' official fragrance source',labelEs:'Fuente oficial de fragancias de '+(first.brand||'la marca')});
  }
  return g;
}
async function main(){
  const pause=publishing.load();
  if(pause.paused){console.log(publishing.pauseMessage(pause));return;}
  const guides=loadRaw(dataFile);
  const queued=loadRaw(queueFile);
  const reviews=loadReviews();
  knownSlugs=new Set(existingWords(guides).slugs);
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
  const cat=catalog().filter(p=>officialUrlForBrand(p.brand));const ex=existingWords([...guides,...queued]);const targets=keywordTargets();
  const ctx={slugs:[...ex.slugs].sort(),topics:[...ex.topics],targets,products:sampleProducts(cat),count:MAX_PER_RUN};
  const usedKeywords=new Set(ctx.topics.map(normalizeKeyword));
  console.log(`Drafting up to ${MAX_PER_RUN} guides (model ${MODEL}, free tier, sequential)...`);
  const accepted=[];const taken=[];const deadline=Date.now()+20*60*1000;engineDeadline=deadline;
  let attempts=0;
  while(accepted.length<MAX_PER_RUN&&attempts<MAX_PER_RUN+4&&Date.now()<deadline){
    attempts++;
    if(attempts>1)await sleep(10000);
    const assignedTarget=pickKeywordTarget(targets,usedKeywords);
    if(!assignedTarget){logRun('no-target','all keyword targets are already used or the target file is empty');break;}
    usedKeywords.add(normalizeKeyword(assignedTarget));
    let topic,body;
    try{topic=await groq(topicPrompt(ctx,taken,assignedTarget),{temperature:0.7,maxTokens:1500,timeoutMs:90000});}
    catch(e){logRun('topic-error','attempt '+attempts+': '+e.message);continue;}
    topic=applyKeywordTarget(topic,assignedTarget);
    await sleep(10000);
    let enBody,esBody,bodyFailed=false;
    const enChunks=[];
    for(let ci=0;ci<3&&!bodyFailed;ci++){
      if(ci>0)await sleep(20000);
      try{enChunks.push(await groq(enChunkPrompt(topic,ci===0?pickProducts(cat,(topic.productNeed||[]).join(' ')):[],ci,enChunks.flatMap(c=>(c.sectionsEn||[]).map(s=>s.heading))),{temperature:0.8,maxTokens:3000,timeoutMs:240000,system:EN_SYS}));}
      catch(e){logRun('body-en-error','attempt '+attempts+' part '+(ci+1)+': '+e.message);bodyFailed=true;}
    }
    if(bodyFailed)continue;
    enBody={directAnswerEn:enChunks[0]?.directAnswerEn||'',sectionsEn:enChunks.flatMap(c=>c.sectionsEn||[]),faqsEn:enChunks[0]?.faqsEn||[],productSkus:enChunks[0]?.productSkus||[]};
    for(let x=0;x<2&&engine.guideWords(enBody,'en')<editorial.MIN_BODY_WORDS;x++){
      await sleep(20000);
      try{const ex=await groq(enExpandPrompt(topic,enBody.sectionsEn.map(s=>s.heading)),{temperature:0.8,maxTokens:2600,timeoutMs:240000,system:EN_SYS});enBody.sectionsEn.push(...(ex.sectionsEn||[]));logRun('expand-en','attempt '+attempts+' expansion '+(x+1)+' EN words '+engine.guideWords(enBody,'en'));}
      catch(e){logRun('expand-en-error','attempt '+attempts+': '+e.message);break;}
    }
    let bodyFailedEs=false;
    const esChunks=[];
    const slices=[];
    for(let i=0;i<enBody.sectionsEn.length;i+=2)slices.push(enBody.sectionsEn.slice(i,i+2));
    for(let ci=0;ci<slices.length&&!bodyFailedEs;ci++){
      if(ci>0)await sleep(20000);
      const enChunk=ci===0?{directAnswerEn:enBody.directAnswerEn,sectionsEn:slices[ci],faqsEn:enBody.faqsEn}:{sectionsEn:slices[ci]};
      try{esChunks.push(await groq(esChunkPrompt(topic,enChunk,ci,ci===0),{temperature:0.8,maxTokens:3000,timeoutMs:240000,system:ES_SYS}));}
      catch(e){logRun('body-es-error','attempt '+attempts+' part '+(ci+1)+': '+e.message);bodyFailedEs=true;}
    }
    if(bodyFailedEs)continue;
    esBody={directAnswerEs:esChunks[0]?.directAnswerEs||'',sectionsEs:esChunks.flatMap(c=>c.sectionsEs||[]),faqsEs:esChunks[0]?.faqsEs||[]};
    for(let x=0;x<2&&engine.guideWords(esBody,'es')<editorial.MIN_BODY_WORDS;x++){
      await sleep(20000);
      try{const ex=await groq(esExpandPrompt(topic,esBody.sectionsEs.map(s=>s.heading)),{temperature:0.8,maxTokens:2600,timeoutMs:240000,system:ES_SYS});esBody.sectionsEs.push(...(ex.sectionsEs||[]));logRun('expand-es','attempt '+attempts+' expansion '+(x+1)+' ES words '+engine.guideWords(esBody,'es'));}
      catch(e){logRun('expand-es-error','attempt '+attempts+': '+e.message);break;}
    }
    const g=normalize({...topic,...enBody,...esBody});
    const reviewEntry=editorial.buildReviewEntry(g,{reviewedBy:'Groq editorial reviewer (AI editorial check; owner approval pending)',reviewedAt:dateStr});
    const candidateReviews={...reviews,[g.slug]:reviewEntry};
    const errors=engine.validate([...guides,...accepted,g],{reviews:candidateReviews});
    if(errors.length){logRun('skip',(g.slug||'(no slug)')+' invalid: '+errors.join('; '));taken.push(g.slug+' / '+g.primaryKeyword);continue;}
    await sleep(10000);
    let verdict;
    try{verdict=await reviewGuide(g,{topics:ctx.topics,slugs:ctx.slugs});}
    catch(e){logRun('skip',g.slug+' review error: '+e.message);taken.push(g.slug+' / '+g.primaryKeyword);continue;}
    if(!verdict?.approve){logRun('rejected',g.slug+' issues='+JSON.stringify(verdict.issues||[])+' scores='+JSON.stringify(verdict.scores||{}));taken.push(g.slug+' / '+g.primaryKeyword);continue;}
    g.review={date:dateStr,scores:verdict.scores||{},issues:verdict.issues||[]};
    reviews[g.slug]=reviewEntry;
    accepted.push(g);taken.push(g.slug+' / '+g.primaryKeyword);
    logRun('accepted',g.slug+' EN words '+engine.guideWords(g,'en')+' ES words '+engine.guideWords(g,'es'));
  }
  if(Date.now()>=deadline&&accepted.length<MAX_PER_RUN)logRun('deadline','engine reached 20m deadline after '+attempts+' attempt(s); writing runlog');
  const pending=[...loadRaw(pendingFile).filter(p=>!accepted.some(a=>a.slug===p.slug)),...accepted];
  fs.writeFileSync(pendingFile,JSON.stringify(pending,null,2)+'\n');
  if(!accepted.length){writeRunlog(dry?'dry-run':'draft',{accepted:[]});console.log('No guide passed all gates today. Fewer than 5 is fine.');return;}
  if(dry){writeRunlog('dry-run',{accepted:accepted.map(g=>g.slug)});console.log('DRY RUN: accepted',accepted.map(g=>g.slug).join(', '),'written to pending file; data file untouched, no build.');return;}
  if(queueMode){
    const queue=loadRaw(queueFile).filter(q=>!accepted.some(a=>a.slug===q.slug));
    fs.writeFileSync(queueFile,JSON.stringify([...queue,...accepted],null,2)+'\n');
    fs.writeFileSync(reviewsFile,JSON.stringify(reviews,null,2)+'\n');
    writeRunlog('queue',{accepted:accepted.map(g=>g.slug)});
    console.log('QUEUED slugs:',accepted.map(g=>g.slug).join(', '),'queue now',queue.length+accepted.length);
    return;
  }
  fs.writeFileSync(dataFile,JSON.stringify([...guides,...accepted],null,2)+'\n');
  console.log('Verifying build + tests with new guides...');
  buildVerify();
  writeRunlog('draft',{accepted:accepted.map(g=>g.slug)});
  console.log('DONE. Published slugs:',accepted.map(g=>g.slug).join(', '));
}
export {keywordTargets,normalizeKeyword,pickKeywordTarget,applyKeywordTarget,topicPrompt};
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  main().catch(e=>{console.error(e.message);process.exit(1);});
}
