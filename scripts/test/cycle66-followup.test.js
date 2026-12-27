'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {parse,headers,robots}=require('../audit-cycle66-followup.cjs'),base='https://www.perfumeregistry.com';
test('strict deployed XML parser validates reciprocal language URLs and rejects malformed inventories',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cycle66-xml-')),manifest=JSON.parse(fs.readFileSync('public/assets/sitemap-manifest.json'));
 try{fs.mkdirSync(path.join(dir,'assets'));for(const file of ['assets/sitemap-manifest.json','sitemap.xml','sitemap-es.xml',...manifest.shards.map(s=>s.file)])fs.copyFileSync('public/'+file,path.join(dir,file));const valid=parse(dir);assert.equal(valid.total,manifest.total);assert.deepEqual(valid.languages,Object.fromEntries(['en','es'].map(lang=>[lang,manifest.shards.filter(s=>s.language===lang).reduce((n,s)=>n+s.urls,0)])));assert.equal(valid.languages.en,valid.languages.es);
 const manifestFile=path.join(dir,'assets/sitemap-manifest.json');for(const mutate of [m=>m.shards[0].file='../escape.xml',m=>m.shards[0].urls++,m=>m.shards.push({...m.shards[0]}),m=>m.total++]){const bad=JSON.parse(JSON.stringify(manifest));mutate(bad);fs.writeFileSync(manifestFile,JSON.stringify(bad));assert.throws(()=>parse(dir));}fs.writeFileSync(manifestFile,JSON.stringify(manifest));
 const file=path.join(dir,'sitemap.xml'),xml=fs.readFileSync(file,'utf8');fs.writeFileSync(file,xml.replace('</sitemapindex>','<url><loc>'+base+'/</loc></url></sitemapindex>'));assert.throws(()=>parse(dir),/Mixed/);fs.writeFileSync(file,xml);
 const shard=path.join(dir,'sitemap-en-1.xml'),raw=fs.readFileSync(shard,'utf8');fs.writeFileSync(shard,raw.replace('<url>','<sitemap>').replace('</url>','</sitemap>'));assert.throws(()=>parse(dir),/Mixed/);fs.writeFileSync(shard,raw.replace(base+'/shop<',base+'/shop?sort=price<'));assert.throws(()=>parse(dir),/Noncanonical/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('sitemap HTTP gate rejects redirects, wrong MIME and noindex/none; robots must declare and allow children',()=>{
 headers(new Response('<urlset/>',{headers:{'content-type':'application/xml; charset=utf-8'}}),true);
 headers(new Response('<urlset/>',{headers:{'content-type':'text/xml'}}),true);
 for(const response of [new Response(null,{status:301,headers:{location:base+'/sitemap.xml'}}),new Response('',{headers:{'content-type':'text/html'}}),new Response('',{headers:{'content-type':'application/xml','x-robots-tag':'googlebot: noindex'}}),new Response('',{headers:{'content-type':'application/xml','x-robots-tag':'none'}})])assert.throws(()=>headers(response,true));
 const text='User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n',files=['sitemap.xml','sitemap-en-1.xml'];robots(text,files);assert.throws(()=>robots(text+'Disallow: /sitemap*\n',files));assert.throws(()=>robots('User-agent: *\nAllow: /',files));
});
