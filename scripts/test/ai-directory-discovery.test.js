'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),url='https://www.perfumeregistry.com/catalog/page/1';
test('AI manifests advertise one existing HTML directory without implying live stock or inventing APIs',()=>{
 for(const file of ['ai-catalog.json','.well-known/ai-catalog.json','.well-known/ard.json']){
  const entries=JSON.parse(fs.readFileSync(path.join(root,file),'utf8')).entries;
  const entry=entries.filter(e=>e.url===url);
  assert.equal(entry.length,1,file);assert.equal(entry[0].type,'text/html');
  assert.match(entry[0].description,/do not establish verified live stock/);
  assert.equal(new Set(entries.map(e=>e.identifier)).size,entries.length,file);
 }
 assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,'ai-catalog.json'))),JSON.parse(fs.readFileSync(path.join(root,'.well-known/ai-catalog.json'))));
});
test('concise and generated full LLM resources retain crawlable catalog discovery with qualified availability',()=>{
 for(const file of ['llms.txt','llms-full.txt']){
  const text=fs.readFileSync(path.join(root,file),'utf8');
  assert.ok(text.includes(url),file);
  assert.match(text,/do not establish verified live stock/,file);
 }
});
