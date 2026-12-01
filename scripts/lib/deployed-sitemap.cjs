'use strict';
// Local tooling compatibility: resolve the actual deployed index, never treat
// shard URLs as page URLs. Keep historical EN/ES assertions language-scoped.
const fs=require('node:fs'),path=require('node:path'),base='https://www.perfumeregistry.com';
const cache=new Map();
function readLanguage(dir,language){
 dir=path.resolve(dir);const key=dir+'|'+language,stamp=fs.readdirSync(dir).filter(file=>/^sitemap(?:-[a-z0-9-]+)?\.xml$/.test(file)).sort().map(file=>{const s=fs.statSync(path.join(dir,file),{bigint:true});return file+':'+s.size+':'+s.mtimeNs+':'+s.ctimeNs;}).join('|'),prior=cache.get(key);if(prior?.stamp===stamp)return prior.xml;
 const visited=new Set(),nodes=[];
 function walk(file,depth=0){if(depth>6||visited.has(file))throw Error('Cyclic/deep sitemap index');if(!/^sitemap(?:-[a-z0-9-]+)?\.xml$/.test(file))throw Error('Unsafe sitemap filename');visited.add(file);const xml=fs.readFileSync(path.join(dir,file),'utf8');if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('DTD/entity not permitted');if(/<sitemapindex\b/.test(xml)){const locations=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);if(!locations.length)throw Error('Empty sitemap index');for(const loc of locations){const url=new URL(loc);if(url.origin!==base||url.search||url.hash||url.pathname.slice(1).includes('/'))throw Error('Unsafe sitemap index target');walk(url.pathname.slice(1),depth+1);}}else if(/<urlset\b/.test(xml)){for(const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)){const loc=m[1].match(/<loc>([^<]+)<\/loc>/)?.[1];if(!loc)throw Error('Missing sitemap URL');const spanish=/^\/es(?:\/|$)/.test(new URL(loc).pathname);if(spanish===(language==='es'))nodes.push(m[0]);}}else throw Error('Invalid sitemap XML root');}
 walk(language==='es'?'sitemap-es.xml':'sitemap.xml');
 const xml='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+nodes.join('\n')+'</urlset>';if(cache.size>=8)cache.delete(cache.keys().next().value);cache.set(key,{stamp,xml});return xml;
}
function readFile(file){const absolute=path.resolve(file),name=path.basename(absolute);if(!['sitemap.xml','sitemap-es.xml'].includes(name))throw Error('Expected language sitemap entry');return readLanguage(path.dirname(absolute),name==='sitemap-es.xml'?'es':'en');}
module.exports={readLanguage,readFile};
