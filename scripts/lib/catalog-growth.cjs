'use strict';
// Build-only, conservative two/three-attribute intersections. Not a quota filler.
const seg=require('./catalog-segments.cjs'),depth=require('../../assets/pdp-depth.js'),{retailPrice}=require('../../assets/catalog-policy.js'),{signature}=require('./long-tail-expansion.cjs');
const norm=s=>String(s||'').trim().toLowerCase(),slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function grow(products,seeds,parents){
 const candidates=new Map(),rows=[],pages=[],owners=new Map(seeds.map(h=>[signature(h.items),h])),accepted=seeds.map(h=>new Set(h.items.map(p=>String(p.id))));
 const put=(key,en,es,p,brand)=>{let c=candidates.get(key);if(!c)candidates.set(key,c={key,en,es,brand,items:[]});c.items.push(p);};
 for(const p of products){const b=String(p.brand||'').trim(),c=seg.concentration(p),size=/^\d+(?:\.\d+)? oz$/i.test(p.size||'')?p.size:null,pack=depth.packaging(p,false);if(!b)continue;
  if(c)put('brand-'+slug(b)+'-'+c,b+' '+seg.display[c]+' listings',b+' '+seg.display[c]+' — fichas',p,b);
  if(size)put('brand-'+slug(b)+'-'+slug(size),b+' — '+size+' listings',b+' — fichas de '+size,p,b);
  if(['Tester','Unboxed','Gift Set'].includes(pack))put('brand-'+slug(b)+'-'+slug(pack),b+' — '+pack+' listings',b+' — '+({'Tester':'tester','Unboxed':'sin caja','Gift Set':'sets de regalo'}[pack]),p,b);
  if(c&&size)put('brand-'+slug(b)+'-'+c+'-'+slug(size),b+' '+seg.display[c]+' — '+size,b+' '+seg.display[c]+' — '+size,p,b);
 }
 for(const d of [...candidates.values()].sort((a,b)=>a.key.localeCompare(b.key))){const sig=signature(d.items),same=owners.get(sig);let state='active';
  if(d.items.length<12)state='deferred';else if(same)state='reuse';else {const ids=new Set(d.items.map(p=>String(p.id)));if(accepted.some(other=>{let n=0;for(const id of ids)if(other.has(id))n++;return n/(ids.size+other.size-n)>=0.8;}))state='near-duplicate';}
  const row={key:d.key,count:d.items.length,state};rows.push(row);if(state!=='active')continue;
  const key='scale-intent-v65-'+d.key,h={key,en:'/discover/'+key,es:'/es/descubrir/'+key,titleEn:d.en,titleEs:d.es,kind:'intent',items:d.items,intent:{basis:'verified-brand-attributes',brand:d.brand,parent:parents.get(norm(d.brand))||null}};
  pages.push(h);owners.set(sig,h);accepted.push(new Set(d.items.map(p=>String(p.id))));
 }
 for(let i=0;i<pages.length-1;i++){const h=pages[i],next=pages[i+1];if(h.intent.brand===next.intent.brand)h.intent.sibling={en:next.en,es:next.es,titleEn:next.titleEn,titleEs:next.titleEs};}
 return {pages,rows};
}
module.exports={grow};
