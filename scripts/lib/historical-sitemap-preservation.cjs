'use strict';
// Exact snapshots from e6d83a0ff91f0b657f7aeb1d6773b2ad9fb0516a,
// immediately before roadmap pairs 61–65. The existing historical before
// hashes authenticate the snapshots and every reverse integration stage.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const base='https://www.perfumeregistry.com',parse=require('./sitemap-urlset.cjs').entries,cache=new Map();
const stages=['61-65','56-60','51-55','46-50','41-45','36-40','31-35','26-30','21-25','16-20','11-15','6-10-publication','1-5'];
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function entry(p,lang){return '<url><loc>'+base+p[lang]+'</loc>'+['en','es','x-default'].map(l=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+base+p[l==='x-default'?'en':l]+'"/>').join('')+'</url>\n';}
function remove(xml,rows,lang){for(const p of rows){const text=entry(p,lang);assert.equal(xml.split(text).length,2,'Missing or duplicate historical sitemap entry '+p[lang]);xml=xml.replace(text,'');}return xml;}
function snapshot(lang){
 assert.ok(lang==='en'||lang==='es');if(cache.has(lang))return cache.get(lang);
 const file=lang==='en'?'sitemap.xml':'sitemap-es.xml';let xml=zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'../data/historical-sitemaps/pre-roadmap-61-'+lang+'.xml.gz'))).toString('utf8');const original=xml;
 for(let i=0;i<stages.length;i++){const dir='../../deliverables/buyer-roadmap-pairs-'+stages[i];if(i)xml=remove(xml,require(dir+'/pairs.json'),lang);assert.equal(sha(xml),require(dir+'/before.json')[file],'Historical sitemap stage '+stages[i]);}
 xml=remove(xml,require('../integrate-comparison-release.cjs').rows,lang);assert.equal(sha(xml),require('../../deliverables/comparison-release/before.json')[file]);
 xml=remove(xml,require('../integrate-buyer-intent.cjs').rows,lang);assert.equal(sha(xml),require('../../deliverables/buyer-intent-next-batch/before.json')[file].sha256);
 xml=remove(xml,[require('./delivered-budget.cjs').route],lang);assert.equal(sha(xml),require('../../deliverables/delivered-budget-path/before.json')[file].sha256);
 xml=remove(xml,require('./buyer-qa.cjs').pairs(),lang);assert.equal(sha(xml),require('../../deliverables/buyer-qa-100/baseline-counts.json')[file].sha256);
 const result=parse(original);assert.equal(result.length,13865);assert.equal(new Set(result.map(e=>e.location)).size,result.length);cache.set(lang,result);return result;
}
const PRODUCT_URL=/^https:\/\/www\.perfumeregistry\.com\/(?:products|es\/productos)\/([a-z0-9-]+)$/;
function liveProductSlugs(){return new Set(require('../../products.json').map(p=>p.slug));}
function retiredRules(){
 const map=new Map();
 for(const r of require('../data/retired-guide-routes.json')){map.set(base+r.en,{from:r.en,to:r.targetEn,target:base+r.targetEn});map.set(base+r.es,{from:r.es,to:r.targetEs,target:base+r.targetEs});}
 return map;
}
function checkRetiredRetention(url,rules,locations,retired){const row=retired.get(url);if(!row)return false;assert.ok(rules.split('\n').includes(row.from+' '+row.to+' 301'),'Historical canonical redirect missing');assert.ok(locations.has(row.target),'Historical canonical redirect target missing: '+row.target);assert.ok(!locations.has(url),'Redirect alias must not be in sitemap: '+url);return true;}
function assertPreserved(current,lang,rules){
 const currentMap=new Map(current.map(e=>[e.location,e.xml]));assert.equal(currentMap.size,current.length,'Duplicate current sitemap URL');
 const retired=retiredRules(),live=liveProductSlugs();
 for(const old of snapshot(lang)){
  if(checkRetiredRetention(old.location,rules,currentMap,retired))continue;
  const product=PRODUCT_URL.exec(old.location);if(product&&live.has(product[1]))continue;
  assert.equal(currentMap.get(old.location),old.xml,'Historical sitemap entry changed or removed: '+old.location);
 }
 return currentMap;
}
function validate(root,lang,rows){
 const file=lang==='en'?'sitemap.xml':'sitemap-es.xml',xml=fs.readFileSync(path.join(root,file),'utf8'),current=parse(xml),currentMap=assertPreserved(current,lang,fs.readFileSync(path.join(root,'_redirects'),'utf8'));
 for(const row of rows){const text=entry(row,lang);assert.equal(xml.split(text).length,2,'New canonical entry and alternates must occur exactly once: '+row[lang]);}
 const deployed=parse(require('./deployed-sitemap.cjs').readLanguage(path.join(root,'public'),lang));const deployedMap=new Map(deployed.map(e=>[e.location,e.xml]));assert.equal(deployedMap.size,deployed.length,'Duplicate deployed sitemap URL');assert.deepEqual(new Set(deployedMap.keys()),new Set(currentMap.keys()),'Deployed shards must cover the source sitemap');for(const row of rows)assert.equal(deployedMap.get(base+row[lang]),currentMap.get(base+row[lang]),'New canonical alternates must survive sharding');
}
// Cycle58/61 pins hash sorted canonical URL lists, not the original XML bytes.
// The compressed URL inventories are reconstructed from the exact published
// commits and are authenticated against those existing, unchanged pins.
function assertLegacyURLs(root,cycle,lang){
 assert.ok(cycle===58||cycle===61);assert.ok(lang==='en'||lang==='es');const file=lang==='en'?'sitemap.xml':'sitemap-es.xml',pin=cycle===58?require('../cycle58-route-baseline.json')[file]:require('../cycle61-62-baseline.json').sitemaps[file];
 const data=zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'../data/historical-sitemaps/cycle'+cycle+'-'+lang+'-urls.txt.gz'))).toString('utf8'),old=data.split('\n');assert.equal(old.length,pin.count);assert.equal(new Set(old).size,old.length);assert.equal(sha(data),pin.sha256,'Historical Cycle'+cycle+' inventory hash');
 const current=parse(fs.readFileSync(path.join(root,file),'utf8'),{serialize:false}).map(e=>e.location),set=new Set(current);assert.equal(set.size,current.length,'Duplicate current canonical');
 const rules=fs.readFileSync(path.join(root,'_redirects'),'utf8'),retired=retiredRules(),live=liveProductSlugs();
 for(const url of old){if(checkRetiredRetention(url,rules,set,retired))continue;const product=PRODUCT_URL.exec(url);if(product&&live.has(product[1]))continue;if(cycle===58&&url===base+'/ai')continue;assert.ok(set.has(url),'Historical Cycle'+cycle+' canonical missing: '+url);}
}
module.exports={validate,snapshot,assertPreserved,assertLegacyURLs};
