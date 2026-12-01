'use strict';
// Explicit release audit, not part of iterative/full test discovery. One request at
// a time against the real local Worker with production-built assets; not live-site certification.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
function linkAttribute(tag,name){const match=tag.match(new RegExp('\\b'+name+'\\s*=\\s*([\"\\\'])(.*?)\\1','i'));return match?match[2]:null;}
async function audit(retryReport){
 const snapshot=require('./cycle63-64-legacy-urls.json'),origin='https://www.perfumeregistry.com';
 assert.equal(snapshot.count,24114);assert.equal(snapshot.urls.length,snapshot.count);
 assert.equal(crypto.createHash('sha256').update(snapshot.urls.join('\n')).digest('hex'),snapshot.sha256);
 const current=new Set(['sitemap.xml','sitemap-es.xml'].flatMap(file=>[...fs.readFileSync(file,'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])));
 const worker=require('./audit-route-rendering.cjs').createWorker(),errors=[],statuses={};let checked=0;
 const previous=retryReport?JSON.parse(fs.readFileSync(retryReport,'utf8')):null;
 if(previous){assert.equal(previous.checked,snapshot.count);assert.deepEqual(previous.statuses,{'200':snapshot.count});assert.ok(previous.errors.every(e=>e.error==='Canonical mismatch'));assert.ok(previous.errors.every(e=>snapshot.urls.includes(e.url)));}
 const urls=previous?previous.errors.map(e=>e.url):snapshot.urls;
 try{for(const url of urls){
  try{
   assert.ok(url.startsWith(origin+'/'));assert.ok(current.has(url),'Missing from sitemap');
   let response=await worker.dispatchFetch(url,{redirect:'manual'});statuses[response.status]=(statuses[response.status]||0)+1;
   let canonical=url;
   if(response.status===301){canonical=response.headers.get('location');assert.ok(current.has(canonical),'Redirect target must be a current canonical URL');await response.arrayBuffer();response=await worker.dispatchFetch(canonical,{redirect:'manual'});}
   assert.equal(response.status,200,'Expected canonical HTTP 200');
   const html=await response.text(),links=html.match(/<link\b[^>]*>/gi)||[],canonicals=links.filter(tag=>linkAttribute(tag,'rel')==='canonical').map(tag=>linkAttribute(tag,'href'));assert.deepEqual(canonicals,[canonical],'Canonical mismatch');
   assert.ok(!/noindex/i.test(response.headers.get('x-robots-tag')||''),'noindex response');
   for(const lang of ['en','es','x-default'])assert.ok(html.includes('hreflang="'+lang+'" href="'+origin+'/'),'Missing www language alternate '+lang);
  }catch(error){errors.push({url,error:error.message});}
  checked++;if(checked%2000===0)console.error('Sequential legacy GET '+checked+'/'+snapshot.count+'; errors='+errors.length);
 }}finally{await worker.dispose();}
 return {scope:'Sequential local production Worker GET, baseline inventory, canonical 200 (or 301 to current canonical 200), www canonical and language alternates',baseline:snapshot.base,checked:previous?previous.checked:checked,statuses:previous?previous.statuses:statuses,metadataRechecked:previous?checked:0,firstPassMetadataFalsePositives:previous?previous.errors.length:0,errors};
}
module.exports={audit};
if(require.main===module)audit(process.argv[3]).then(result=>{const out=process.argv[2];if(out)fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));if(result.errors.length)process.exitCode=1;}).catch(error=>{console.error(error);process.exitCode=1;});
