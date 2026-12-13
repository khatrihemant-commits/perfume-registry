'use strict';
// Explicit clean build snapshots only; no network, no baseline rewrite.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function compare(before,after){
 before=path.resolve(before);after=path.resolve(after);const rows=require(path.join(after,'deliverables/buyer-roadmap-pairs-31-35/pairs.json')),newUrls=new Set(rows.flatMap(p=>['en','es'].map(l=>'https://www.perfumeregistry.com'+p[l]))),counts={priorGuides:0,productHtml:0,builtSpanishShards:0,sourceSpanishShards:0,serializedSitemapEntries:0,sourceSitemaps:0},mismatches=[];
 const equal=(rel,group)=>{counts[group]++;const a=fs.readFileSync(path.join(before,rel)),b=fs.readFileSync(path.join(after,rel));if(!a.equals(b))mismatches.push(rel);};
 for(const folder of ['guide-content','guide-content-es'])for(const file of fs.readdirSync(path.join(before,'public',folder)))if(file.endsWith('.html')&&file!=='index.html')equal('public/'+folder+'/'+file,'priorGuides');
 for(const file of fs.readdirSync(path.join(before,'public/products')))if(file.endsWith('.html'))equal('public/products/'+file,'productHtml');
 for(const folder of ['public/assets/spanish-seo','assets/spanish-seo'])for(let i=0;i<256;i++)equal(folder+'/'+i.toString(16).padStart(2,'0')+'.json',folder.startsWith('public')?'builtSpanishShards':'sourceSpanishShards');
 for(const [file,lang]of [['sitemap.xml','en'],['sitemap-es.xml','es']]){const raw=fs.readFileSync(path.join(after,file),'utf8'),old=fs.readFileSync(path.join(before,file),'utf8');assert.equal(require(path.join(after,'scripts/lib/roadmap-thirtyfive-test-boundary.cjs')).withoutNewEntries(raw,lang),old);counts.sourceSitemaps++;}
 for(const lang of ['en','es'])for(const n of [1,2]){const rel='public/sitemap-'+lang+'-'+n+'.xml',get=r=>[...fs.readFileSync(path.join(r,rel),'utf8').matchAll(/<url\b[^>]*>[\s\S]*?<\/url>/g)].map(m=>m[0]),a=get(before),b=get(after).filter(s=>!newUrls.has(s.match(/<loc>([^<]+)<\/loc>/)[1]));assert.deepEqual(b,a,rel);counts.serializedSitemapEntries+=a.length;}
 assert.equal(counts.priorGuides,914);assert.equal(counts.productHtml,12209);assert.equal(counts.serializedSitemapEntries,27670);assert.equal(mismatches.length,0,mismatches.join('\n'));
 const baseline=require(path.join(before,'scripts/data/spanish-ranking-baseline.json')),workers=[before,after].map(r=>require(path.join(r,'scripts/audit-route-rendering.cjs')).createWorker()),protectedPages=[];
 try{for(const p of baseline.pages){const hashes=[];for(const w of workers){const chain=[];let url=p.url;for(let hops=0;hops<8;hops++){const r=await w.dispatchFetch(url,{redirect:'manual'}),body=Buffer.from(await r.arrayBuffer()),location=r.headers.get('location');chain.push({url,status:r.status,location,bodySHA256:sha(body)});if(!location)break;url=new URL(location,url).href;}hashes.push(chain);}assert.deepEqual(hashes[1],hashes[0],p.url);protectedPages.push({url:p.url,chain:hashes[1]});}}finally{await Promise.all(workers.map(w=>w.dispose()));}
 assert.equal(protectedPages.length,205);return {scope:'Byte parity across two clean local production builds; no live HTTP claim',counts,protectedPagesChecked:protectedPages.length,protectedPages,mismatches,passed:true};
}
module.exports={compare};if(require.main===module)compare(process.argv[2],process.argv[3]).then(r=>{if(process.argv[4])fs.writeFileSync(process.argv[4],JSON.stringify(r,null,2)+'\n');else console.log(JSON.stringify(r,null,2));}).catch(e=>{console.error(e);process.exitCode=1;});
