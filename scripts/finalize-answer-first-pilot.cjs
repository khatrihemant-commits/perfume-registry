'use strict';
// Final source-owned projection after every historical article writer. No authored output edits.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const {data,apply}=require('./lib/answer-first-pilot.cjs');
function finalize(root=path.resolve(__dirname,'..')){
 const revised=new Map();
 for(const [route,spec]of Object.entries(data.pages)){
  const file=path.join(root,'public','guide-content'+(spec.language==='es'?'-es':''),spec.slug+'.html');
  const input=fs.readFileSync(file,'utf8'),output=apply(input,spec.slug,spec.language),dom=new JSDOM(output);
  try{const d=dom.window.document;assert.equal(d.querySelector('link[rel=canonical]').getAttribute('href'),'https://www.perfumeregistry.com'+route);
   assert.equal(d.querySelector('[data-pilot-direct-answer]').textContent,spec.answer);
   assert.equal(d.querySelectorAll('main table').length,0);
   assert.equal(d.querySelectorAll('h1').length,1);
   fs.writeFileSync(file,output);
   if(spec.language==='es')revised.set('/guides/'+spec.slug,{html:d.querySelector('main').innerHTML,description:d.querySelector('meta[name="description"]').content,schema:{'@context':'https://schema.org','@graph':[...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>{const v=JSON.parse(n.textContent);return v['@graph']||[v];})}});
  }finally{dom.window.close();}
 }
 let changed=0;
 for(let i=0;i<256;i++){
  const file=path.join(root,'public/assets/spanish-seo',i.toString(16).padStart(2,'0')+'.json');
  const input=fs.readFileSync(file,'utf8'),records=JSON.parse(input);let dirty=false;
  for(const record of Object.values(records)){const next=revised.get(record.englishPath);if(!next)continue;Object.assign(record,next);dirty=true;changed++;}
  if(dirty)fs.writeFileSync(file,JSON.stringify(records)+'\n');
 }
 return {scope:'Five approved pilot routes, generated public projections only',pages:5,spanishLookupRecordsUpdated:changed};
}
module.exports={finalize};if(require.main===module){const pilot=finalize();const brand=require('./finalize-brand-template-rewrites.cjs').finalize();console.log(JSON.stringify({...pilot,brandTemplateRewrites:brand}));}
