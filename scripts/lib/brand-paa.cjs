'use strict';
// Catalog-only PAA-style aggregation. No Google scrape, ranking, stock inference,
// authenticity tests, scent interpretation or format-to-volume conversions.
const unitValue=require('../../assets/product-unit-value.js');
const {retailPrice}=require('../../assets/catalog-policy.js');
const key=s=>String(s||'').normalize('NFKC').replace(/[’‘]/g,"'").trim().toLowerCase();
const prohibited=/\b(?:dupes?|clones?|sillage|projection|longevity|skin chemistry|best[ -]?sellers?|smells? like|inspired by|lasts? \d+|similarity)\b/i;
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
function active(p){return p.active!==false&&p.status!=='archived';}
function indexCatalog(catalog){const map=new Map();for(const p of catalog){if(!active(p))continue;const k=key(p.brand);if(!map.has(k))map.set(k,[]);map.get(k).push(p);}return map;}
function itemsFor(hub,index){const result=new Map();for(const m of hub.matchers||[hub.name])for(const p of index.get(key(m))||[])result.set(String(p.id),p);return [...result.values()];}
function labeledFormat(p){const t=clean([p.type,p.title,p.name].join(' '));for(const [label,re]of [
 ['Extrait de Parfum',/\bextrait(?: de parfum)?\b/i],['Eau de Parfum',/\beau de parfum\b|\bedp\b/i],['Eau de Toilette',/\beau de toilette\b|\bedt\b/i],['Eau de Cologne',/\beau de cologne\b|\bedc\b/i],['Parfum',/\bparfum\b/i],['Body Mist',/\bbody mist\b|\bfragrance mist\b/i],['Perfume Oil',/\bperfume oil\b|\bconcentrated.*oil\b/i],['Perfume',/\bperfume spray\b/i],['Cologne',/\bcologne\b/i],['Body Spray',/\bbody spray\b/i],['After Shave',/\bafter.?shave\b/i],['Deodorant',/\bdeodorant\b/i]])if(re.test(t))return label;return '';}
