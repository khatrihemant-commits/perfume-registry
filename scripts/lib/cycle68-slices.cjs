'use strict';
// Literal catalog intersections only. Accord hypotheses without SKU-level evidence are deferred.
const fs=require('node:fs'),path=require('node:path'),seg=require('./catalog-segments.cjs'),{linkable}=require('./catalog-link-priority.cjs'),root=path.resolve(__dirname,'../..');
const norm=s=>String(s||'').trim().toLowerCase(),slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function definitions(){const defs=[],put=(key,en,es,test,parent)=>defs.push({key,en,es,test,parent});
 for(const gender of ['Men','Women','Unisex'])for(const [label,re]of [['Extrait',/\bextrait\b/i],['Elixir',/\belixir\b/i],['Intense',/\bintense\b/i]])put(slug(gender+'-'+label),gender+' — catalog '+label+' labels',({Men:'Hombre',Women:'Mujer',Unisex:'Unisex'}[gender])+' — fichas etiquetadas '+label,p=>p.gender===gender&&re.test(p.type+' '+p.name),'/discover/concentration-extrait');
 for(const brand of ['Lattafa','Afnan','Bharara','Maison Asrar','French Avenue','Rasasi','Armaf']){
  for(const [key,label,esLabel,test]of [['unisex','unisex','unisex',p=>p.gender==='Unisex'],['under-50','under $50','por menos de 50 USD',p=>seg.listingPrice(p)<50],['under-100','under $100','por menos de 100 USD',p=>seg.listingPrice(p)<100]])put(slug(brand+'-'+key),brand+' '+label,brand+' '+esLabel,p=>norm(p.brand)===norm(brand)&&test(p),'/discover/curated-arabian-houses');
 }
 for(const [key,en,es,test,parent]of [
 ['under-50','Fragrances under $50 — order shipping threshold applies','Perfumes de menos de 50 USD — envío según el total del pedido',p=>seg.listingPrice(p)<50,'/discover/curated-under-50'],
 ['under-100','Fragrances under $100','Perfumes de menos de 100 USD',p=>seg.listingPrice(p)<100,'/shop'],
 ['3-4-oz','Single bottles labeled 3.4 oz','Frascos individuales de 3.4 oz',p=>norm(p.size)==='3.4 oz'&&seg.format(p)==='full-bottle','/shop'],
 ['100-ml','Single bottles labeled 100 ml','Frascos individuales de 100 ml',p=>norm(p.size)==='100 ml'&&seg.format(p)==='full-bottle','/shop'],
 ['gift-sets','Catalog gift sets','Sets de regalo del catálogo',p=>seg.format(p)==='gift-set','/discover/curated-gift-sets']])put(key,en,es,test,parent);
 return defs;
}
function jaccard(a,b){let n=0;for(const id of a)if(b.has(id))n++;return n/(a.size+b.size-n)||0;}
function plan(catalog,seeds){const products=catalog.filter(linkable),bySlug=new Map(catalog.map(p=>[p.slug,String(p.id)])),owners=new Map();
 const add=(route,items)=>{const ids=new Set(items.map(p=>typeof p==='string'?p:String(p.id)));const prior=owners.get(route);if(prior)for(const id of ids)prior.add(id);else owners.set(route,ids);};
 // Evaluate every indexable translation-record owner, including all PDP singleton sets.
 for(let i=0;i<256;i++){const records=JSON.parse(fs.readFileSync(path.join(root,'assets/spanish-seo',i.toString(16).padStart(2,'0')+'.json')));for(const [key,r]of Object.entries(records)){if(require('./cycle78-guides.cjs').specs.some(d=>r.englishPath==='/guides/'+d.slug)||require('./cycle76-guides.cjs').specs.some(d=>r.englishPath==='/guides/'+d.slug)||require('./cycle75-guides.cjs').specs.some(d=>r.englishPath==='/guides/'+d.slug)||require('./cycle74-guides.cjs').specs.some(d=>r.englishPath==='/guides/'+d.slug)||r.englishPath?.startsWith('/discover/verified-')||!r.index||key!==r.spanishPath||require('./cycle71-guides.cjs').specs.some(d=>r.englishPath==='/guides/'+d.slug)||require('./cycle70-guides.cjs').definitions.some(d=>r.englishPath==='/guides/'+d.slug)||require('./cycle68-guides.cjs').definitions.some(d=>r.englishPath==='/guides/'+d.slug))continue;const frozen=require('../data/cycle74-frozen-guide-owners.json')[r.englishPath];if(frozen){add(r.englishPath,frozen);continue;}const ids=[];if(r.schema?.['@type']==='Product'&&r.schema.sku)ids.push(String(r.schema.sku));for(const m of (r.html||'').matchAll(/href=["']\/(?:es\/productos|products)\/([^"'#?]+)["']/g)){const id=bySlug.get(m[1]);if(id)ids.push(id);}add(r.englishPath,ids);}}
 // Include complete collection memberships, not just first-page cards.
 for(const h of seeds)add(h.en,h.items);
 for(const p of catalog)add('/products/'+p.slug,[p]);
 add('/fragrance-price-index',[]);
 const pages=[],rows=[];
 for(const d of definitions()){const items=products.filter(d.test),ids=new Set(items.map(p=>String(p.id)));let maximum=0,nearest=null;for(const [owner,set]of owners){const score=jaccard(ids,set);if(score>maximum){maximum=score;nearest=owner;}}
 const state=items.length<12?'deferred-minimum':maximum>=0.8?'reuse-existing-owner':'admitted';rows.push({key:d.key,skuCount:items.length,state,maximumJaccard:maximum,nearest,comparedOwners:owners.size});if(state!=='admitted')continue;
 const key='scale-cycle68-'+d.key,en='/discover/'+key,es='/es/descubrir/'+key,h={key,en,es,titleEn:d.en,titleEs:d.es,kind:'intent',items,intent:{basis:'literal-catalog-labels-not-performance',brand:null,parent:{en:'/discover/scale-index',es:'/es/descubrir/scale-index'}}};pages.push(h);owners.set(en,ids);
 }
 for(let i=0;i<pages.length;i++){const next=pages[(i+1)%pages.length];if(next!==pages[i])pages[i].intent.sibling={en:next.en,es:next.es,titleEn:next.titleEn,titleEs:next.titleEs};}
 for(const key of ['boozy-gourmand','milky-gourmand','refined-gourmand','vanilla-accord','winter-amber','woody-accord','clean-skin-musk','dark-floral','fresh-citrus-aquatic'])rows.push({key,state:'deferred-evidence',reason:'No verified structured SKU-level notes/accords, seasonal suitability or wear-test data; names are not scent evidence.'});
 return {pages,rows,scope:'All indexable Spanish-record canonical owners, PDP singleton memberships, and full known source collection memberships; not a market-trend or live-stock audit.',ownerCount:owners.size};
}
module.exports={definitions,jaccard,plan};
