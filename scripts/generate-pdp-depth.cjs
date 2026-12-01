'use strict';
// Build-only catalog work. Runtime reads one bounded shard, never the full feed.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),catalog=require('../products.json'),comparison=require('../assets/pdp-comparison.js'),unit=require('../assets/product-unit-value.js'),{retailPrice}=require('../assets/catalog-policy.js');
const context={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/config.js'),'utf8'),context);
const hubs=Object.entries(context.window.BRAND_HUBS).filter(([slug])=>slug!=='mfk'),normalize=s=>String(s||'').normalize('NFKC').replace(/[’‘]/g,"'").trim().toLowerCase(),brands=new Map();for(const [slug,hub]of hubs)for(const name of hub.matchers||[hub.name])if(!brands.has(normalize(name)))brands.set(normalize(name),slug);
const depth=require('../assets/pdp-depth.js');
function shard(slug){let h=0;for(const c of slug)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return (h%256).toString(16).padStart(2,'0');}
const packaging=depth.packaging;
function cues(p,es){const slug=brands.get(normalize(p.brand)),route=slug?({'montblanc':'mont-blanc','dolce-gabbana':'dolce-and-gabbana'}[slug]||slug):null;return depth.render(p,retailPrice(p.price),es,route?(es?'/es/marca/'+slug:'/brand/'+route):null);}
function generate(){const out=path.join(root,'public/assets/pdp-depth');fs.mkdirSync(out,{recursive:true});const shards=Array.from({length:256},()=>Object.create(null));let max=0,total=0;
for(const p of catalog){if(!/^[a-z0-9-]+$/.test(p.slug||'')||/^\d+$/.test(p.slug))throw Error('Invalid canonical PDP slug');const selection=comparison.select(p,catalog),choices={};for(const es of [false,true])choices[es?'es':'en']=cues(p,es)+comparison.render(p,[p,...selection.siblings,...selection.related],{spanish:es,price:x=>retailPrice(x.price),facts:unit.facts});const record={product:p,choices,related:selection.related};if(JSON.stringify(record).length>100000)throw Error('PDP record exceeds cap');shards[parseInt(shard(p.slug),16)][p.slug]=record;}
for(let i=0;i<256;i++){const text=JSON.stringify({version:54,records:shards[i]}),bytes=Buffer.byteLength(text);if(bytes>1500000)throw Error('PDP shard exceeds 1.5MB');max=Math.max(max,bytes);total+=bytes;fs.writeFileSync(path.join(out,i.toString(16).padStart(2,'0')+'.json'),text);}console.log(JSON.stringify({cycle:54,records:catalog.length,shards:256,maxBytes:max,totalBytes:total}));}
module.exports={shard,packaging,cues,generate};if(require.main===module)generate();
