'use strict';
// Publishes reviewed queued daily guides: moves up to N entries (default 1) from
// scripts/data/daily-guides-queue.json into scripts/data/daily-guides.json.
// No model API is involved — the queue was authored ahead of time (see
// tools/build-guide-queue.cjs). The daily-guide GitHub Actions job commits
// the result to main, which triggers the normal build/deploy path.
//
// Exit codes: 0 = published (or already published today with --force off),
// 1 = queue empty or validation failed (run fails visibly in Actions).
// Flags: --count=N (default 1), --dry-run, --force, --date=YYYY-MM-DD
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const engine=require('./generate-daily-guides.cjs');
const publishing=require('./lib/guide-publishing-state.cjs');

const args=process.argv.slice(2);
const opt={count:1,dryRun:false,force:false,date:null};
for(const a of args){
  if(a==='--dry-run')opt.dryRun=true;
  else if(a==='--force')opt.force=true;
  else if(a.startsWith('--count='))opt.count=Math.max(1,parseInt(a.slice(8),10)||1);
  else if(a.startsWith('--date='))opt.date=a.slice(7);
}
function nyToday(){
  return new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
}
const queueFile=process.env.DAILY_GUIDES_QUEUE_FILE||path.join(__dirname,'data/daily-guides-queue.json');
const dailyFile=process.env.DAILY_GUIDES_FILE||path.join(__dirname,'data/daily-guides.json');
const stamp=opt.date||nyToday();

const queue=fs.existsSync(queueFile)?JSON.parse(fs.readFileSync(queueFile,'utf8')):[];
assert.ok(Array.isArray(queue),'queue file must be a JSON array');
const pause=publishing.load();
if(pause.paused){
  console.log(publishing.pauseMessage(pause));
  console.log('PUBLISH_SUMMARY '+JSON.stringify({date:stamp,paused:true,count:0,remaining:queue.length,reason:pause.reason}));
  process.exit(0);
}
const daily=engine.loadData(dailyFile);

if(!opt.force&&daily.some(g=>g.date===stamp)){
  console.log('::notice::Daily guides already published for '+stamp+' — nothing to do.');
  process.exit(0);
}
if(queue.length===0){
  console.error('::error::Daily guide queue is empty ('+queueFile+'). No guides to publish for '+stamp+'. Refill the queue (see tools/build-guide-queue.cjs) or this job will keep failing.');
  process.exit(1);
}

const dailySlugs=new Set(daily.map(g=>g.slug));
const dailyEs=new Set(daily.map(g=>g.esSlug));
const dailyKw=new Set(daily.map(g=>String(g.primaryKeyword||'').toLowerCase()));
const picked=[],pickedIdx=new Set();
queue.forEach((g,i)=>{
  if(picked.length>=opt.count)return;
  if(dailySlugs.has(g.slug)||dailyEs.has(g.esSlug)||dailyKw.has(String(g.primaryKeyword||'').toLowerCase()))return;
  picked.push({...g,date:stamp});pickedIdx.add(i);
});
if(picked.length===0){
  console.error('::error::No publishable guides left in queue (all collide with already-published guides).');
  process.exit(1);
}
const combined=[...daily,...picked];
const errors=engine.validate(combined);
if(errors.length){
  console.error('::error::Validation failed; nothing published:\n'+errors.slice(0,20).join('\n'));
  process.exit(1);
}
const remainingQueue=queue.filter((_,i)=>!pickedIdx.has(i));
const summary={date:stamp,count:picked.length,remaining:remainingQueue.length,published:picked.map(g=>({slug:g.slug,esSlug:g.esSlug}))};
if(opt.dryRun){
  console.log('DRY RUN — would publish '+picked.length+' guide(s) for '+stamp+':');
  for(const g of picked)console.log(' - '+g.slug+'  |  /es/guias/'+g.esSlug);
}else{
  fs.writeFileSync(queueFile,JSON.stringify(remainingQueue,null,2)+'\n');
  fs.writeFileSync(dailyFile,JSON.stringify(combined,null,2)+'\n');
  console.log('Published '+picked.length+' daily guide(s) for '+stamp+' ('+summary.remaining+' left in queue):');
  for(const g of picked)console.log(' - '+g.slug+'  |  /es/guias/'+g.esSlug);
}
console.log('PUBLISH_SUMMARY '+JSON.stringify(summary));
