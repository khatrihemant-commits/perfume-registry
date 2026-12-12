'use strict';
// Post-build content overlay. No Worker/config/source/D1/cache writes. Dry-run by default.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const BASE='https://www.perfumeregistry.com',ACTIVE=new Set(Array.from({length:38},(_,i)=>i+1).filter(i=>![1,7,8,19,22].includes(i)));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function shard(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0').slice(0,2);}
function inside(root,relative){const p=path.resolve(root,relative);assert.ok(p.startsWith(root+path.sep),'Path escapes root');for(let q=p;q!==root;q=path.dirname(q)){assert.ok(!fs.lstatSync(q,{throwIfNoEntry:false})?.isSymbolicLink(),'Symlink in asset path');}return p;}
function readJSON(file){return JSON.parse(fs.readFileSync(file,'utf8'));}
function addObjectKeys(original,additions){
 const current=JSON.parse(original),keys=Object.keys(additions);for(const k of keys)assert.ok(!Object.hasOwn(current,k),'Existing localized key '+k);
 const end=original.lastIndexOf('}');assert.ok(end>=0);const payload=JSON.stringify(additions).slice(1,-1);
 return original.slice(0,end)+(Object.keys(current).length?',':'')+payload+original.slice(end);
}
function plan({publicDir,packageDir}){
 publicDir=fs.realpathSync(publicDir);packageDir=fs.realpathSync(packageDir);
 assert.ok(publicDir!==packageDir,'Package and public directory must differ');
 const approved=readJSON(path.join(__dirname,'approved-input.json'));assert.equal(sha(fs.readFileSync(path.join(packageDir,'articles.json'))),approved.articlesSHA256,'Unapproved articles payload');assert.equal(sha(fs.readFileSync(path.join(packageDir,'publication-manifest.json'))),approved.manifestSHA256,'Unapproved manifest');
 const source=readJSON(path.join(packageDir,'articles.json')).articles,files=readJSON(path.join(packageDir,'publication-manifest.json')).articles;
 assert.equal(source.length,66);assert.equal(files.length,66);assert.deepEqual(new Set(source.map(a=>a.pair)),ACTIVE);assert.equal(new Set(source.map(a=>a.url)).size,66);
 const byURL=new Map(source.map(a=>[a.url,a])),fileByURL=new Map(files.map(a=>[a.url,a]));assert.equal(fileByURL.size,66);
 const manifestFile=inside(publicDir,'assets/guide-manifest.json'),manifestBytes=fs.readFileSync(manifestFile),manifest=JSON.parse(manifestBytes);
 assert.equal(manifest.version,1);assert.ok(Array.isArray(manifest.slugs)&&Array.isArray(manifest.auditedSlugs));
 const baselineManifest=structuredClone(manifest),buckets={},changes=[],markers=[],additions={};
 // Read every shard first: collisions in any existing alias must fail before writes.
 for(let i=0;i<256;i++){const key=i.toString(16).padStart(2,'0'),file=inside(publicDir,'assets/spanish-seo/'+key+'.json'),raw=fs.readFileSync(file,'utf8');buckets[key]={file,raw,value:JSON.parse(raw)};}
 const existingKeys=new Set(Object.values(buckets).flatMap(b=>Object.keys(b.value)));
 const inventory=new Set();for(const name of fs.readdirSync(publicDir).filter(n=>/^sitemap.*\.xml$/.test(n)))for(const m of fs.readFileSync(path.join(publicDir,name),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g))inventory.add(m[1]);
 const english=source.filter(a=>a.language==='en');assert.equal(english.length,33);assert.equal(source.filter(a=>a.language==='es').length,33);
 function addFile(rel,bytes,old,detail){const file=inside(publicDir,rel);assert.ok(!fs.lstatSync(path.dirname(file),{throwIfNoEntry:false})?.isSymbolicLink(),'Symlink directory');changes.push({file,relative:rel,bytes:Buffer.from(bytes),old,detail});}
 for(const en of english){
  assert.match(en.url,/^\/guides\/[a-z0-9-]+$/);const es=byURL.get(en.pairedUrl);assert.ok(es&&es.language==='es');assert.equal(es.pair,en.pair);assert.equal(es.pairedUrl,en.url);assert.match(es.url,/^\/es\/guias\/[a-z0-9-]+$/);
  const slug=en.url.slice(8),spanish=es.url.slice(3);assert.ok(!manifest.slugs.includes(slug)&&!manifest.auditedSlugs.includes(slug),'Existing English guide '+slug);
  assert.ok(!inventory.has(BASE+en.url)&&!inventory.has(BASE+es.url),'Existing canonical URL');
  for(const key of [en.url,spanish]){assert.ok(!existingKeys.has(key),'Existing Spanish lookup '+key);for(const b of Object.values(buckets))assert.ok(!Object.values(b.value).some(r=>r&&typeof r==='object'&&(r.englishPath===en.url||r.spanishPath===spanish)),'Existing localized record or alias');}
  for(const a of [en,es]){
   const descriptor=fileByURL.get(a.url);assert.ok(descriptor);assert.equal(descriptor.pairedUrl,a.pairedUrl);assert.equal(descriptor.language,a.language);
   const input=inside(packageDir,descriptor.html),raw=fs.readFileSync(input,'utf8');assert.equal(sha(raw),descriptor.sha256,'HTML checksum '+a.url);assert.equal(a.sha256,descriptor.sha256);assert.ok(raw.includes(a.bodyHtml),'HTML/record content differs');
   assert.ok(raw.includes('<html lang="'+a.language+'"'));assert.ok(raw.includes('rel="canonical" href="'+BASE+a.url+'"'));assert.equal((raw.match(/<h1\b/g)||[]).length,1);assert.equal((raw.match(/<article\s*>/g)||[]).length,1);
   assert.ok(raw.includes(a.language==='en'?'Not verified':'No verificadas'));assert.ok(raw.includes('$50.00')&&raw.includes('$7.95'));assert.match(raw,/(?:30|Thirty)[ -]?(?:day|días)/i);assert.ok(raw.includes(a.language==='en'?'unopened':'sin abrir'));
   assert.ok(!raw.includes('data-guide-slug=')&&!raw.includes('data-spanish-guide-path='),'Unexpected existing serving marker');
   let html=raw.replace('<article>','<article data-guide-slug="'+slug+'">');if(a.language==='es'){assert.equal((html.match(/<body>/g)||[]).length,1);html=html.replace('<body>','<body data-spanish-guide-path="'+a.url+'">');}
   // Check marker normalization changes only marker attributes; all editorial text is byte-preserved.
   assert.equal(html.replace(' data-guide-slug="'+slug+'"','').replace(' data-spanish-guide-path="'+a.url+'"',''),raw);
   const rel=(a.language==='en'?'guide-content/':'guide-content-es/')+slug+'.html';assert.ok(!fs.existsSync(inside(publicDir,rel)),'Existing guide asset '+rel);
   addFile(rel,html,null,{kind:'new-guide',url:a.url,language:a.language,pair:a.pair,inputSHA256:sha(raw)});markers.push({url:a.url,englishSlug:slug,guideSlug:true,spanishPath:a.language==='es'?a.url:null,passed:true});
  }
  const record={title:es.title,description:es.description,html:es.bodyHtml,index:true,schema:null,englishPath:en.url,spanishPath:spanish};
  for(const key of [en.url,spanish]){const id=shard(key);(additions[id]??={})[key]=record;}
  manifest.slugs.push(slug);manifest.auditedSlugs.push(slug);
 }
 for(const [id,added]of Object.entries(additions)){
  const b=buckets[id],next=addObjectKeys(b.raw,added),parsed=JSON.parse(next);
  for(const [key,value]of Object.entries(b.value))assert.deepEqual(parsed[key],value,'Existing record changed '+key);
  addFile('assets/spanish-seo/'+id+'.json',next,Buffer.from(b.raw),{kind:'spanish-shard',addedKeys:Object.keys(added),existingRecordsUnchanged:Object.keys(b.value).length});
 }
 for(const key of Object.keys(baselineManifest))if(!['slugs','auditedSlugs'].includes(key))assert.deepEqual(manifest[key],baselineManifest[key]);
 assert.deepEqual(manifest.slugs.slice(0,baselineManifest.slugs.length),baselineManifest.slugs);assert.deepEqual(manifest.auditedSlugs.slice(0,baselineManifest.auditedSlugs.length),baselineManifest.auditedSlugs);
 addFile('assets/guide-manifest.json',JSON.stringify(manifest)+'\n',manifestBytes,{kind:'english-manifest',addedSlugs:english.map(a=>a.url.slice(8)),baselineSlugsUnchanged:baselineManifest.slugs.length});
 const summary={mode:'dry-run',newGuides:66,englishManifestEntriesAdded:33,spanishRecordsAdded:33,spanishLookupKeysAdded:66,modifiedSpanishShards:Object.keys(additions).sort(),markers,changes:changes.map(c=>({file:c.relative,beforeSHA256:c.old?sha(c.old):null,afterSHA256:sha(c.bytes),...c.detail})),scope:'Assets only. No existing guide HTML, existing localized record, Worker, routing/config, D1, robots, cache headers, sitemap or hub changed.'};
 return {publicDir,changes,summary};
}
function apply(prepared){
 const lock=prepared.publicDir+'.guide66.lock';let fd,done=[];
 try{
  fd=fs.openSync(lock,'wx');
  // Recheck whole plan under lock before the first write. Cooperating runs use the same lock.
  for(const c of prepared.changes){const current=fs.existsSync(c.file)?fs.readFileSync(c.file):null;assert.ok(c.old?current&&current.equals(c.old):current===null,'Asset changed after preflight: '+c.relative);}
  for(const c of prepared.changes){fs.mkdirSync(path.dirname(c.file),{recursive:true});const temp=c.file+'.guide66-tmp-'+process.pid;try{fs.writeFileSync(temp,c.bytes,{flag:'wx'});fs.renameSync(temp,c.file);done.push(c);}finally{if(fs.existsSync(temp))fs.unlinkSync(temp);}}
  prepared.summary.mode='applied';return prepared.summary;
 }catch(error){for(const c of done.reverse()){if(c.old)fs.writeFileSync(c.file,c.old);else fs.unlinkSync(c.file);}throw error;}
 finally{if(fd!==undefined){fs.closeSync(fd);fs.unlinkSync(lock);}}
}
module.exports={plan,apply,shard,addObjectKeys};
if(require.main===module){try{const args=process.argv.slice(2),get=name=>{const i=args.indexOf(name);return i>=0?args[i+1]:null;};assert.ok(get('--public')&&get('--package'),'Usage: node integrate.cjs --public /absolute/staged/public --package /absolute/publication-package [--write] [--report /outside/public/report.json]');const p=plan({publicDir:path.resolve(get('--public')),packageDir:path.resolve(get('--package'))});const report=get('--report');if(report)assert.ok(!path.resolve(report).startsWith(p.publicDir+path.sep),'Keep reports outside public');const result=args.includes('--write')?apply(p):p.summary;if(report)fs.writeFileSync(report,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({mode:result.mode,newGuides:66,englishEntries:33,spanishRecords:33,spanishLookupKeys:66,modifiedShards:result.modifiedSpanishShards.length,changedFiles:result.changes.length}));}catch(e){console.error(e.stack);process.exitCode=1;}}
