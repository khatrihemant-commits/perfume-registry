'use strict';
// URL freeze: every public URL recorded at the base revision must still exist, byte for byte.
// Additions pass. Removal, rename, casing and trailing-slash drift fail. No dependencies, no network.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');

const locs=text=>[...text.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m=>m[1]);
const lines=text=>text.split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#'));
const SOURCES=[
 // [label, file, text -> list of frozen entries]
 ['EN sitemap URL','sitemap.xml',locs],
 ['ES sitemap URL','sitemap-es.xml',locs],
 ['product SKU and slug','products.json',t=>JSON.parse(t).map(p=>p.id+' /products/'+p.slug)],
 ['historical slug owner','scripts/data/product-url-history.json',t=>Object.entries(JSON.parse(t).owners).flatMap(([slug,ids])=>ids.map(id=>slug+' owned by '+id))],
 ['redirect rule','_redirects',t=>lines(t).map(l=>l.split(/\s+/).join(' '))],
 ['protected Spanish URL','deliverables/spanish-ranking-protection/protected-pages.csv',t=>lines(t).slice(1).map(l=>l.split(',')[0].replace(/^"|"$/g,''))]
];
const loose=s=>s.toLowerCase().replace(/\/(?=$| )/g,'');

// Product pages may leave a sitemap for the index-bloat policy, but the URL must still be live:
// the product slug stays in products.json (frozen below), so no 404 is created.
const PRODUCT_URL=/^https:\/\/www\.perfumeregistry\.com\/(?:products|es\/productos)\/([a-z0-9-]+)$/;
function liveProductPaths(root){
 const file=path.join(root,'products.json'),live=new Set();
 if(!fs.existsSync(file))return live;
 for(const product of JSON.parse(fs.readFileSync(file,'utf8')))
  if(product&&product.slug){live.add('https://www.perfumeregistry.com/products/'+product.slug);live.add('https://www.perfumeregistry.com/es/productos/'+product.slug);}
 return live;
}
const BASE='https://www.perfumeregistry.com';
// Retired guide routes may leave both sitemaps only when the exact 301 redirect
// to a live keeper route is present in _redirects. Unreviewed removals fail.
function retiredGuideTargets(root){
 const file=path.join(root,'scripts/data/retired-guide-routes.json'),targets=new Map();
 if(!fs.existsSync(file))return targets;
 for(const route of JSON.parse(fs.readFileSync(file,'utf8'))){
  targets.set(BASE+route.en,route.targetEn);
  targets.set(BASE+route.es,route.targetEs);
 }
 return targets;
}
function check(root,base){
 const git=args=>execFileSync('git',['-C',root,...args],{encoding:'utf8',maxBuffer:256*1024*1024,stdio:['ignore','pipe','pipe']});
 git(['rev-parse','--verify',base+'^{commit}']); // A bad base must fail, never pass silently.
 const failures=[],counts={},liveProducts=liveProductPaths(root),retired=retiredGuideTargets(root);
 const redirectFile=path.join(root,'_redirects'),redirects=fs.existsSync(redirectFile)?new Set(lines(fs.readFileSync(redirectFile,'utf8'))):new Set();
 for(const [label,file,parse]of SOURCES){
  if(!git(['ls-tree','--name-only',base,'--',file]).trim())continue; // Not present at base: nothing frozen yet.
  const before=parse(git(['show',base+':'+file]));
  const full=path.join(root,file);
  const after=new Set(fs.existsSync(full)?parse(fs.readFileSync(full,'utf8')):[]);
  const folded=new Map([...after].map(v=>[loose(v),v]));
  counts[file]={frozen:before.length,current:after.size};
  for(const value of before)if(!after.has(value)){
   const drift=folded.get(loose(value));
   if(/sitemap URL$/.test(label)&&!drift&&PRODUCT_URL.test(value)&&liveProducts.has(value)){counts[file].prunedLiveProductUrls=(counts[file].prunedLiveProductUrls||0)+1;continue;}
   const target=retired.get(value);
   if(/sitemap URL$/.test(label)&&!drift&&target&&after.has(BASE+target)&&redirects.has(value.slice(BASE.length)+' '+target+' 301')){counts[file].retiredGuideUrls=(counts[file].retiredGuideUrls||0)+1;continue;}
   failures.push(label+' missing from '+file+': '+value+(drift?' (casing or trailing-slash drift: '+drift+')':''));
  }
 }
 return {failures,counts};
}
module.exports={check,SOURCES};
if(require.main===module){
 const base=process.argv[2]||'origin/main';
 const {failures,counts}=check(path.resolve(__dirname,'..'),base);
 console.log(JSON.stringify({base,counts,failures:failures.length}));
 if(failures.length){console.error(failures.slice(0,50).join('\n'));if(failures.length>50)console.error('... and '+(failures.length-50)+' more');process.exit(1);}
}
