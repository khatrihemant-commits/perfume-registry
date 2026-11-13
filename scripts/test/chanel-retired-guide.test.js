'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createWorker}=require('../audit-route-rendering.cjs'),redirects=require('../retired-guide-redirects.json');
test('withdrawn Chanel budget guide redirects in one hop to reviewed same-language guide, including tracked GET/HEAD',async()=>{
 const mf=createWorker();try{for(const [from,to]of Object.entries(redirects)){
  for(const method of ['GET','HEAD'])for(const suffix of ['','/','?srsltid=example-google-tracking','/?srsltid=example-google-tracking']){
   const r=await mf.dispatchFetch('https://www.perfumeregistry.com'+from+suffix,{method,redirect:'manual'});assert.equal(r.status,301);assert.equal(r.headers.get('location'),'https://www.perfumeregistry.com'+to);if(method==='HEAD')assert.equal(await r.text(),'');
  }
  const dest=await mf.dispatchFetch('https://www.perfumeregistry.com'+to,{redirect:'manual'});assert.equal(dest.status,200);const html=await dest.text();assert.ok(html.includes('rel="canonical" href="https://www.perfumeregistry.com'+to+'"'));assert.ok(html.includes('<html lang="'+(from.startsWith('/es/')?'es':'en')+'"'));assert.ok(!html.includes('Guía en revisión editorial'));assert.ok(!html.includes('Guide under editorial review'));
  const source=fs.readFileSync(path.resolve(__dirname,'../../_redirects'),'utf8');assert.ok(source.includes(from+' '+to+' 301'));assert.ok(source.indexOf(from+' ')<source.indexOf('/guides/*'));
 }}finally{await mf.dispose();}
});