function packaging(p){const t=clean([p.condition,p.type,p.name,p.title].join(' '));const unboxed=/\bunboxed\b|\bsin caja\b/i.test(t),tester=/\btester\b|\bprobador\b/i.test(t),boxed=!unboxed&&/\bboxed\b|\bretail box\b|\bnew in box\b/i.test(t),set=/\bgift\s*set\b|\b\d+\s*(?:piece|pc)\b/i.test(t);return {tester,unboxed,boxed,set,unknown:!clean(p.condition)&&!tester&&!unboxed&&!boxed};}
function tally(items,field){const out={};for(const p of items){const value=clean(p[field])||'Not supplied';out[value]=(out[value]||0)+1;}return Object.fromEntries(Object.entries(out).sort(([a],[b])=>a.localeCompare(b)));}
const availabilityLabels=new Map([['in_stock','inStock'],['out_of_stock','outOfStock'],['pre_order','other'],['backorder','other']]);
function stockEvidence(p){
 const stated=typeof p.in_stock==='boolean'?(p.in_stock?'inStock':'outOfStock'):null,label=availabilityLabels.get(p.availability);
 if(stated&&label&&stated!==label)return 'unknown';return stated||label||'unknown';
}
function simpleSize(p){const m=clean(p.size).match(/^(\d+(?:\.\d+)?)\s*(oz|ml)$/i);return m&&Number(m[1])>0?{value:Number(m[1]),unit:m[2].toLowerCase()}:null;}
function smallFormat(p){const v=simpleSize(p);return !!(v&&(v.unit==='oz'?v.value<=1:v.value<=30))||/\btravel\b|\bmini(?:ature)?\b|\brollerball\b|\broll[ -]?on\b/i.test([p.type,p.name,p.title].join(' '));}
function productFact(p){const price=Number(p.price)>0?retailPrice(p.price):null,value=price&&unitValue.facts(p,price);return {id:String(p.id),slug:p.slug,title:clean(p.name||p.title),type:p.type||'',size:p.size||'',condition:clean(p.condition),packaging:packaging(p),price,stock:stockEvidence(p),...(value?{perOunce:value.perOunce}:{})};}
function facts(hub,items){
 const formats=[...new Set(items.map(labeledFormat).filter(Boolean))].sort(),sizes={oz:[],ml:[]},titles=new Map(),pack={tester:0,unboxed:0,boxed:0,set:0,unknown:0};let validSizes=0;const prices=[];
 for(const p of items){const m=clean(p.size).match(/^(\d+(?:\.\d+)?)\s*(oz|ml)$/i);if(m&&Number(m[1])>0){sizes[m[2].toLowerCase()].push(Number(m[1]));validSizes++;}const title=clean(p.name||p.title);if(title&&!prohibited.test(title))titles.set(title,(titles.get(title)||0)+1);for(const [k,v]of Object.entries(packaging(p)))if(v)pack[k]++;if(Number(p.price)>0&&Number.isFinite(Number(p.price)))prices.push(retailPrice(p.price));}
 const ranges=Object.fromEntries(Object.entries(sizes).filter(([,v])=>v.length).map(([u,v])=>[u,[Math.min(...v),Math.max(...v)]]));
 const stock={inStock:0,outOfStock:0,other:0,unknown:0};for(const p of items)stock[stockEvidence(p)]++;
 const products=items.filter(p=>Number(p.price)>0&&Number.isFinite(Number(p.price))).map(productFact).sort((a,b)=>a.price-b.price||a.id.localeCompare(b.id)),inStock=products.filter(p=>p.stock==='inStock'),units=products.filter(p=>p.perOunce!==undefined).sort((a,b)=>a.perOunce-b.perOunce||a.id.localeCompare(b.id)),travel=items.filter(smallFormat),sets=items.filter(p=>packaging(p).set),sizeCounts=tally(items,'size');
 const formatCounts={};for(const p of items){const label=labeledFormat(p)||'Not supplied';formatCounts[label]=(formatCounts[label]||0)+1;}
 const eligible=inStock.filter(p=>p.perOunce!==undefined).sort((a,b)=>a.perOunce-b.perOunce||a.id.localeCompare(b.id)),free=inStock.find(p=>p.price>=50&&/parfum|toilette|cologne|perfume|extrait|gift[ -]?set/i.test(p.type));
 const bestUnitValue=eligible[0]||null,freeShippingEligible=free||null,formatCues={};for(const p of items){const labels=packaging(p);if(smallFormat(p))labels.travel=true;for(const label of ['boxed','tester','unboxed','set','travel'])if(labels[label]&&!formatCues[label]&&!prohibited.test(p.name||p.title||''))formatCues[label]=productFact(p);}
 return {formatCues,bestUnitValue,freeShippingEligible,bestUnitValueSku:bestUnitValue?.id||null,lowestInStockSku:inStock[0]?.id||null,freeShippingEligibleSku:freeShippingEligible?.id||null,stock,formatCounts,travelCount:travel.length,travelSizes:[...new Set(travel.map(p=>clean(p.size)).filter(Boolean))].sort(),sets:sets.filter(p=>!prohibited.test(p.name||p.title||'')).slice(0,2).map(productFact),sizeCounts,entry:products[0]||null,lowestInStock:inStock[0]||null,topInStock:inStock.slice(0,3),lowestUnit:units[0]||null,name:hub.name,count:items.length,categories:tally(items,'category'),genders:tally(items,'gender'),formats,formatMissing:items.filter(p=>!labeledFormat(p)).length,ranges,validSizes,sizeMissing:items.length-validSizes,examples:[...titles].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,2).map(([t])=>t),pack,price:prices.length?[Math.min(...prices),Math.max(...prices)]:null};
}
const esLabel={mens:'hombre',womens:'mujer',unisex:'unisex','gift-sets':'sets de regalo',Men:'hombre',Women:'mujer',Unisex:'unisex','Not supplied':'sin indicar','Body Mist':'bruma corporal','Perfume Oil':'aceite perfumado','Body Spray':'espray corporal','After Shave':'loción para después del afeitado',Deodorant:'desodorante',Cologne:'colonia'};
function faq(f,es=false){return require('./brand-paa-ten.cjs').candidates(f,es).map(q=>q.pair);}
function generate(hubs,catalog){
 const index=indexCatalog(catalog),en={},es={},summaries={},audit={},intents={};
 const ten=require('./brand-paa-ten.cjs'),existing=require('../data/cycle50-existing-four.json');
 for(const [slug,hub]of Object.entries(hubs)){if(slug==='mfk')continue;const items=itemsFor(hub,index),f=facts(hub,items);summaries[slug]=f;const merged=ten.preserve(existing.en[slug]||[],existing.es[slug]||[],ten.candidates(f),ten.candidates(f,true),items);require('./brand-paa-history.cjs').apply(slug,f,merged,require('../data/cycle50-historical-spanish.json'));en[slug]=merged.en;es[slug]=merged.es;audit[slug]=merged.audit;intents[slug]=merged.intents;}
 return {en,es,summaries,audit,intents};
}
module.exports={key,active,indexCatalog,itemsFor,labeledFormat,packaging,facts,faq,generate,prohibited,stockEvidence,simpleSize,smallFormat,productFact};
