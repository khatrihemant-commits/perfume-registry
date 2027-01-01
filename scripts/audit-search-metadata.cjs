'use strict';
// Source/template audit only. No impression, click, ranking or CTR inference.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function inventory(){
 const c={window:{},document:{getElementById(){},addEventListener(){}}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'assets/config.js'),'utf8'),c);
 const rows=[],aliases={montblanc:'mont-blanc','dolce-gabbana':'dolce-and-gabbana'};
 for(const [slug,b]of Object.entries(c.window.BRAND_HUBS)){if(slug==='mfk')continue;rows.push({kind:'brand',path:'/brand/'+(aliases[slug]||slug),title:b.metaTitle,description:b.metaDescription,heading:b.heading||b.name});}
 const cats={'mens-cologne':'mens','womens-perfume':'womens','unisex-fragrances':'unisex','gift-sets':'gift-sets'};
 for(const [slug,key]of Object.entries(cats)){const s=c.window.CATEGORY_SEO[key];rows.push({kind:'category',path:'/shop/'+slug,title:s.title,description:s.desc,heading:s.heading});}
 const guides=require('./generate-citation-guides.cjs').load(),withdrawn=require('./withdrawn-guide-manifest.json'),retired=new Set(require('./data/retired-guide-routes.json').map(r=>r.slug));
 for(const route of Object.keys(require('./spanish-route-map.json')).filter(p=>p.startsWith('/guides/'))){const slug=route.slice(8),g=guides[slug];if(withdrawn.includes(slug)||retired.has(slug))continue;rows.push({kind:'guide',path:route,title:g?.title,description:g?.metaDescription,heading:g?.title});}
 return rows;
}
function inspect(rows){
 const errors=[],warnings=[],titles=new Map(),descriptions=new Map();
 const normalize=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
 for(const row of rows){
  for(const k of ['title','description','heading'])if(!String(row[k]||'').trim())errors.push(row.path+': missing '+k);
  for(const [key,map]of [['title',titles],['description',descriptions]]){const value=normalize(row[key]);if(value){if(map.has(value))errors.push('Duplicate '+key+': '+map.get(value)+' / '+row.path);else map.set(value,row.path);}}
  if(row.title?.length>85)warnings.push(row.path+': long title; review SERP display, not an automatic ranking failure');
 }
 return {scope:'Source metadata inventory, not live HTML or CTR measurement',counts:Object.fromEntries(['brand','category','guide'].map(k=>[k,rows.filter(r=>r.kind===k).length])),errors,warnings};
}
module.exports={inventory,inspect};
if(require.main===module){const r=inspect(inventory());console.log(JSON.stringify(r,null,2));if(r.errors.length)process.exitCode=1;}
