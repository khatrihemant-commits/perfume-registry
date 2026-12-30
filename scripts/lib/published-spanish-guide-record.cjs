'use strict';
// Caller independently validates the complete standalone with the historical
// page guard first. Then validate its published record, preserving known
// source/public stage differences instead of replacing historical baselines.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{isDeepStrictEqual}=require('node:util'),{JSDOM}=require('jsdom');
function verify(after,before,generated){
 assert.deepEqual(Object.keys(after).sort(),Object.keys(generated).sort());
 const slug=after.englishPath.slice('/guides/'.length),file='guide-content-es/'+slug+'.html',source=require('./brand-template-rewrite-retention.cjs').restoreGuide(file,fs.readFileSync(path.join(__dirname,'../../public',file),'utf8')),built=new JSDOM(require('./answer-first-pilot-retention.cjs').restoreGuide(file,source)),record=new JSDOM(after.html),historic=new JSDOM(before.html);
 try{
  const d=built.window.document,a=record.window.document,b=historic.window.document,retained=d.querySelector('article').cloneNode(true);
  assert.equal(a.querySelectorAll('article').length,1);
  for(const n of [...retained.querySelectorAll('*')])if([...n.attributes].some(at=>at.name.startsWith('data-')&&!b.body.querySelector('['+at.name+']')))n.remove();
  assert.equal(a.querySelector('article').outerHTML,retained.outerHTML,'Published guide article differs from retained standalone: '+slug);
  a.querySelector('article').remove();b.querySelector('article')?.remove();assert.equal(a.body.innerHTML,b.body.innerHTML,'Published guide changed outside retained article: '+slug);
  assert.ok([d.title,generated.title,before.title].includes(after.title),'Unreviewed published guide title');
  assert.ok([d.querySelector('meta[name="description"]').content,generated.description,before.description].includes(after.description),'Unreviewed published guide description');
  for(const key of ['index','englishPath','spanishPath'])assert.equal(after[key],generated[key]);
  const graph=v=>v?.['@graph']||[v],nodes=[...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>graph(JSON.parse(n.textContent))),prior=structuredClone(before.schema);if(prior)require('../normalize-business-identity.cjs').normalizeData(prior);
  assert.deepEqual(graph(after.schema).map(n=>n?.['@type']),graph(prior).map(n=>n?.['@type']),'Published guide schema membership changed');
  for(const node of graph(after.schema))assert.ok([...nodes,...graph(generated.schema)].some(n=>isDeepStrictEqual({'@context':'https://schema.org',...n},{'@context':'https://schema.org',...node})),'Published guide schema differs: '+slug+' '+node?.['@type']);
  assert.equal(after.schema?.['@context'],generated.schema?.['@context']);assert.deepEqual(Object.keys(after.schema||{}).sort(),Object.keys(generated.schema||{}).sort());return true;
 }finally{built.window.close();record.window.close();historic.window.close();}
}
module.exports={verify};
