import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';
import { CATALOG_BRAND_HUBS, CATALOG_CATEGORY_SEO } from './assets/catalog-brand-data.mjs';
import { CATALOG_SEO_DATA } from './assets/catalog-seo-data.mjs';
// generated-spanish-title:start
/* Translate only known descriptive terms in a product's separately supplied type.
   The brand, fragrance name, numbers and units are never machine-translated. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.SpanishProductTitle=factory();})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const terms=[[/\bBody Spray\b/gi,'espray corporal'],[/\bBody Mist\b/gi,'bruma corporal'],[/\bFragrance Mist\b/gi,'bruma perfumada'],[/\bShower Gel\b/gi,'gel de ducha'],[/\bBody Lotion\b/gi,'loción corporal'],[/\bAfter Shave Balm\b/gi,'bálsamo para después del afeitado'],[/\bAfter Shave\b/gi,'loción para después del afeitado'],[/\bDeodorant Stick\b/gi,'desodorante en barra'],[/\bDeodorant Spray\b/gi,'desodorante en espray'],[/\bGift Set\b/gi,'set de regalo'],[/\bCologne Spray\b/gi,'colonia en vaporizador'],[/\bRefillable Spray\b/gi,'vaporizador recargable'],[/\bSpray\b/gi,'vaporizador'],[/\bTester\b/gi,'probador'],[/\bUnboxed\b/gi,'sin caja'],[/\bNew Packaging\b/gi,'nuevo envase']];
 function type(value){let out=String(value||'');for(const [re,replacement] of terms)out=out.replace(re,replacement);return out;}
 function title(name,productType){const n=String(name||''),t=String(productType||'').trim();if(!t||n.length<=t.length||!n.endsWith(t))return n;return n.slice(0,-t.length)+type(t);}
 return {type,title};
});
// generated-spanish-title:end
// generated-product-unit-value:start
/* Display-only comparison: supplier price rules, offers and checkout are not modified. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ProductUnitValue=factory();})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function facts(p,displayPrice){
  if(!p||typeof displayPrice!=='number'||!Number.isFinite(displayPrice)||displayPrice<=0)return null;
  const identity=[p.name,p.type,p.slug].join(' ');
  // Reject non-fragrance formats, fractional/compound sizes, bundles and multiple containers.
  if(/gift|\bset\b|\bbundle\b|\bpair\b|\d\s*[- ]?piece|refill|\bpack\b|\bduo\b|\btrio\b|\b(two|three|four|five|six)\b|\d\s*[x×+]\s*\d|lotion|balm|deodorant|soap|shower|body|after.?shave|candle|diffuser|\boil\b|cream|powder/i.test(identity))return null;
  if(!/eau\s+de\s+(parfum|toilette|cologne)|\b(parfum|extrait|edp|edt|edc|cologne)\b/i.test(p.type||''))return null;
  const match=String(p.size||'').trim().match(/^(\d+(?:\.\d+)?)\s+oz$/i);if(!match)return null;
  const ounces=Number(match[1]);if(!Number.isFinite(ounces)||ounces<=0||ounces>34)return null;
  // Size must agree with the exact supplied format suffix; no slug/name guessing.
  const typeSizes=[...String(p.type).matchAll(/(\d+(?:\.\d+)?)\s+oz\b/gi)];
  if(typeSizes.length!==1||Number(typeSizes[0][1])!==ounces||/\d\s*\/\s*\d/.test(p.type))return null;
  return {size:String(p.size).trim(),ounces,price:displayPrice,perOunce:displayPrice/ounces};
 }
 function property(p,price,language='en'){const f=facts(p,price);return f?{'@type':'PropertyValue',name:language==='es'?'Precio por onza indicada':'Price per listed ounce',value:Number(f.perOunce.toFixed(2)),unitText:'USD/catalog oz',description:language==='es'?'Precio del artículo dividido por las onzas indicadas; no es una conversión a mL.':'Item price divided by listed ounces; not an mL conversion.'}:null;}
 function html(p,price,language='en'){
  const f=facts(p,price);if(!f)return '';const es=language==='es';
  return '<aside id="pdUnitValue" data-no-translation aria-label="'+(es?'Comparación por tamaño':'Size-based value comparison')+'" style="font-size:14px;line-height:1.6;margin:12px 0;padding:12px;border:1px solid #dedbd5;border-radius:8px;overflow-wrap:anywhere"><dl style="margin:0"><dt>'+(es?'Precio por onza indicada':'Price per listed ounce')+'</dt><dd style="margin:0;font-weight:600">USD '+f.perOunce.toFixed(2)+' / '+(es?'oz indicada':'listed oz')+'</dd><dt>'+(es?'Cálculo para esta ficha':'Calculation for this listing')+'</dt><dd style="margin:0">USD '+f.price.toFixed(2)+' ÷ '+esc(f.size)+'</dd></dl><p style="margin:8px 0">'+(es?'Compara solo la misma fragancia, concentración y condición. No incluye envío ni impuestos aplicables; no prueba ahorro frente a otra tienda. La unidad del catálogo es «oz»: no inferimos mL ni si se refiere a volumen o peso.':'Compare only the same fragrance, concentration and condition. Excludes shipping and applicable tax; not evidence of savings against another store. The catalog unit is “oz”: we do not infer mL or whether it denotes volume or weight.')+'</p><a href="'+(es?'/es/indice-precios-perfumes':'/fragrance-price-index')+'">'+(es?'Método del índice del catálogo':'Catalog index methodology')+'</a></aside>';
 }
 function compact(p,price,language='en'){const f=facts(p,price);return f?'<p class="card-unit-value" data-no-translation><a href="#card-unit-methodology" aria-label="'+(language==='es'?'Precio por onza indicada':'Price per listed ounce')+'">USD '+f.perOunce.toFixed(2)+' / '+(language==='es'?'oz indicada':'listed oz')+'</a></p>':'';}
 function methodology(language='en'){return '<aside id="card-unit-methodology" data-no-translation><h2>'+(language==='es'?'Método de comparación por tamaño':'Size comparison methodology')+'</h2><p>'+(language==='es'?'Precio del artículo dividido por las oz indicadas, solo para frascos de fragancia individuales elegibles. Compara la misma edición, concentración y condición. Excluye envío e impuestos; no demuestra ahorro ni rendimiento. No convertimos a mL ni inferimos volumen o peso.':'Item price divided by listed oz, only for eligible single fragrance bottles. Compare the same edition, concentration and condition. Excludes shipping and tax; not evidence of savings or performance. No mL conversion or volume/weight inference.')+'</p></aside>';}
 return {facts,property,html,compact,methodology};
});
// generated-product-unit-value:end
import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';
// ================================================================
// PERFUMEREGISTRY — Edge SEO Pre-Renderer + IndexNow + ASSETS Routing
// ================================================================

const SITE_URL = 'https://www.perfumeregistry.com';
// generated-seo-presentation:start
const SEO_PRESENTATION=(function createSeoPresentation(data={}){
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function budget(text,max){text=String(text||'').replace(/\s+/g,' ').trim();if(text.length<=max)return text;const part=text.slice(0,max+1);return part.slice(0,part.lastIndexOf(' ')>max/2?part.lastIndexOf(' '):max).replace(/[,:;|—– -]+$/,'');}
 function compact(text){return String(text||'').replace(/\s*\|\s*Perfume\s*Registry\s*$/i,'').replace(/Eau de Parfum/gi,'EDP').replace(/Eau de Toilette/gi,'EDT').replace(/Eau de Cologne/gi,'EDC').replace(/Questions (?:and|&) (?:Buying|Shopping) Guide/gi,'Buying Guide').replace(/Authentic Outlet Prices/gi,'Outlet Prices').replace(/\s+/g,' ').trim();}
 function metadata(title,description){return {title:budget(compact(title),60),description:budget(description,155)};}
 function packaging(p,es=false){const value=[p.condition,p.name,p.title,p.type].filter(Boolean).join(' ');return /\btester\b|\bprobador\b/i.test(value)?'Tester':/\bunboxed\b|\bsin caja\b/i.test(value)?(es?'Sin caja':'Unboxed'):/\bgift set\b/i.test(value)?(es?'Set de regalo':'Gift set'):'';}
 function merchantProperties(p,es=false){const result=[];for(const [name,value]of [[es?'Tamaño indicado':'Listed size',p.size],[es?'Presentación indicada':'Labeled format',p.type],[es?'Embalaje indicado':'Labeled packaging',packaging(p,es)]])if(typeof value==='string'&&value.trim())result.push({'@type':'PropertyValue',name,value:value.trim()});return result;}
 function collectionMeta(name,es=false){return metadata(name+(es?' | Tamaños y presentaciones':' | Sizes & Formats'),es?'Compara '+name+' por concentración, tamaño y embalaje indicados. Consulta el precio y la disponibilidad de cada ficha antes de pedir.':'Compare '+name+' by labeled concentration, size and packaging. Check each listing for current price and catalog availability before ordering.');}
 function brandMeta(name,es=false){const short=budget(name,35),lines=/^armaf$/i.test(name)?' Club de Nuit & Odyssey.':'';return metadata(es?'Fragancias auténticas '+short+' | Perfumes':'Authentic '+short+' Fragrances | Perfumes',es?'Fragancias auténticas '+short+'. Compara concentraciones. Envío gratis en EE. UU. desde $50; devoluciones sin abrir en 30 días.':'Authentic '+short+' fragrances.'+lines+' Compare concentrations. Free US shipping $50+; 30-day unopened returns.');}
 const collectionIndexes=new Map();
 function collectionLinks(selected,es=false){const ids=new Set(selected.map(p=>String(p.id)));return (data.collections||[]).filter(h=>{let members=collectionIndexes.get(h.en);if(!members){members=new Set(h.ids);collectionIndexes.set(h.en,members);}return [...ids].some(id=>members.has(id));}).map(h=>({href:es?h.es:h.en,label:es?h.titleEs:h.titleEn}));}
 function collectionNav(selected,es=false){const links=collectionLinks(selected,es);return links.length?'<nav data-high-intent-collections aria-label="'+(es?'Colecciones de estas fichas':'Collections containing these listings')+'"><h2>'+(es?'Comprar por concentración y precio':'Shop by labeled concentration and price')+'</h2><ul>'+links.map(x=>'<li><a href="'+esc(x.href)+'">'+esc(x.label)+'</a></li>').join('')+'</ul></nav>':'';}
 function brandMatch(label,hub){const normalize=x=>String(x||'').normalize('NFKC').replace(/[’‘]/g,"'").trim().toLowerCase();return (hub.matchers||[hub.name]).some(x=>normalize(x)===normalize(label));}
 function brandCards(items,es,price,unit,availability){return '<ul class="catalog-discovery__products" data-brand-shopping-grid style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;list-style:none;padding:0">'+items.map(p=>{const amount=price(p),value=unit(p,amount),status=availability(p,es);return '<li data-brand-product="'+esc(p.id)+'"><a href="'+(es?'/es/productos/':'/products/')+esc(p.slug)+'">'+(p.image&&!/noimage|placeholder/i.test(p.image)?'<img src="'+esc(p.image)+'" alt="'+esc(p.displayName||p.name)+'" width="180" height="180" loading="lazy" style="width:100%;height:150px;object-fit:contain">':'')+'<span style="display:block">'+esc(p.displayName||p.name)+'</span></a><p>'+esc(p.displayType||p.type||'')+' · '+esc(p.size||'')+'</p><strong>USD '+amount.toFixed(2)+'</strong>'+(value?'<p>'+value.perOunce.toFixed(2)+' USD / '+(es?'oz indicada':'listed oz')+'</p>':'')+'<p data-brand-gender>'+esc((es?'Género indicado: ':'Listed gender: ')+(p.gender||(es?'No indicado':'Not supplied')))+'</p><p data-brand-condition>'+esc((es?'Condición/embalaje: ':'Condition/packaging: ')+(p.condition||packaging(p,es)||(es?'No indicado; consulta la ficha.':'Not supplied; check listing.')))+'</p><p>'+esc(status.text)+'</p></li>';}).join('')+'</ul>';}
 function brandResources(items,es=false){const categories={mens:['mens-cologne',"Men’s cologne"],womens:['womens-perfume',"Women’s perfume"],unisex:['unisex-fragrances','Unisex fragrances'],'gift-sets':['gift-sets','Fragrance gift sets']};const paths=[...new Set(items.map(p=>p.category))].filter(k=>categories[k]).map(k=>({path:'/shop/'+categories[k][0],label:es?({mens:'Colonias para hombre',womens:'Perfumes para mujer',unisex:'Fragancias unisex','gift-sets':'Sets de regalo'})[k]:categories[k][1]}));paths.push({path:'/guides/edt-vs-edp-vs-parfum',label:es?'Comparar etiquetas EDT, EDP y Parfum':'Compare EDT, EDP and Parfum labels'});return '<nav data-brand-resources aria-label="'+(es?'Categorías y guías':'Categories and guides')+'">'+paths.map(x=>'<p><a href="'+esc(es?(data.routes||{})[x.path]||x.path:x.path)+'">'+esc(x.label)+'</a></p>').join('')+'</nav>';}
 function productMeta(p,spanish=false){
  const id=String(p.id||''),size=budget(String(p.size||'').trim(),18);
  const rawFormat=compact(p.type||'').replace(/\bSpray\b/gi,'').trim();
  const format=(rawFormat.match(/\b(?:EDP|EDT|EDC|Parfum|Extrait)\b/i)||[])[0]||'';
  let name=compact(p.name||p.brand||'Fragrance');
  const brand=String(p.brand||'').trim();if(brand&&!name.toLowerCase().startsWith(brand.toLowerCase())&&!name.toLowerCase().endsWith(' by '+brand.toLowerCase()))name=brand+' '+name;
  for(const part of [format,size].filter(Boolean))name=name.replace(new RegExp(part.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'ig'),' ').replace(/\s+/g,' ').trim();
 const suffix=' · '+[format,size,id].filter(Boolean).join(' ');
 const title=budget(name.replace(/\b\d{6,}\b/g,' ').replace(/\s+/g,' ').trim(),Math.max(12,60-suffix.length))+suffix;
  const ending=' SKU '+id+'.';
  const facts=[size,format,packaging(p,spanish)].filter(Boolean).join(' · ');
  const copy=(spanish?'Compra ':'Shop ')+budget(compact(p.name||p.brand),65)+(facts?' · '+facts:'')+(spanish?'. Consulta precio y disponibilidad en la ficha.':'. Check current listing price and availability.');
  return {title,description:budget(copy,155-ending.length)+ending};
 }
 function identifiers(p){
  const result={};const sku=String(p.id??'').trim(),mpn=String(p.mpn??'').trim();if(sku&&sku.length<=50)result.sku=sku;if(mpn&&mpn.length<=70)result.mpn=mpn;
  for(const field of ['gtin','gtin8','gtin12','gtin13','gtin14']){const value=String(p[field]??'').trim();if(/^0+$/.test(value)||!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(value)||field!=='gtin'&&Number(field.slice(4))!==value.length)continue;let sum=0;for(let i=value.length-2,weight=3;i>=0;i--,weight=4-weight)sum+=Number(value[i])*weight;if((10-sum%10)%10===Number(value.at(-1)))result['gtin'+value.length]=value;}
  return result;
 }
 function imageAlt(p){let alt=String(p.name||p.brand||'Fragrance').trim();for(const key of ['brand','type','size']){const value=String(p[key]||'').trim();if(value&&!alt.toLowerCase().includes(value.toLowerCase()))alt=key==='brand'?value+' '+alt:alt+' · '+value;}return alt;}
 function brandIndex(hub,items,spanish=false){const priority=['Dior','Chanel','Creed'].includes(hub.name);if(!hub.catalogContext&&!priority)return '';const es=spanish;return '<section data-brand-catalog-index><h2>'+esc((es?'Índice actual de ':'Current catalog index: ')+hub.name)+'</h2><p>'+esc((es?hub.catalogContextEs:hub.catalogContext)||(es?'Compara la presentación y el tamaño de cada ficha; no son pruebas de uso ni una clasificación.':'Compare the format and size of each listing; these are not wear tests or a ranking.'))+'</p><p>'+esc(es?'Fichas actuales, no una lista histórica de lanzamientos.':'Current listings, not a historical release list.')+'</p><div style="overflow:auto"><table><caption>'+esc((es?'Fichas actuales de ':'Current listings: ')+hub.name)+'</caption><thead><tr>'+[es?'Ficha':'Listing',es?'Formato':'Format',es?'Tamaño':'Size','SKU'].map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+items.map(p=>'<tr><td><a href="'+(es?'/es/productos/':'/products/')+esc(p.slug)+'">'+esc(p.name)+'</a></td><td>'+esc(p.type||'')+'</td><td>'+esc(p.size||'')+'</td><td>'+esc(p.id)+'</td></tr>').join('')+'</tbody></table></div></section>';}
 function breadcrumbNav(schema){return '<nav aria-label="Breadcrumb">'+schema.itemListElement.map((x,i)=>i===schema.itemListElement.length-1?'<span>'+esc(x.name)+'</span>':'<a href="'+esc(new URL(x.item).pathname)+'">'+esc(x.name)+'</a>').join(' / ')+'</nav>';}
 function links(p){
  const brand=(data.brands||[]).find(b=>b.names.includes(String(p.brand||'').toLowerCase()));
  const direct=(data.bySku||{})[String(p.id)]||[];
  const paths=[...(brand?[{href:brand.path,label:p.brand+' fragrances'}]:[]),...direct.slice(0,3),...(brand?brand.guides.slice(0,2):[])];
  if(!paths.some(x=>x.href.startsWith('/guides/')))paths.push({href:'/guides/edt-vs-edp-vs-parfum',label:'Compare EDT, EDP and Parfum labels'});
  const category={mens:'mens-cologne',womens:'womens-perfume',unisex:'unisex-fragrances','gift-sets':'gift-sets'}[p.category];
  if(category)paths.push({href:'/shop/'+category,label:({mens:"Compare men's cologne listings",womens:"Compare women's perfume listings",unisex:'Compare unisex fragrance listings','gift-sets':'Compare fragrance gift sets'})[p.category]});
  paths.push(...collectionLinks([p]));
  return [...new Map(paths.map(x=>[x.href,x])).values()].slice(0,9);
 }
 function nav(p,spanish=false){const local=x=>spanish?(data.routes||{})[x.split('#')[0]]+(x.includes('#')?'#'+x.split('#')[1]:''):x;
  return '<nav data-product-discovery aria-label="'+(spanish?'Explorar fragancias':'Related fragrance discovery')+'"><h2>'+(spanish?'Explorar y comparar':'Explore and compare')+'</h2><ul>'+links(p).filter(x=>!spanish||(data.routes||{})[x.href.split('#')[0]]).map(x=>'<li><a href="'+esc(local(x.href))+'">'+esc(spanish?(x.href.startsWith('/brand/')?'Fragancias '+p.brand:x.href.startsWith('/guides/')?'Guía: '+((data.spanishTitles||{})[x.href]||'comparar fragancias'):x.href.startsWith('/discover/')?((data.collections||[]).find(h=>h.en===x.href)?.titleEs||'Comparar fichas del catálogo'):'Comparar fragancias de la categoría'):x.label)+'</a></li>').join('')+'</ul></nav>';
 }
 return {brandMatch,brandCards,brandResources,packaging,merchantProperties,collectionMeta,brandMeta,collectionLinks,collectionNav,breadcrumbNav,budget,compact,metadata,productMeta,identifiers,imageAlt,brandIndex,links,nav};
})(CATALOG_SEO_DATA);
// generated-seo-presentation:end
const legacyGuideTargets={
      '/guides/top-office-fragrances':'/guides/best-beginner-fragrances-for-men',
      '/guides/difference-between-edt-edp-parfum':'/guides/edt-vs-edp-vs-parfum',
      '/es/guias/diferencias-entre-edt-edp-y-parfum':'/es/guias/edt-frente-a-edp-vs-parfum',
      '/guides/calvin-klein-vs-hugo-boss':'/guides/hugo-boss-vs-calvin-klein',
      '/es/guias/calvin-klein-frente-a-hugo-boss':'/es/guias/hugo-boss-frente-a-calvin-klein',
      '/guides/yves-saint-laurent-vs-dior':'/guides/dior-vs-yves-saint-laurent',
      '/es/guias/yves-saint-laurent-frente-a-dior':'/es/guias/dior-frente-a-yves-saint-laurent',
      '/guides/creed-vs-tom-ford':'/guides/tom-ford-vs-creed',
      '/es/guias/creed-frente-a-tom-ford':'/es/guias/tom-ford-frente-a-creed',
      '/guides/burberry-vs-giorgio-armani':'/guides/giorgio-armani-vs-burberry',
      '/es/guias/burberry-frente-a-giorgio-armani':'/es/guias/giorgio-armani-frente-a-burberry',
      '/guides/chanel-vs-dior':'/guides/dior-vs-chanel',
      '/es/guias/chanel-frente-a-dior':'/es/guias/dior-frente-a-chanel',
      '/guides/sauvage-vs-bleu-de-chanel':'/guides/bleu-de-chanel-vs-dior-sauvage',
      '/es/guias/sauvage-frente-a-bleu-de-chanel':'/es/guias/bleu-de-chanel-frente-a-dior-sauvage',
      '/guides/how-to-make-cologne-project-longer':'/guides/how-to-make-perfume-last-longer',
      '/es/guias/como-hacer-que-la-colonia-dure-mas':'/es/guias/como-hacer-que-el-perfume-dure-mas',
      '/guides/luxury-perfumes-under-50':'/guides/perfume-vs-cologne',
      '/guides/best-summer-colognes':'/guides/top-10-long-lasting-summer-colognes-men',
      '/es/guides/best-summer-colognes':'/es/guias/10-colonias-duraderas-de-verano-para-hombre',
      '/es/guias/best-summer-colognes':'/es/guias/10-colonias-duraderas-de-verano-para-hombre'
    };

const PRODUCTS_JSON_PATH = '/products.json';

// --- CATALOG CACHE ---
let catalogCache = { data: null, timestamp: 0 };
const CATALOG_CACHE_TTL = 300000;
let catalogLoadPromise = null;

// Index only the immutable asset snapshot already held by the catalog cache.
// Weak keys permit old snapshots to be collected after a TTL refresh. Preserve
// Array.find's first-match behavior if upstream ever supplies duplicate keys.
const catalogIndexes = new WeakMap();
function getCatalogIndexes(catalog) {
  let index = catalogIndexes.get(catalog);
  if (!index) {
    index = { byId: new Map(), bySlug: new Map(), byBrand: new Map(), byHub: new WeakMap(), position: new WeakMap() };
    for (const [position,product] of catalog.entries()) {
      index.position.set(product,position);
      const brandKey=String(product.brand||'').normalize('NFKC').replace(/[’‘]/g,"'").trim().toLowerCase();
      if(product.active!==false&&product.status!=='archived'){if(!index.byBrand.has(brandKey))index.byBrand.set(brandKey,[]);index.byBrand.get(brandKey).push(product);}
      const id = String(product.id);
      if (!index.byId.has(id)) index.byId.set(id, product);
      if (!index.bySlug.has(product.slug)) index.bySlug.set(product.slug, product);
    }
    catalogIndexes.set(catalog, index);
  }
  return index;
}

// Per-catalog-snapshot brand index; O(1) after a hub's first bounded matcher lookup.
function getBrandCatalogItems(catalog,hub){
 const index=getCatalogIndexes(catalog);let items=index.byHub.get(hub);if(items)return items;
 const found=new Map();for(const m of hub.matchers||[hub.name]){const key=String(m||'').normalize('NFKC').replace(/[’‘]/g,"'").trim().toLowerCase();for(const p of index.byBrand.get(key)||[])found.set(String(p.id),p);}
 items=[...found.values()].sort((a,b)=>index.position.get(a)-index.position.get(b));index.byHub.set(hub,items);return items;
}

// Cycle54 canonical PDP presentation: two bounded shard cache entries, no catalog scan.
const pdpDepthCache=new Map();
function pdpDepthShard(slug){let h=0;for(const c of slug)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return (h%256).toString(16).padStart(2,'0');}
async function getPreparedPdp(env,request){
 const match=new URL(request.url).pathname.match(/^\/(?:products|es\/productos)\/([a-z0-9-]+)\/?$/);
 if(!match||/^\d+$/.test(match[1])||!['GET','HEAD'].includes(request.method))return null;
 const key=pdpDepthShard(match[1]);let records=pdpDepthCache.get(key);
 if(!records){try{const response=await env.ASSETS.fetch(new Request(new URL('/assets/pdp-depth/'+key+'.json',request.url)));if(!response.ok)return {catalog:null};const text=await response.text();if(text.length>1500000)return {catalog:null};const data=JSON.parse(text);if(data.version!==54||!data.records||Object.keys(data.records).length>256)return {catalog:null};records=data.records;if(pdpDepthCache.size>=2)pdpDepthCache.delete(pdpDepthCache.keys().next().value);pdpDepthCache.set(key,records);}catch(_){return {catalog:null};}}
 const record=Object.prototype.hasOwnProperty.call(records,match[1])?records[match[1]]:null;if(!record)return null;
 if(!record.product||record.product.slug!==match[1]||typeof record.choices?.en!=='string'||typeof record.choices?.es!=='string'||!Array.isArray(record.related)||record.related.length>4)return {catalog:null};
 const catalog=[record.product];Object.defineProperty(catalog,'preparedPdp',{value:record});return {catalog};
}

async function getCachedCatalog(env, request) {
  const prepared=await getPreparedPdp(env,request);if(prepared)return prepared.catalog;
  const now = Date.now();
  if (catalogCache.data && now - catalogCache.timestamp < CATALOG_CACHE_TTL) {
    return catalogCache.data;
  }
  // Coalesce cold/expired-cache requests within this isolate during a crawl.
  // Never serve stale catalog data or turn a real dependency failure into a 200.
  if (catalogLoadPromise) return catalogLoadPromise;
  catalogLoadPromise = (async () => {
    try {
      const url = new URL(PRODUCTS_JSON_PATH, request.url);
      const res = await env.ASSETS.fetch(new Request(url.toString(), { method: 'GET' }));
      if (!res.ok) { console.warn('catalog_unavailable', {reason:'asset_status',status:res.status}); return null; }
      const catalog = await res.json();
      if (!Array.isArray(catalog)) { console.warn('catalog_unavailable', {reason:'invalid_shape'}); return null; }
      catalogCache = { data: catalog, timestamp: Date.now() };
      return catalog;
    } catch (_) {
      console.warn('catalog_unavailable', {reason:'fetch_or_parse_failed'});
      return null;
    }
  })();
  try { return await catalogLoadPromise; }
  finally { catalogLoadPromise = null; }
}

// Reviewed historical identity only. Never add this record to purchasable inventory.
const BAD_HOMME_ARCHIVE = {
  id: '562425',
  slug: 'maison-alhambra-b-a-d-homme-eau-de-parfum-spray-3-4-oz',
  alias: 'maison-alhambra-b-a-d-homme-by-maison-alhambra-3-4-oz'
};
function unavailableBadHommePage(request, spanish) {
  const prefix=spanish?'/es/productos/':'/products/';
  const canonical=SITE_URL+prefix+BAD_HOMME_ARCHIVE.slug;
  const name='Maison Alhambra B.A.D Homme Eau de Parfum 3.4 oz';
  const title=spanish?'Producto no disponible':'Product unavailable';
  const description=spanish
    ? 'Este producto no está disponible en nuestro catálogo actual. Esta página conserva la referencia histórica del producto; no confirma que el fabricante lo haya descontinuado. No se puede comprar aquí y no tenemos una fecha confirmada de reposición.'
    : 'This product is not available in our current catalog. This page preserves its historical identity; it does not establish that the manufacturer has discontinued it. It cannot be purchased here, and we have no confirmed restock date.';
  const schema={'@context':'https://schema.org','@type':'Product','@id':canonical+'#product',url:canonical,name,sku:BAD_HOMME_ARCHIVE.id,brand:{'@type':'Brand',name:'Maison Alhambra'},description};
  const html=`<!doctype html><html lang="${spanish?'es':'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name} | ${title} | PerfumeRegistry</title><meta name="description" content="${escapeHtml(description)}"><link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="en" href="${SITE_URL}/products/${BAD_HOMME_ARCHIVE.slug}"><link rel="alternate" hreflang="es" href="${SITE_URL}/es/productos/${BAD_HOMME_ARCHIVE.slug}"><link rel="alternate" hreflang="x-default" href="${SITE_URL}/products/${BAD_HOMME_ARCHIVE.slug}"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\u003c')}</script><style>body{margin:0;background:#faf9f6;color:#222;font:18px/1.65 system-ui,sans-serif}header,main,footer{max-width:760px;margin:auto;padding:24px}main{min-height:50vh}h1{line-height:1.2}a{color:#283c2a}nav{display:flex;gap:24px;flex-wrap:wrap}.status{font-weight:700}</style></head><body><header><nav><a href="${spanish?'/es/':'/'}">PerfumeRegistry</a><a href="${SITE_URL}${spanish?'/products/':'/es/productos/'}${BAD_HOMME_ARCHIVE.slug}" lang="${spanish?'en':'es'}">${spanish?'English':'Español'}</a></nav></header><main><p>${spanish?'Referencia histórica del producto':'Historical product reference'}</p><h1>${name}</h1><p class="status">${title}</p><p>${description}</p><dl><dt>${spanish?'Marca':'Brand'}</dt><dd>Maison Alhambra</dd><dt>SKU</dt><dd>562425</dd><dt>${spanish?'Presentación histórica':'Historical format'}</dt><dd>Eau de Parfum, 3.4 oz</dd></dl><p><a href="${spanish?'/es/':'/'}">${spanish?'Explorar PerfumeRegistry':'Browse PerfumeRegistry'}</a></p></main><footer>PerfumeRegistry</footer></body></html>`;
  return new Response(request.method==='HEAD'?null:html,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':spanish?'es':'en','Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
}

// Exact retired URLs mapped to verified supplier IDs, never fuzzy name matches.
// Resolve against the current catalog so later title changes cannot create chains.
async function handleRetiredProductURL(request,env,path) {
  if(!['GET','HEAD'].includes(request.method))return null;
  // Retired language duplicates resolve only by verified active catalog identity.
  // Never redirect an unknown SKU to a category, archive or guessed fragrance.
  const retiredLanguage=path.match(/^\/(?:de|fr)\/products\/([a-z0-9-]+)\/?$/i);
  if(retiredLanguage){
    const token=retiredLanguage[1].toLowerCase(),catalog=await getCachedCatalog(env,request);
    if(!catalog)return publicPageError(request,503);
    const index=getCatalogIndexes(catalog);
    let product=/^\d+$/.test(token)?index.byId.get(token):index.bySlug.get(token);
    if(!product){
      let data;
      try{
        const asset=await env.ASSETS.fetch(new Request(new URL('/assets/product-url-aliases.json',request.url)));
        if(!asset.ok)return publicPageError(request,503);
        const text=await asset.text();if(text.length>2000000)return publicPageError(request,503);
        data=JSON.parse(text);
        if(data.version!==1||!data.aliases||typeof data.aliases!=='object'||Array.isArray(data.aliases))return publicPageError(request,503);
      }catch(_){return publicPageError(request,503);}
      const id=Object.hasOwn(data.aliases,token)?data.aliases[token]:null;
      if(id)product=index.byId.get(String(id));
    }
    if(!product)return publicPageError(request,404);
    if(!/^[a-z0-9-]+$/.test(product.slug||'')||/^\d+$/.test(product.slug))return publicPageError(request,503);
    return new Response(null,{status:301,headers:{Location:SITE_URL+'/products/'+product.slug,'Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
  }
  const url=new URL(request.url),legacy=path.match(/^\/(es\/)?products?\.html\/?$/i),match=path.match(/^\/(products|es\/productos|es\/products)\/([^/]+)\/?$/i);
  if(!match&&!legacy){
    // Only registered historical public-route variants; never normalize APIs,
    // checkout, auth or arbitrary unknown paths into indexable storefronts.
    const normalized=path.toLowerCase().replace(/\/+$/,'')||'/';
    if(path!==normalized&&/^\/(?:brand|shop|discover|guides|es)(?:\/|$)/i.test(path))try{
      const asset=await env.ASSETS.fetch(new Request(new URL('/assets/historical-public-routes.json',request.url)));
      if(asset.ok){const routes=await asset.json(),target=Object.hasOwn(routes,normalized)?routes[normalized]:null;if(typeof target==='string'&&target.startsWith('/')&&!target.startsWith('//'))return new Response(null,{status:301,headers:{Location:SITE_URL+target+url.search,'Cache-Control':'no-store'}});}
    }catch(_){}
    return null;
  }
  const spanish=legacy?!!legacy[1]:match[1].toLowerCase()!=='products',prefix=spanish?'/es/productos/':'/products/';
  const token=legacy?url.searchParams.get('id'):match[2].toLowerCase();
  if(!token||!/^[a-z0-9-]+$/.test(token))return null;
  const catalog=await getCachedCatalog(env,request);if(!catalog)return publicPageError(request,503);
  const index=getCatalogIndexes(catalog),numeric=/^\d+$/.test(token);
  const redirect=target=>new Response(null,{status:301,headers:{Location:SITE_URL+prefix+target,'Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
  const product=numeric?index.byId.get(token):index.bySlug.get(token);
  if(product){
    if(!/^[a-z0-9-]+$/.test(product.slug||'')||/^\d+$/.test(product.slug))return publicPageError(request,503);
    if(numeric){const response=redirect(product.slug);if(!legacy)response.headers.set('Location',response.headers.get('Location')+url.search);return response;}
    if(path!==prefix+product.slug){const response=redirect(product.slug);response.headers.set('Location',response.headers.get('Location')+url.search);return response;}
    return null;
  }
  // Keep the separately reviewed B.A.D. Homme archive identity and content.
  if(!index.byId.has(BAD_HOMME_ARCHIVE.id)&&[BAD_HOMME_ARCHIVE.slug,BAD_HOMME_ARCHIVE.alias].includes(token)){
    const canonical=SITE_URL+prefix+BAD_HOMME_ARCHIVE.slug;
    if(url.origin+path!==canonical)return redirect(BAD_HOMME_ARCHIVE.slug);
    return unavailableBadHommePage(request,spanish);
  }
  let data=handleRetiredProductURL.registry;
  if(!data||Date.now()>=handleRetiredProductURL.registryExpires)try{
    const response=await env.ASSETS.fetch(new Request(new URL('/assets/product-url-aliases.json',request.url)));
    if(!response.ok)return publicPageError(request,503);
    const text=await response.text();if(text.length>2000000)return publicPageError(request,503);
    data=JSON.parse(text);if(data.version!==1||!data.aliases||typeof data.aliases!=='object')return publicPageError(request,503);
    handleRetiredProductURL.registry=data;handleRetiredProductURL.registryExpires=Date.now()+300000;
  }catch(_){return publicPageError(request,503);}
  const own=(map,key)=>map&&Object.hasOwn(map,key)?map[key]:null;
  const archiveId=token.match(/^archived-sku-(\d+)$/)?.[1],aliasId=own(data.aliases,token),id=numeric?token:archiveId||aliasId;
  if(id){const current=index.byId.get(id);if(current){if(!/^[a-z0-9-]+$/.test(current.slug||'')||/^\d+$/.test(current.slug))return publicPageError(request,503);return redirect(current.slug);}}
  const archive=id&&own(data.archives,id),ambiguous=own(data.ambiguous,token);
  if(archive&&(!/^\d+$/.test(String(id))||archive!=='archived-sku-'+id))return publicPageError(request,503);
  if(!archive&&!ambiguous)return numeric||aliasId?publicPageError(request,404):null;
  const canonicalPath=prefix+(archive||token);
  if(archive&&(legacy||path!==canonicalPath))return redirect(archive);
  if(ambiguous&&path!==canonicalPath)return redirect(token);
  const title=archive?(spanish?'Referencia archivada SKU ':'Archived reference SKU ')+id:(spanish?'Ayuda para una referencia histórica':'Historical reference assistance');
  const text=archive?(spanish?'Este SKU es una referencia histórica y no forma parte del catálogo activo. Archivado / no disponible. No hay existencias verificadas, precio vigente ni opción de compra en esta página.':'This SKU is a historical reference, not part of the active catalog. Archived / unavailable. This page provides no verified stock, current price or purchase option.'):(spanish?'Esta dirección histórica tiene varias identidades registradas. No asignamos un producto de sustitución. Consulta el catálogo para identificar la referencia exacta.':'This historical address has multiple recorded identities. We do not assign a replacement product. Consult the catalog to identify the exact reference.');
  const canonical=SITE_URL+canonicalPath,en=SITE_URL+'/products/'+(archive||token),es=SITE_URL+'/es/productos/'+(archive||token);
  const html='<!doctype html><html lang="'+(spanish?'es':'en')+'"><head><meta charset="utf-8"><title>'+escapeHtml(title)+' | PerfumeRegistry</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="'+canonical+'">'+[['en',en],['es',es],['x-default',en]].map(([lang,href])=>'<link rel="alternate" hreflang="'+lang+'" href="'+href+'">').join('')+'</head><body><main data-historical-reference><h1>'+escapeHtml(title)+'</h1><p>'+escapeHtml(text)+'</p><p>'+escapeHtml(archive?'SKU '+id:token)+'</p><a href="'+(spanish?'/es':'/')+'">'+(spanish?'Consultar catálogo':'Browse catalog')+'</a></main></body></html>';
  return new Response(request.method==='HEAD'?null:html,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex, follow','Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
}

// --- 1. INDEXNOW ---
export function indexNowResponse(request, env) {
  const key = env.INDEXNOW_KEY;
  const url = new URL(request.url);
  if (!key || !/^[a-zA-Z0-9-]{8,128}$/.test(key) ||
      !['perfumeregistry.com', 'www.perfumeregistry.com'].includes(url.hostname) ||
      url.pathname !== `/${key}.txt`) return null;
  const headers = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response('Method Not Allowed', { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
  }
  return new Response(request.method === 'HEAD' ? null : key, { status: 200, headers });
}

// --- 2. ESCAPE HTML ---
function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// --- 3. CATALOG LOOKUP ---
function cleanProductName(brand,name,type='',size=''){
 const b=String(brand||'').trim();let n=String(name||b||'Fragrance').replace(/\s+/g,' ').trim();
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 if(b){const repeated=new RegExp('^(?:'+escape(b)+'\\s+){2,}','i');n=n.replace(repeated,b+' ');}
 n=n.replace(/\s*\(([^()]*)\)\s*$/,(all,variant)=>{const base=n.slice(0,n.lastIndexOf('(')).toLowerCase();const missing=variant.split(/[·|]/).map(x=>x.trim()).filter(x=>x&&!base.includes(x.toLowerCase()));return missing.length?' ('+missing.join(' · ')+')':'';});
 for(const part of [type,size].filter(Boolean)){const rx=new RegExp(escape(String(part)),'ig');let seen=false;n=n.replace(rx,m=>{if(seen)return '';seen=true;return m;});}
 if(b&&!(n.slice(0,b.length).toLowerCase()===b.toLowerCase()&&(n.length===b.length||!/[\p{L}\p{N}]/u.test(n.charAt(b.length))))&&!n.toLowerCase().endsWith(' by '+b.toLowerCase()))n=b+' '+n;
 return n.replace(/\s+/g,' ').replace(/\(\s*[·|]?\s*\)/g,'').trim().slice(0,120).trim();
}
function formatProductName(brand,name){return cleanProductName(brand,name);}

async function getProductBySlug(slug, env, request) {
  try {
    const catalog = await getCachedCatalog(env, request);
    if (!catalog) return null;
    const target = String(slug).toLowerCase();
    const found = catalog.find(p => {
      const pSlug = String(p.slug || p.id || '').toLowerCase();
      const pId = String(p.id || '').toLowerCase();
      return pSlug === target || pId === target;
    });
    return found || null;
  } catch (err) {
    console.warn('getProductBySlug error:', err);
    return null;
  }
}

// --- 4. BRAND HUBS ---
// generated-brand-hubs:start
const BRAND_HUBS = CATALOG_BRAND_HUBS;
// generated-brand-hubs:end

// --- 5. CATEGORY SEO ---
// generated-category-seo:start
const CATEGORY_SEO = CATALOG_CATEGORY_SEO;
// generated-category-seo:end

function availabilityPresentation(product, spanish=false) {
 let status=product.availability;
 if(!status||status==='unknown')status=product.in_stock===true?'in_stock':product.in_stock===false?'out_of_stock':
  product.orderable!==false&&product.active!==false&&product.status!=='archived'&&product.id&&product.slug&&Number(product.price)>0?'in_stock':'unknown';
 const statuses={in_stock:'InStock',out_of_stock:'OutOfStock',pre_order:'PreOrder',backorder:'BackOrder'};
 const labels=spanish?{in_stock:'En stock según el catálogo.',out_of_stock:'Agotado según el catálogo.',pre_order:'Pedido anticipado según el catálogo.',backorder:'Pendiente de reposición según el catálogo.'}:{in_stock:'Catalog status: in stock.',out_of_stock:'Catalog status: out of stock.',pre_order:'Catalog status: preorder.',backorder:'Catalog status: backorder.'};
 const known=Object.hasOwn(statuses,status);
 return {schema:known?'https://schema.org/'+statuses[status]:null,
  text:(known?labels[status]:spanish?'Disponibilidad no verificada.':'Availability not verified.')+' '+(spanish?'Confirma la disponibilidad antes de pedir.':'Confirm availability before ordering.')};
}

// --- 6. HTMLRewriter — COMBINED META + GALLERY ---
function buildCombinedInjector(product, { title, description, image, canonical, jsonLd, brandFaqs, robots }) {
  const productId = String(product.id || '');
  return new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(title); } })
    .on('meta[name="description"]', { element(el) { el.setAttribute('content', description); } })
    .on('meta[name="robots"]', { element(el) { if (robots) el.setAttribute('content', robots); } })
    .on('meta[property="og:type"]', { element(el) { el.setAttribute('content', productId ? 'product' : 'website'); } })
    .on('meta[property="og:title"]', { element(el) { el.setAttribute('content', title); } })
    .on('meta[property="og:description"]', { element(el) { el.setAttribute('content', description); } })
    .on('meta[property="og:url"]', { element(el) { el.setAttribute('content', canonical); } })
    .on('meta[property="og:image"]', { element(el) { if (image) el.setAttribute('content', image); } })
    .on('link[rel="canonical"]', { element(el) { el.setAttribute('href', canonical); } })
    .on('#ldDynamic', { element(el) { if(product?.id&&!image){el.remove();return;} if (jsonLd) el.setInnerContent((typeof jsonLd==='string'?jsonLd:JSON.stringify(jsonLd).replace(/</g,'\\u003c')), { html: true }); } })
    .on('#brandFaq', { element(el) {
      if (brandFaqs) el.setInnerContent('<h2>Frequently Asked Questions</h2>' + brandFaqs.map(([q,a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('')+'<p data-brand-policy-links><a href="/faq">Store FAQ</a> · <a href="/shipping-and-returns">Shipping and returns</a></p>', { html: true });
    } })
    .on('#productVideoSlot', { element(el) { if (productId) el.remove(); } })
    .on('script[src^="/assets/product-gallery.js"]', { element(el) { if (productId) el.remove(); } })
    .on('#pdImageWrap', { element(el) { if (productId) el.after(`<div id="productVideoSlot" data-product-id="${escapeHtml(productId)}" hidden></div>`, { html: true }); } })
    .on('script[src="/assets/app-v2.js"]', { element(el) { if (productId) el.before('<script src="/assets/product-gallery.js?v=price-free-1"></script>', { html: true }); } });
}

// Build artifacts are immutable for this deployment; bound retained serialized size and entries.
const brandPageCache=new Map();let brandPageCacheChars=0;
async function getBrandPageArtifact(slug,env,request){
 if(brandPageCache.has(slug))return brandPageCache.get(slug).value;
 try{const response=await env.ASSETS.fetch(new Request(new URL('/assets/brand-pages/'+slug+'.json',request.url)));
 if(!response.ok||!(response.headers.get('content-type')||'').includes('json'))return null;
 const text=await response.text();if(text.length>2000000)return null;const value=JSON.parse(text);
 if(value.version!==53||value.slug!==slug||!Number.isSafeInteger(value.count)||value.count<0||typeof value.hero!=='string'||typeof value.schemaJSON!=='string'||!Array.isArray(JSON.parse(value.schemaJSON)['@graph'])||!value.views||!['en','es'].every(lang=>{const view=value.views[lang];return view&&Number.isSafeInteger(view.count)&&view.count>=0&&['cards','filters','nav'].every(key=>typeof view[key]==='string');}))return null;
 while(brandPageCache.size&&(brandPageCache.size>=4||brandPageCacheChars+text.length>4000000)){const key=brandPageCache.keys().next().value;brandPageCacheChars-=brandPageCache.get(key).chars;brandPageCache.delete(key);}
 brandPageCache.set(slug,{value,chars:text.length});brandPageCacheChars+=text.length;return value;
 }catch(_){return null;}
}

// --- 7. PRE-RENDER HANDLER ---
async function handleEdgeSEO(request, env, url) {
  const originalPath = url.pathname;
  let lookupPath = originalPath;
  if (lookupPath.startsWith('/es/productos/')) lookupPath = lookupPath.replace('/es/productos/', '/products/');
  if (lookupPath.startsWith('/es/products/')) {
    lookupPath = lookupPath.replace('/es/products/', '/products/');
  }

  const parts = lookupPath.split('/').filter(Boolean);
  const canonical = `${SITE_URL}${originalPath}`;

  // --- Product Detail ---
  if (parts[0] === 'products' && parts[1]) {
    const catalog = await getCachedCatalog(env, request);
    if (!catalog) return publicPageError(request,503);
    const product = getCatalogIndexes(catalog).bySlug.get(parts[1]);
    if (!product) return publicPageError(request,404);

    const productName = formatProductName(product.brand, product.name);
    const size = String(product.size || '').trim();
    const displayName = cleanProductName(product.brand,productName,product.type,size);
    const {title,description}=SEO_PRESENTATION.productMeta(product);
    const image = product.image&&!/noimage|placeholder|\/assets\/logo/i.test(product.image)?product.image:'';
    const jsonLd = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": displayName,
      additionalProperty:[...SEO_PRESENTATION.merchantProperties(product),...(globalThis.ProductUnitValue.property(product,retailPrice(product.price))?[globalThis.ProductUnitValue.property(product,retailPrice(product.price))]:[])],
      "image": image ? [image] : [],
      "description": productDescription(product),
      ...(product.category?{category:product.category}:{}),
      ...SEO_PRESENTATION.identifiers(product),
      "brand": { "@type": "Brand", "name": product.brand || "PerfumeRegistry" },
      "offers": {
        "shippingDetails": {"@type":"OfferShippingDetails", "shippingDestination":{"@type":"DefinedRegion","addressCountry":"US"}, "shippingRate":{"@type":"MonetaryAmount","value":retailPrice(product.price)>=50?"0.00":"7.95","currency":"USD"}, "deliveryTime":{"@type":"ShippingDeliveryTime","handlingTime":{"@type":"QuantitativeValue","minValue":1,"maxValue":2,"unitCode":"DAY"},"transitTime":{"@type":"QuantitativeValue","minValue":3,"maxValue":5,"unitCode":"DAY"}}, "shippingSettingsLink":`${SITE_URL}/shipping-and-returns`},
        "hasMerchantReturnPolicy": {"@type":"MerchantReturnPolicy","applicableCountry":"US","returnPolicyCategory":"https://schema.org/MerchantReturnFiniteReturnWindow","merchantReturnDays":30,"returnMethod":"https://schema.org/ReturnByMail","returnFees":"https://schema.org/ReturnFeesCustomerResponsibility","merchantReturnLink":`${SITE_URL}/shipping-and-returns`},
        "@type": "Offer", "url": canonical, "priceCurrency": "USD", "price": retailPrice(product.price).toFixed(2), "priceValidUntil": "2027-12-31", "validFrom": product.offer_valid_from || "2026-11-07", "itemCondition": "https://schema.org/NewCondition", ...(availabilityPresentation(product).schema?{availability:availabilityPresentation(product).schema}:{}), "seller": { "@id": "https://www.perfumeregistry.com/#store" } }
    };

    const assetRequest = new Request(`${SITE_URL}${lookupPath}`, { method: 'GET' });
    const assetResp = await env.ASSETS.fetch(assetRequest);
    if (!assetResp.ok) return assetResp;

    const searchable = product.orderable !== false && product.catalog_status !== 'missing_from_supplier';
    const robots = searchable ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex, follow';
    const transformed = activateEnglishView(buildCombinedInjector(product, { title, description, image, canonical, jsonLd, robots }).transform(assetResp), "product", {product});
    const headers = new Headers(transformed.headers);
    headers.set('Content-Type', 'text/html; charset=utf-8');
    headers.set('Cache-Control', 'no-store, private, max-age=0');
    headers.set('CDN-Cache-Control', 'no-store');
    headers.set('X-Edge-SEO', 'no-store');
    headers.set('X-Robots-Tag', robots);
    return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
  }

  // --- Brand Hub ---
  if (parts[0] === 'brand' && parts[1]) {
    const hubSlug=({'mont-blanc':'montblanc','dolce-and-gabbana':'dolce-gabbana','mfk':'maison-francis-kurkdjian'})[parts[1]]||parts[1];
    const hub = BRAND_HUBS[hubSlug];
    if (!hub) return null;
    const page=await getBrandPageArtifact(hubSlug,env,request);if(!page)return publicPageError(request,503);
    const {title,description}=SEO_PRESENTATION.brandMeta(hub.name);
    const assetResp=await env.ASSETS.fetch(request);if(!assetResp.ok)return assetResp;
    const transformed=activateEnglishView(buildCombinedInjector({id:''},{title,description,image:'',canonical,jsonLd:page.schemaJSON,brandFaqs:BRAND_FAQS[hubSlug]}).transform(assetResp),'brand',{heading:hub.heading||hub.name+' Fragrances',hero:page.hero});
    const headers = new Headers(transformed.headers);
    headers.set('Content-Type', 'text/html; charset=utf-8');
    headers.set('Cache-Control', 'no-store, private, max-age=0');
    headers.set('CDN-Cache-Control', 'no-store');
    headers.set('X-Edge-SEO', 'no-store');
    return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
  }

  // --- Shop Category ---
  if (parts[0] === 'shop' && parts[1] && CATEGORY_SEO[parts[1]]) {
    const seo = CATEGORY_SEO[parts[1]];
    const jsonLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL + "/" },
      { "@type": "ListItem", "position": 2, "name": "Shop", "item": `${SITE_URL}/shop` },
      { "@type": "ListItem", "position": 3, "name": seo.heading || seo.title.split(' |')[0], "item": canonical }
    ]};

    const assetResp = await env.ASSETS.fetch(request);
    if (!assetResp.ok) return assetResp;

    const catalog=await getCachedCatalog(env,request);
    if(!catalog)return publicPageError(request,503);
    const category=({'mens-cologne':'mens','womens-perfume':'womens','unisex-fragrances':'unisex','gift-sets':'gift-sets'})[parts[1]];
    const links=catalog.filter(p=>p.category===category).slice(0,12).map(p=>'<a href="/products/'+escapeHtml(p.slug)+'">'+escapeHtml(formatProductName(p.brand,p.name))+'</a>').join(' · ');
    const transformed = activateEnglishView(buildCombinedInjector({ id: '' }, { ...SEO_PRESENTATION.collectionMeta(seo.heading||seo.title.split(' |')[0]), image: '', canonical, jsonLd }).transform(assetResp), 'shop', {heading:seo.heading || seo.title.split(' |')[0],links:SEO_PRESENTATION.breadcrumbNav(jsonLd)+links+({"womens-perfume": "<nav data-cycle81-category><h2>Listings to compare</h2><ul><li><a href=\"/products/versace-bright-crystal-absolu-eau-de-parfum-spray-1-oz\">Bright Crystal Absolu · 1 oz</a></li><li><a href=\"/products/scentora-327-extrait-de-parfum-spray-1-7-oz\">Scentora 327 · 1.7 oz</a></li><li><a href=\"/products/lancome-idole-peach-n-roses-eau-de-parfum-spray-3-4-oz\">Lancome Idole Peach ’N Roses · 3.4 oz</a></li><li><a href=\"/products/al-haramain-maryam-eau-de-parfum-spray-3-4-oz\">Maryam fragrance · 3.4 oz</a></li></ul></nav>", "unisex-fragrances": "<nav data-cycle81-category><h2>Listings to compare</h2><ul><li><a href=\"/products/scentora-327-extrait-de-parfum-spray-1-7-oz\">Scentora 327: women’s listing, for comparison</a></li></ul></nav>"}[parts[1]]||''),advice:CATEGORY_ADVICE[parts[1]],advicePath:'/shop/'+parts[1]});
    const headers = new Headers(transformed.headers);
    headers.set('Content-Type', 'text/html; charset=utf-8');
    headers.set('Cache-Control', 'no-store, private, max-age=0');
    headers.set('CDN-Cache-Control', 'no-store');
    headers.set('X-Edge-SEO', 'no-store');
    return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
  }

  return null;
}

// Initial route content is identical for people and crawlers. Keep inactive SPA
// sections intact (but hidden) so client-side navigation remains reversible.
  function retailPrice(value){const n=Number(value);if(!Number.isFinite(n)||n<=0)throw new Error('Invalid catalog price');return Number((n*(n<30?1.5:1.35)).toFixed(2));}
  // Exact reviewed original-9PM EDP listings only; never match Elixir or other flankers.
  function reviewedProduct(p, language='en') {
    const variants={
      'afnan-9pm-eau-de-parfum-spray-unisex-3-4-oz':{id:'560304',size:'3.4 oz'},
      'afnan-9pm-eau-de-parfum-spray-unisex-5-07-oz':{id:'568063',size:'5.07 oz'}
    };
    const v=variants[p.slug];if(!v||String(p.id)!==v.id)return null;
    const es=language==='es';
    const description=es?
      'Afnan 9PM Eau de Parfum, '+v.size+'. Esta ficha corresponde al 9PM original en espray EDP, no a 9PM Elixir Intense ni a un set. Afnan describe su perfil como especiado y frutal. Su lista de notas indica bergamota, lavandín, canela y manzana en la salida; muguete y flor de azahar en el corazón; y pachulí, ámbar, vainilla y haba tonka en el fondo. Son notas publicadas por la marca, no un análisis de ingredientes ni una prueba de uso nuestra. La página de referencia del fabricante presenta el frasco de 100 ml; la cantidad de esta compra es la indicada en este título: '+v.size+'. Compara el tamaño y el precio de la versión exacta. Afnan presenta 9PM como Pour Homme, mientras nuestro catálogo clasifica estas fichas como unisex; esa etiqueta comercial no determina quién puede disfrutarlo. Si te atraen las descripciones de fruta, especias y vainilla, puede ser una opción para probar, sin garantizar duración, proyección ni cumplidos. No hemos realizado pruebas comparativas de uso. Consulta el estado del envase en la ficha y no presupongas precinto, tapón ni extras de regalo. Revisa el total, los gastos de envío y las condiciones de devolución antes de pedir.':
      'Afnan 9PM Eau de Parfum, '+v.size+'. This listing is the original 9PM EDP spray, not 9PM Elixir Intense or a gift set. Afnan describes its profile as spicy and fruity. The brand’s published note list names bergamot, lavandin, cinnamon and apple at the top; muguet and orange blossom in the heart; and patchouli, amber, vanilla and tonka bean in the base. These are manufacturer-described notes, not an ingredient analysis or our own wear-test results. The manufacturer reference presents a 100 ml bottle; the quantity purchased here is the size stated in this listing: '+v.size+'. Compare the exact size and price rather than assuming every 9PM offer is the same bottle. Afnan presents 9PM as Pour Homme, while our catalog classifies these listings as unisex; that shopping label does not determine who can enjoy the fragrance. If fruit, spice and vanilla descriptions appeal, it may be worth trying, without a promise of longevity, projection or compliments. We have not conducted comparative wear tests. Check the listed packaging condition rather than assuming a seal, cap or gift extras. Review your total, delivery charges and return terms before ordering.';
    return {description,sourceUrl:'https://my.afnan.com/products/9-pm',sourceLabel:es?'Fuente: Afnan, 9 PM; lista de notas del fabricante, no pruebas de duración':'Source: Afnan, 9 PM; manufacturer note list, not wear-time evidence'};
  }
  function productDescription(p, language='en') {
    const reviewed=reviewedProduct(p,language);if(reviewed)return reviewed.description;
    const es=language==='es',name=String(p.name||p.title||(es?'Fragancia':'Fragrance'));
    const parts=[name+'.'];
    if(p.brand)parts.push((es?'Marca: ':'Brand: ')+p.brand+'.');
    if(p.size&&!name.toLowerCase().includes(String(p.size).toLowerCase()))parts.push((es?'Tamaño: ':'Size: ')+p.size+'.');
    if(p.type&&!name.toLowerCase().includes(String(p.type).toLowerCase()))parts.push((es?'Presentación: ':'Format: ')+p.type+'.');
    return parts.join(' ');
  }
  // Condition is displayed once next to the purchase controls, not repeated in copy/FAQs.
  function productCondition(p,language='en'){
    const es=language==='es',identity=[p.slug,p.name,p.type].join(' ');
    if(/tester|probador/i.test(identity))return es?'Estado: tester. El embalaje y el tapón pueden variar.':'Condition: tester. Packaging and cap may vary.';
    if(/unboxed|sin.caja/i.test(identity))return es?'Estado: sin caja.':'Condition: unboxed.';
    if(/gift.set|estuche/i.test(identity))return es?'Presentación: set de regalo con los componentes indicados en el título.':'Format: gift set with the components listed in the title.';
    return '';
  }
  function productFAQ(p,language='en'){
    return language==='es'?[
      ['¿Cómo se envía mi pedido?','Envío estándar gratuito en EE. UU. a partir de $50; $7.95 para pedidos inferiores. Preparación: 1 a 2 días laborables. Transporte: 3 a 5 días laborables.'],
      ['¿Puedo devolver mi pedido?','Puedes devolver artículos sin abrir durante los 30 días siguientes a la entrega. El cliente paga el envío de devolución. Escribe a support@perfumeregistry.com para iniciar la devolución.'],
      ['¿Cómo debo guardar esta fragancia?','Guárdala en posición vertical en un lugar fresco y oscuro, lejos del sol directo y de la humedad del baño.']
    ]:[
      ['How is my order shipped?','Free standard US shipping on orders of $50 or more; $7.95 below $50. Handling: 1–2 business days. Transit: 3–5 business days.'],
      ['Can I return my order?','Unopened items can be returned within 30 days of delivery. Customer pays return postage. Contact support@perfumeregistry.com to start a return.'],
      ['How should I store this fragrance?','Store upright in a cool, dark place away from direct sunlight and bathroom humidity.']
    ];
  }

function activateEnglishView(response, view, {heading, hero, product, links, advice, advicePath} = {}) {
  const rewriter = new HTMLRewriter()
    .on('html', {element(el) {el.setAttribute('lang', 'en');}})
    .on('body', {element(el) {el.setAttribute('data-ssr-route','');}})
    .on('#spanishNotice', {element(el) {el.remove();}})
    .on('main > section[data-view]', {element(el) {
      if (el.getAttribute('data-view') === view) {el.removeAttribute('hidden');el.removeAttribute('inert');el.removeAttribute('aria-hidden');}
      else {el.setAttribute('hidden', '');el.setAttribute('inert','');el.setAttribute('aria-hidden', 'true');}
    }});
  // Hidden SPA views still count as H1s in raw crawler HTML. Keep only the
  // active page's authored title semantic; retain markers for client navigation.
  let primaryTitle=false;
  rewriter.on('h1, [data-page-title]',{element(el){el.tagName='h2';el.setAttribute('data-page-title','');}})
    .on('header h1',{element(el){el.tagName='span';}});
  // Brand and guide headings are injected below and are not reparsed by HTMLRewriter.
  if(!['brand','guides'].includes(view))rewriter.on('#view-'+view+' h1, #view-'+view+' h2, #view-'+view+' [data-page-title]',{element(el){if(!primaryTitle){el.tagName='h1';el.setAttribute('data-page-title','');primaryTitle=true;}}});
  if (view === 'product' && product) {
    const name = formatProductName(product.brand, product.name);
    rewriter.on('#pdUnitValue',{element(el){el.remove();}});
    rewriter.on('#pdPrice',{element(el){el.after(globalThis.ProductUnitValue.html(product,retailPrice(product.price)),{html:true});}});
    rewriter.on('#pdCondition, #pdFaqAccordion',{element(el){el.remove();}})
      .on('#pdSize',{element(el){const condition=productCondition(product);if(condition)el.after('<p id="pdCondition">'+escapeHtml(condition)+'</p>',{html:true});}})
      .on('#pdRelatedSection',{element(el){el.before('<section id="pdFaqAccordion"><h2>Frequently Asked Questions</h2>'+productFAQ(product).map(([q,a])=>'<details><summary>'+escapeHtml(q)+'</summary><p>'+escapeHtml(a)+'</p></details>').join('')+'</section>',{html:true});}})
      .on('#pdName' , {element(el) {el.setInnerContent(name);}})
      .on('#pdBrand', {element(el) {el.setInnerContent(product.brand || 'PerfumeRegistry');}})
      .on('#pdSize', {element(el) {el.setInnerContent([product.type,product.size].filter(Boolean).join(' · '));}})
      .on('#pdPrice', {element(el) {el.setInnerContent('$'+retailPrice(product.price).toFixed(2));}})
      .on('#pdAvailability', {element(el) {el.remove();}})
      .on('#pdPrice', {element(el) {el.after('<p id="pdAvailability">'+escapeHtml(availabilityPresentation(product).text)+'</p>',{html:true});}})
      .on('script[src="/assets/config.js"]',{element(el){el.setAttribute('src','/assets/config-product.js');}})
      .on('[data-product-discovery]', {element(el){el.remove();}})
      .on('#pdDesc', {element(el) {el.setInnerContent(productDescription(product));el.after(SEO_PRESENTATION.nav(product),{html:true});const ref=reviewedProduct(product);if(ref)el.after('<p id="pdEditorialSource"><a href="'+escapeHtml(ref.sourceUrl)+'">'+escapeHtml(ref.sourceLabel)+'</a></p>',{html:true});}})
      .on('#pdImage', {element(el) {if(product.image&&!/noimage|placeholder|\/assets\/logo/i.test(product.image)){el.replace('<img id="pdImage" src="'+escapeHtml(product.image)+'" alt="'+escapeHtml(SEO_PRESENTATION.imageAlt(product))+'" width="500" height="500" loading="eager" fetchpriority="high">',{html:true});return;}else{el.replace('<p id="pdImage">Product photo unavailable</p>',{html:true});return;}el.setAttribute('alt',SEO_PRESENTATION.imageAlt(product));}})
      .on('#pdBreadcrumb', {element(el) {el.setInnerContent('<a href="/shop">Shop</a> / '+escapeHtml(name), {html:true});}});
  }
  if (view === 'brand') rewriter.on('#brandHeroWrap', {element(el) {el.setInnerContent('<h1>'+escapeHtml(heading)+'</h1>',{html:true});}});
  if(view==='brand'&&hero)rewriter.on('#view-brand > .wrap',{element(el){el.append('<section data-collection-editorial>'+hero+'</section>',{html:true});}});
  if (view === 'shop' && heading) rewriter.on('#shopTitle', {element(el) {el.setInnerContent(heading);}});
  if (view === 'guides') rewriter.on('main', {element(el) {el.append('<section id="view-guides" data-view="guides"><h1>Fragrance Buying Guides</h1><nav aria-label="Fragrance guides">'+(links||'')+'</nav></section>',{html:true});}});
  const note=advice || (product && PRODUCT_BUYING_NOTES[product.slug]);
  if(note)rewriter.on('#view-'+view,{element(el){el.append('<section data-buying-advice data-advice-path="'+escapeHtml(advicePath || '/products/'+product.slug)+'"><h2>Before you choose</h2><p>'+escapeHtml(note)+'</p></section>',{html:true});}});
  if (links && view !== 'guides') rewriter.on('#view-'+view, {element(el) {el.append('<nav data-initial-route-links'+((view==='shop'||view==='brand')?' class="catalog-discovery"':'')+' aria-label="Browse this collection">'+links+'</nav>',{html:true});}});
  const transformed = rewriter.transform(response);
  transformed.headers.delete('content-length');transformed.headers.delete('etag');
  transformed.headers.set('Content-Language','en');
  return transformed;
}

const ENGLISH_PAGES = {
  '/': ['home','Designer Perfumes & Colognes | PerfumeRegistry'],
  '/shop': ['shop','Shop Authentic Designer Fragrances | PerfumeRegistry'],
  '/guides': ['guides','Fragrance Buying Guides | PerfumeRegistry'],
  '/about-us': ['about','About Us | PerfumeRegistry'],
  '/faq': ['faq','Frequently Asked Questions | PerfumeRegistry'],
  '/privacy': ['privacy','Privacy Policy | PerfumeRegistry'],
  '/terms': ['terms','Terms of Service | PerfumeRegistry'],
  '/shipping-and-returns': ['shipping-returns','Shipping & Return Policies | PerfumeRegistry'],
  '/track-order': ['track','Track Your Order | PerfumeRegistry'],
  '/wishlist': ['wishlist','Your Wishlist | PerfumeRegistry'],
};
function publicPageError(request, status) {
  const missing=status===404;
  // Path only: never log query strings, authorization headers or request bodies.
  if(status===503)console.warn('public_page_unavailable', {path:new URL(request.url).pathname,method:request.method});
  return new Response(request.method==='HEAD'?null:'<!doctype html><html lang="en"><head><meta name="robots" content="noindex,follow"><title>'+(missing?'Page Not Found':'Temporarily Unavailable')+'</title></head><body><main><h1>'+(missing?'Page Not Found':'Temporarily Unavailable')+'</h1><p><a href="/">Back to Home</a> · <a href="/shop">Shop active listings</a> · <a href="/guides">Buying guides</a></p></main></body></html>', {status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, follow','Content-Language':'en','CDN-Cache-Control':'no-store',...(status===503?{'Retry-After':'60'}:{})}});
}
async function englishAlternates(path, request, env) {
  let hash=2166136261;for(let i=0;i<path.length;i++){hash^=path.charCodeAt(i);hash=Math.imul(hash,16777619);}
  const shard=(hash>>>0).toString(16).padStart(8,'0').slice(0,2);
  try {
    const response=await env.ASSETS.fetch(new Request(new URL('/assets/spanish-seo/'+shard+'.json',request.url)));
    if(!response.ok)return '';
    const record=(await response.json())[path];if(!record||!record.index)return '';
    return '<link rel="alternate" hreflang="en" href="'+SITE_URL+(record.englishPath||path)+'"><link rel="alternate" hreflang="es" href="'+SITE_URL+'/es'+(record.spanishPath==='/'?'':record.spanishPath)+'"><link rel="alternate" hreflang="x-default" href="'+SITE_URL+(record.englishPath||path)+'">';
  } catch (_) {return '';}
}
// Fetch a directory index internally to avoid .html auto-canonicalization and
// the former /ai -> /ai.html rewrite -> /ai redirect cycle.
// Feed snapshots must bypass SPA and bot renderers. Never return HTML as CSV.
async function handleProductFeed(request,env,url){
 const types={'/robots.txt':'text/plain; charset=utf-8','/llms.txt':'text/plain; charset=utf-8','/llms-full.txt':'text/plain; charset=utf-8','/feed-es.xml':'application/xml; charset=utf-8','/guides-es-feed.xml':'application/rss+xml; charset=utf-8','/guides-feed.xml':'application/rss+xml; charset=utf-8','/feed-es.csv':'text/csv; charset=utf-8','/feed-es.csv.gz':'application/gzip','/feed-es-status.json':'application/json; charset=utf-8','/feed.xml':'application/xml; charset=utf-8','/feed.csv':'text/csv; charset=utf-8','/feed.csv.gz':'application/gzip','/feed-status.json':'application/json; charset=utf-8'};
 const type=types[url.pathname];if(!type)return null;
 const headers=new Headers({'Content-Type':type,'Cache-Control':'no-store','CDN-Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
 if(!['GET','HEAD'].includes(request.method)){headers.set('Allow','GET, HEAD');return new Response(null,{status:405,headers});}
 const asset=await env.ASSETS.fetch(new Request(new URL(url.pathname,url),{method:'GET'}));
 const assetType=asset.headers.get('content-type')||'';
 if(asset.status!==200||/text\/html/i.test(assetType))return new Response(request.method==='HEAD'?null:'Feed temporarily unavailable',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
 const etag=asset.headers.get('etag');if(etag)headers.set('ETag',etag);
 return new Response(request.method==='HEAD'?null:asset.body,{status:200,headers});
}

// Build-time editorial/data/embed assets: isolated from SPA, catalog and auth logic.
async function handleLinkAsset(request,env,url){
 const files={'/fragrance-price-index':'price-en','/es/indice-precios-perfumes':'price-es','/embed/scent-quiz':'quiz'};
 const clean=url.pathname.replace(/\/+$/,'');if(!files[clean])return null;
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
 if(clean!==url.pathname)return Response.redirect(url.origin+clean+url.search,301);
 const asset=await env.ASSETS.fetch(new Request(new URL('/_private/link-assets/'+files[clean]+'/',url),{method:'GET'}));
 if(asset.status!==200||!(asset.headers.get('content-type')||'').includes('text/html'))return publicPageError(request,503);
 const embed=clean==='/embed/scent-quiz';
 const headers=new Headers({'Content-Type':'text/html; charset=utf-8','Content-Language':clean.startsWith('/es/')?'es':'en','Cache-Control':'no-store','CDN-Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Robots-Tag':embed||url.search?'noindex, follow':'index, follow'});
 if(embed){headers.set('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors *");}
 else headers.set('X-Frame-Options','SAMEORIGIN');
 return new Response(request.method==='HEAD'?null:asset.body,{status:200,headers});
}

async function handleAIResource(request, env, url) {
  if (!['/ai','/ai/','/ai.html'].includes(url.pathname)) return null;
  if (!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
  if (url.pathname !== '/ai') return Response.redirect(url.origin+'/ai'+url.search,301);
  const asset=await env.ASSETS.fetch(new Request(new URL('/_private/ai/',url),{method:'GET'}));
  if (asset.status!==200 || !(asset.headers.get('content-type')||'').includes('text/html')) return publicPageError(request,503);
  const headers=new Headers({'Content-Type':'text/html; charset=utf-8','Content-Language':'en','Cache-Control':'no-store','CDN-Cache-Control':'no-store','X-Robots-Tag':url.search?'noindex, follow':'index, follow','X-PR-AI-Route':'directory-v1'});
  return new Response(request.method==='HEAD'?null:asset.body,{headers});
}

const PAGE_DESCRIPTIONS = {
 home:'Shop designer perfumes and colognes by brand, size and concentration. Compare outlet prices and item conditions. US shipping only; free standard US shipping at $50 or more.',
 shop:'Browse designer fragrances, compare bottle sizes and prices, and check tester or unboxed conditions. Explore the complete crawlable catalog directory.',
 guides:'Explore fragrance comparisons and buying guides. Check editions, sizes and listing conditions before choosing a perfume or cologne.',
 about:'Meet PerfumeRegistry and find our business information, customer support contacts and shopping policies.',
 faq:'Find answers about ordering fragrances, US-only shipping, delivery estimates, unopened returns, item conditions and contacting PerfumeRegistry support.',
 privacy:'Read how PerfumeRegistry handles customer information and how to contact us with privacy questions.',
 terms:'Read the terms that apply when browsing PerfumeRegistry and purchasing fragrances from our online store.',
 track:'Find shipment tracking information for your PerfumeRegistry order and contact support for help.',
 wishlist:'View fragrances saved to your PerfumeRegistry wishlist and compare current product details.'
};
const CATEGORY_ADVICE = {
 'mens-cologne':'Compare concentration and bottle size as well as price: an EDT and an EDP with the same fragrance name are different listings. Check each product page for its packaging and condition before ordering.',
 'womens-perfume':'Use the concentration, bottle size and packaging description to compare listings. Gift sets can include additional items; read the listed contents rather than assuming every set contains the same bottle.',
 'unisex-fragrances':'Unisex is a shopping category, not a guarantee of how a fragrance will smell on you. Compare the exact edition and concentration, and check tester or unboxed conditions on each listing.',
 'gift-sets':'Read the components and sizes shown on each gift-set listing. Sets can combine fragrance with other products, so compare the complete contents rather than price alone.'
};
const PRODUCT_BUYING_NOTES = {
 'fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz':'For this Cuba Touch listing, compare the eau de parfum concentration and 3.3 oz size with the exact edition you want. Check the packaging condition before ordering. Fragrance performance varies; concentration alone does not promise a particular number of hours.'
};

// Read-only, noindex filter views on existing category URLs; no cart or price-policy changes.
async function handleBuyerCatalogFilter(request,env,url){
 if(!['GET','HEAD'].includes(request.method)||url.searchParams.get('availability')!=='in_stock')return null;
 const es=url.pathname.startsWith('/es/'),paths={
 '/shop/mens-cologne':['mens','/es/tienda/colonias-para-hombre'],
 '/shop/womens-perfume':['womens','/es/tienda/perfumes-para-mujer'],
 '/shop/unisex-fragrances':['unisex','/es/tienda/fragancias-unisex'],
 '/shop/gift-sets':['gift-sets','/es/tienda/sets-de-regalo']};
 const pair=Object.entries(paths).find(([en,[_,spanish]])=>url.pathname===en||url.pathname===spanish);if(!pair)return null;
 const [en,[category,spanish]]=pair,canonical=SITE_URL+(es?spanish:en);
 const bad=()=>new Response(request.method==='HEAD'?null:(es?'Filtro no válido.':'Invalid filter.'),{status:400,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, follow'}});
 const format=url.searchParams.get('format')||'',max=url.searchParams.get('max_price'),pageText=url.searchParams.get('page')||'1';
 if(!['','edt','edp','parfum','tester'].includes(format)||max!==null&&(!/^\d+(?:\.\d{1,2})?$/.test(max)||Number(max)<=0)||! /^[1-9]\d*$/.test(pageText)||['availability','format','max_price','page'].some(k=>url.searchParams.getAll(k).length>1))return bad();
 const catalog=await getCachedCatalog(env,request);if(!catalog)return publicPageError(request,503);
 const matches=catalog.filter(p=>{
  if(p.category!==category||availabilityPresentation(p).schema!=='https://schema.org/InStock')return false;
  if(max!==null&&retailPrice(p.price)>Number(max))return false;
  const type=String(p.type||''),identity=[p.slug,p.name,p.type].filter(Boolean).join(' ');
  return !format||(format==='tester'?/\btester\b/i.test(identity):format==='edt'?/eau de toilette|\bedt\b/i.test(type):format==='edp'?/eau de parfum|\bedp\b/i.test(type):!/eau de parfum|eau de toilette|eau de cologne|\bedp\b|\bedt\b/i.test(type)&&/\bparfum\b|\bextrait\b/i.test(type));
 });
 const page=Number(pageText),pages=Math.max(1,Math.ceil(matches.length/24));if(!Number.isSafeInteger(page)||page>pages)return publicPageError(request,404);
 const items=matches.slice((page-1)*24,page*24),title=es?'Catálogo filtrado por disponibilidad':'Catalog availability filter';
 const description=es?'Selección según el estado actual de las fichas. No es una garantía de existencias de almacén en tiempo real. Confirma cada ficha antes de pedir.':'Selection by current listing status, not a guarantee of real-time warehouse inventory. Confirm each listing before ordering.';
 const links=items.map(p=>'<li data-filtered-sku="'+escapeHtml(p.id)+'"><a href="'+(es?'/es/productos/':'/products/')+escapeHtml(p.slug)+'">'+escapeHtml(formatProductName(p.brand,p.name))+'</a> · '+escapeHtml(es?String(p.type||'').replace(/\bSpray\b/gi,'vaporizador'):p.type||'')+' · '+escapeHtml(p.size||'')+' · USD '+retailPrice(p.price).toFixed(2)+'</li>').join('');
 const nav=n=>{const u=new URL(url);u.searchParams.set('page',n);return escapeHtml(u.pathname+u.search);};
 const html='<!doctype html><html lang="'+(es?'es':'en')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><meta name="description" content="'+description+'"><meta name="robots" content="noindex,follow"><link rel="canonical" href="'+canonical+'"><link rel="alternate" hreflang="en" href="'+SITE_URL+en+'"><link rel="alternate" hreflang="es" href="'+SITE_URL+spanish+'"><link rel="alternate" hreflang="x-default" href="'+SITE_URL+en+'"></head><body><header><a href="'+(es?'/es':'/')+'">PerfumeRegistry</a></header><main><h1>'+title+'</h1><p>'+description+'</p><p>'+ (es?'Filtros aplicados: categoría ':'Applied filters: category ')+escapeHtml(es?({'mens':'colonias para hombre','womens':'perfumes para mujer','unisex':'fragancias unisex','gift-sets':'estuches de regalo'})[category]:category)+'; '+(es?'disponibilidad según el catálogo':'catalog in-stock')+(format?'; '+escapeHtml(format.toUpperCase()):'')+(max!==null?'; '+(es?'precio máximo antes de envío e impuestos: USD ':'maximum price before shipping and tax: USD ')+escapeHtml(max):'')+'</p><p>'+matches.length+' '+(es?'fichas coincidentes':'matching listings')+'</p>'+(items.length?'<ul>'+links+'</ul>':'<p>'+(es?'No hay fichas coincidentes en el catálogo actual.':'No matching listings in the current catalog.')+'</p>')+'<nav>'+(page>1?'<a rel="prev" href="'+nav(page-1)+'">'+(es?'Anterior':'Previous')+'</a> ':'')+(page<pages?'<a rel="next" href="'+nav(page+1)+'">'+(es?'Siguiente':'Next')+'</a>':'')+'</nav><p><a href="'+(es?spanish:en)+'">'+(es?'Abrir la categoría sin estos filtros':'Open category without these filters')+'</a></p></main><footer><a href="'+(es?'/es/envios-y-devoluciones':'/shipping-and-returns')+'">'+(es?'Envíos y devoluciones':'Shipping and returns')+'</a></footer></body></html>';
 return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':es?'es':'en','Cache-Control':'no-store, private','CDN-Cache-Control':'no-store','X-Robots-Tag':'noindex, follow'}});
}

async function handleCatalogDirectory(request,env,url) {
 const es=/^\/es\/catalog(?:\/|$)/.test(url.pathname),path=es?url.pathname.slice(3):url.pathname;
 if(!/^\/catalog(?:\/|$)/.test(path))return null;
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
 const prefix=es?'/es/catalog/page/':'/catalog/page/';
 if(['/catalog','/catalog/'].includes(path))return Response.redirect(url.origin+prefix+'1',301);
 const match=path.match(/^\/catalog\/page\/([1-9]\d*)$/);if(!match)return publicPageError(request,404);
 const catalog=await getCachedCatalog(env,request);if(!catalog)return publicPageError(request,503);
 const size=24,page=Number(match[1]),pages=Math.max(1,Math.ceil(catalog.length/size));
 if(!Number.isSafeInteger(page)||page>pages)return publicPageError(request,404);
 const canonical=SITE_URL+prefix+page,heading=es?'Catálogo de fragancias — página '+page+' de '+pages:'Fragrance catalog — page '+page+' of '+pages,title=heading+' | PerfumeRegistry';
 const items=catalog.slice((page-1)*size,page*size),productPrefix=es?'/es/productos/':'/products/';
 const label=p=>es?globalThis.SpanishProductTitle.title(formatProductName(p.brand,p.name),p.type):formatProductName(p.brand,p.name);
 const links=items.map(p=>'<li><a href="'+productPrefix+encodeURIComponent(p.slug)+'">'+escapeHtml(label(p))+'</a> — '+escapeHtml(p.size||'')+' — '+(Number.isFinite(Number(p.price))?'$'+retailPrice(p.price).toFixed(2):es?'Ver página del producto':'See product page')+'</li>').join('');
 const navigation=(page>1?'<a rel="prev" href="'+prefix+(page-1)+'">'+(es?'Página anterior':'Previous page')+'</a> · ':'')+(page<pages?'<a rel="next" href="'+prefix+(page+1)+'">'+(es?'Página siguiente':'Next page')+'</a>':'');
 const pageIndex=page===1?'<details><summary>'+(es?'Todas las páginas del catálogo':'All catalog pages')+'</summary><nav aria-label="'+(es?'Todas las páginas del catálogo':'All catalog pages')+'">'+Array.from({length:pages},(_,i)=>'<a href="'+prefix+(i+1)+'">'+(es?'Página ':'Page ')+(i+1)+'</a>').join(' · ')+'</nav></details>':'';
 const schema={'@context':'https://schema.org','@type':'CollectionPage',url:canonical,name:title,inLanguage:es?'es':'en',mainEntity:{'@type':'ItemList',numberOfItems:items.length,itemListElement:items.map((p,i)=>({'@type':'ListItem',position:(page-1)*size+i+1,name:label(p),url:SITE_URL+productPrefix+p.slug}))}};
 const description=es?'Compara tamaños y versiones exactas en la página del producto. El embalaje varía según el artículo; puede haber probadores y artículos sin caja.':'Compare exact sizes and editions on the product page. Packaging varies by listing; testers and unboxed items may be available.';
 const html='<!doctype html><html lang="'+(es?'es':'en')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+escapeHtml(title)+'</title><meta name="description" content="'+description+'"><link rel="canonical" href="'+canonical+'"><link rel="alternate" hreflang="en" href="'+SITE_URL+'/catalog/page/'+page+'"><link rel="alternate" hreflang="es" href="'+SITE_URL+'/es/catalog/page/'+page+'"><meta name="robots" content="'+(url.search?'noindex,follow':'index,follow')+'"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header><a href="'+(es?'/es':'/')+'">PerfumeRegistry</a> · <a href="'+(es?'/es/tienda':'/shop')+'">'+(es?'Tienda interactiva':'Interactive shop')+'</a> · <a lang="'+(es?'en':'es')+'" href="'+(es?'/catalog/page/':'/es/catalog/page/')+page+escapeHtml(url.search)+'">'+(es?'English':'Español')+'</a></header><main><h1>'+heading+'</h1><p>'+description+'</p><ul>'+links+'</ul><nav aria-label="'+(es?'Páginas del catálogo':'Catalog pages')+'">'+navigation+'</nav>'+pageIndex+'</main><footer><a href="'+(es?'/es/envios-y-devoluciones':'/shipping-and-returns')+'">'+(es?'Envíos y devoluciones':'Shipping and returns')+'</a><address>PerfumeRegistry · 25 Hillcrest Ave, Iselin, NJ 08830, US · (732) 630-7166<br>Hannah Khatri, '+(es?'especialista en atención al cliente':'Customer Specialist')+' · support@perfumeregistry.com · hannah@perfumeregistry.com<br>'+(es?'Correo las 24 horas · Teléfono de lunes a viernes, de 9:00 a 18:00 EST':'24/7 Email · Mon-Fri 9am-6pm EST Phone')+'<br><a href="https://www.youtube.com/@PerfumeRegistry">YouTube @PerfumeRegistry</a></address></footer></body></html>';
 return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':es?'es':'en','Cache-Control':'no-store','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
}

async function handleEnglishPage(request, env, url) {
  if(!['GET','HEAD'].includes(request.method)||/^\/(?:es|fr)(?:\/|$)/.test(url.pathname))return null;
  const path=url.pathname.replace(/\/+$/,'')||'/';
  // Static/API/private paths retain their existing dispatch and cache rules.
  if(/\.[^/]+$/.test(path)||/^\/(?:assets|\.well-known|guide-content|guide-content-es)(?:\/|$)/.test(path)||path==='/ai')return null;
  const legacyAliases={'/brand/montblanc':'/brand/mont-blanc','/brand/dolce-gabbana':'/brand/dolce-and-gabbana'};
  if(legacyAliases[path])return Response.redirect(url.origin+legacyAliases[path]+url.search,301);
  let page=ENGLISH_PAGES[path], response, robotsOverride='';
  const parts=path.split('/').filter(Boolean);
  if(parts[0]==='products'||parts[0]==='brand'||(parts[0]==='shop'&&parts[1])) {
    if(parts.length!==2)return publicPageError(request,404);
    response=await handleEdgeSEO(new Request(request.url,{method:'GET',headers:request.headers}),env,new URL(url.origin+path+url.search));
    if(!response)return publicPageError(request,404);
    if(response.status!==200)return request.method==='HEAD'?new Response(null,response):response;
    robotsOverride=response.headers.get('X-Robots-Tag')||'';
  } else if(page) {
    const shell=await env.ASSETS.fetch(new Request(new URL('/index.html',url),{method:'GET'}));
    if(!shell.ok||!(shell.headers.get('content-type')||'').includes('text/html'))return publicPageError(request,503);
    const canonical=SITE_URL+path;
    const description=page[0]==='shipping-returns'?'US shipping only. Free standard US shipping at $50+, otherwise $7.95. Handling 1–2 business days; transit 3–5. Unopened returns within 30 days; customer pays return postage.':PAGE_DESCRIPTIONS[page[0]] || page[1];
    const meta=new HTMLRewriter().on('title',{element(el){el.setInnerContent(page[1]);}})
      .on('link[rel="canonical"]',{element(el){el.setAttribute('href',canonical);}})
      .on('meta[name="description"], meta[property="og:description"]',{element(el){el.setAttribute('content',description);}})
      .on('meta[property="og:title"]',{element(el){el.setAttribute('content',page[1]);}})
      .on('meta[property="og:url"]',{element(el){el.setAttribute('content',canonical);}});
    let links='';
    if(page[0]==='guides') {
      // Cycle71 owner-approved bounded guide-hub presentation asset; no route changes.
      const hub=await env.ASSETS.fetch(new Request(new URL('/guide-content/',url),{method:'GET'}));
      if(!hub.ok||!(hub.headers.get('content-type')||'').includes('text/html'))return publicPageError(request,503);
      const html=await hub.text();
      if(html.length>300000||!html.includes('data-cycle71-guide-hub')||!html.includes('rel="canonical" href="https://www.perfumeregistry.com/guides"'))return publicPageError(request,503);
      response=new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'en'}});
    }
    if(page[0]==='shop'){
      const catalog=await getCachedCatalog(env,request);if(!catalog)return publicPageError(request,503);
      links='<div class="catalog-discovery__header"><div><h2>Explore the catalog</h2><p>Browse the complete collection or explore a fragrance below.</p></div><a class="catalog-discovery__browse" href="/catalog/page/1">Browse the complete catalog <span aria-hidden="true">→</span></a></div><ul class="catalog-discovery__products">'+catalog.slice(0,12).map(p=>'<li><a href="/products/'+escapeHtml(p.slug)+'">'+escapeHtml(formatProductName(p.brand,p.name))+'</a></li>').join('')+'</ul>';
    }
    if(page[0]!=='guides')response=activateEnglishView(meta.transform(shell),page[0],{links});
  } else {
    // Quiz/creator views are built by the legacy client and remain explicit routes.
    if(['/scent-quiz','/quiz','/creator','/creator-portal'].includes(path))return null;
    return publicPageError(request,404);
  }
  // Redirect only successfully resolved public pages; never turn unknown URLs
  // into redirecting soft 404s. Alias/numeric routing has already run above.
  if (url.pathname !== path) return Response.redirect(SITE_URL+path+url.search,301);
  const robots=robotsOverride||(url.search||['/track-order','/wishlist'].includes(path)?'noindex, follow':'index, follow');
  const alternates=await englishAlternates(path,request,env);
  response=new HTMLRewriter().on('link[rel="alternate"][hreflang="en"], link[rel="alternate"][hreflang="es"], link[rel="alternate"][hreflang="x-default"]',{element(el){el.remove();}})
    .on('meta[name="robots"]',{element(el){el.setAttribute('content',robots);}})
    .on('head',{element(el){el.append(alternates,{html:true});}}).transform(response);
  const headers=new Headers(response.headers);headers.delete('content-length');headers.delete('etag');
  headers.set('Cache-Control','no-store, private');headers.set('CDN-Cache-Control','no-store');headers.set('Content-Language','en');headers.set('X-Robots-Tag',robots);
  return new Response(request.method==='HEAD'?null:response.body,{status:response.status,headers});
}

// generated-review-hub:start
/* Opt-in D1 contacts/reviews. No payment, stock, price, login or checkout ownership. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ReviewHub=factory();})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const origin='https://www.perfumeregistry.com',tp='https://www.trustpilot.com/review/perfumeregistry.com';
 const privateHeaders={'Cache-Control':'no-store, private','CDN-Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
 const esc=s=>String(s??'').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const json=(data,status=200)=>Response.json(data,{status,headers:privateHeaders});
 const iso=()=>new Date().toISOString(),locale=s=>s==='es'?'es':'en';
 const email=s=>String(s||'').trim().toLowerCase();
 const validEmail=s=>s.length<=254&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s);
 const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
 const hash=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
 async function key(secret){return crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);}
 async function mac(secret,s){return hex(await crypto.subtle.sign('HMAC',await key(secret),new TextEncoder().encode(s)));}
 async function same(a,b){return (await hash(a))===(await hash(b));}
 const encode=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const decode=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
 async function token(env,purpose,id,expires){const body=encode(JSON.stringify({v:1,purpose,id,expires}));return body+'.'+await mac(env.REVIEW_TOKEN_SECRET,body);}
 async function verify(env,value,purpose){try{const [body,sig,...extra]=String(value||'').split('.');if(extra.length||!env.REVIEW_TOKEN_SECRET||!sig||!await same(sig,await mac(env.REVIEW_TOKEN_SECRET,body)))return null;const p=JSON.parse(decode(body));return p.v===1&&p.purpose===purpose&&typeof p.id==='string'&&p.id.length<255&&Number.isFinite(p.expires)&&p.expires>Date.now()?p:null;}catch(_){return null;}}
 async function body(request){if(!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))throw Error('Expected application/json');const reader=request.body?.getReader();let size=0;const chunks=[];if(!reader)throw Error('Missing body');while(true){const r=await reader.read();if(r.done)break;size+=r.value.length;if(size>65536){await reader.cancel();throw Error('Body exceeds 64 KiB');}chunks.push(r.value);}return new Blob(chunks).text();}
 const stmt=(db,sql,...args)=>db.prepare(sql).bind(...args);
 const all=async(db,sql,...args)=>(await stmt(db,sql,...args).all()).results||[];
 async function signed(request,env,raw){const secret=env.REVIEW_BRIDGE_SECRET,t=request.headers.get('X-Bridge-Timestamp')||'',signature=request.headers.get('X-Bridge-Signature')||'';return !!secret&&await same(request.headers.get('X-Review-Bridge-Secret')||'',secret)&&/^\d{13}$/.test(t)&&Math.abs(Date.now()-Number(t))<300000&&await same(signature,await mac(secret,t+'\n'+new URL(request.url).pathname+'\n'+raw));}
 function displayName(value){const words=String(value||'').replace(/[^\p{L}\p{M}\s'-]/gu,' ').trim().split(/\s+/).filter(Boolean);if(!words.length)return 'Buyer';return words[0].slice(0,40)+(words.length>1?' '+Array.from(words.at(-1))[0].toLocaleUpperCase()+'.':'');}
 async function contactRows(db,rows){const byEmail=new Map(),byDate=new Map();for(let i=0;i<rows.length;i+=80){const emails=rows.slice(i,i+80).map(r=>r.email),slots=emails.map(()=>'?').join(',');const totals=await all(db,`SELECT c.customer_email email,COUNT(*) known_orders,SUM(t.total_paid_cents) cents FROM contact_orders c JOIN contact_order_totals t USING(order_id) WHERE c.customer_email IN (${slots}) GROUP BY c.customer_email`,...emails),dates=await all(db,`SELECT * FROM contact_subscription_dates WHERE email IN (${slots})`,...emails);for(const t of totals)byEmail.set(t.email,t);for(const d of dates)byDate.set(d.email,d.subscribed_at);}return rows.map(r=>{const t=byEmail.get(r.email),complete=r.order_count===0||t?.known_orders===r.order_count;return {...r,orderCount:r.order_count,totalSpent:complete?(t?.cents||0)/100:null,totalSpentCurrency:'USD',spendComplete:complete,lastOrderId:r.last_order_id,lastOrderAt:r.last_order_at,subscribedAt:byDate.get(r.email)||null,unsubscribedAt:r.unsubscribed_at,subscribed:r.subscribed===1};});}
 async function newsletter(db,input){const e=email(input.email),now=iso();if(!validEmail(e)||input.consent!==true)throw Error('Valid email and explicit consent required');await stmt(db,`INSERT INTO subscribers(email,name,source,locale,subscribed,created_at,updated_at) VALUES(?,?,'newsletter',?,1,?,?) ON CONFLICT(email) DO UPDATE SET source=CASE WHEN source='order' THEN 'both' ELSE source END, name=CASE WHEN excluded.name<>'' THEN excluded.name ELSE name END, subscribed=CASE WHEN unsubscribed_at IS NULL THEN 1 ELSE subscribed END,locale=CASE WHEN ? IN ('en','es') THEN excluded.locale ELSE locale END, updated_at=excluded.updated_at`,e,String(input.name||'').slice(0,100),locale(input.locale),now,now,input.locale||'').run();await stmt(db,`INSERT OR IGNORE INTO contact_subscription_dates(email,subscribed_at) SELECT email,? FROM subscribers WHERE email=? AND subscribed=1 AND unsubscribed_at IS NULL`,now,e).run();return {ok:true};}
 async function importOrder(db,env,input){
  const e=email(input.customer_email),id=String(input.order_id||''),name=String(input.customer_name||'').slice(0,100),loc=locale(input.locale),now=iso();
  if(input.status!=='completed'||input.verified!==true||!validEmail(e)||!/^[-\w]{1,120}$/.test(id)||!Number.isFinite(Date.parse(input.completed_at)))throw Error('Verified completed order with valid ID/email/date required');
  if(!Array.isArray(input.product_slugs))throw Error('product_slugs array required');const slugs=[...new Set(input.product_slugs)].sort();if(slugs.length>100||slugs.some(s=>typeof s!=='string'||s.length>240||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)))throw Error('Exact purchased product slugs required');
  const amount=input.total_paid_cents;if(amount!==undefined&&(!Number.isSafeInteger(amount)||amount<0||amount>100000000||input.currency!=='USD'))throw Error('total_paid_cents must be exact nonnegative USD cents');
  const completed=new Date(input.completed_at).toISOString(),existing=await stmt(db,'SELECT customer_email,product_slugs_json FROM contact_orders WHERE order_id=?',id).first();if(existing){if(existing.customer_email!==e)throw Error('Order identity conflicts with existing import');if(slugs.length&&existing.product_slugs_json!==JSON.stringify(slugs)){
   if(existing.product_slugs_json!=='[]'||!slugs.length)throw Error('Order identity conflicts with existing import');
   await db.batch([stmt(db,"UPDATE contact_orders SET product_slugs_json=? WHERE order_id=? AND product_slugs_json='[]'",JSON.stringify(slugs),id),stmt(db,"UPDATE review_invites SET product_slugs_json=? WHERE order_id=? AND product_slugs_json='[]'",JSON.stringify(slugs),id),stmt(db,"UPDATE review_outbox SET state='queued' WHERE order_id=? AND kind='local' AND state='suppressed' AND lease IS NULL",id)]);
   const enriched=await stmt(db,'SELECT product_slugs_json FROM contact_orders WHERE order_id=?',id).first();if(enriched.product_slugs_json!==JSON.stringify(slugs))throw Error('Order identity conflicts with concurrent enrichment');
  }if(amount!==undefined){await stmt(db,'INSERT OR IGNORE INTO contact_order_totals(order_id,total_paid_cents,currency) VALUES(?,?,?)',id,amount,'USD').run();const saved=await stmt(db,'SELECT total_paid_cents FROM contact_order_totals WHERE order_id=?',id).first();if(saved.total_paid_cents!==amount)throw Error('Order amount conflicts with existing import');}return {ok:true,duplicate:true};}
  const inviteToken=await token(env,'review',id,Date.parse(now)+180*86400000),digest=await hash(inviteToken);
  await db.batch([
   stmt(db,`INSERT INTO subscribers(email,name,source,locale,subscribed,created_at,updated_at) VALUES(?,?,'order',?,0,?,?) ON CONFLICT(email) DO UPDATE SET source=CASE WHEN source='newsletter' THEN 'both' ELSE source END,name=CASE WHEN name='' THEN excluded.name ELSE name END, updated_at=excluded.updated_at`,e,name,loc,now,now),
   stmt(db,'INSERT OR IGNORE INTO contact_orders VALUES(?,?,?,?,?,?,?)',id,e,name,loc,completed,JSON.stringify(slugs),now),
   ...(amount===undefined?[]:[stmt(db,'INSERT OR IGNORE INTO contact_order_totals(order_id,total_paid_cents,currency) VALUES(?,?,?)',id,amount,'USD')]),
   stmt(db,`UPDATE subscribers SET order_count=(SELECT count(*) FROM contact_orders WHERE customer_email=?),last_order_id=(SELECT order_id FROM contact_orders WHERE customer_email=? ORDER BY completed_at DESC,order_id DESC LIMIT 1),last_order_at=(SELECT MAX(completed_at) FROM contact_orders WHERE customer_email=?),updated_at=? WHERE email=?`,e,e,e,now,e),
   stmt(db,'INSERT OR IGNORE INTO review_invites(order_id,customer_email,customer_name,product_slugs_json,token_hash) VALUES(?,?,?,?,?)',id,e,name,JSON.stringify(slugs),digest),
   stmt(db,"INSERT OR IGNORE INTO review_outbox(order_id,kind) VALUES(?,'local')",id),stmt(db,"INSERT OR IGNORE INTO review_outbox(order_id,kind) VALUES(?,'trustpilot')",id)
  ]);return {ok:true,duplicate:false};
 }
 async function ack(db,input){if(!['local','trustpilot'].includes(input.kind)||!input.lease||!input.provider_id)throw Error('Delivery kind, lease and provider ID required');const r=await stmt(db,"UPDATE review_outbox SET state='sent',sent_at=COALESCE(sent_at,?),provider_id=COALESCE(provider_id,?) WHERE order_id=? AND kind=? AND lease=? AND state IN ('sending','sent','uncertain') RETURNING order_id",iso(),String(input.provider_id).slice(0,150),input.order_id,input.kind,input.lease).first();if(!r)throw Error('No matching delivery lease');if(input.kind==='local')await stmt(db,'UPDATE review_invites SET invite_sent_at=COALESCE(invite_sent_at,?) WHERE order_id=?',iso(),input.order_id).run();return {ok:true};}
 async function batchInvites(db,env,limit=50,dryRun=true){
  limit=Math.max(1,Math.min(50,Number(limit)||50));
  if(dryRun)return {ok:true,dry_run:true,sent:0,limit,queued:(await stmt(db,"SELECT count(*) n FROM review_outbox WHERE state='queued'").first()).n};
  if(env.REVIEW_EMAIL_ENABLED!=='true'||env.ENVIRONMENT!=='production'||env.TEST_MODE==='true'||!env.REVIEW_MAILER||!env.REVIEW_TOKEN_SECRET||!env.REVIEW_BRIDGE_SECRET)return {ok:false,disabled:true,sent:0};
  const rows=await all(db,`SELECT o.*,c.*,s.unsubscribed_at FROM review_outbox o JOIN contact_orders c USING(order_id) JOIN subscribers s ON s.email=c.customer_email WHERE o.state='queued' AND (o.kind='local' OR ?='true') ORDER BY c.completed_at,c.order_id,o.kind LIMIT ?`,env.TRUSTPILOT_AFS_ENABLED||'false',limit);let sent=0,uncertain=0,suppressed=0,deferred=0;
  for(const row of rows){if(row.unsubscribed_at||(row.kind==='local'&&!JSON.parse(row.product_slugs_json).length)){await stmt(db,"UPDATE review_outbox SET state='suppressed' WHERE order_id=? AND kind=? AND state='queued'",row.order_id,row.kind).run();suppressed++;continue;}
   if(row.kind==='trustpilot'&&env.TRUSTPILOT_AFS_ENABLED!=='true')continue;
   const day=iso().slice(0,10),daily=Math.min(50,Math.max(0,Number(env.REVIEW_DAILY_SEND_LIMIT??50)||0));await stmt(db,'INSERT OR IGNORE INTO review_send_budget(day) VALUES(?)',day).run();const budget=await stmt(db,'UPDATE review_send_budget SET attempts=attempts+1 WHERE day=? AND attempts<? RETURNING day',day,daily).first();if(!budget)break;
   const lease=crypto.randomUUID(),claimed=await stmt(db,"UPDATE review_outbox SET state='sending',lease=? WHERE order_id=? AND kind=? AND state='queued' RETURNING order_id",lease,row.order_id,row.kind).first();if(!claimed)continue;
   try{const review=await token(env,'review',row.order_id,Date.parse(row.imported_at)+180*86400000),unsub=await token(env,'unsubscribe',row.customer_email,Date.now()+3650*86400000);
    const es=row.locale==='es',url=origin+'/review?token='+encodeURIComponent(review),unsubscribe=origin+'/unsubscribe?token='+encodeURIComponent(unsub);
    const payload={order_id:row.order_id,kind:row.kind,lease,to:row.customer_email,name:row.customer_name,locale:row.locale,idempotency_key:'review-v1:'+row.kind+':'+row.order_id,unsubscribe_url:unsubscribe,review_url:url,
     subject:es?'Comparte tu experiencia de compra':'Share your shopping experience',
     html:'<p>'+esc(es?'Comparte tu experiencia, sea cual sea tu opinión.':'Share your experience, whatever your opinion.')+'</p><p><a href="'+esc(row.kind==='local'?url:tp)+'">'+(es?'Escribir una reseña':'Write a review')+'</a></p><p><a href="'+esc(unsubscribe)+'">'+(es?'Darse de baja':'Unsubscribe')+'</a></p>'};
    if(row.kind==='local')payload.html+='<p>'+(es?'Reseña únicamente productos que hayas recibido y utilizado; si no, puedes omitir esta reseña.':'Please review only products you received and used; otherwise, you can skip this product review.')+'</p>';
    if(row.kind==='trustpilot'){payload.bcc=env.TRUSTPILOT_AFS_BCC_EMAIL||'perfumeregistry.com+b575745ed8@invite.trustpilot.com';payload.trustpilot={recipientEmail:row.customer_email,recipientName:row.customer_name,referenceId:row.order_id};payload.html+='<script type="application/json+trustpilot">'+JSON.stringify(payload.trustpilot).replace(/</g,'\\u003c')+'</script>';}
    // Service binding only: no paid provider/API is introduced here. Bridge must dedup persistently.
    if(row.kind==='trustpilot')payload.review_invite_key='review_invite:'+row.order_id;
    const message=JSON.stringify(payload),timestamp=String(Date.now()),signature=await mac(env.REVIEW_BRIDGE_SECRET,timestamp+'\n/api/review-invites\n'+message);
    if(sent+uncertain+deferred>0)await new Promise(resolve=>setTimeout(resolve,Math.min(2000,Math.max(1000,Number(env.REVIEW_SEND_INTERVAL_MS)||1000))));
    const controller=new AbortController();let timer;const receipt=await Promise.race([(async()=>{const response=await env.REVIEW_MAILER.fetch(new Request('https://review-mailer.internal/api/review-invites',{method:'POST',headers:{'Content-Type':'application/json','X-Review-Bridge-Secret':env.REVIEW_BRIDGE_SECRET,'Idempotency-Key':payload.idempotency_key,'X-Bridge-Timestamp':timestamp,'X-Bridge-Signature':signature},body:message,signal:controller.signal}));if(response.status===429){const state=await response.json();if(state.deferred===true)throw Object.assign(Error('Quota deferred'),{deferred:true});}if(!response.ok)throw Error('Bridge delivery uncertain');const receipt=await response.json();if(typeof receipt.provider_id!=='string'||!receipt.provider_id)throw Error('Missing provider receipt');return receipt;})(),new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('Delivery deadline'));},5000);})]).finally(()=>clearTimeout(timer));
    await ack(db,{order_id:row.order_id,kind:row.kind,lease,provider_id:receipt.provider_id});sent++;
   }catch(error){if(error?.deferred===true){await stmt(db,"UPDATE review_outbox SET state='queued',lease=NULL WHERE order_id=? AND kind=? AND lease=? AND state='sending'",row.order_id,row.kind,lease).run();deferred++;}else{await stmt(db,"UPDATE review_outbox SET state='uncertain' WHERE order_id=? AND kind=? AND lease=? AND state='sending'",row.order_id,row.kind,lease).run();uncertain++;}}
  }return {ok:true,sent,uncertain,suppressed,deferred,examined:rows.length};
 }
 function publicReview(row){return {id:row.id,product_slug:row.product_slug,display_name:displayName(row.display_name),rating:row.rating,headline:row.headline,comment:row.comment,created_at:row.created_at,locale:row.locale};}
 async function published(db,slug){return (await all(db,"SELECT * FROM product_reviews WHERE product_slug=? AND status='approved' ORDER BY created_at,id",slug)).map(publicReview);}
 function markup(reviews,es=false){if(!reviews.length)return '';return '<section id="approvedProductReviews" data-no-translation><h2>'+(es?'Reseñas de compradores':'Buyer reviews')+'</h2>'+reviews.map(r=>'<article><h3>'+esc(r.headline)+'</h3><p>'+r.rating+'/5 · '+esc(r.display_name)+' · '+(es?'Compra Verificada':'Verified Buyer')+'</p><p>'+esc(r.comment)+'</p></article>').join('')+'</section>';}
 function rating(reviews){if(!reviews.length)return {};return {aggregateRating:{'@type':'AggregateRating',ratingValue:Number((reviews.reduce((n,r)=>n+r.rating,0)/reviews.length).toFixed(2)),reviewCount:reviews.length,bestRating:5,worstRating:1},review:reviews.map(r=>({'@type':'Review',author:{'@type':'Person',name:r.display_name},datePublished:r.created_at.slice(0,10),headline:r.headline,reviewBody:r.comment,reviewRating:{'@type':'Rating',ratingValue:r.rating,bestRating:5,worstRating:1}}))};}
 function page(content,es=false){return new Response('<!doctype html><html lang="'+(es?'es':'en')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+(es?'Tu reseña':'Your review')+'</title><style>body{margin:0;background:#f7f5f1;color:#25231f;font:16px/1.65 system-ui,sans-serif}main{max-width:720px;margin:40px auto;padding:28px;background:white;border:1px solid #e1dcd3;border-radius:16px;overflow-wrap:anywhere}h1{line-height:1.2}label{display:block;margin:16px 0 6px}input,textarea,select{box-sizing:border-box;max-width:100%;padding:12px;border:1px solid #aaa;border-radius:8px;font:inherit}textarea{width:100%;min-height:120px}button{padding:12px 20px;border:0;border-radius:8px;background:#30291d;color:white;font:inherit;cursor:pointer}a{color:#62451f}:focus-visible{outline:3px solid #946f32;outline-offset:3px}article{border-bottom:1px solid #ddd;padding:16px 0}@media(max-width:600px){main{margin:16px;padding:18px}}</style></head><body><main>'+content+'</main></body></html>',{headers:{...privateHeaders,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; form-action 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"}});}
 async function requestToken(request,env,purpose){const u=new URL(request.url);return verify(env,u.searchParams.get('token'),purpose);}
 function csv(rows){const cell=v=>{let s=String(v??'');if(/^\s*[=+@-]|^[\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};const keys=['email','name','source','locale','order_count','last_order_id','last_order_at','totalSpent','totalSpentCurrency','spendComplete','subscribedAt','subscribed','unsubscribed_at','created_at','updated_at'];return keys.join(',')+'\r\n'+rows.map(r=>keys.map(k=>cell(r[k])).join(',')).join('\r\n');}
 async function route(request,env,helpers){
  const u=new URL(request.url),path=u.pathname,admin=path.startsWith('/api/admin/'),internal=path.startsWith('/api/internal/');
  const own=admin||internal||['/review','/unsubscribe','/api/reviews','/feeds/product-reviews.xml'].includes(path);if(!own)return null;
  if(admin&&!await helpers.authorized(request,env))return json({error:'Unauthorized'},401);
  if(env.CONTACTS_ENABLED!=='true'||!env.CONTACTS_DB||!env.REVIEW_TOKEN_SECRET)return json({error:'Contacts/reviews module disabled or unconfigured'},503);
  const db=env.CONTACTS_DB;
  try{
   if(internal){if(request.method!=='POST')return json({error:'Method not allowed'},405);const raw=await body(request);if(!await signed(request,env,raw))return json({error:'Unauthorized bridge'},401);const data=JSON.parse(raw);
    if(path==='/api/internal/order-completed')return json(await importOrder(db,env,data));
    if(path==='/api/internal/newsletter-subscribe')return json(await newsletter(db,data));
    if(path==='/api/internal/review-delivery-authorize'){
     if(!['local','trustpilot'].includes(data.kind)||typeof data.lease!=='string')return json({allowed:false});
     const row=await stmt(db,`SELECT c.customer_email,s.unsubscribed_at,o.state,o.lease,c.product_slugs_json FROM contact_orders c JOIN subscribers s ON s.email=c.customer_email JOIN review_outbox o ON o.order_id=c.order_id AND o.kind=? WHERE c.order_id=?`,data.kind,data.order_id).first();
     return json({allowed:!!row&&row.customer_email===email(data.email)&&!row.unsubscribed_at&&row.state==='sending'&&row.lease===data.lease&&(data.kind!=='local'||JSON.parse(row.product_slugs_json).length>0)});
    }
    if(path==='/api/internal/review-invite-sent')return json(await ack(db,data));return json({error:'Not found'},404);
   }
   if(path==='/unsubscribe'){
    if(!['GET','POST'].includes(request.method))return json({error:'Method not allowed'},405);const p=await requestToken(request,env,'unsubscribe');if(!p)return page('<p>Invalid or expired link / Enlace no válido o caducado</p>');
    if(request.method==='POST'){if(request.headers.get('Origin')!==u.origin)return json({error:'Origin required'},403);await db.batch([stmt(db,'UPDATE subscribers SET subscribed=0,unsubscribed_at=?,updated_at=? WHERE email=?',iso(),iso(),p.id),stmt(db,"UPDATE review_outbox SET state='suppressed' WHERE state='queued' AND order_id IN (SELECT order_id FROM contact_orders WHERE customer_email=?)",p.id)]);return page('<p>Unsubscribed / Baja confirmada</p>');}
    return page('<h1>Unsubscribe / Darse de baja</h1><form method="post" action="'+esc(u.pathname+u.search)+'"><button>Confirm / Confirmar</button></form>');
   }
   if(path==='/review'){
    const p=await requestToken(request,env,'review');if(!p)return page('<p>Invalid or expired link / Enlace no válido o caducado</p>');const invite=await stmt(db,'SELECT r.*,c.locale FROM review_invites r JOIN contact_orders c USING(order_id) WHERE r.order_id=?',p.id).first();if(!invite||!await same(invite.token_hash,await hash(u.searchParams.get('token'))))return json({error:'Invalid invitation'},403);const es=locale(u.searchParams.get('lang')||invite.locale)==='es';
    if(request.method==='POST'){
     if(request.headers.get('Origin')!==u.origin)return json({error:'Origin required'},403);const reader=request.body?.getReader();let raw='',size=0;const decoder=new TextDecoder();if(!reader)return json({error:'Body required'},400);while(true){const chunk=await reader.read();if(chunk.done)break;size+=chunk.value.length;if(size>12000){await reader.cancel();return json({error:'Review too large'},413);}raw+=decoder.decode(chunk.value,{stream:true});}raw+=decoder.decode();const f=new URLSearchParams(raw),slug=f.get('product_slug'),stars=Number(f.get('rating')),name=(f.get('display_name')||'').trim(),headline=(f.get('headline')||'').trim(),comment=(f.get('comment')||'').trim();
     if(!JSON.parse(invite.product_slugs_json).includes(slug)||!Number.isInteger(stars)||stars<1||stars>5||!name||name.length>80||!headline||headline.length>150||comment.length<5||comment.length>4000)return json({error:'Invalid review fields'},400);
     await db.batch([stmt(db,"INSERT OR IGNORE INTO product_reviews(id,order_id,product_slug,customer_email,display_name,locale,rating,headline,comment,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,'pending',?)",crypto.randomUUID(),p.id,slug,invite.customer_email,displayName(name),es?'es':'en',stars,headline,comment,iso()),stmt(db,'UPDATE review_invites SET submitted_at=COALESCE(submitted_at,?) WHERE order_id=?',iso(),p.id)]);
     return page('<p>'+(es?'Gracias. Tu reseña está pendiente de moderación.':'Thank you. Your review is pending moderation.')+'</p>',es);
    }
    if(request.method!=='GET')return json({error:'Method not allowed'},405);
    const names=new Map((await helpers.catalog()).map(p=>[p.slug,p.name]));return page('<h1>'+(es?'Tu opinión sobre tu compra':'Your purchase review')+'</h1><a href="'+esc('/review?token='+encodeURIComponent(u.searchParams.get('token'))+'&lang='+(es?'en':'es'))+'">'+(es?'English':'Español')+'</a><p>'+(es?'Publicamos solo reseñas aprobadas; la puntuación no determina la aprobación.':'Only approved reviews are published; rating does not determine approval.')+'</p><form method="post" action="'+esc(u.pathname+u.search)+'"><label>'+(es?'Producto comprado':'Purchased product')+'<select name="product_slug">'+JSON.parse(invite.product_slugs_json).map(s=>'<option value="'+esc(s)+'">'+esc(names.get(s)||s)+'</option>').join('')+'</select></label><label>'+(es?'Puntuación':'Rating')+'<select name="rating">'+[1,2,3,4,5].map(n=>'<option>'+n+'</option>').join('')+'</select></label><label>'+(es?'Nombre público':'Public display name')+'<input name="display_name" required maxlength="80" placeholder="First L."><small>First L. / Nombre A.</small></label><label>'+(es?'Título':'Headline')+'<input name="headline" required maxlength="150"></label><label>'+(es?'Comentario':'Comment')+'<textarea name="comment" required minlength="5" maxlength="4000"></textarea></label><button>'+(es?'Enviar para moderación':'Submit for moderation')+'</button></form>',es);
   }
   if(path==='/api/reviews'){if(request.method!=='GET')return json({error:'Method not allowed'},405);return json({reviews:await published(db,u.searchParams.get('slug')||'')});}
   if(path==='/feeds/product-reviews.xml'){if(!['GET','HEAD'].includes(request.method))return json({error:'Method not allowed'},405);const rows=await all(db,"SELECT * FROM product_reviews WHERE status='approved' ORDER BY id LIMIT 10000"),catalog=new Map((await helpers.catalog()).map(p=>[p.slug,p]));const xml='<?xml version="1.0" encoding="UTF-8"?><feed xmlns:vc="http://www.w3.org/2007/XMLSchema-versioning" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.google.com/shopping/reviews/schema/product/2.3/product_reviews.xsd"><version>2.3</version><publisher><name>PerfumeRegistry</name><favicon>'+origin+'/assets/logo.png</favicon></publisher><reviews>'+rows.filter(r=>catalog.has(r.product_slug)).map(r=>{const p=catalog.get(r.product_slug);return '<review><review_id>'+esc(r.id)+'</review_id><reviewer><name>'+esc(displayName(r.display_name))+'</name></reviewer><review_timestamp>'+r.created_at+'</review_timestamp><title>'+esc(r.headline)+'</title><content>'+esc(r.comment)+'</content><review_url type="group">'+origin+'/products/'+esc(r.product_slug)+'</review_url><ratings><overall min="1" max="5">'+r.rating+'</overall></ratings><products><product><product_ids><skus><sku>'+esc(p.id)+'</sku></skus><brands><brand>'+esc(p.brand)+'</brand></brands></product_ids><product_name>'+esc(p.name)+'</product_name><product_url>'+origin+'/products/'+esc(p.slug)+'</product_url></product></products><is_spam>false</is_spam><collection_method>post_fulfillment</collection_method><is_verified_purchase>true</is_verified_purchase></review>';}).join('')+'</reviews></feed>';return new Response(request.method==='HEAD'?null:xml,{headers:{...privateHeaders,'Content-Type':'application/xml; charset=utf-8'}});}
   if(admin){
    if(path==='/api/admin/subscribers'||path==='/api/admin/subscribers/export.csv'){
     if(request.method!=='GET')return json({error:'Method not allowed'},405);const clauses=[],args=[];for(const field of ['source','locale','subscribed'])if(u.searchParams.has(field)){clauses.push(field+'=?');args.push(u.searchParams.get(field));}if(u.searchParams.get('q')){clauses.push('(email LIKE ? OR name LIKE ?)');args.push('%'+u.searchParams.get('q').slice(0,100)+'%','%'+u.searchParams.get('q').slice(0,100)+'%');}if(u.searchParams.get('after')){clauses.push('email>?');args.push(u.searchParams.get('after'));}const rows=await contactRows(db,await all(db,'SELECT * FROM subscribers'+(clauses.length?' WHERE '+clauses.join(' AND '):'')+' ORDER BY email LIMIT 500',...args));
     if(path.endsWith('.csv'))return new Response(csv(rows),{headers:{...privateHeaders,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="subscribers.csv"'}});
     const kpi=await stmt(db,`SELECT (SELECT count(*) FROM subscribers) total_contacts,(SELECT count(*) FROM subscribers WHERE subscribed=1 AND unsubscribed_at IS NULL) active_subscribers,(SELECT count(*) FROM subscribers WHERE order_count>0) order_buyers,(SELECT count(*) FROM product_reviews WHERE status='pending') pending_reviews,(SELECT count(*) FROM product_reviews WHERE status='approved') approved_reviews`).first();return json({subscribers:rows,next_after:rows.length===500?rows.at(-1).email:null,kpi});
    }
    if(path==='/api/admin/reviews'&&request.method==='GET'){const status=u.searchParams.get('status')||'pending';if(!['pending','approved','rejected'].includes(status))throw Error('Invalid status');return json({reviews:await all(db,`SELECT r.*,o.state trustpilot_status FROM product_reviews r LEFT JOIN review_outbox o ON o.order_id=r.order_id AND o.kind='trustpilot' WHERE r.status=? AND r.id>? ORDER BY r.id LIMIT 100`,status,u.searchParams.get('after')||'')});}
    if(path==='/api/admin/reviews/moderate'&&request.method==='POST'){const data=JSON.parse(await body(request));if(!['approved','rejected'].includes(data.status))throw Error('Invalid moderation status');const row=await stmt(db,'UPDATE product_reviews SET status=?,approved_at=?,moderated_at=? WHERE id=? RETURNING product_slug',data.status,data.status==='approved'?iso():null,iso(),data.id).first();if(!row)return json({error:'Review not found'},404);return json({ok:true,product_slug:row.product_slug,cache:'no-store; next request reads approved rows',trustpilot_triggered:false});}
    if(path==='/api/admin/review-invites/send'&&request.method==='POST'){const data=JSON.parse(await body(request));return json(await batchInvites(db,env,data.limit,data.dry_run!==false));}
    if(path==='/api/admin/contacts/sync'&&request.method==='POST'){
     const data=JSON.parse(await body(request));if(!Array.isArray(data.orders)||data.orders.length>50)throw Error('At most 50 orders per page');let processed=0;for(const order of data.orders){if(data.dry_run!==false){if(order.verified!==true||order.status!=='completed')throw Error('Verified completed orders required');}else await importOrder(db,env,order);processed++;}return json({ok:true,processed,dry_run:data.dry_run!==false,next_cursor:data.next_cursor||null});
    }return json({error:'Not found'},404);
   }
  }catch(e){return json({error:/D1|SQLITE|database|constraint/i.test(e.message)?'Database operation failed':String(e.message).slice(0,200)},400);}
  return json({error:'Not found'},404);
 }
 async function decorate(request,response,env){
  if(env.CONTACTS_ENABLED!=='true'||!env.CONTACTS_DB||!response.ok||request.method!=='GET'||!response.headers.get('content-type')?.includes('text/html'))return response;
  const u=new URL(request.url),match=u.pathname.match(/^\/(es\/productos|products)\/([a-z0-9-]+)$/);if(!match)return new HTMLRewriter().on('body',{element(e){e.setAttribute('data-review-hub','');e.append('<script src="/assets/product-reviews.js" defer></script>',{html:true});}}).transform(response);let reviews,readTimer;try{reviews=await Promise.race([published(env.CONTACTS_DB,match[2]),new Promise((_,reject)=>{readTimer=setTimeout(()=>reject(Error('Reviews unavailable')),350);})]);}catch(_){return response;}finally{clearTimeout(readTimer);}const data=rating(reviews),es=match[1].startsWith('es');
  let buffer='';const transformed=new HTMLRewriter().on('body',{element(e){e.setAttribute('data-review-hub','');e.append('<script src="/assets/product-reviews.js" defer></script>',{html:true});}}).on('#approvedProductReviews',{element(e){e.remove();}}).on('#pdDesc',{element(e){if(reviews.length)e.after(markup(reviews,es),{html:true});}}).on('script[type="application/ld+json"]',{text(chunk){buffer+=chunk.text;if(!chunk.lastInTextNode){chunk.replace('');return;}const raw=buffer;buffer='';try{const value=JSON.parse(raw);const visit=v=>{if(!v||typeof v!=='object')return;if(v['@type']==='Product'){delete v.aggregateRating;delete v.review;Object.assign(v,data);}if(v['@graph'])v['@graph'].forEach(visit);};visit(value);chunk.replace(JSON.stringify(value).replace(/</g,'\\u003c'),{html:true});}catch(_){chunk.replace(raw,{html:true});}}}).transform(response);
  transformed.headers.set('Cache-Control','no-store, private');transformed.headers.set('CDN-Cache-Control','no-store');transformed.headers.delete('etag');return transformed;
 }
 return {route,decorate,token,verify,mac,hash,importOrder,newsletter,batchInvites,published,markup,rating,csv};
});
// generated-review-hub:end

// --- 8. MAIN WORKER ---

async function readVideoBody(request) {
  const MAX = 20 * 1024 * 1024;
  const type = request.headers.get('Content-Type') || '';
  if (!/^video\/webm(?:;|$)/i.test(type)) return new Response('Expected video/webm', {status:415});
  if (!request.body) return new Response('Empty video', {status:400});
  const reader = request.body.getReader(), chunks = []; let size = 0;
  while (true) {
    const {done, value} = await reader.read(); if (done) break;
    size += value.byteLength;
    if (size > MAX) { await reader.cancel(); return new Response('Video exceeds 20 MiB', {status:413}); }
    chunks.push(value);
  }
  if (!size) return new Response('Empty video', {status:400});
  return new Blob(chunks).arrayBuffer();
}

// Password stays on the server. Browser media uploads use a short-lived signed,
// HttpOnly session; private authoring HTML is never served by the asset fallback.
const ADMIN_COOKIE = '__Host-pr_admin';
const loginAttempts = new Map(); // Best-effort per-isolate throttle; not a global rate limiter.
const adminHeaders = {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store, private','CDN-Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data: blob:; connect-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"};
const PAY_TEST_PURPOSE = 'admin-payment-test';
async function payTestStripe(env, method, path, params) {
  const secret = env.STRIPE_SECRET_KEY;
  if (!secret) throw Error('Payment testing is not configured yet. Add the STRIPE_SECRET_KEY Worker secret.');
  let url = 'https://api.stripe.com/v1/' + path;
  const headers = { Authorization: 'Bearer ' + secret };
  let body;
  if (method === 'GET') {
    const qs = params ? new URLSearchParams(params).toString() : '';
    if (qs) url += '?' + qs;
  } else {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    body = new URLSearchParams(params || {}).toString();
  }
  const response = await fetch(url, { method, headers, body });
  let data = null;
  try { data = await response.json(); } catch (_) {}
  if (!response.ok) {
    const message = data && data.error && data.error.message ? String(data.error.message) : 'Stripe request failed';
    const error = new Error(message);
    error.stripeStatus = response.status;
    throw error;
  }
  return data || {};
}
async function payTestBody(request) {
  const reader = request.body && request.body.getReader ? request.body.getReader() : null;
  if (!reader) return {};
  let size = 0;
  const chunks = [];
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 8192) { try { await reader.cancel(); } catch (_) {} throw Error('Request too large'); }
    chunks.push(value);
  }
  const text = await new Blob(chunks).text();
  if (!text) return {};
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw Error('Invalid request');
  return parsed;
}
async function handleAdminPayTest(request, env, path) {
  const jsonHeaders = { ...adminHeaders, 'Content-Type': 'application/json; charset=utf-8' };
  const reply = (payload, status = 200) => Response.json(payload, { status, headers: jsonHeaders });
  if (!await authorizedAdmin(request, env)) return reply({ error: 'Unauthorized' }, 401);
  if (!env.STRIPE_SECRET_KEY) return reply({ error: 'Payment testing is not configured yet. Add the STRIPE_SECRET_KEY Worker secret.' }, 503);
  try {
    if (path === '/admin/api/pay-test/list' && request.method === 'GET') {
      let intents = [];
      try {
        const search = await payTestStripe(env, 'GET', 'payment_intents/search', {
          query: "metadata['purpose']:'" + PAY_TEST_PURPOSE + "'",
          limit: '20',
          'expand[]': 'data.latest_charge'
        });
        intents = Array.isArray(search.data) ? search.data : [];
      } catch (_) {
        const listed = await payTestStripe(env, 'GET', 'payment_intents', { limit: '30', 'expand[]': 'data.latest_charge' });
        intents = (Array.isArray(listed.data) ? listed.data : []).filter(i => i && i.metadata && i.metadata.purpose === PAY_TEST_PURPOSE);
      }
      const payments = intents.filter(i => i && typeof i.id === 'string' && i.id.startsWith('pi_')).map(i => {
        const charge = i.latest_charge && typeof i.latest_charge === 'object' ? i.latest_charge : null;
        const refundedAmount = charge ? Number(charge.amount_refunded || 0) : 0;
        const email = (i.receipt_email || (charge && charge.receipt_email) || '');
        return {
          id: i.id,
          amount: Number(i.amount || 0),
          currency: i.currency || 'usd',
          status: String(i.status || ''),
          created: Number(i.created || 0),
          email: typeof email === 'string' ? email : '',
          refundedAmount,
          refunded: refundedAmount > 0,
          fullyRefunded: !!(charge && charge.refunded)
        };
      }).sort((a, b) => b.created - a.created);
      return reply({ configured: true, payments });
    }
    if (path === '/admin/api/pay-test/session' && request.method === 'POST') {
      const body = await payTestBody(request);
      const amountCents = Number(body.amountCents);
      if (!Number.isInteger(amountCents) || amountCents < 50 || amountCents > 50000) return reply({ error: 'Choose an amount between $0.50 and $500.00.' }, 400);
      const email = typeof body.email === 'string' ? body.email.trim() : '';
      if (email && !/^[^@\s]{1,64}@[^@\s]{1,120}\.[A-Za-z]{2,}$/.test(email)) return reply({ error: 'Enter a valid receipt email, or leave it blank.' }, 400);
      const origin = new URL(request.url).origin;
      const params = {
        mode: 'payment',
        success_url: origin + '/admin?paytest=success',
        cancel_url: origin + '/admin?paytest=cancel',
        'line_items[0][quantity]': '1',
        'line_items[0][price_data][currency]': 'usd',
        'line_items[0][price_data][unit_amount]': String(amountCents),
        'line_items[0][price_data][product_data][name]': 'Perfume Registry payment test',
        'payment_intent_data[metadata][purpose]': PAY_TEST_PURPOSE,
        'payment_intent_data[description]': 'Admin payment test',
        'metadata[purpose]': PAY_TEST_PURPOSE
      };
      if (email) params.customer_email = email;
      const session = await payTestStripe(env, 'POST', 'checkout/sessions', params);
      if (!session || typeof session.url !== 'string' || !/^https:\/\/checkout\.stripe\.com\//.test(session.url)) return reply({ error: 'Stripe did not return a checkout link.' }, 502);
      return reply({ url: session.url, id: String(session.id || '') });
    }
    if (path === '/admin/api/pay-test/refund' && request.method === 'POST') {
      const body = await payTestBody(request);
      const paymentIntentId = typeof body.paymentIntentId === 'string' ? body.paymentIntentId : '';
      if (!/^pi_[A-Za-z0-9]{1,200}$/.test(paymentIntentId)) return reply({ error: 'Missing the payment to refund.' }, 400);
      const refund = await payTestStripe(env, 'POST', 'refunds', { payment_intent: paymentIntentId, reason: 'requested_by_customer' });
      return reply({ refunded: true, status: String(refund.status || 'pending'), amount: Number(refund.amount || 0) });
    }
    return reply({ error: 'Not found' }, 404);
  } catch (error) {
    const message = error && error.message ? String(error.message) : 'Payment test failed';
    const status = error && error.stripeStatus === 401 ? 502 : 400;
    return reply({ error: message }, status);
  }
}

async function adminKey(secret) {
  return crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
const hex = bytes => [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('');
async function newAdminSession(secret) {
  const payload = `${Date.now()+4*60*60*1000}.${crypto.randomUUID()}`;
  return payload+'.'+hex(await crypto.subtle.sign('HMAC',await adminKey(secret),new TextEncoder().encode(payload)));
}
async function validAdminSession(request, secret) {
  if (!secret) return false;
  const token = (request.headers.get('Cookie')||'').split(';').map(c=>c.trim()).find(c=>c.startsWith(ADMIN_COOKIE+'='))?.slice(ADMIN_COOKIE.length+1)||'';
  const parts=token.split('.');
  if(parts.length!==3 || !/^\d+$/.test(parts[0]) || Number(parts[0])<Date.now() || Number(parts[0])>Date.now()+4*60*60*1000 || !/^[a-f0-9]{64}$/.test(parts[2])) return false;
  const signature=Uint8Array.from(parts[2].match(/../g),n=>parseInt(n,16));
  return crypto.subtle.verify('HMAC',await adminKey(secret),signature,new TextEncoder().encode(parts[0]+'.'+parts[1]));
}
async function matchesAdminPassword(value, secret) {
  const encode=new TextEncoder();
  const hashes=await Promise.all([value,secret].map(v=>crypto.subtle.digest('SHA-256',encode.encode(v))));
  const left=new Uint8Array(hashes[0]),right=new Uint8Array(hashes[1]);let mismatch=0;
  for(let i=0;i<left.length;i++)mismatch|=left[i]^right[i];
  return mismatch===0;
}
async function authorizedAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  // Existing trusted upload tools continue to work without browser sessions.
  const supplied=request.headers.get('X-Admin-Password');
  if (supplied && await matchesAdminPassword(supplied,env.ADMIN_PASSWORD)) return true;
  if (!['GET','HEAD'].includes(request.method) && request.headers.get('Origin')!==new URL(request.url).origin) return false;
  return validAdminSession(request,env.ADMIN_PASSWORD);
}
function adminLogin(message='', status=200) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin dashboard login</title></head><body style="font-family:system-ui;background:#f7f6f2;padding:40px 20px"><main style="max-width:400px;margin:8vh auto;padding:28px;background:white;border-radius:16px"><h1>Admin dashboard</h1><p>Sign in to manage orders, newsletter subscribers and price-free product videos.</p><p role="status">${message}</p><form method="post" action="/admin/login"><label>Admin password<input name="password" type="password" autocomplete="current-password" required maxlength="256" style="display:block;width:100%;box-sizing:border-box;margin:12px 0;padding:12px"></label><button type="submit" style="padding:12px 20px">Sign in</button></form></main></body></html>`,{status,headers:adminHeaders});
}
/*PTO-BEGIN*/
// Admin test orders: realistic-looking orders flagged TEST, stored only in the admin test table (never in the real orders service).
const PTO_NOTE = 'TEST ORDER - not a real sale. No product will ship and it is excluded from revenue totals.';
async function ptoDb(env) {
  if (!env.CONTACTS_DB) throw Error('Test orders need the CONTACTS_DB binding.');
  await env.CONTACTS_DB.prepare('CREATE TABLE IF NOT EXISTS admin_test_orders (id TEXT PRIMARY KEY, created TEXT NOT NULL, session_id TEXT, data TEXT NOT NULL)').run();
  return env.CONTACTS_DB;
}
function ptoItems(raw) {
  const list = (Array.isArray(raw) ? raw : []).slice(0, 25).map(i => {
    const price = Number(i && i.price), quantity = Math.floor(Number(i && i.quantity) || 1);
    if (!i || !(price > 0) || price > 100000 || quantity < 1 || quantity > 99) return null;
    const clean = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
    return { id: clean(i.id, 64), sku: clean(i.id, 64), name: clean(i.name, 200), brand: clean(i.brand, 100), size: clean(i.size, 40), quantity, price, unitPrice: price, lineTotal: Math.round(price * quantity * 100) / 100 };
  }).filter(Boolean);
  if (!list.length) throw Error('Pick at least one product.');
  return list;
}
async function handleAdminTestOrders(request, env, path) {
  const jsonHeaders = { ...adminHeaders, 'Content-Type': 'application/json; charset=utf-8' };
  const reply = (payload, status = 200) => Response.json(payload, { status, headers: jsonHeaders });
  if (!await authorizedAdmin(request, env)) return reply({ error: 'Unauthorized' }, 401);
  try {
    const db = await ptoDb(env);
    const url = new URL(request.url);
    if (request.method === 'GET') {
      const { results } = await db.prepare('SELECT id, session_id, data FROM admin_test_orders ORDER BY created DESC LIMIT 100').all();
      const orders = [];
      for (const row of results || []) {
        let d = {}; try { d = JSON.parse(row.data); } catch (_) {}
        if (row.session_id && env.STRIPE_SECRET_KEY && !/paid|refunded/.test(d.paymentStatus || '')) {
          try {
            const s = await payTestStripe(env, 'GET', 'checkout/sessions/' + row.session_id, { 'expand[]': 'payment_intent.latest_charge' });
            const pi = s.payment_intent && typeof s.payment_intent === 'object' ? s.payment_intent : null;
            const ch = pi && pi.latest_charge && typeof pi.latest_charge === 'object' ? pi.latest_charge : null;
            const label = ch && ch.refunded ? 'refunded' : s.payment_status === 'paid' ? 'paid (real Stripe charge, test order)' : 'awaiting Stripe payment';
            if (label !== d.paymentStatus) { d.paymentStatus = label; await db.prepare('UPDATE admin_test_orders SET data=? WHERE id=?').bind(JSON.stringify(d), row.id).run(); }
            if (pi) d.paymentIntentId = pi.id;
          } catch (_) {}
        }
        orders.push({ ...d, orderId: row.id, isTest: true });
      }
      return reply({ orders });
    }
    if (request.method === 'DELETE') {
      const id = url.searchParams.get('id') || '';
      if (!/^TEST-PR-[0-9a-f]{8}$/.test(id)) return reply({ error: 'Not a test order' }, 400);
      await db.prepare('DELETE FROM admin_test_orders WHERE id=?').bind(id).run();
      return reply({ ok: true });
    }
    if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
    const body = await payTestBody(request);
    const items = ptoItems(body.items);
    const subtotal = Math.round(items.reduce((s, i) => s + i.lineTotal, 0) * 100) / 100;
    const shipping = subtotal >= 100 ? 0 : 7.95;
    const total = Math.round((subtotal + shipping) * 100) / 100;
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    if (email && !/^[^@\s]{1,64}@[^@\s]{1,120}\.[A-Za-z]{2,}$/.test(email)) return reply({ error: 'Enter a valid receipt email, or leave it blank.' }, 400);
    const id = 'TEST-PR-' + crypto.randomUUID().slice(0, 8);
    const now = new Date().toISOString();
    const data = { orderDate: now, date: now, status: 'test', total, subtotal, shipping, discount: 0, items, line_items: items,
      customer: { name: 'Test Customer', email: email || 'test-customer@example.com', phone: '' },
      shippingAddress: { name: 'Test Customer', line1: '123 Test Street', city: 'Test City', state: 'NY', postal_code: '10001', country: 'US' },
      testNote: PTO_NOTE, paymentStatus: body.charge ? 'awaiting Stripe payment' : 'simulated - no payment taken' };
    let sessionId = null, checkoutUrl = null;
    if (body.charge) {
      const origin = url.origin;
      const params = { mode: 'payment', success_url: origin + '/admin?paytest=success', cancel_url: origin + '/admin?paytest=cancel',
        'payment_intent_data[metadata][purpose]': PAY_TEST_PURPOSE, 'payment_intent_data[metadata][test_order]': id,
        'payment_intent_data[description]': 'Perfume Registry test order ' + id, 'metadata[purpose]': PAY_TEST_PURPOSE, 'metadata[test_order]': id };
      items.forEach((it, n) => {
        params['line_items[' + n + '][quantity]'] = String(it.quantity);
        params['line_items[' + n + '][price_data][currency]'] = 'usd';
        params['line_items[' + n + '][price_data][unit_amount]'] = String(Math.round(it.price * 100));
        params['line_items[' + n + '][price_data][product_data][name]'] = ('[TEST] ' + [it.brand, it.name].filter(Boolean).join(' ')).slice(0, 120);
      });
      if (shipping) {
        const n = items.length;
        params['line_items[' + n + '][quantity]'] = '1';
        params['line_items[' + n + '][price_data][currency]'] = 'usd';
        params['line_items[' + n + '][price_data][unit_amount]'] = String(Math.round(shipping * 100));
        params['line_items[' + n + '][price_data][product_data][name]'] = 'Shipping';
      }
      if (email) params.customer_email = email;
      const session = await payTestStripe(env, 'POST', 'checkout/sessions', params);
      if (!session || typeof session.url !== 'string' || !/^https:\/\/checkout\.stripe\.com\//.test(session.url)) return reply({ error: 'Stripe did not return a checkout link.' }, 502);
      sessionId = String(session.id || ''); checkoutUrl = session.url;
    }
    await db.prepare('INSERT INTO admin_test_orders (id, created, session_id, data) VALUES (?,?,?,?)').bind(id, now, sessionId, JSON.stringify(data)).run();
    return reply({ ok: true, id, total, url: checkoutUrl });
  } catch (err) {
    return reply({ error: err && err.message ? String(err.message) : 'Test order failed' }, err && err.stripeStatus ? 502 : 400);
  }
}
/*PTO-END*/
// Fixed upstream + exact route/method allowlist: never expose an arbitrary proxy.
async function handleAdminData(request, env, path) {
  const routes = {
    '/admin/api/orders': {path:'/api/orders',methods:['GET','POST','DELETE']},
    '/admin/api/newsletter': {path:'/api/newsletter',methods:['GET']},
    '/admin/api/prospect-creators': {path:'/api/prospect-creators',methods:['GET']}
  };
  const jsonHeaders={...adminHeaders,'Content-Type':'application/json; charset=utf-8'};
  const error=(message,status)=>Response.json({error:message},{status,headers:jsonHeaders});
  const route=routes[path];
  if(!route)return error('Not found',404);
  if(!await authorizedAdmin(request,env))return error('Unauthorized',401);
  if(!route.methods.includes(request.method))return error('Method not allowed',405);
  const upstream=new URL(route.path,'https://orders-api.khatrihemant.workers.dev');
  const id=new URL(request.url).searchParams.get('id');
  if(id && path==='/admin/api/orders')upstream.searchParams.set('id',id);
  if(request.method==='DELETE'&&!id)return error('Missing order id',400);
  let body;
  if(request.method==='POST'){
    if(!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||''))return error('Expected application/json',415);
    const reader=request.body?.getReader();if(!reader)return error('Missing body',400);
    const chunks=[];let size=0;
    while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>1024*1024){await reader.cancel();return error('Order update exceeds 1 MiB',413);}chunks.push(value);}
    body=await new Blob(chunks).text();
    try{const data=JSON.parse(body);if(!data||typeof data!=='object'||Array.isArray(data))return error('Expected order object',400);}catch(_){return error('Invalid JSON',400);}
  }
  const headers={'Accept':'application/json','X-Admin-Password':env.ORDERS_ADMIN_PASSWORD||env.ADMIN_PASSWORD};
  if(body)headers['Content-Type']='application/json';
  try{
    const forwarded=new Request(upstream,{method:request.method,headers,...(body?{body}:{}),redirect:'manual'});
    const response=env.ORDERS_SERVICE?await env.ORDERS_SERVICE.fetch(forwarded):await fetch(forwarded);
    if(response.status===401||response.status===403)return error('Orders service rejected server credentials. Check the ORDERS_ADMIN_PASSWORD Worker secret.',502);
    if(response.status>=300&&response.status<400)return error('Orders service returned an unexpected redirect',502);
    if(response.status===204)return new Response(null,{status:204,headers:jsonHeaders});
    if(!/^application\/json(?:;|$)/i.test(response.headers.get('Content-Type')||''))return error('Orders service returned an unexpected response',502);
    // Rebuild headers: upstream cookies, CORS/cache headers and redirects never escape.
    return new Response(response.body,{status:response.status,headers:jsonHeaders});
  }catch(_){return error('Orders service is unavailable. Try again later.',502);}
}

// --- Checkout item capture -------------------------------------------------
// The orders service can finish a Stripe order without line items, so keep a
// first-party copy of the cart that was submitted. This is a recovery aid, not
// an authority on price: totals must reconcile before anything is stored.
const CHECKOUT_CAPTURE_MAX_BYTES = 32 * 1024;
const CHECKOUT_CAPTURE_MAX_ITEMS = 50;
const CHECKOUT_CAPTURE_ORDER_ID = /^PR-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const checkoutCaptureHeaders = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','CDN-Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'};
function checkoutCaptureCents(value) {
  const raw = typeof value === 'string' ? value.replace(/[^0-9.\-]/g, '') : value;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}
function checkoutCaptureLine(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
  const id = String(item.id ?? item.productId ?? '').trim();
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return null;
  const quantity = Number(item.quantity ?? item.qty);
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100) return null;
  const priceCents = checkoutCaptureCents(item.price ?? item.unitPrice);
  if (priceCents === null || priceCents < 1 || priceCents > 10000000) return null;
  return {
    id,
    name: String(item.name || 'Fragrance').replace(/\s+/g, ' ').trim().slice(0, 200),
    brand: String(item.brand || '').replace(/\s+/g, ' ').trim().slice(0, 100),
    size: String(item.size || '').trim().slice(0, 40),
    quantity,
    price: priceCents / 100,
    lineTotalCents: priceCents * quantity
  };
}
function normalizeCheckoutCapture(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const orderId = String(data.orderId || '');
  if (!CHECKOUT_CAPTURE_ORDER_ID.test(orderId)) return null;
  const list = Array.isArray(data.items) ? data.items : [];
  if (!list.length || list.length > CHECKOUT_CAPTURE_MAX_ITEMS) return null;
  const items = [], seen = new Set();
  for (const raw of list) {
    const line = checkoutCaptureLine(raw);
    if (!line || seen.has(line.id)) return null;
    seen.add(line.id);
    items.push(line);
  }
  // Subtotal comes from the lines, never from the client. The declared total
  // must still agree within two cents so a mismatched cart is not stored.
  const subtotalCents = items.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const shippingCents = checkoutCaptureCents(data.shipping ?? 0);
  const discountCents = checkoutCaptureCents(data.discount ?? 0);
  const totalCents = checkoutCaptureCents(data.total ?? 0);
  if (shippingCents === null || discountCents === null || totalCents === null) return null;
  if (totalCents < 1 || totalCents > 10000000) return null;
  if (Math.abs(subtotalCents + shippingCents - discountCents - totalCents) > 2) return null;
  return {orderId, items, subtotalCents, shippingCents, discountCents, totalCents};
}
async function readBoundedText(request, limit) {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let out = '', size = 0;
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) { await reader.cancel(); return null; }
    out += decoder.decode(value, {stream: true});
  }
  return out + decoder.decode();
}
async function handleCheckoutCapture(request, env) {
  const fail = (status, error) => new Response(JSON.stringify({error}), {status, headers: checkoutCaptureHeaders});
  if (request.method !== 'POST') return new Response(null, {status: 405, headers: {...checkoutCaptureHeaders, Allow: 'POST'}});
  if (request.headers.get('Origin') !== new URL(request.url).origin) return fail(403, 'Origin required');
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') || '')) return fail(415, 'Expected application/json');
  if (!env.CONTACTS_DB) return fail(503, 'Checkout capture unavailable');
  const text = await readBoundedText(request, CHECKOUT_CAPTURE_MAX_BYTES);
  if (text === null) return fail(413, 'Checkout capture too large');
  let data;
  try { data = JSON.parse(text); } catch (_) { return fail(400, 'Invalid JSON'); }
  const capture = normalizeCheckoutCapture(data);
  if (!capture) return fail(422, 'Invalid checkout capture');
  try {
    await env.CONTACTS_DB.prepare(
      'INSERT OR IGNORE INTO checkout_item_captures (order_id,items_json,subtotal_cents,shipping_cents,discount_cents,total_cents,created_at) VALUES (?,?,?,?,?,?,?)'
    ).bind(
      capture.orderId,
      JSON.stringify(capture.items),
      capture.subtotalCents,
      capture.shippingCents,
      capture.discountCents,
      capture.totalCents,
      new Date().toISOString()
    ).run();
  } catch (_) {
    return fail(503, 'Checkout capture unavailable');
  }
  return new Response(null, {status: 204, headers: checkoutCaptureHeaders});
}
async function handleAdminCheckoutCapture(request, env) {
  const fail = (status, error) => new Response(JSON.stringify({error}), {status, headers: checkoutCaptureHeaders});
  if (request.method !== 'GET') return new Response(null, {status: 405, headers: {...checkoutCaptureHeaders, Allow: 'GET'}});
  if (!await authorizedAdmin(request, env)) return fail(401, 'Unauthorized');
  if (!env.CONTACTS_DB) return fail(503, 'Checkout capture unavailable');
  const id = String(new URL(request.url).searchParams.get('id') || '');
  if (!CHECKOUT_CAPTURE_ORDER_ID.test(id)) return fail(400, 'Invalid order id');
  let row;
  try {
    row = await env.CONTACTS_DB.prepare(
      'SELECT order_id,items_json,subtotal_cents,shipping_cents,discount_cents,total_cents,created_at FROM checkout_item_captures WHERE order_id=?'
    ).bind(id).first();
  } catch (_) {
    return fail(503, 'Checkout capture unavailable');
  }
  if (!row) return fail(404, 'No checkout capture for this order');
  let items = [];
  try { items = JSON.parse(row.items_json) || []; } catch (_) { items = []; }
  if (!Array.isArray(items)) items = [];
  return new Response(JSON.stringify({
    orderId: row.order_id,
    items,
    subtotal: Number(row.subtotal_cents || 0) / 100,
    shipping: Number(row.shipping_cents || 0) / 100,
    discount: Number(row.discount_cents || 0) / 100,
    total: Number(row.total_cents || 0) / 100,
    capturedAt: row.created_at || null,
    // Client-submitted cart: useful for fulfilment, never proof of paid price.
    verified: false
  }), {status: 200, headers: checkoutCaptureHeaders});
}
// --- end checkout item capture ---------------------------------------------

async function handleAdmin(request, env, path) {
  // Reject encoded/private paths as well as extensionless and trailing-slash forms.
  let normalized=path;
  try { for(let i=0;i<4;i++){const next=decodeURIComponent(normalized);if(next===normalized)break;normalized=next;} } catch (_) {return new Response('Bad path',{status:400});}
  normalized=normalized.replace(/\\/g,'/').replace(/\/+/g,'/');
  if (/^\/_private(?:\/|$)/i.test(normalized) || /^\/marketing-automation-hub(?:\/|$)/i.test(normalized)) return new Response('Not found',{status:404,headers:adminHeaders});
  if (!/^\/admin(?:\.html)?(?:\/|$)/i.test(normalized)) return null;
  if (!env.ADMIN_PASSWORD) return adminLogin('Admin access is not configured. The site owner must set the ADMIN_PASSWORD Worker secret.',503);
  if (normalized === '/admin/api/checkout-items') return handleAdminCheckoutCapture(request,env);
/*PTO-BEGIN*/
  if (normalized === '/admin/api/test-orders') return handleAdminTestOrders(request,env,normalized);
/*PTO-END*/
  if (normalized.startsWith('/admin/api/pay-test')) return handleAdminPayTest(request,env,normalized);
  if (normalized.startsWith('/admin/api/')) return handleAdminData(request,env,normalized);
  if (normalized==='/admin/login' && ['GET','HEAD'].includes(request.method)) return new Response(null,{status:303,headers:{...adminHeaders,Location:'/admin.html'}});
  if (normalized==='/admin/login' && request.method==='POST') {
    if(request.headers.get('Origin')!==new URL(request.url).origin) return adminLogin('Sign-in was blocked because the browser did not send a matching site origin. Reload this page and try again on the same site address.',403);
    const ip=request.headers.get('CF-Connecting-IP')||'unknown';
    const now=Date.now();
    for(const [key,value] of loginAttempts)if(value.until<now)loginAttempts.delete(key);
    const attempts=loginAttempts.get(ip)||{count:0,until:now+15*60*1000};
    if(attempts.count>=5)return adminLogin('Too many attempts. Try again later.',429);
    attempts.count++;loginAttempts.set(ip,attempts);
    if(loginAttempts.size>1000)loginAttempts.delete(loginAttempts.keys().next().value);
    // Stream-bound the form rather than trusting Content-Length.
    let body='',size=0;const reader=request.body?.getReader();
    if(reader){const decoder=new TextDecoder();while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();return adminLogin('Form too large.',413);}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();}
    const password=new URLSearchParams(body).get('password')||'';
    if(!await matchesAdminPassword(password,env.ADMIN_PASSWORD))return adminLogin('Incorrect password.',401);
    loginAttempts.delete(ip);
    const token=await newAdminSession(env.ADMIN_PASSWORD);
    return new Response(null,{status:303,headers:{...adminHeaders,Location:'/admin.html','Set-Cookie':`${ADMIN_COOKIE}=${token}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=14400`}});
  }
  if(normalized==='/admin/logout' && request.method==='POST') {
    if(request.headers.get('Origin')!==new URL(request.url).origin)return new Response('Forbidden',{status:403,headers:adminHeaders});
    return new Response(null,{status:303,headers:{...adminHeaders,Location:'/admin.html','Set-Cookie':`${ADMIN_COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`}});
  }
  if(!['/admin','/admin/','/admin.html'].includes(normalized))return new Response('Not found',{status:404,headers:adminHeaders});
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:adminHeaders});
  if(!await validAdminSession(request,env.ADMIN_PASSWORD))return adminLogin();
  const asset=await env.ASSETS.fetch(new Request(new URL('/_private/admin',request.url)));
  if(!asset.ok)return new Response('Admin page missing from deployment',{status:503,headers:adminHeaders});
  const html=await asset.text();
  if(!html.includes('id="genVideoBtn"'))return new Response('Admin page missing from deployment',{status:503,headers:adminHeaders});
  return new Response(request.method==='HEAD'?null:html.replace('<script>','<script>window.__MEDIA_ADMIN_SESSION=true;').replace('</body>','<script src="/assets/shorts-admin.js" defer></script></body>'),{headers:adminHeaders});
}

// Dedicated automation credential is scoped to publishing, not customer/admin data.
async function authorizedShortPublisher(request, env) {
  const bearer=(request.headers.get('Authorization')||'').match(/^Bearer (.+)$/)?.[1];
  if(env.SHORTS_AUTOMATION_TOKEN && bearer && await matchesAdminPassword(bearer,env.SHORTS_AUTOMATION_TOKEN))return true;
  return authorizedAdmin(request,env);
}
const shortPublishLocks=new Set(); // KV isn't a distributed lock: use one scheduler; KV does not provide cross-isolate exclusion.
async function publishYouTubeShort(env,id,clip,meta) {
  if(!env.YOUTUBE_CLIENT_ID||!env.YOUTUBE_CLIENT_SECRET||!env.YOUTUBE_REFRESH_TOKEN)
    return {status:503,error:'Configure YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET and YOUTUBE_REFRESH_TOKEN Worker secrets. Queue unchanged.'};
  const privacy=env.YOUTUBE_PRIVACY_STATUS||'private';
  if(!['private','unlisted','public'].includes(privacy))return {status:503,error:'Invalid YOUTUBE_PRIVACY_STATUS. Queue unchanged.'};
  const send=req=>env.YOUTUBE_SERVICE?env.YOUTUBE_SERVICE.fetch(req):fetch(req);
  // Only expose allowlisted upstream reason codes, never token/secret response bodies.
  const diagnostic=(stage,http,data)=>{
    const known={invalid_grant:'Refresh token expired/revoked or client mismatch. Re-authorize the intended channel with offline youtube.upload access and replace the refresh token.',invalid_client:'Verify the OAuth client ID/secret pair.',unauthorized_client:'Verify OAuth client type and consent configuration.',insufficientPermissions:'Re-authorize with youtube.upload scope; verify the selected channel.',insufficient_scope:'Re-authorize with youtube.upload scope.',quotaExceeded:'YouTube API quota exhausted. Wait for reset or review Google project quota; do not loop retries.',dailyLimitExceeded:'YouTube daily quota exhausted; wait for reset.',uploadLimitExceeded:'Channel upload limit reached; wait before retrying.',youtubeSignupRequired:'Activate the YouTube channel for the authorized account.',accessNotConfigured:'Enable YouTube Data API v3 in the OAuth project.',authError:'Re-authorize the YouTube channel and refresh token.',invalidCredentials:'Re-authorize the YouTube channel.',forbidden:'Check channel permissions, OAuth scope and project configuration.',rateLimitExceeded:'YouTube rate limit reached; pause the single scheduler.'};
    const candidates=[typeof data?.error==='string'?data.error:null,...(Array.isArray(data?.error?.errors)?data.error.errors.map(e=>e?.reason):[])],reason=candidates.find(r=>Object.hasOwn(known,r))||'upstream_error';
    return {stage,upstreamStatus:http,reason,error:`YouTube ${stage} failed (HTTP ${http}; ${reason}). ${known[reason]||'Check OAuth configuration, channel permissions and Google project diagnostics.'} Queue retained.`};
  };
  let token;
  try {
    const response=await send(new Request('https://oauth2.googleapis.com/token',{method:'POST',redirect:'manual',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.YOUTUBE_CLIENT_ID,client_secret:env.YOUTUBE_CLIENT_SECRET,refresh_token:env.YOUTUBE_REFRESH_TOKEN,grant_type:'refresh_token'})}));
    let data;try{data=await response.json();}catch(_){data={};}
    if(!response.ok||typeof data.access_token!=='string'||!data.access_token)return {status:502,...diagnostic('OAuth refresh',response.status,data)};
    if(typeof data.scope==='string'&&!data.scope.split(/\s+/).some(scope=>['https://www.googleapis.com/auth/youtube.upload','https://www.googleapis.com/auth/youtube','https://www.googleapis.com/auth/youtube.force-ssl'].includes(scope)))return {status:502,...diagnostic('OAuth scope',response.status,{error:'insufficient_scope'})};
    token=data.access_token;
  }catch(_){return {status:502,error:'YouTube authorization service unavailable. Queue unchanged.'};}
  const clean=value=>String(value||'').replace(/#?rangoutlet/gi,'PerfumeRegistry').replace(/[<>]/g,'').trim();
  let product=null;
  if(env.ASSETS){const catalog=await getCachedCatalog(env,new Request(SITE_URL+'/'));product=catalog&&getCatalogIndexes(catalog).byId.get(String(meta.productId));if(product&&product.slug!==meta.slug)product=null;}
  const brand=clean(product?.brand||meta.brand),brandTag=brand.replace(/[^\p{L}\p{N}]/gu,'');
  let rawTitle=clean(product?.name||meta.title)||'Authentic fragrances | PerfumeRegistry';
  if(brand&&rawTitle.toLowerCase().startsWith(brand.toLowerCase()+' ')){
    let suffix=rawTitle.slice(brand.length).trim(),last=brand.split(/\s+/).at(-1);
    if(suffix.toLowerCase().startsWith(last.toLowerCase()+' '))suffix=suffix.slice(last.length).trim();
    rawTitle=brand+' '+suffix;
  }
  rawTitle=rawTitle.replace(/\b([\p{L}\p{N}]+)(?:\s+\1)+\b/giu,'$1');
  const tags=[...new Set(['PerfumeRegistry','Shorts','Fragrances',...(brandTag?[brandTag]:[])])];
  const title=[...rawTitle].slice(0,100).join('');
  const hub=Object.entries(BRAND_HUBS).find(([,h])=>h.name.toLowerCase()===brand.toLowerCase());
  const productLink=product?SITE_URL+'/products/'+product.slug:SITE_URL+'/shop';
  const description=`Discover authentic ${brand?brand+' ':''}fragrances at PerfumeRegistry.\nShop: ${productLink}${hub?'\nBrand: '+SITE_URL+'/brand/'+hub[0]:''}\n\n${tags.map(tag=>'#'+tag).join(' ')}`;
  const metadata={snippet:{title,description,tags,categoryId:'26'},status:{privacyStatus:privacy,selfDeclaredMadeForKids:false}};
  const boundary='perfume-registry-'+crypto.randomUUID();
  const body=new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: video/webm\r\n\r\n`,clip,`\r\n--${boundary}--\r\n`]);
  // Persist an uncertainty guard BEFORE transmitting bytes. Never auto-retry an
  // ambiguous upload response: that could create duplicate videos on the channel.
  await env.VIDEOS.put('short_upload_state:'+id,JSON.stringify({status:'uploading',startedAt:Date.now()}));
  try {
    const response=await send(new Request('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=multipart&part=snippet,status',{method:'POST',redirect:'manual',headers:{Authorization:'Bearer '+token,'Content-Type':'multipart/related; boundary='+boundary},body}));
    if(!response.ok){
      if(response.status>=400&&response.status<500)await env.VIDEOS.delete('short_upload_state:'+id);
      let data;try{data=await response.json();}catch(_){data={};}
      return {status:502,...diagnostic('upload',response.status,data),uncertain:!(response.status>=400&&response.status<500)};
    }
    const data=await response.json();
    if(!data.id||!/^[A-Za-z0-9_-]+$/.test(data.id))throw new Error('Missing YouTube video ID');
    const receipt={youtubeVideoId:data.id,youtubeUrl:'https://www.youtube.com/watch?v='+data.id,title,privacyStatus:privacy,uploadedAt:Date.now()};
    await env.VIDEOS.put('short_youtube:'+id,JSON.stringify(receipt));
    // Public confirmed uploads only. Exact product index avoids scanning KV on PDP requests.
    if(product&&privacy==='public'&&/^[A-Za-z0-9_-]{11}$/.test(data.id))await env.VIDEOS.put('product_youtube:'+product.id,JSON.stringify({...receipt,productId:String(product.id),slug:product.slug}));
    await env.VIDEOS.delete('short_upload_state:'+id);
    return {status:200,receipt};
  }catch(_){return {status:502,error:'Upload outcome is uncertain. Queue retained; check YouTube channel before retrying. Automatic retry is blocked to prevent duplicates.'};}
}

async function publishNextShort(env) {
  const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
      if (!env.VIDEOS) return json({ok:false,error:'Video store unavailable'},503);
      try {
      const queue=JSON.parse(await env.VIDEOS.get('short_queue')||'[]');
      if(!Array.isArray(queue)||queue.length>10000||!queue.every(id=>typeof id==='string'&&/^[A-Za-z0-9_-]+$/.test(id)))return json({ok:false,error:'Invalid Shorts queue data. Review VIDEOS KV short_queue; queue unchanged.'},503);
      for(const id of queue){
        const clip=await env.VIDEOS.getWithMetadata('short_blob:'+id,{type:'arrayBuffer'});
        if(!clip.value||clip.metadata?.priceFree!==true)continue;
        if(shortPublishLocks.has(id))return json({ok:false,error:'Publish in progress. Do not run overlapping schedulers.'},409);
        shortPublishLocks.add(id);
        try{
          let receipt=JSON.parse(await env.VIDEOS.get('short_youtube:'+id)||'null');
          if(!receipt){
            if(await env.VIDEOS.get('short_upload_state:'+id))return json({ok:false,error:'Previous upload may be in progress or uncertain. Check YouTube before retrying; queue retained.'},409);
            const meta=JSON.parse(await env.VIDEOS.get('short_meta:'+id)||'{}');
            const result=await publishYouTubeShort(env,id,clip.value,meta);
            if(!result.receipt)return json({ok:false,error:result.error,stage:result.stage,reason:result.reason,upstreamStatus:result.upstreamStatus,uncertain:result.uncertain},result.status);
            receipt=result.receipt;
          }
          const latest=JSON.parse(await env.VIDEOS.get('short_queue')||'[]');
          await env.VIDEOS.put('short_queue',JSON.stringify(latest.filter(item=>item!==id)));
          return json({ok:true,videoId:id,queueCount:latest.filter(item=>item!==id).length,...receipt});
        }finally{shortPublishLocks.delete(id);}
      }
      return json({ok:false,error:'No eligible price-free clips in queue. The queue may contain missing or legacy clips without price-free confirmation. Refresh Queue; render a new test Short. Do not clear existing clips until reviewed.'});
      }catch(_){return json({ok:false,error:'Shorts queue storage or metadata unavailable. Queue retained. Check VIDEOS KV binding/data and Worker logs; do not retry an uncertain upload.'},503);}
}

// Disabled by default: absent binding/flag adds no KV request or network dependency.
async function withPdpCatalogChoices(request,response,env){
 const path=new URL(request.url).pathname,match=path.match(/^\/(?:products|es\/productos)\/([a-z0-9-]+)$/);
 if(!match||response.status!==200||request.method!=='GET')return response;
 try{const catalog=await getCachedCatalog(env,request),p=catalog&&getCatalogIndexes(catalog).bySlug.get(match[1]);if(!p)return response;
 const html=catalog.preparedPdp?.choices[path.startsWith('/es/')?'es':'en']||globalThis.PdpComparison.render(p,catalog,{spanish:path.startsWith('/es/'),price:p=>retailPrice(p.price),facts:globalThis.ProductUnitValue.facts});
 return new HTMLRewriter().on('#pdCatalogChoices, #pdVerifiedCues',{element(el){el.remove();}}).on('#pdAvailability',{element(el){el.after(html,{html:true});}}).transform(response);
 }catch(_){return response;}
}

async function withStorefrontUI(request,response,env){
 const url=new URL(request.url),path=url.pathname,es=path.startsWith('/es'),shop=/^\/(?:shop|es\/tienda)(?:\/|$)/.test(path),brand=path.match(/^\/(?:brand|es\/(?:marca|brand))\/([a-z0-9-]+)$/),product=path.match(/^\/(?:products|es\/productos)\/([a-z0-9-]+)$/),home=['/','/es'].includes(path);
 if(request.method!=='GET'||response.status!==200||!(home||shop||brand||product))return response;
 if(brand){const slug=({'mont-blanc':'montblanc','dolce-and-gabbana':'dolce-gabbana','mfk':'maison-francis-kurkdjian'})[brand[1]]||brand[1];if(!BRAND_HUBS[slug])return response;const page=await getBrandPageArtifact(slug,env,request);if(!page)return publicPageError(request,503);const view=page.views[es?'es':'en'],rw=new HTMLRewriter().on('meta[name="robots"]',{element(el){const current=page.count?(el.getAttribute('content')||'index,follow'):'noindex,follow';el.setAttribute('content',current.includes('max-image-preview:large')?current:current+',max-image-preview:large');}}).on('a[href*="#noteFilterPills"]',{element(el){el.remove();}}).on('#view-brand > .wrap',{element(el){el.append(view.nav,{html:true});}}).on('#brandGrid',{element(el){el.setInnerContent(view.cards,{html:true});}}).on('#view-brand .filters',{element(el){el.setInnerContent(view.filters,{html:true});}}).on('#brandResultCount',{element(el){el.setInnerContent(view.count+' '+(es?'resultados':'results'));}}).on('#brandLoadMoreWrap',{element(el){if(view.count<=24)el.setAttribute('style','display:none');}});if(!page.count){const headers=new Headers(response.headers);headers.set('X-Robots-Tag','noindex, follow');response=new Response(response.body,{status:response.status,headers});}return rw.transform(response);}
 const catalog=await getCachedCatalog(env,request);if(!catalog)return response;
 const ui=globalThis.StorefrontUI,escape=ui.esc,price=p=>retailPrice(p.price);let rw=new HTMLRewriter();
 const brandAliases={'mont-blanc':'montblanc','dolce-and-gabbana':'dolce-gabbana','mfk':'maison-francis-kurkdjian'},brandHub=brand&&BRAND_HUBS[brandAliases[brand[1]]||brand[1]],emptyBrand=!!brandHub&&!getBrandCatalogItems(catalog,brandHub).length;
 if(brand)rw.on('meta[name="robots"]',{element(el){const value=emptyBrand?'noindex,follow':el.getAttribute('content')||'index,follow';el.setAttribute('content',value.includes('max-image-preview:large')?value:value+',max-image-preview:large');}});
 rw.on('a[href*="#noteFilterPills"]',{element(el){el.remove();}});
 if(home&&es)rw.on('main',{element(el){el.append('<nav id="siteBrandDirectory" data-storefront-brands class="wrap"><h2>Comprar por marca</h2>'+ui.brandLinks(catalog,BRAND_HUBS,true,999)+'</nav>',{html:true});}});
 if(home){const html=ui.brandLinks(catalog,BRAND_HUBS,es);rw.on('#brandPills',{element(el){el.setInnerContent(html,{html:true});}}).on('#brandSsrPills',{element(el){el.setInnerContent(html,{html:true});}});}
 if(shop||brand){const aliases={'mont-blanc':'montblanc','dolce-and-gabbana':'dolce-gabbana','mfk':'maison-francis-kurkdjian'},hub=brand&&BRAND_HUBS[aliases[brand[1]]||brand[1]],category={'mens-cologne':'mens','womens-perfume':'womens','unisex-fragrances':'unisex','gift-sets':'gift-sets','colonias-para-hombre':'mens','perfumes-para-mujer':'womens','fragancias-unisex':'unisex','sets-de-regalo':'gift-sets'}[path.split('/').at(-1)]||'';
 const source=hub?getBrandCatalogItems(catalog,hub):catalog,state={category,sort:'featured'},items=ui.filter(source,state),view=brand?'brand':'shop';
 rw.on('#view-'+view+' > .wrap',{element(el){el.append(SEO_PRESENTATION.collectionNav(items,es),{html:true});}});
 rw.on('#'+view+'Grid',{element(el){el.setInnerContent(ui.cards(items.slice(0,24),es,price,globalThis.ProductUnitValue.facts),{html:true});}}).on(brand?'#view-brand .filters':'#shopFilters',{element(el){el.setInnerContent(ui.filters(source,state,es,view),{html:true});}}).on('#'+(brand?'brandResultCount':'resultCount'),{element(el){el.setInnerContent(items.length+' '+(es?'resultados':'results'));}}).on('#'+(brand?'brandLoadMoreWrap':'loadMoreWrap'),{element(el){if(items.length<=24)el.setAttribute('style','display:none');}});
 }
 if(product){const p=getCatalogIndexes(catalog).bySlug.get(product[1]);if(p){const prefix=es?'/es/productos/':'/products/',shopPath=es?'/es/tienda':'/shop',crumbs=[{name:es?'Inicio':'Home',item:SITE_URL+(es?'/es':'/')},{name:es?'Tienda':'Shop',item:SITE_URL+shopPath},{name:p.name||p.title,item:SITE_URL+prefix+p.slug}],breadcrumb={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:crumbs.map((x,i)=>({'@type':'ListItem',position:i+1,...x}))};
 rw.on('head',{element(el){el.append('<script type="application/ld+json" data-product-breadcrumb>'+JSON.stringify(breadcrumb).replace(/</g,'\\u003c')+'</script>',{html:true});}});
 const related=catalog.preparedPdp?.related||globalThis.PdpComparison.select(p,catalog).related;rw.on('#relatedScroll',{element(el){el.setInnerContent(ui.cards(related,es,price,globalThis.ProductUnitValue.facts),{html:true});}});}}
 if(emptyBrand){const headers=new Headers(response.headers);headers.set('X-Robots-Tag','noindex, follow');response=new Response(response.body,{status:response.status,statusText:response.statusText,headers});}
 return rw.transform(response);
}

function pdpSchemaEnrichment(product,language){let buffer='';return {text(chunk){buffer+=chunk.text;if(!chunk.lastInTextNode){chunk.replace('');return;}const raw=buffer;buffer='';try{const data=JSON.parse(raw);function visit(node){if(!node||typeof node!=='object')return;if(node['@type']==='Product'){node.inLanguage=language;const parityProduct=language==='es'?{...product,title:globalThis.SpanishProductTitle.title(product.title||product.name,product.type)}:product;MERCHANT_PARITY.apply(node,parityProduct,{spanish:language==='es'});const value=globalThis.ProductUnitValue.facts(product,retailPrice(product.price));if(value&&node.offers)node.offers.unitPriceSpecification={'@type':'UnitPriceSpecification',price:Number(value.perOunce.toFixed(2)),priceCurrency:'USD',referenceQuantity:{'@type':'QuantitativeValue',value:1,unitText:'catalog oz'},description:language==='es'?'Por oz indicada; sin conversión a mL ni inferencia de volumen o peso.':'Per listed oz; no mL conversion or volume/weight inference.'};}if(Array.isArray(node))node.forEach(visit);if(node['@graph'])node['@graph'].forEach(visit);}visit(data);chunk.replace(JSON.stringify(data).replace(/</g,'\\u003c'),{html:true});}catch(_){chunk.replace(raw,{html:true});}}};}

// PDP-only delivery optimization; no commerce function or catalog policy is replaced.
async function withPdpDelivery(request,response,env){
 const path=new URL(request.url).pathname;
 if(request.method!=='GET'||response.status!==200||!/^\/(?:products|es\/productos)\/[a-z0-9-]+$/.test(path))return response;
 const catalog=await getCachedCatalog(env,request),product=catalog&&getCatalogIndexes(catalog).bySlug.get(path.split('/').at(-1));
 const image=product&&product.image&&!/noimage|placeholder|\/assets\/logo/i.test(product.image)?product.image:'';
 const preload=image?'<link rel="preload" as="image" href="'+escapeHtml(image)+'" fetchpriority="high" data-pdp-image-preload>':'';
 const remove={element(el){el.remove();}};
 return new HTMLRewriter()
  .on('link[href*="fonts.googleapis.com"],link[href*="fonts.gstatic.com"]',remove)
  .on('script[src^="https://www.googletagmanager.com/gtag/js"]',remove)
  .on('#storefront-pixels', {element(el){el.setAttribute('type','text/plain');el.setAttribute('data-pdp-consent-pixels','');}})
  .on('script[src^="/assets/"]',{element(el){el.setAttribute('defer','');}})
  .on('link[href="/assets/cart-presentation.css"]',{element(el){el.setAttribute('media','print');el.setAttribute('onload',"this.media='all'");}})
  .on('head',{element(el){el.append(preload+'<style data-pdp-delivery>body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif}</style><script defer src="/assets/pdp-delivery.js"></script>',{html:true});}})
  .on('#pdImage',{element(el){const src=el.getAttribute('src');if(!src)return;el.setAttribute('fetchpriority','high');el.setAttribute('loading','eager');el.setAttribute('decoding','async');}})
  .on('meta[name="robots"]',{element(el){const value=el.getAttribute('content')||'index,follow';if(/^index\b/i.test(value)&&!value.includes('max-image-preview:large'))el.setAttribute('content',value+',max-image-preview:large');}})
  .on('script[type="application/ld+json"]',pdpSchemaEnrichment(product,path.startsWith('/es/')?'es':'en'))
  .transform(response);
}

async function withConfirmedProductVideo(request,response,env){
 response=await withCuratedPresentation(request,response,env);
 response=await withPdpDelivery(request,await withStorefrontUI(request,response,env),env);
 response=await withPdpCatalogChoices(request,response,env);
 response=await withBoutiquePresentation(request,response,env);
 response=await withProductOrderClarity(request,response,env);
 response=await withRelatedBuyerGuides(request,response,env);
 const match=new URL(request.url).pathname.match(/^\/(?:products|es\/productos)\/([^/]+)\/?$/);
 if(env.PRODUCT_VIDEO_SCHEMA!=='true'||!env.VIDEOS||request.method!=='GET'||!match||response.status!==200)return response;
 try{
  const product=await getProductBySlug(match[1],env,request);if(!product)return response;
  const receipt=await Promise.race([env.VIDEOS.get('product_youtube:'+product.id,{type:'json'}),new Promise(resolve=>setTimeout(()=>resolve(null),75))]);
  if(!receipt||receipt.privacyStatus!=='public'||receipt.productId!==String(product.id)||receipt.slug!==product.slug||!/^[A-Za-z0-9_-]{11}$/.test(receipt.youtubeVideoId)||!Number.isFinite(receipt.uploadedAt))return response;
  const id=receipt.youtubeVideoId,url=SITE_URL+'/products/'+product.slug;
  const video={'@context':'https://schema.org','@type':'VideoObject',name:receipt.title||product.name,description:'Product video: '+product.name,thumbnailUrl:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg',uploadDate:new Date(receipt.uploadedAt).toISOString(),embedUrl:'https://www.youtube.com/embed/'+id,about:{'@type':'Product','@id':url,sku:String(product.id),url}};
  return new HTMLRewriter().on('head',{element(el){el.append('<script type="application/ld+json" data-confirmed-product-video>'+JSON.stringify(video).replace(/</g,'\\u003c')+'</script>',{html:true})}}).on('#pdImageWrap',{element(el){el.after('<p data-confirmed-product-video><a href="https://www.youtube.com/watch?v='+id+'">'+(new URL(request.url).pathname.startsWith('/es/')?'Ver vídeo del producto':'Watch product video')+'</a></p>',{html:true})}}).transform(response);
 }catch(_){return response;}
}

const historicalContinuityWorker = {
  async scheduled(controller, env, ctx) {
    // One queued clip per invocation. Never retry an ambiguous upload here.
    try {
      const response = await publishNextShort(env);
      const result = await response.json();
      const record = {event:'shorts.scheduled', cron:controller.cron, scheduledTime:controller.scheduledTime,
        status:response.status, ok:result.ok, videoId:result.videoId,
        youtubeVideoId:result.youtubeVideoId, youtubeUrl:result.youtubeUrl,
        privacyStatus:result.privacyStatus, error:result.error};
      if (!response.ok) {
        console.error(JSON.stringify(record));
        throw new Error('Scheduled Shorts publishing failed (HTTP ' + response.status + ')');
      }
      console.log(JSON.stringify(record));
    } catch (error) {
      console.error(JSON.stringify({event:'shorts.scheduled.failed', message:'Publishing failed; inspect preceding result. Do not retry uncertain uploads without channel review.'}));
      throw error;
    }
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    // Host normalization must precede assets, caches and route/catalog lookups.
    if (url.hostname === 'perfumeregistry.com') {
      url.hostname = 'www.perfumeregistry.com';
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }
    // Public retrieval URLs only: never rewrite signed/payment/admin mutation paths.
    if (url.hostname === 'www.perfumeregistry.com' && ['GET','HEAD'].includes(request.method) &&
        !/^\/(?:api(?:\/|$)|admin(?:[/.]|$)|_private(?:\/|$))/.test(url.pathname.replace(/\/{2,}/g, '/')) &&
        (url.protocol === 'http:' || /\/{2,}/.test(url.pathname))) {
      url.protocol = 'https:';
      url.pathname = url.pathname.replace(/\/{2,}/g, '/');
      return Response.redirect(url.toString(), 301);
    }
    const urlAtEntry = url;
    const path = urlAtEntry.pathname;
    if (path === '/women/saree.html' && ['GET','HEAD'].includes(request.method)) return new Response(request.method === 'HEAD' ? null : 'Gone', {status:410,headers:{'X-Robots-Tag':'noindex, nofollow','Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
    // cycle96-exact-redirects:start
    if (request.method === 'GET' || request.method === 'HEAD') {
      const cycle96Paths = {
        "/shop/hermes-24-faubourg-eau-de-toilette-spray-tester-3-4-oz": "/products/hermes-24-faubourg-eau-de-toilette-spray-tester-3-4-oz",
        "/shop/max-deville-camera-long-lasting-eau-de-toilette-spray-3-4-oz": "/products/max-deville-camera-long-lasting-eau-de-toilette-spray-3-4-oz",
        "/shop/marmol-son-icarly-click-gift-set-3-4-oz-eau-de-toilette-spray-8-oz-body-lotion": "/products/marmol-son-icarly-click-gift-set-3-4-oz-eau-de-toilette-spray-8-oz-body-lotion",
        "/shop/calvin-klein-obsession-eau-de-parfum-spray-tester-3-4-oz": "/products/calvin-klein-obsession-eau-de-parfum-spray-tester-3-4-oz",
        "/shop/clive-christian-crab-apple-blossom-perfume-spray-unisex-1-6-oz": "/products/clive-christian-crab-apple-blossom-perfume-spray-unisex-1-6-oz",
        "/shop/azzaro-wanted-tonic-eau-de-toilette-spray-1-7-oz": "/products/azzaro-wanted-tonic-eau-de-toilette-spray-1-7-oz",
        "/shop/orto-parisi-seminalis-parfum-spray-unisex-1-7-oz": "/products/orto-parisi-seminalis-parfum-spray-unisex-1-7-oz",
        "/shop/gucci-guilty-pour-homme-parfum-spray-3-oz": "/products/gucci-guilty-pour-homme-parfum-spray-3-oz",
        "/shop/maria-candida-gentile-luberon-pure-perfume-1-oz": "/products/maria-candida-gentile-luberon-pure-perfume-1-oz",
        "/shop/calvin-klein-ck-all-eau-de-toilette-spray-unisex-tester-3-4-oz": "/products/calvin-klein-ck-all-eau-de-toilette-spray-unisex-tester-3-4-oz",
        "/shop/victorias-secret-just-a-kiss-eau-de-parfum-spray-3-4-oz": "/products/victorias-secret-just-a-kiss-eau-de-parfum-spray-3-4-oz",
        "/shop/yves-saint-laurent-black-opium-eau-de-parfum-spray-tester-3-oz": "/products/yves-saint-laurent-black-opium-eau-de-parfum-spray-tester-3-oz",
        "/shop/yves-saint-laurent-lhomme-eau-de-toilette-spray-3-4-oz": "/products/yves-saint-laurent-lhomme-eau-de-toilette-spray-3-4-oz",
        "/shop/hugo-boss-baldessarini-eau-de-cologne-concentree-spray-2-5-oz": "/products/hugo-boss-baldessarini-eau-de-cologne-concentree-spray-2-5-oz",
        "/shop/jennifer-lopez-live-luxe-eau-de-parfum-spray-tester-3-4-oz": "/products/jennifer-lopez-live-luxe-eau-de-parfum-spray-tester-3-4-oz",
        "/shop/jesus-del-pozo-halloween-my-wish-eau-de-parfum-spray-3-4-oz": "/products/jesus-del-pozo-halloween-my-wish-eau-de-parfum-spray-3-4-oz",
        "/shop/atkinsons-24-old-bond-street-triple-extract-eau-de-cologne-concentree-spray-3-3-oz": "/products/atkinsons-24-old-bond-street-triple-extract-eau-de-cologne-concentree-spray-3-3-oz",
        "/shop/narciso-rodriguez-narciso-poudree-eau-de-parfum-spray-unboxed-3-oz": "/products/narciso-rodriguez-narciso-poudree-eau-de-parfum-spray-unboxed-3-oz",
        "/shop/dumont-paris-dumont-nitro-intense-eau-de-parfum-spray-5-oz": "/products/dumont-paris-dumont-nitro-intense-eau-de-parfum-spray-5-oz",
        "/shop/quicksilver-slopeside-eau-de-parfum-spray-3-4-oz": "/products/quicksilver-slopeside-eau-de-parfum-spray-3-4-oz",
        "/shop/ahmed-al-maghribi-peachy-peach-eau-de-parfum-spray-unisex-3-4-oz": "/products/ahmed-al-maghribi-peachy-peach-eau-de-parfum-spray-unisex-3-4-oz",
        "/shop/vince-camuto-terra-eau-de-toilette-spray-3-4-oz": "/products/vince-camuto-terra-eau-de-toilette-spray-3-4-oz",
        "/shop/cigar-aficionado-after-shave-3-4-oz": "/products/cigar-aficionado-after-shave-3-4-oz",
        "/shop/azzaro-the-most-wanted-eau-de-parfum-intense-spray-3-4-oz": "/products/azzaro-the-most-wanted-eau-de-parfum-intense-spray-3-4-oz",
        "/shop/al-zaafaran-ard-al-zaafaran-fidaetak-ya-roohi-eau-de-parfum-spray-unisex-3-4-oz": "/products/al-zaafaran-ard-al-zaafaran-fidaetak-ya-roohi-eau-de-parfum-spray-unisex-3-4-oz",
        "/shop/tiffany-love-eau-de-toilette-spray-1-6-oz": "/products/tiffany-love-eau-de-toilette-spray-1-6-oz",
        "/shop/nicole-miller-mystique-eau-de-parfum-spray-3-4-oz": "/products/nicole-miller-mystique-eau-de-parfum-spray-3-4-oz",
        "/shop/victorias-secret-bombshell-eau-de-parfum-spray-1-7-oz": "/products/victorias-secret-bombshell-eau-de-parfum-spray-1-7-oz",
        "/brand/ysl": "/brand/yves-saint-laurent",
        "/brands/calvin-klein": "/brand/calvin-klein",
        "/brands/creed": "/brand/creed",
        "/brands/tom-ford": "/brand/tom-ford"
      };
      if (Object.hasOwn(cycle96Paths,path)) return new Response(null,{status:301,headers:{Location:SITE_URL+cycle96Paths[path]+urlAtEntry.search,'Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
    }
    // cycle96-exact-redirects:end
    if(path==='/checkout'||path==='/checkout/'){
      if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
      const asset=await env.ASSETS.fetch(new Request(new URL('/_private/checkout/index.html',request.url),{method:'GET'}));
      const headers=new Headers(asset.headers);headers.set('X-Robots-Tag','noindex, nofollow');headers.set('Cache-Control','no-store');
      return new Response(request.method==='HEAD'?null:asset.body,{status:asset.status,headers});
    }
    if(path.startsWith('/curated-content/'))return new Response(null,{status:404,headers:{'X-Robots-Tag':'noindex'}});
    const curated=await handleCuratedCollection(request,env,url);if(curated)return withBoutiquePresentation(request,curated,env);
    if(path.startsWith('/assets/pdp-depth/'))return new Response(null,{status:404,headers:{'X-Robots-Tag':'noindex'}});
    // These resources are not published. Stop the SPA asset fallback from
    // returning an indexable storefront at metadata/sitemap URLs. Keep this
    // explicit: other .well-known resources and the real sitemaps remain valid.
    const unsupportedPublicResources = new Set([
      '/sitemap_index.xml', '/sitemap-index.xml', '/wp-sitemap.xml',
      '/.well-known/api-catalog',
      '/.well-known/oauth-protected-resource',
      '/.well-known/oauth-authorization-server'
    ]);
    if (unsupportedPublicResources.has(path.replace(/\/+$/, ''))) {
      return new Response(request.method === 'HEAD' ? null : 'Not found\n', {
        status: 404,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Robots-Tag': 'noindex, follow',
          'Cache-Control': 'no-store',
          'CDN-Cache-Control': 'no-store'
        }
      });
    }
    const legacyPolicy={'/pages/shipping-returns':'/shipping-and-returns','/pages/terms-of-services':'/terms'};
    if(legacyPolicy[path])return Response.redirect(SITE_URL+legacyPolicy[path]+urlAtEntry.search,301);
    const adminResponse = await handleAdmin(request, env, path);
    if (adminResponse) return adminResponse;
    const contactsResponse=await globalThis.ReviewHub.route(request,env,{authorized:authorizedAdmin,catalog:async()=>await getCachedCatalog(env,request)||[]});
    if(contactsResponse)return contactsResponse;
    // Resolve only registered bare Spanish routes and verified product identities.
    if (['GET','HEAD'].includes(request.method) && /^\/(?:guias|marca|productos)\/[^/]+\/?$/i.test(path)) {
      const spanishPath='/es'+path.toLowerCase().replace(/\/+$/,'');
      if (spanishPath.startsWith('/es/productos/')) {
        const resolved=await handleRetiredProductURL(request,env,spanishPath);
        if(resolved){
          if(resolved.status===200)return Response.redirect(SITE_URL+spanishPath+url.search,301);
          return resolved;
        }
        const catalog=await getCachedCatalog(env,request);
        if(!catalog)return publicPageError(request,503);
        const product=getCatalogIndexes(catalog).bySlug.get(spanishPath.slice('/es/productos/'.length));
        if(product)return Response.redirect(SITE_URL+'/es/productos/'+product.slug+url.search,301);
      } else {
        try {
          const asset=await env.ASSETS.fetch(new Request(new URL('/assets/historical-public-routes.json',request.url)));
          if(!asset.ok)return publicPageError(request,503);
          const routes=await asset.json(),target=Object.hasOwn(routes,spanishPath)?routes[spanishPath]:null;
          if(typeof target==='string' && target.startsWith('/es/') && !target.includes('?'))return Response.redirect(SITE_URL+target+url.search,301);
        } catch (_) { return publicPageError(request,503); }
      }
      return publicPageError(request,404);
    }
    const retiredProduct = await handleRetiredProductURL(request,env,path);
    if(retiredProduct)return retiredProduct;
    const oldGuide=path.replace(/\/+$/,'');
    if(legacyGuideTargets[oldGuide])return Response.redirect(new URL(legacyGuideTargets[oldGuide],request.url).toString(),301);
    if (path === '/sitemap' || path === '/sitemap/') return Response.redirect(new URL('/sitemap.xml',request.url).toString(),301);
    if (path === '/brand/mfk' || path === '/brand/mfk/') return Response.redirect(new URL('/brand/maison-francis-kurkdjian', request.url).toString(), 301);
    // 0. Video/Shorts APIs — all blobs live in VIDEOS KV (separate from ORDERS_KV)
    const u0 = new URL(request.url);
    if (u0.pathname === '/api/checkout-items') return handleCheckoutCapture(request, env);
    if (u0.pathname === '/api/shorts-queue') {
      if (!await authorizedAdmin(request, env)) return new Response('Unauthorized', {status:401});
      if (!env.VIDEOS) return new Response('Video store unavailable', {status:503});
      if (!['GET','DELETE'].includes(request.method)) return new Response('Method not allowed', {status:405});
      const queue = JSON.parse(await env.VIDEOS.get('short_queue') || '[]');
      if (request.method === 'DELETE') {
        await env.VIDEOS.put('short_queue', '[]');
        return Response.json({success:true, deletedCount:queue.length}, {headers:{'Cache-Control':'no-store'}});
      }
      return Response.json({queue, queueCount:queue.length}, {headers:{'Cache-Control':'no-store'}});
    }
    if (u0.pathname === '/api/enqueue-short' && request.method === 'POST') {
      if (!await authorizedAdmin(request, env)) return new Response('Unauthorized', { status: 401 });
      if (!env.VIDEOS) return new Response('Video store unavailable', { status: 503 });
      const id = (u0.searchParams.get('id') || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!id) return new Response('Missing id', { status: 400 });
      if (request.headers.get('X-Video-Price-Free') !== 'true') return new Response('Price-free video confirmation required', {status:422});
      const blob = await readVideoBody(request);
      if (blob instanceof Response) return blob;
      const clipId=id+'_'+crypto.randomUUID();
      await env.VIDEOS.put('short_blob:' + clipId, blob, { metadata: { priceFree: true } });
      await env.VIDEOS.put('short_latest:'+id,clipId);
      const meta = { id:clipId, productId:id, title: u0.searchParams.get('title') || '', brand: u0.searchParams.get('brand') || '', slug: u0.searchParams.get('slug') || id, queuedAt: Date.now() };
      await env.VIDEOS.put('short_meta:' + clipId, JSON.stringify(meta));
      const queue = JSON.parse((await env.VIDEOS.get('short_queue')) || '[]');
      queue.push(clipId); await env.VIDEOS.put('short_queue', JSON.stringify(queue));
      return Response.json({ ok: true, videoId: clipId, productId:id });
    }
    if (u0.pathname === '/api/publish-next-short' && request.method === 'POST') {
      const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
      if (!await authorizedShortPublisher(request,env)) return json({ok:false,error:'Unauthorized'},401);
      return publishNextShort(env);
    }
    if (u0.pathname === '/api/video') {
      const videoResponse=(body,init={})=>{const headers=new Headers(init.headers);headers.set('X-Robots-Tag','noindex, nofollow');headers.set('Cache-Control','no-store');return new Response(body,{...init,headers});};
      const id = (u0.searchParams.get('id') || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!id) return videoResponse('Missing id', { status: 400 });
      if (request.method === 'POST') {
        if (!await authorizedAdmin(request, env))
          return videoResponse('Unauthorized', { status: 401 });
        if (!env.VIDEOS || typeof env.VIDEOS.put !== 'function')
          return videoResponse('Video store unavailable', { status: 503 });
        if (request.headers.get('X-Video-Price-Free') !== 'true') return videoResponse('Price-free video confirmation required', {status:422});
        const body = await readVideoBody(request);
        if (body instanceof Response) return body;
        await env.VIDEOS.put('video:' + id, body, { metadata: { priceFree: true } });
        return videoResponse('ok', { status: 200 });
      }
      if (request.method === 'GET' || request.method === 'HEAD') {
        if (!env.VIDEOS) return videoResponse(null, { status: 204 });
        // product video first, then auto-short blob
        // Legacy clips may contain baked-in prices. Keep their bytes intact but
        // don't expose them until regenerated/reviewed and uploaded as price-free.
        let clip = await env.VIDEOS.getWithMetadata('video:' + id, { type: 'arrayBuffer' });
        if (!clip.value || clip.metadata?.priceFree !== true)
          clip = await env.VIDEOS.getWithMetadata('short_blob:' + id, { type: 'arrayBuffer' });
        if (!clip.value || clip.metadata?.priceFree !== true) {
          const latest=await env.VIDEOS.get('short_latest:'+id);
          if(latest)clip=await env.VIDEOS.getWithMetadata('short_blob:'+latest,{type:'arrayBuffer'});
        }
        if (!clip.value || clip.metadata?.priceFree !== true)
          return videoResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
        return videoResponse(request.method === 'HEAD' ? null : clip.value, { headers: { 'Content-Type': 'video/webm', 'Cache-Control': 'no-store' } });
      }
      return videoResponse('Method not allowed', { status: 405 });
    }


    if (path.startsWith('/api/')) return new Response('Not found', {status:404, headers:{'Cache-Control':'no-store'}});
    const verification = indexNowResponse(request, env);
    if (verification) return verification;

    if (!env.ASSETS || typeof env.ASSETS.fetch !== 'function') {
      return new Response('Service Unavailable', { status: 503 });
    }

    if(['/assets/catalog.json','/catalog.json','/assets/products.json','/data/catalog.json','/data/products.json'].includes(path))return new Response(null,{status:301,headers:{Location:SITE_URL+'/products.json','X-Robots-Tag':'noindex, follow','Cache-Control':'no-store'}});
    if(path==='/products.json'){
      const asset=await env.ASSETS.fetch(new Request(new URL('/products.json',url),{method:request.method==='HEAD'?'HEAD':'GET'}));
      if(!asset.ok||!/(?:application|text)\/json/i.test(asset.headers.get('content-type')||''))return new Response(null,{status:503,headers:{'X-Robots-Tag':'noindex','Cache-Control':'no-store'}});
      const headers=new Headers(asset.headers);headers.set('X-Robots-Tag','noindex, follow');headers.set('Cache-Control','no-store');headers.set('CDN-Cache-Control','no-store');
      return new Response(request.method==='HEAD'?null:asset.body,{status:asset.status,headers});
    }
    const productFeed=await handleProductFeed(request,env,url);
    if(productFeed)return productFeed;
    if(path.startsWith('/hub-content/'))return new Response('Not found',{status:404,headers:{'X-Robots-Tag':'noindex'}});
    const catalogAttributeHub=await handleCatalogAttributeHub(request,env,url);
    if(catalogAttributeHub)return catalogAttributeHub;
    const linkAsset=await handleLinkAsset(request,env,url);
    if(linkAsset)return withCuratedPresentation(request,linkAsset,env);
    const buyerFilter=await handleBuyerCatalogFilter(request,env,url);
    if(buyerFilter)return buyerFilter;
    const catalogDirectory=await handleCatalogDirectory(request,env,url);
    if(catalogDirectory)return catalogDirectory;
    if (/^\/es(?:\/|$)/.test(url.pathname) && ['GET','HEAD'].includes(request.method)) {
      const localized = await handleSpanishSEO(request, env.ASSETS.fetch.bind(env.ASSETS));
      if (localized) {
        let body = localized;
        const esProduct = url.pathname.match(/^\/es\/productos\/([a-z0-9-]+)\/?$/);
        if (esProduct && localized.status === 200) {
          const catalog = await getCachedCatalog(env, request);
          const product = catalog && getCatalogIndexes(catalog).bySlug.get(esProduct[1]);
          if (product && (product.orderable === false || product.catalog_status === 'missing_from_supplier')) {
            const headers = new Headers(localized.headers);
            headers.set('X-Robots-Tag', 'noindex, follow');
            body = new HTMLRewriter().on('meta[name="robots"]', { element(el) { el.setAttribute('content', 'noindex, follow'); } }).transform(new Response(localized.body, { status: localized.status, headers }));
          }
        }
        const headers = new Headers(body.headers);
        headers.set('Cache-Control', 'no-store, private');
        headers.set('CDN-Cache-Control', 'no-store');
        return withConfirmedProductVideo(request,await globalThis.ReviewHub.decorate(request,new Response(body.body, {status:body.status, headers}),env),env);
      }
    }
    // Full HTML for every known English guide, identically for people and crawlers.
    const guideMatch = url.pathname.match(/^\/guides\/([a-z0-9-]+)\/?$/);
    if (guideMatch && ['GET','HEAD'].includes(request.method)) {
      const unavailable=()=>new Response('Guide temporarily unavailable',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
      let manifest;
      try {
        const response=await env.ASSETS.fetch(new Request(new URL('/assets/guide-manifest.json',url)));
        if(!response.ok)return unavailable();
        manifest=await response.json();
        if(manifest.version!==1||!Array.isArray(manifest.slugs)||!Array.isArray(manifest.auditedSlugs))return unavailable();
      } catch(_){return unavailable();}
      if(!manifest.slugs.includes(guideMatch[1]))return publicPageError(request,404);
      if(url.pathname.endsWith('/'))return Response.redirect(url.origin+url.pathname.slice(0,-1)+url.search,301);
      const assetURL=new URL('/guide-content/'+guideMatch[1],url);
      const page=await env.ASSETS.fetch(new Request(assetURL,{method:'GET'}));
      if(!page.ok||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
      const html=await page.text();
      if(!html.includes('data-guide-slug="'+guideMatch[1]+'"'))return unavailable();
      const headers=new Headers(page.headers);headers.set('Cache-Control','no-store');
      headers.set('X-Guide-Content',manifest.auditedSlugs.includes(guideMatch[1])?'audited-v1':'legacy-v1');
      const noindex=Boolean(url.search)||(Array.isArray(manifest.withdrawnSlugs)&&manifest.withdrawnSlugs.includes(guideMatch[1]));
      headers.set('X-Robots-Tag',noindex?'noindex, follow':'index, follow');
      const response=new Response(request.method==='HEAD'?null:html,{status:page.status,headers});
      if(noindex && request.method!=='HEAD')return new HTMLRewriter().on('meta[name="robots"]',{element(el){el.setAttribute('content','noindex, follow');}}).transform(response);
      return response;
    }
    try {
      const resource = await handleAIResource(request,env,url);
      if(resource)return resource;
      const english = await handleEnglishPage(request, env, url);
      if (english) return withConfirmedProductVideo(request,await globalThis.ReviewHub.decorate(request,english,env),env);
    } catch (err) {
      console.warn('English route rendering unavailable:', err);
      return publicPageError(request,503);
    }

    const fallback = await env.ASSETS.fetch(request);
    const fh = new Headers(fallback.headers);
    // Only successful, public static assets may be browser-cached. Never cache
    // HTML fallbacks, catalog/SEO JSON, API data, errors or personalized replies.
    const type = (fallback.headers.get('Content-Type') || '').split(';')[0].toLowerCase();
    const extension = url.pathname.match(/^\/assets\/[^?#]+\.(css|js|mjs|png|jpe?g|webp|avif|svg|gif|ico|woff2?)$/i)?.[1]?.toLowerCase();
    const expected = extension && (['js','mjs'].includes(extension) ? /^(application|text)\/(javascript|ecmascript)$/ : extension==='css' ? /^text\/css$/ : ['woff','woff2'].includes(extension) ? /^(font\/|application\/(font|x-font|vnd.ms-fontobject))/ : /^image\//);
    const publicAsset = ['GET','HEAD'].includes(request.method) && fallback.status===200 && !request.headers.has('Authorization') && expected && expected.test(type) && !fh.has('Set-Cookie') && !/private|no-store/i.test(fh.get('Cache-Control')||'');
    if (publicAsset) {
      // URLs are not content-hashed: do not mark immutable or cache for a year.
      const ttl = ['js','mjs','css'].includes(extension) ? 3600 : 86400;
      fh.set('Cache-Control', `public, max-age=${ttl}, must-revalidate`);
      fh.delete('CDN-Cache-Control');
    } else {
      fh.set('Cache-Control', 'no-store, private');
      fh.set('CDN-Cache-Control', 'no-store');
    }
    fh.set('X-Worker-Debug', 'fallback');
    return withCuratedPresentation(request,new Response(fallback.body, { status: fallback.status, statusText: fallback.statusText, headers: fh }),env);
  }
};

// Attribute hubs are generated only from stock-policy eligible catalog records.
async function handleCatalogAttributeHub(request,env,url){
 const path=url.pathname;if(!/^\/(?:discover|es\/descubrir)\//.test(path))return null;
 const error=status=>new Response(request.method==='HEAD'?null:'Catalog collection unavailable',{status,headers:{'X-Robots-Tag':'noindex','Cache-Control':'no-store'}});
 if(!['GET','HEAD'].includes(request.method))return error(405);
 try{
  const response=await env.ASSETS.fetch(new Request(new URL('/hub-content/manifest.json',url)));
  if(!response.ok||!response.headers.get('content-type')?.includes('json'))return error(503);
  const manifest=await response.json();if(!Array.isArray(manifest.hubs)||manifest.minimumInStock!==12)return error(503);
  const canonical=path.replace(/\/+$/,''),hub=manifest.hubs.find(h=>h.en===canonical||h.es===canonical);
  if(!hub||hub.count<1||(!hub.key.startsWith('scale-')&&hub.count<12)||!/^[-a-z0-9]+$/.test(hub.key))return error(404);
  if(path!==canonical)return Response.redirect(url.origin+canonical+url.search,301);
  const file='/hub-content/'+(path.startsWith('/es/')?'es-':'en-')+hub.key+'.html';
  const page=await env.ASSETS.fetch(new Request(new URL(file,url)));
  if(!page.ok||!page.headers.get('content-type')?.includes('text/html'))return error(503);
  let html=await page.text();if(!html.includes('data-catalog-hub="'+hub.key+'"'))return error(503);
  if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
  return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
 }catch(_){return error(503);}
}

// generated-pdp-comparison:start
/* Presentation only. No cart, payment, pricing or stock mutation. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PdpComparison=factory();})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function eligible(p){const status=p.availability&&p.availability!=='unknown'?p.availability:p.in_stock===true?'in_stock':p.in_stock===false?'out_of_stock':p.orderable!==false&&p.active!==false&&p.status!=='archived'&&p.id&&p.slug&&Number(p.price)>0?'in_stock':'unknown';return status==='in_stock'&&p.active!==false&&p.orderable!==false&&p.status!=='archived'&&/^[a-z0-9-]+$/.test(p.slug||'')&&Number(p.price)>0;}
 // A sibling requires an exact separately supplied type suffix. No fuzzy fragrance matching.
 function family(p){const name=String(p.title||p.name||'').trim(),type=String(p.type||'').trim();if(!p.brand||!type||!name.endsWith(type))return null;const base=name.slice(0,-type.length).trim().toLowerCase();return base&&base!==String(p.brand).toLowerCase()?String(p.brand).toLowerCase()+'|'+String(p.gender||p.category||'unspecified').toLowerCase()+'|'+base:null;}
 const indexes=new WeakMap();
 function index(catalog){let result=indexes.get(catalog);if(result)return result;result={family:new Map(),brand:new Map(),category:new Map()};for(const p of [...catalog].filter(eligible).sort((a,b)=>String(a.id).localeCompare(String(b.id))))for(const [key,value]of [['family',family(p)],['brand',p.brand],['category',p.category]]){if(!value)continue;const list=result[key].get(value)||[];list.push(p);result[key].set(value,list);}indexes.set(catalog,result);return result;}
 function select(p,catalog){const i=index(catalog),key=family(p),siblings=[];if(key)for(const x of i.family.get(key)||[]){if(String(x.id)!==String(p.id))siblings.push(x);if(siblings.length===4)break;}const exclude=new Set([String(p.id),...siblings.map(x=>String(x.id))]),related=[];outer:for(const group of [i.brand.get(p.brand)||[],p.category?i.category.get(p.category)||[]:[]])for(const x of group){const id=String(x.id);if(exclude.has(id))continue;exclude.add(id);related.push(x);if(related.length===4)break outer;}return {siblings,related};}
 function render(p,catalog,{spanish=false,price=x=>Number(x.price),facts=()=>null}={}){const es=spanish,{siblings,related}=select(p,catalog),prefix=es?'/es/productos/':'/products/';
 const list=items=>'<ul>'+items.map(x=>{const v=price(x),unit=facts(x,v);return '<li><a href="'+prefix+esc(x.slug)+'">'+esc(x.name||x.title)+'</a> — '+esc(x.size||'')+(x.condition?' · '+esc(x.condition):'')+' · USD '+v.toFixed(2)+(unit?' · USD '+unit.perOunce.toFixed(2)+' / '+(es?'oz indicada':'listed oz'):'')+'</li>';}).join('')+'</ul>';
 return '<aside id="pdCatalogChoices" data-no-translation style="font-size:14px;line-height:1.5;margin:12px 0;overflow-wrap:anywhere"><p><a href="'+(es?'/es/envios-y-devoluciones':'/shipping-and-returns')+'">'+(es?'Envío EE. UU.: gratis desde $50; $7.95 por debajo. Devoluciones: sin abrir, 30 días desde la entrega; envío de devolución a cargo del cliente.':'US shipping: free at $50+; $7.95 below. Returns: unopened, 30 days from delivery; customer pays return postage.')+'</a> · <a href="'+(es?'/es/sobre-nosotros':'/about-us')+'">'+(es?'Política de autenticidad':'Authenticity policy')+'</a></p>'+(siblings.length?'<details><summary>'+(es?'Comparar tamaños y presentaciones de la misma línea':'Compare sizes and formats in the same catalog line')+'</summary>'+list(siblings)+'<p>'+(es?'Compara concentración, estado y tamaño por separado; el precio por oz no mide rendimiento.':'Compare concentration, condition and size separately; price per oz does not measure performance.')+'</p></details>':'')+(related.length?'<details><summary>'+(es?'Otras fichas disponibles de la misma marca o categoría':'Other available listings in the same brand or category')+'</summary>'+list(related)+'<p>'+(es?'No implica similitud aromática.':'Not a scent-similarity recommendation.')+'</p></details>':'')+'<a href="'+(es?'/es/guias/comparar-presentaciones-precios-politicas':'/guides/compare-fragrance-formats-prices-policies')+'">'+(es?'Guía de comparación antes de comprar':'Compare listings before buying')+'</a></aside>';
 }
 return {eligible,family,select,render};
});
// generated-pdp-comparison:end

// generated-storefront-ui:start
/* Storefront presentation and verified-attribute filters only. No commerce execution. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else{root.StorefrontUI=factory();if(root.document&&root.state)root.StorefrontUI.install(root);}})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 // generated-card-availability:start
function availabilityPresentation(product, spanish=false) {
 let status=product.availability;
 if(!status||status==='unknown')status=product.in_stock===true?'in_stock':product.in_stock===false?'out_of_stock':
  product.orderable!==false&&product.active!==false&&product.status!=='archived'&&product.id&&product.slug&&Number(product.price)>0?'in_stock':'unknown';
 const statuses={in_stock:'InStock',out_of_stock:'OutOfStock',pre_order:'PreOrder',backorder:'BackOrder'};
 const labels=spanish?{in_stock:'En stock según el catálogo.',out_of_stock:'Agotado según el catálogo.',pre_order:'Pedido anticipado según el catálogo.',backorder:'Pendiente de reposición según el catálogo.'}:{in_stock:'Catalog status: in stock.',out_of_stock:'Catalog status: out of stock.',pre_order:'Catalog status: preorder.',backorder:'Catalog status: backorder.'};
 const known=Object.hasOwn(statuses,status);
 return {schema:known?'https://schema.org/'+statuses[status]:null,
  text:(known?labels[status]:spanish?'Disponibilidad no verificada.':'Availability not verified.')+' '+(spanish?'Confirma la disponibilidad antes de pedir.':'Confirm availability before ordering.')};
}
// generated-card-availability:end
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const categories={mens:["Men's",'Hombre'],womens:["Women's",'Mujer'],unisex:['Unisex','Unisex'],'gift-sets':['Gift Sets','Sets de regalo']};
 function concentration(p){const t=String(p.type||'');for(const [key,re]of [['extrait',/\bextrait\b/i],['edp',/\beau de parfum\b|\bedp\b/i],['edt',/\beau de toilette\b|\bedt\b/i],['edc',/\beau de cologne\b|\bedc\b/i]])if(re.test(t))return key;return '';}
 function format(p){const t=[p.type,p.condition,p.title].join(' ');return /gift\s*set|\b\d+\s*(?:piece|pc)\b/i.test(t)?'gift-set':/\bmini(?:ature)?\b|\bsample\b|\bvial\b/i.test(t)?'mini-sample':/\btester\b/i.test(t)?'tester':/\bunboxed\b/i.test(t)?'unboxed':concentration(p)&&/spray/i.test(t)&&!(/refill|body|after.?shave/i.test(t))?'bottle':'';}
 function valid(p){return p&&p.id&&/^[a-z0-9-]+$/.test(p.slug||'')&&p.brand&&Number(p.price)>0&&p.active!==false&&p.orderable!==false&&p.status!=='archived';}
 // Explicit feed contract only: never derive notes from names, descriptions or brand maps.
 // verified_notes: string[], notes:{verified:true,values:string[]},
 // notes_verified:true + notes:string[], or attributes:[{name:'scent_notes',verified:true,values:string[]}].
 function noteKey(value){return typeof value==='string'?value.trim().replace(/\s+/g,' ').toLowerCase():'';}
 function verifiedNotes(p){
  const values=[];if(Array.isArray(p.verified_notes))values.push(...p.verified_notes);
  if(p.notes_verified===true&&Array.isArray(p.notes))values.push(...p.notes);
  if(p.notes&&p.notes.verified===true&&Array.isArray(p.notes.values))values.push(...p.notes.values);
  if(Array.isArray(p.attributes))for(const attr of p.attributes)if(attr&&attr.name==='scent_notes'&&attr.verified===true&&Array.isArray(attr.values))values.push(...attr.values);
  const unique=new Map();for(const raw of values){if(typeof raw!=='string')continue;const label=raw.trim().replace(/\s+/g,' ');if(!label||label.length>80||/[\x00-\x1f\x7f]/.test(label))continue;const key=noteKey(label);if(!unique.has(key))unique.set(key,label);}
  return [...unique].map(([key,label])=>({key,label}));
 }
 function noteOptions(items){const choices=new Map();for(const p of items)if(valid(p))for(const note of verifiedNotes(p))if(!choices.has(note.key))choices.set(note.key,note.label);return [...choices].sort(([a],[b])=>a.localeCompare(b));}
 function filter(items,s={}){const brands=s.brands?new Set(s.brands):null,notes=new Set(Array.from(s.notes||[],noteKey).filter(Boolean)),q=String(s.query||'').toLowerCase();const output=items.filter(p=>valid(p)&&(!s.category||p.category===s.category)&&(!brands?.size||brands.has(p.brand))&&Number(p.price)>=Number(s.priceMin||0)&&Number(p.price)<=Number(s.priceMax??999999)&&(!s.concentration||concentration(p)===s.concentration)&&(!s.format||format(p)===s.format)&&(!notes.size||verifiedNotes(p).some(note=>notes.has(note.key)))&&(!q||[p.name,p.brand].some(v=>String(v||'').toLowerCase().includes(q))));return output.sort(s.sort==='price-low'?(a,b)=>a.price-b.price:s.sort==='price-high'?(a,b)=>b.price-a.price:s.sort==='name'?(a,b)=>String(a.name).localeCompare(String(b.name)):()=>0);}
 function unitLabel(p,displayPrice,es=false,facts){const value=typeof facts==='function'?facts(p,displayPrice):null;return value?'<p class="card-unit-value" data-no-translation>USD '+value.perOunce.toFixed(2)+' / '+(es?'oz indicada':'listed oz')+' · <a href="#card-unit-methodology">'+(es?'Método':'Method')+'</a></p>':'';}
 function badge(p,es){return /\btester\b/i.test([p.type,p.condition,p.name].join(' '))?'Tester':p.category==='gift-sets'||/gift\s+set|coffret/i.test(p.type||'')?(es?'Set de regalo':'Gift Set'):'';}
 function cards(items,es=false,price=p=>Number(p.price),facts){return items.map(p=>{const displayPrice=price(p);return '<article class="p-card" data-id="'+esc(p.id)+'" data-slug="'+esc(p.slug)+'"><a href="'+(es?'/es/productos/':'/products/')+esc(p.slug)+'"><div class="thumb">'+(p.image&&!/noimage|placeholder/i.test(p.image)?'<img src="'+esc(p.image)+'" alt="'+esc(p.name)+'" width="240" height="300" loading="lazy">':'<span>'+(es?'Foto no disponible':'Product photo unavailable')+'</span>')+'</div><div class="body"><div class="pbrand">'+esc(p.brand)+'</div><h4>'+esc(p.name)+'</h4><p class="psize">'+esc(p.type||'')+' · '+esc(p.size||'')+'</p><strong class="price">USD '+displayPrice.toFixed(2)+'</strong>'+(badge(p,es)?'<span class="boutique-pill">'+badge(p,es)+'</span>':'')+unitLabel(p,displayPrice,es,facts)+'</div></a><div class="card-actions"><button type="button" class="add-mini" data-id="'+esc(p.id)+'" aria-label="'+esc((es?'Añadir a la bolsa: ':'Add to bag: ')+p.name)+'">'+(es?'Añadir':'Add')+'</button></div></article>';}).join('');}
 function options(items,key){return [...new Set(items.map(key).filter(Boolean))].sort();}
 const concentrationNames={edp:'Eau de Parfum',edt:'Eau de Toilette',edc:'Eau de Cologne',extrait:'Extrait'};
 function filters(items,s={},es=false,prefix='shop'){
 const block=(title,html,attribute='')=>html?'<div class="filter-block"'+attribute+'><div class="filter-title" role="heading" aria-level="3">'+title+'</div>'+html+'</div>':'';
 const checks=(field,values,labels)=>values.map(v=>'<label class="filter-option"><input type="checkbox" id="'+prefix+'-filter-'+field+'-'+esc(encodeURIComponent(v))+'" data-filter="'+field+'" value="'+esc(v)+'" '+((field==='brand'?new Set(s.brands||[]).has(v):field==='note'?new Set(Array.from(s.notes||[],noteKey)).has(v):s[field]===v)?'checked':'')+'><span>'+esc(labels(v))+'</span></label>').join('');
 const availableNotes=noteOptions(items.filter(p=>!s.category||p.category===s.category)),noteLabels=new Map(availableNotes);
 const notesHtml=availableNotes.length?'<p class="filter-note-hint">'+(es?'Coincide con cualquiera de las notas seleccionadas. Solo se incluyen fichas con notas verificadas.':'Match any selected note. Only listings with verified notes are included.')+'</p>'+checks('note',availableNotes.map(([key])=>key),key=>noteLabels.get(key)):'';
 const min=Number(s.priceMin||0),max=Number(s.priceMax??999999);
 const presets=[[0,999999,es?'Cualquier precio':'Any price'],[0,25,es?'Menos de $25':'Under $25'],[25,50,'$25 – $50'],[50,100,'$50 – $100'],[100,999999,'$100+']];
 const prices='<div class="filter-price-presets" aria-label="'+(es?'Precios rápidos':'Quick price filters')+'">'+presets.map(([lo,hi,label],i)=>'<button type="button" data-price-preset="'+i+'" data-lower="'+lo+'" data-upper="'+hi+'" aria-pressed="'+(lo===min&&hi===max)+'">'+label+'</button>').join('')+'</div><div class="filter-price-inputs"><label>'+(es?'Mín ($)':'Min ($)')+'<input id="'+prefix+'-price-min" data-price-min type="number" min="0" step="0.01" placeholder="'+(es?'Mín':'Min')+'" value="'+(min>0?min:'')+'"></label><label>'+(es?'Máx ($)':'Max ($)')+'<input id="'+prefix+'-price-max" data-price-max type="number" min="0" step="0.01" placeholder="'+(es?'Máx':'Max')+'" value="'+(max<999999?max:'')+'"></label></div>';
 return '<div data-honest-filters data-no-translation><button type="button" id="'+prefix+'-close-filters" data-close-filters class="mobile-filter-trigger">'+(es?'Cerrar filtros':'Close filters')+'</button>'+block(es?'Categoría':'Category',checks('category',options(items,p=>categories[p.category]?p.category:''),v=>categories[v][es?1:0]))+block(es?'Marca':'Brand','<label>'+(es?'Buscar marcas':'Search brands')+'<input type="search" id="'+prefix+'-brand-search" data-brand-search aria-label="'+(es?'Buscar marcas':'Search brands')+'" placeholder="'+(es?'Buscar marcas…':'Search brands…')+'"></label><p class="brand-filter-hint" id="'+prefix+'-brand-hint">'+(es?'Las marcas seleccionadas siguen visibles al buscar.':'Selected brands stay visible while searching.')+'</p><div data-brand-options tabindex="0" role="group" aria-label="'+(es?'Opciones de marca':'Brand options')+'" aria-describedby="'+prefix+'-brand-hint">'+checks('brand',options(items,p=>p.brand),v=>v)+'</div>')+block(es?'Rango de precios':'Price Range',prices)+block(es?'Concentración':'Concentration',checks('concentration',options(items,concentration),v=>concentrationNames[v]))+block(es?'Presentación':'Format',checks('format',options(items,format),v=>({bottle:es?'Frasco':'Bottle',tester:'Tester','gift-set':es?'Set de regalo':'Gift set','mini-sample':es?'Mini / muestra':'Mini / sample',unboxed:es?'Sin caja':'Unboxed'})[v]))+block(es?'Notas olfativas':'Scent Notes',notesHtml,' data-note-filter-group')+'<button type="button" id="'+prefix+'-clear-filters" data-clear-filters>'+(es?'Restablecer filtros':'Clear filters')+'</button></div>';
 }
 function brandLinks(catalog,hubs,es=false,limit=16){const counts=new Map();for(const p of catalog.filter(valid))counts.set(p.brand,(counts.get(p.brand)||0)+1);const aliases={'mfk':'maison-francis-kurkdjian','mont-blanc':'montblanc','dolce-and-gabbana':'dolce-gabbana'};const links=Object.entries(hubs).filter(([slug])=>!aliases[slug]).map(([slug,h])=>({slug,name:h.name,spanishPath:h.spanishPath,count:[...counts].filter(([brand])=>(h.matchers||[h.name]).some(n=>n.toLowerCase()===brand.toLowerCase())).reduce((n,[,count])=>n+count,0)})).filter(h=>h.count).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name)).slice(0,limit);const canonical={"/brand/dolce-gabbana":"/brand/dolce-and-gabbana","/brand/mfk":"/brand/maison-francis-kurkdjian","/brand/montblanc":"/brand/mont-blanc","/es/":"/es","/es/marca/4711":"/es/brand/4711","/es/marca/acqua-di-parma":"/es/brand/acqua-di-parma","/es/marca/adidas":"/es/brand/adidas","/es/marca/ajmal":"/es/brand/ajmal","/es/marca/al-rehab":"/es/brand/al-rehab","/es/marca/al-zaafaran":"/es/brand/al-zaafaran","/es/marca/alexandre-j":"/es/brand/alexandre-j","/es/marca/anfar":"/es/brand/anfar","/es/marca/antonio-banderas":"/es/brand/antonio-banderas","/es/marca/arabiyat-prestige":"/es/brand/arabiyat-prestige","/es/marca/ariana-grande":"/es/brand/ariana-grande","/es/marca/azha":"/es/brand/azha","/es/marca/azzaro":"/es/brand/azzaro","/es/marca/banana-republic":"/es/brand/banana-republic","/es/marca/benetton":"/es/brand/benetton","/es/marca/bharara-beauty":"/es/brand/bharara-beauty","/es/marca/byredo":"/es/brand/byredo","/es/marca/cacharel":"/es/brand/cacharel","/es/marca/chloe":"/es/brand/chloe","/es/marca/chopard":"/es/brand/chopard","/es/marca/clean":"/es/brand/clean","/es/marca/clive-christian":"/es/brand/clive-christian","/es/marca/coach":"/es/brand/coach","/es/marca/cristiano-ronaldo":"/es/brand/cristiano-ronaldo","/es/marca/ds-and-durga":"/es/brand/ds-and-durga","/es/marca/dana":"/es/brand/dana","/es/marca/davidoff":"/es/brand/davidoff","/es/marca/disney":"/es/brand/disney","/es/marca/donna-karan":"/es/brand/donna-karan","/es/marca/dumont-paris":"/es/brand/dumont-paris","/es/marca/elie-saab":"/es/brand/elie-saab","/es/marca/elizabeth-arden":"/es/brand/elizabeth-arden","/es/marca/elizabeth-taylor":"/es/brand/elizabeth-taylor","/es/marca/english-laundry":"/es/brand/english-laundry","/es/marca/estee-lauder":"/es/brand/estee-lauder","/es/marca/etat-libre-dorange":"/es/brand/etat-libre-dorange","/es/marca/flavia":"/es/brand/flavia","/es/marca/fragrance-world":"/es/brand/fragrance-world","/es/marca/franck-boclet":"/es/brand/franck-boclet","/es/marca/franck-olivier":"/es/brand/franck-olivier","/es/marca/frederic-malle":"/es/brand/frederic-malle","/es/marca/french-avenue":"/es/brand/french-avenue","/es/marca/guerlain":"/es/brand/guerlain","/es/marca/hamidi":"/es/brand/hamidi","/es/marca/issey-miyake":"/es/brand/issey-miyake","/es/marca/jacques-bogart":"/es/brand/jacques-bogart","/es/marca/jean-patou":"/es/brand/jean-patou","/es/marca/jean-paul-gaultier":"/es/brand/jean-paul-gaultier","/es/marca/jeanne-arthes":"/es/brand/jeanne-arthes","/es/marca/jesus-del-pozo":"/es/brand/jesus-del-pozo","/es/marca/jimmy-choo":"/es/brand/jimmy-choo","/es/marca/jo-milano":"/es/brand/jo-milano","/es/marca/john-varvatos":"/es/brand/john-varvatos","/es/marca/joop":"/es/brand/joop","/es/marca/juliette-has-a-gun":"/es/brand/juliette-has-a-gun","/es/marca/kenneth-cole":"/es/brand/kenneth-cole","/es/marca/kenzo":"/es/brand/kenzo","/es/marca/khadlaj":"/es/brand/khadlaj","/es/marca/khalis":"/es/brand/khalis","/es/marca/lacoste":"/es/brand/lacoste","/es/marca/lalique":"/es/brand/lalique","/es/marca/lanvin":"/es/brand/lanvin","/es/marca/liz-claiborne":"/es/brand/liz-claiborne","/es/marca/lomani":"/es/brand/lomani","/es/marca/maison-margiela":"/es/brand/maison-margiela","/es/marca/marc-jacobs":"/es/brand/marc-jacobs","/es/marca/memo":"/es/brand/memo","/es/marca/mercedes-benz":"/es/brand/mercedes-benz","/es/marca/michael-malul":"/es/brand/michael-malul","/es/marca/mind-games":"/es/brand/mind-games","/es/marca/moschino":"/es/brand/moschino","/es/marca/narciso-rodriguez":"/es/brand/narciso-rodriguez","/es/marca/nishane":"/es/brand/nishane","/es/marca/nusuk":"/es/brand/nusuk","/es/marca/orientica":"/es/brand/orientica","/es/marca/oscar-de-la-renta":"/es/brand/oscar-de-la-renta","/es/marca/parfums-de-coeur":"/es/brand/parfums-de-coeur","/es/marca/paris-corner":"/es/brand/paris-corner","/es/marca/paris-hilton":"/es/brand/paris-hilton","/es/marca/penhaligons":"/es/brand/penhaligons","/es/marca/perry-ellis":"/es/brand/perry-ellis","/es/marca/police-colognes":"/es/brand/police-colognes","/es/marca/reyane-tradition":"/es/brand/reyane-tradition","/es/marca/riiffs":"/es/brand/riiffs","/es/marca/roberto-cavalli":"/es/brand/roberto-cavalli","/es/marca/rochas":"/es/brand/rochas","/es/marca/roja-parfums":"/es/brand/roja-parfums","/es/marca/salvatore-ferragamo":"/es/brand/salvatore-ferragamo","/es/marca/sapil":"/es/brand/sapil","/es/marca/swiss-arabian":"/es/brand/swiss-arabian","/es/marca/thierry-mugler":"/es/brand/thierry-mugler","/es/marca/tiziana-terenzi":"/es/brand/tiziana-terenzi","/es/marca/tommy-hilfiger":"/es/brand/tommy-hilfiger","/es/marca/v-canto":"/es/brand/v-canto","/es/marca/valentino":"/es/brand/valentino","/es/marca/victorias-secret":"/es/brand/victorias-secret","/es/marca/vince-camuto":"/es/brand/vince-camuto","/es/marca/xerjoff":"/es/brand/xerjoff","/es/marca/yardley-london":"/es/brand/yardley-london","/es/marca/mfk":"/es/marca/maison-francis-kurkdjian"};const direct=p=>canonical[p]||p;return links.map(h=>'<a class="brand-pill" data-no-translation href="'+direct(es?(h.spanishPath||'/es/marca/'+h.slug):'/brand/'+h.slug)+'">'+esc(h.name)+' <span>('+h.count+')</span></a>').join('')+(limit===16?'<a class="brand-pill" href="#siteBrandDirectory">'+(es?'Ver todas las marcas':'View All Brands')+'</a>':'');}
 function install(w){if(w.__storefrontUI)return;w.__storefrontUI=true;let relatedCache=null;const doc=w.document,es=()=>doc.documentElement.lang==='es';
  const originalCard=w.productCard;if(typeof originalCard==='function')w.productCard=function(p){const html=originalCard.apply(this,arguments),unit=unitLabel(p,Number(p?.price),es(),w.ProductUnitValue?.facts),hub=w.BRAND_HUBS?.[w.state.brand?.slug],status=hub?.priorityRollout?'<p class="card-availability" data-no-translation>'+esc(availabilityPresentation(p,es()).text)+'</p>':'';const pill=badge(p,es())&&!html.includes('boutique-pill')?'<span class="boutique-pill">'+badge(p,es())+'</span>':'';return unit||status||pill?html.replace('<div class="prow"',pill+unit+status+((hub?.expansion49||hub?.catalogExpansion18)?'<p class="card-gender" data-no-translation>'+esc((es()?'Género indicado: ':'Listed gender: ')+(p.gender||(es()?'No indicado':'Not supplied')))+'</p><p class="card-condition" data-no-translation>'+esc((es()?'Condición/embalaje: ':'Condition/packaging: ')+(p.condition||w.CatalogPolicy?.productCondition?.(p,es()?'es':'en')||(es()?'No indicado; consulta la ficha.':'Not supplied; check listing.')))+'</p>':'')+'<div class="prow"'):html;};
  function base(brand){const hub=brand&&w.BRAND_HUBS?.[w.state.brand.slug];if(hub?.priorityRollout){const key=x=>String(x||'').normalize('NFKC').replace(/[’‘]/g,"'").trim().toLowerCase(),names=new Set(hub.matchers.map(key));return w.state.all.filter(p=>names.has(key(p.brand)));}return brand?w.state.all.filter(p=>w.productBelongsToBrand(p,w.state.brand.slug)):w.state.all;}
  w.shopFilteredList=()=>filter(base(false),w.state.shop);w.brandFilteredList=()=>filter(base(true),w.state.brand);
  function setup(brand){const state=brand?w.state.brand:w.state.shop,aside=doc.querySelector(brand?'#view-brand .filters':'#shopFilters');if(!aside)return;const allowedNotes=new Set(noteOptions(base(brand).filter(p=>!state.category||p.category===state.category)).map(([key])=>key));state.notes=new Set(Array.from(state.notes||[],noteKey).filter(key=>allowedNotes.has(key)));aside.innerHTML=filters(base(brand),state,es(),brand?'brand':'shop');aside.querySelector('[data-close-filters]').onclick=()=>{aside.classList.remove('mobile-open');doc.getElementById('filtersBackdrop')?.classList.remove('active');};const refresh=()=>{state.visibleCount=w.PAGE_SIZE||24;(brand?w.renderBrandGrid:w.renderShop)();};
   const search=aside.querySelector('[data-brand-search]'),brandOptions=aside.querySelector('[data-brand-options]');
   function searchBrands(){const query=search.value.trim().toLocaleLowerCase();for(const label of brandOptions.querySelectorAll('label')){const checked=label.querySelector('input').checked;label.hidden=!checked&&!label.textContent.toLocaleLowerCase().includes(query);}}
   aside.querySelectorAll('[data-filter]').forEach(input=>input.onchange=()=>{const field=input.dataset.filter;if(field==='brand'||field==='note'){const key=field==='brand'?'brands':'notes';state[key]=new Set(state[key]||[]);input.checked?state[key].add(input.value):state[key].delete(input.value);}else{state[field]=input.checked?input.value:'';aside.querySelectorAll('[data-filter="'+field+'"]').forEach(other=>{if(other!==input)other.checked=false;});}if(field==='category')setup(brand);searchBrands();refresh();});
   search.oninput=()=>{searchBrands();brandOptions.scrollTop=0;};
   const minInput=aside.querySelector('[data-price-min]'),maxInput=aside.querySelector('[data-price-max]');
   function markPrices(){aside.querySelectorAll('[data-price-preset]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.lower)===Number(state.priceMin||0)&&Number(button.dataset.upper)===Number(state.priceMax??999999))));}
   aside.querySelectorAll('[data-price-preset]').forEach(button=>button.onclick=()=>{state.priceMin=Number(button.dataset.lower);state.priceMax=Number(button.dataset.upper);minInput.value=state.priceMin||'';maxInput.value=state.priceMax<999999?state.priceMax:'';markPrices();refresh();});
   for(const [input,key,fallback]of [[minInput,'priceMin',0],[maxInput,'priceMax',999999]])input.oninput=()=>{state[key]=input.value===''?fallback:Math.max(0,Number(input.value)||0);markPrices();refresh();};
   aside.querySelector('[data-clear-filters]').onclick=()=>{Object.assign(state,{category:'',brands:new Set(),notes:new Set(),concentration:'',format:'',priceMin:0,priceMax:999999,sort:'featured',query:''});const sort=doc.getElementById(brand?'brandSortSelect':'sortSelect');if(sort)sort.value='featured';setup(brand);refresh();};
   const sort=doc.getElementById(brand?'brandSortSelect':'sortSelect');if(sort){sort.value=state.sort||'featured';sort.onchange=e=>{state.sort=e.target.value;refresh();};}
  }
  function arrange(){const main=doc.querySelector('main'),method=w.ProductUnitValue?.methodology?.(es()?'es':'en');if(main&&method){const prior=doc.getElementById('card-unit-methodology');if(!prior)main.insertAdjacentHTML('beforeend',method);else if(prior.outerHTML!==method)prior.outerHTML=method;}doc.querySelectorAll('a[href*="#noteFilterPills"]').forEach(n=>n.closest('li')?.remove()||n.remove());for(const id of ['noteFilterPills','brandNoteFilterPills'])doc.getElementById(id)?.closest('.filter-block')?.remove();for(const view of ['shop','brand']){const section=doc.getElementById('view-'+view),wrap=section?.querySelector('.wrap');if(!wrap)continue;for(const n of section.querySelectorAll('#'+view+'Faq,[data-brand-long-copy],.brand-editorial,[data-buying-advice]'))wrap.appendChild(n);}
   const product=doc.querySelector('#view-product > .wrap'),related=doc.getElementById('pdRelatedSection'),faq=doc.getElementById('pdFaqAccordion');if(product&&related&&faq)product.insertBefore(faq,related);
  }
  w.populateShopFilters=()=>setup(false);
  for(const name of ['renderShop','renderBrandHub','renderBrandGrid','renderProductDetail','renderHome']){const prior=w[name];if(typeof prior!=='function')continue;w[name]=function(){const result=prior.apply(this,arguments);arrange();if(name==='renderBrandHub'){setup(true);const hub=w.BRAND_HUBS?.[w.state.brand.slug],hero=doc.getElementById('brandHeroWrap');if(hub?.priorityRollout&&hero){const nav=doc.createElement('nav');nav.setAttribute('data-brand-resources','');const routes=[...new Set(base(true).map(p=>p.category))].map(c=>({mens:'/shop/mens-cologne',womens:'/shop/womens-perfume',unisex:'/shop/unisex-fragrances','gift-sets':'/shop/gift-sets'})[c]).filter(Boolean);routes.push('/guides/edt-vs-edp-vs-parfum');nav.innerHTML=routes.map(path=>'<p><a href="'+esc(es()?w.englishRouteToSpanish(path):path)+'">'+esc(path.startsWith('/guides/')?(es()?'Comparar EDT, EDP y Parfum':'Compare EDT, EDP and Parfum'):(es()?'Ver categoría: ':'Browse category: ')+path.split('/').pop().replace(/-/g,' '))+'</a></p>').join('');hero.appendChild(nav);const robots=doc.querySelector('meta[name="robots"]');if(robots&&!robots.content.includes('max-image-preview'))robots.content+=',max-image-preview:large';}}if(name==='renderHome'){const pills=doc.getElementById('brandPills');if(pills&&w.catalogLoaded&&w.state.all.length)pills.innerHTML=brandLinks(w.state.all,w.BRAND_HUBS||{},es());}if(name==='renderProductDetail'){const p=w.state.bySlug[arguments[0]]||w.state.byId[arguments[0]],rail=doc.getElementById('relatedScroll');if(p&&rail&&!(relatedCache?.rail===rail&&relatedCache?.sku===p.id&&relatedCache?.catalog===w.state.all&&relatedCache?.es===es())){const related=w.PdpComparison?.select(p,w.state.all).related||[];rail.innerHTML=related.map(x=>w.productCard(x)).join('');w.wireCardEvents?.(rail);relatedCache={rail,sku:p.id,catalog:w.state.all,es:es()};}}if((name==='renderBrandHub'||name==='renderBrandGrid')&&w.BRAND_HUBS?.[w.state.brand.slug]?.priorityRollout){const robots=doc.querySelector('meta[name="robots"]');if(robots&&!robots.content.includes('max-image-preview'))robots.content+=',max-image-preview:large';}return result;};}
  arrange();
 }
 return {esc,valid,concentration,format,unitLabel,noteKey,verifiedNotes,noteOptions,filter,cards,filters,brandLinks,install};
});
// generated-storefront-ui:end

// Cycle55: only bounded prepared artifacts enter these presentation handlers.
const curatedCache=new Map();
async function curatedAsset(name,env,request){if(curatedCache.has(name))return curatedCache.get(name);const r=await env.ASSETS.fetch(new Request(new URL('/curated-content/'+name+'.json',request.url)));if(!r.ok)return null;const text=await r.text();if(text.length>64000)return null;const value=JSON.parse(text);if(name==='manifest'&&(!Array.isArray(value)||value.length>32))return null;if(name==='bridge'&&(typeof value.en!=='string'||typeof value.es!=='string'))return null;curatedCache.set(name,value);return value;}
async function handleCuratedCollection(request,env,url){if(!/^\/(?:discover|es\/descubrir)\/curated-/.test(url.pathname))return null;const fail=status=>new Response(null,{status,headers:{'X-Robots-Tag':'noindex','Cache-Control':'no-store'}});if(!['GET','HEAD'].includes(request.method))return fail(405);try{const manifest=await curatedAsset('manifest',env,request);if(!manifest)return fail(503);const canonical=url.pathname.replace(/\/+$/,''),h=manifest.find(h=>h.en===canonical||h.es===canonical);if(!h||!/^[-a-z0-9]+$/.test(h.key)||!(h.count>0))return fail(404);if(canonical!==url.pathname)return Response.redirect(url.origin+canonical+url.search,301);const es=canonical.startsWith('/es/'),r=await env.ASSETS.fetch(new Request(new URL('/curated-content/'+(es?'es-':'en-')+h.key+'.html',url)));if(!r.ok)return fail(503);let html=await r.text();if(html.length>1000000||!html.includes('data-curated-hub="'+h.key+'"'))return fail(503);if(url.search)html=html.replace('content="index,follow,max-image-preview:large"','content="noindex,follow,max-image-preview:large"');return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':es?'es':'en','Cache-Control':'no-store','X-Robots-Tag':url.search?'noindex, follow':'index, follow, max-image-preview:large'}});}catch(_){return fail(503);}}
async function withCuratedPresentation(request,response,env){response=await withOrganicGrowthHubs(request,response,env);if(request.method!=='GET'||response.status!==200||!response.headers.get('content-type')?.includes('text/html'))return response;const path=new URL(request.url).pathname,es=path.startsWith('/es'),grid=/^\/(?:$|es$|shop(?:\/|$)|es\/tienda(?:\/|$)|brand\/|es\/(?:marca|brand)\/)/.test(path),guide=['/guides','/es/guias','/embed/scent-quiz'].includes(path);if(!grid&&!guide)return response;try{const rw=new HTMLRewriter();if(grid)rw.on('#card-unit-methodology',{element(e){e.remove();}}).on('main',{element(e){e.append(globalThis.ProductUnitValue.methodology(es?'es':'en'),{html:true});}});if(guide){const bridge=await curatedAsset('bridge',env,request);if(bridge)rw.on('[data-curated-bridge]',{element(e){e.remove();}}).on('main',{element(e){e.append(bridge[es?'es':'en'],{html:true});}});}return rw.transform(response);}catch(_){return response;}}

// Cycle56 presentation lookup indexes are initialized once; no per-request catalog scan.
const boutiqueBrands=new Map();for(const [slug,h]of Object.entries(BRAND_HUBS)){if(slug==='mfk')continue;for(const name of h.matchers||[h.name])if(!boutiqueBrands.has(name.toLowerCase().trim()))boutiqueBrands.set(name.toLowerCase().trim(),{en:'/brand/'+({'montblanc':'mont-blanc','dolce-gabbana':'dolce-and-gabbana'}[slug]||slug),es:h.spanishPath||'/es/marca/'+slug});}
async function withBoutiquePresentation(request,response,env){response=await withWave9Authority(request,response);response=await withWave8HubGuides(request,response);response=await withWave7HubGuides(request,response);response=await withWave6HubGuides(request,response);response=await withWaveBuyerGuideLinks(request,response,env);if(request.method!=='GET'||response.status!==200||!response.headers.get('content-type')?.includes('text/html'))return response;function canonicalLinks(response){const links={"/brand/dolce-gabbana":"/brand/dolce-and-gabbana","/brand/mfk":"/brand/maison-francis-kurkdjian","/brand/montblanc":"/brand/mont-blanc","/es/":"/es","/es/marca/4711":"/es/brand/4711","/es/marca/acqua-di-parma":"/es/brand/acqua-di-parma","/es/marca/adidas":"/es/brand/adidas","/es/marca/ajmal":"/es/brand/ajmal","/es/marca/al-rehab":"/es/brand/al-rehab","/es/marca/al-zaafaran":"/es/brand/al-zaafaran","/es/marca/alexandre-j":"/es/brand/alexandre-j","/es/marca/anfar":"/es/brand/anfar","/es/marca/antonio-banderas":"/es/brand/antonio-banderas","/es/marca/arabiyat-prestige":"/es/brand/arabiyat-prestige","/es/marca/ariana-grande":"/es/brand/ariana-grande","/es/marca/azha":"/es/brand/azha","/es/marca/azzaro":"/es/brand/azzaro","/es/marca/banana-republic":"/es/brand/banana-republic","/es/marca/benetton":"/es/brand/benetton","/es/marca/bharara-beauty":"/es/brand/bharara-beauty","/es/marca/byredo":"/es/brand/byredo","/es/marca/cacharel":"/es/brand/cacharel","/es/marca/chloe":"/es/brand/chloe","/es/marca/chopard":"/es/brand/chopard","/es/marca/clean":"/es/brand/clean","/es/marca/clive-christian":"/es/brand/clive-christian","/es/marca/coach":"/es/brand/coach","/es/marca/cristiano-ronaldo":"/es/brand/cristiano-ronaldo","/es/marca/ds-and-durga":"/es/brand/ds-and-durga","/es/marca/dana":"/es/brand/dana","/es/marca/davidoff":"/es/brand/davidoff","/es/marca/disney":"/es/brand/disney","/es/marca/donna-karan":"/es/brand/donna-karan","/es/marca/dumont-paris":"/es/brand/dumont-paris","/es/marca/elie-saab":"/es/brand/elie-saab","/es/marca/elizabeth-arden":"/es/brand/elizabeth-arden","/es/marca/elizabeth-taylor":"/es/brand/elizabeth-taylor","/es/marca/english-laundry":"/es/brand/english-laundry","/es/marca/estee-lauder":"/es/brand/estee-lauder","/es/marca/etat-libre-dorange":"/es/brand/etat-libre-dorange","/es/marca/flavia":"/es/brand/flavia","/es/marca/fragrance-world":"/es/brand/fragrance-world","/es/marca/franck-boclet":"/es/brand/franck-boclet","/es/marca/franck-olivier":"/es/brand/franck-olivier","/es/marca/frederic-malle":"/es/brand/frederic-malle","/es/marca/french-avenue":"/es/brand/french-avenue","/es/marca/guerlain":"/es/brand/guerlain","/es/marca/hamidi":"/es/brand/hamidi","/es/marca/issey-miyake":"/es/brand/issey-miyake","/es/marca/jacques-bogart":"/es/brand/jacques-bogart","/es/marca/jean-patou":"/es/brand/jean-patou","/es/marca/jean-paul-gaultier":"/es/brand/jean-paul-gaultier","/es/marca/jeanne-arthes":"/es/brand/jeanne-arthes","/es/marca/jesus-del-pozo":"/es/brand/jesus-del-pozo","/es/marca/jimmy-choo":"/es/brand/jimmy-choo","/es/marca/jo-milano":"/es/brand/jo-milano","/es/marca/john-varvatos":"/es/brand/john-varvatos","/es/marca/joop":"/es/brand/joop","/es/marca/juliette-has-a-gun":"/es/brand/juliette-has-a-gun","/es/marca/kenneth-cole":"/es/brand/kenneth-cole","/es/marca/kenzo":"/es/brand/kenzo","/es/marca/khadlaj":"/es/brand/khadlaj","/es/marca/khalis":"/es/brand/khalis","/es/marca/lacoste":"/es/brand/lacoste","/es/marca/lalique":"/es/brand/lalique","/es/marca/lanvin":"/es/brand/lanvin","/es/marca/liz-claiborne":"/es/brand/liz-claiborne","/es/marca/lomani":"/es/brand/lomani","/es/marca/maison-margiela":"/es/brand/maison-margiela","/es/marca/marc-jacobs":"/es/brand/marc-jacobs","/es/marca/memo":"/es/brand/memo","/es/marca/mercedes-benz":"/es/brand/mercedes-benz","/es/marca/michael-malul":"/es/brand/michael-malul","/es/marca/mind-games":"/es/brand/mind-games","/es/marca/moschino":"/es/brand/moschino","/es/marca/narciso-rodriguez":"/es/brand/narciso-rodriguez","/es/marca/nishane":"/es/brand/nishane","/es/marca/nusuk":"/es/brand/nusuk","/es/marca/orientica":"/es/brand/orientica","/es/marca/oscar-de-la-renta":"/es/brand/oscar-de-la-renta","/es/marca/parfums-de-coeur":"/es/brand/parfums-de-coeur","/es/marca/paris-corner":"/es/brand/paris-corner","/es/marca/paris-hilton":"/es/brand/paris-hilton","/es/marca/penhaligons":"/es/brand/penhaligons","/es/marca/perry-ellis":"/es/brand/perry-ellis","/es/marca/police-colognes":"/es/brand/police-colognes","/es/marca/reyane-tradition":"/es/brand/reyane-tradition","/es/marca/riiffs":"/es/brand/riiffs","/es/marca/roberto-cavalli":"/es/brand/roberto-cavalli","/es/marca/rochas":"/es/brand/rochas","/es/marca/roja-parfums":"/es/brand/roja-parfums","/es/marca/salvatore-ferragamo":"/es/brand/salvatore-ferragamo","/es/marca/sapil":"/es/brand/sapil","/es/marca/swiss-arabian":"/es/brand/swiss-arabian","/es/marca/thierry-mugler":"/es/brand/thierry-mugler","/es/marca/tiziana-terenzi":"/es/brand/tiziana-terenzi","/es/marca/tommy-hilfiger":"/es/brand/tommy-hilfiger","/es/marca/v-canto":"/es/brand/v-canto","/es/marca/valentino":"/es/brand/valentino","/es/marca/victorias-secret":"/es/brand/victorias-secret","/es/marca/vince-camuto":"/es/brand/vince-camuto","/es/marca/xerjoff":"/es/brand/xerjoff","/es/marca/yardley-london":"/es/brand/yardley-london","/es/marca/mfk":"/es/marca/maison-francis-kurkdjian"};return new HTMLRewriter().on('a[href]',{element(el){const href=el.getAttribute('href');if(!href)return;let u;try{u=new URL(href,SITE_URL);}catch(_){return;}if(u.origin!==SITE_URL||!Object.hasOwn(links,u.pathname))return;const target=links[u.pathname]+u.search+u.hash;el.setAttribute('href',href.startsWith('https://')?SITE_URL+target:target);}}).transform(response);}
const path=new URL(request.url).pathname,es=path.startsWith('/es'),pdp=/^\/(?:products|es\/productos)\/[a-z0-9-]+$/.test(path),brand=path.match(/^\/(?:brand|es\/(?:marca|brand))\/([a-z0-9-]+)$/),curated=/^\/(?:discover|es\/descubrir)\/curated-/.test(path),shop=/^\/(?:$|es$|shop(?:\/|$)|es\/tienda(?:\/|$))/.test(path);if(!pdp&&!brand&&!curated&&!shop)return canonicalLinks(response);
const rw=new HTMLRewriter().on('[data-boutique-style],[data-boutique-script]',{element(e){e.remove();}}).on('head',{element(e){e.append('<link rel="stylesheet" href="/assets/boutique.css" data-boutique-style><script src="/assets/boutique.js" defer data-boutique-script></script>',{html:true});}}).on('.p-card img,.featured-card img,.hub-products img,[data-brand-shopping-grid] img',{element(e){e.setAttribute('width','240');e.setAttribute('height','300');}});
if(pdp){const prepared=await getPreparedPdp(env,request),p=prepared?.catalog?.[0],brand=p&&boutiqueBrands.get(String(p.brand||'').toLowerCase().trim());const identity=prepared?.catalog?.preparedPdp?.identity?.[es?'es':'en'];if(p)rw.on('#pdName',{element(e){if(identity){e.setAttribute('data-rich-identity',identity.name);e.setAttribute('data-rich-title',identity.title);e.setAttribute('data-rich-slug',p.slug);e.setInnerContent(escapeHtml(identity.name),{html:true});}e.append('<small data-listing-identity> · '+(es?'Referencia SKU ':'SKU ')+escapeHtml(p.id)+'</small>',{html:true});}});/* cycle79-pdp-labels:start */if(identity)rw.on('#pdSize',{element(e){e.setInnerContent(identity.variant||'');}}).on('#pdBreadcrumb',{element(e){e.setInnerContent('<a href="'+(es?'/es':'/')+'">'+(es?'Inicio':'Home')+'</a> / <a href="'+(es?'/es/tienda':'/shop')+'">'+(es?'Tienda':'Shop')+'</a> / '+escapeHtml(identity.name),{html:true});}});/* cycle79-pdp-labels:end */if(identity)rw.on('title',{element(e){e.setInnerContent(identity.title);}}).on('meta[property="og:title"],meta[name="twitter:title"]',{element(e){e.setAttribute('content',identity.title);}});const specs=prepared?.catalog?.preparedPdp?.specifications?.[es?'es':'en'];if(specs){let buffer='';rw.on('script[type="application/ld+json"]',{text(chunk){buffer+=chunk.text;if(!chunk.lastInTextNode){chunk.replace('');return;}const raw=buffer;buffer='';try{const data=JSON.parse(raw);const visit=n=>{if(!n||typeof n!=='object')return;if(n['@type']==='Product'){const props=n.additionalProperty||(n.additionalProperty=[]);for(const [name,value]of specs){const existing=props.find(x=>x.name===name);if(existing)existing.value=value;else props.push({'@type':'PropertyValue',name,value});}}if(Array.isArray(n))n.forEach(visit);else if(n['@graph'])n['@graph'].forEach(visit);};visit(data);chunk.replace(JSON.stringify(data).replace(/</g,'\\u003c'),{html:true});}catch(_){chunk.replace(raw,{html:true});}}});}if(p&&brand)rw.on('#pdBrand',{element(e){e.setInnerContent('<a href="'+escapeHtml(brand[es?'es':'en'])+'">'+escapeHtml(p.brand)+'</a>',{html:true});}});let first=true;rw.on('#pdCatalogChoices details',{element(e){if(first){e.setAttribute('open','');first=false;}}}).on('#pdMobileBuyBar',{element(e){e.remove();}}).on('#view-product',{element(e){e.append('<aside id="pdMobileBuyBar" hidden role="region" aria-label="'+(es?'Compra de esta fragancia':'Buy this fragrance')+'"><div><strong>'+escapeHtml(p?.name||'')+'</strong><span>'+escapeHtml(p?.size||'')+'</span></div><button type="button">'+(es?'Añadir a la bolsa':'Add to Bag')+'</button></aside>',{html:true});}});}
if(shop||brand)rw.on('main',{element(e){e.append('<nav data-scale-directory><a href="'+(es?'/es/descubrir/scale-index':'/discover/scale-index')+'">'+(es?'Directorio completo de colecciones y fichas':'Complete collection and listing directory')+'</a></nav>',{html:true});}});
if(brand){const slug=({'mont-blanc':'montblanc','dolce-and-gabbana':'dolce-gabbana','mfk':'maison-francis-kurkdjian'})[brand[1]]||brand[1],page=BRAND_HUBS[slug]&&await getBrandPageArtifact(slug,env,request);if(page)rw.on('script[src="/assets/config.js"]',{element(e){e.setAttribute('src','/assets/config-brand/'+slug+'.js');}}).on('[data-boutique-snapshot],[data-boutique-summary]',{element(e){e.remove();}}).on('#brandHeroWrap',{element(e){e.append('<p data-boutique-summary>'+escapeHtml(es?'Compara ediciones, concentraciones, tamaños y embalajes indicados en el catálogo. Consulta cada ficha antes de pedir.':'Compare catalog editions, concentrations, sizes and labeled packaging. Check each listing before ordering.')+'</p><div data-boutique-snapshot>'+page.count+' '+(es?'fichas del catálogo; no unidades de almacén':'catalog listings; not warehouse units')+'</div>',{html:true});}});}
return canonicalLinks(rw.transform(response));}

// generated-merchant-parity:start
const MERCHANT_PARITY=(()=>{const clean=s=>String(s??"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();const display={"edp":"Eau de Parfum","edt":"Eau de Toilette","edc":"Eau de Cologne","extrait":"Extrait de Parfum"};const availabilityValues=new Set(["in_stock","out_of_stock","pre_order","backorder","unknown"]);function concentration(p){const text=clean([p.type,p.title||p.name].join(' '));for(const [key,re] of [['edp',/\beau de parfum\b|\bEDP\b/i],['edt',/\beau de toilette\b|\bEDT\b/i],['edc',/\beau de cologne\b|\bEDC\b/i],['extrait',/\bextrait(?: de parfum)?\b/i]])if(re.test(text))return key;return null;};return (function createMerchantParity(merchantTitle,availability){
 const clean=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
 function facts(p,{spanish=false}={}){return {sku:clean(p.id),brand:clean(p.brand),title:merchantTitle(p,{spanish}),size:clean(p.size),gender:clean(p.gender),product_type:clean(p.category),condition:'new',availability:availability(p),
 // A generic catalog oz is not a supported Merchant Center volume/weight unit.
 // Keep the literal measure in JSON-LD; omit it from feeds unless unambiguous mL.
 unit_pricing_measure:/^\d+(?:\.\d+)?\s*ml$/i.test(clean(p.size))?clean(p.size).replace(/\s+/g,'').toLowerCase():''};}
 function apply(node,p,options){const f=facts(p,options);node.sku=f.sku;node.name=f.title;node.brand={'@type':'Brand',name:f.brand};if(f.size)node.size=f.size;if(f.product_type)node.category=f.product_type;if(f.gender)node.audience={'@type':'PeopleAudience',suggestedGender:f.gender};const props=node.additionalProperty||(node.additionalProperty=[]);for(const [name,value]of [['unit_pricing_measure',f.unit_pricing_measure]])if(value&&!props.some(x=>x.name===name))props.push({'@type':'PropertyValue',name,value});return node;}
 return {facts,apply};
})(function merchantTitle(p,{spanish=false}={}){
 const brand=clean(p.brand),escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');let name=clean(p.title||p.name);
 if(brand){const prefix=new RegExp('^'+escape(brand)+'(?:\\s+|$)','i');while(prefix.test(name))name=name.replace(prefix,'').trim();}
 const c=concentration(p),size=clean(p.size),gender={men:spanish?'Hombre':'Men',women:spanish?'Mujer':'Women',unisex:'Unisex'}[clean(p.gender).toLowerCase()];
 if(c)name=name.replace(/\b(?:EDP|EDT|EDC)\b/gi,'').replace(/\beau de (?:parfum|toilette|cologne)\b|\bextrait(?: de parfum)?\b/gi,'').trim();
 if(size)name=name.replace(new RegExp(escape(size),'ig'),'').trim();
 if(gender)name=name.replace(/\b(?:men|women|unisex)\b$/i,'').trim();
 name=name.replace(/\b(?:buy now|free shipping|sale|discount)\b/gi,'').replace(/[!]+/g,'').replace(/\s+/g,' ').trim();
 // Preserve ordinary acronyms; normalize only all-uppercase words >=4 chars.
 const normal=s=>s.replace(/\b[A-Z]{4,}\b/g,w=>w[0]+w.slice(1).toLowerCase());
 const suffix=[c&&display[c],size,gender].filter(Boolean).join(' · '),prefix=normal([brand,name].filter(Boolean).join(' '));
 const room=150-(suffix?suffix.length+3:0);return (prefix.slice(0,Math.max(0,room)).trim()+(suffix?' · '+suffix:'')).slice(0,150);
},function availability(p){
 if(p.availability!==undefined&&p.availability!==null&&p.availability!==''){
  if(!availabilityValues.has(p.availability))throw Error('Unrecognized availability for '+p.id);
  if(p.availability!=='unknown')return p.availability;
 }
 if(p.in_stock===true)return 'in_stock';
 if(p.in_stock===false)return 'out_of_stock';
 if(p.in_stock!==undefined&&p.in_stock!==null)throw Error('in_stock must be a boolean for '+p.id);
 // Owner-authorized listing policy: published, orderable active-feed records
 // are listed in stock unless an explicit supplier status overrides it.
 if(p.orderable!==false&&p.active!==false&&p.status!=='archived'&&p.id&&p.slug&&Number(p.price)>0)return 'in_stock';
 return 'unknown';
});})();
// generated-merchant-parity:end

// Additive organic discovery on an explicit eligible hub allowlist only.
async function withOrganicGrowthHubs(request,response,env){
 const pathname=new URL(request.url).pathname;
 if(request.method!=='GET'||response.status!==200||!response.headers.get('content-type')?.includes('text/html'))return response;
 // Protected ranking pages are deliberately absent from the data allowlist.
 if(!["/brand/givenchy","/es/marca/givenchy","/brand/prada","/es/marca/prada","/brand/french-avenue","/es/brand/french-avenue","/brand/khadlaj","/es/brand/khadlaj","/brand/arabiyat-prestige","/es/brand/arabiyat-prestige","/brand/guerlain","/es/brand/guerlain","/brand/yves-saint-laurent","/es/marca/yves-saint-laurent","/brand/parfums-de-marly","/es/marca/parfums-de-marly","/brand/lancome","/es/marca/lancome","/brand/marc-jacobs","/es/brand/marc-jacobs","/brand/tom-ford","/es/marca/tom-ford","/brand/valentino","/brand/chanel","/es/marca/chanel","/brand/cacharel","/es/brand/cacharel","/brand/juliette-has-a-gun","/es/brand/juliette-has-a-gun","/brand/kenneth-cole","/es/brand/kenneth-cole","/brand/jeanne-arthes","/es/brand/jeanne-arthes","/shop/mens-cologne","/es/tienda/colonias-para-hombre","/shop/womens-perfume","/es/tienda/perfumes-para-mujer","/shop","/es/tienda"].includes(pathname))return response;
 let data;
 try{const asset=await env.ASSETS.fetch(new Request(new URL('/assets/organic-growth-hubs.json',request.url)));if(!asset.ok)return publicPageError(request,503);const text=await asset.text();if(text.length>1000000)return publicPageError(request,503);data=JSON.parse(text);if(!data||typeof data!=='object'||!Object.hasOwn(data,pathname))return publicPageError(request,503);}catch(_){return publicPageError(request,503);}
 const page=data[pathname];
 if(!page||!['title','description','heading','html'].every(key=>typeof page[key]==='string')||!page.schema)return publicPageError(request,503);
 return new HTMLRewriter()
 .on('title',{element(el){el.setInnerContent(escapeHtml(page.title),{html:true});}})
 .on('meta[name="description"],meta[property="og:description"]',{element(el){el.setAttribute('content',page.description);}})
 .on('meta[property="og:title"]',{element(el){el.setAttribute('content',page.title);}})
 .on('#brandHeroWrap h1,#shopTitle',{element(el){el.setInnerContent(escapeHtml(page.heading),{html:true});}})
 .on('#view-brand > .wrap,#view-shop > .wrap',{element(el){el.append(page.html,{html:true});}})
 .on('head',{element(el){el.append('<script type="application/ld+json" data-organic-growth-schema>'+JSON.stringify(page.schema).replace(/</g,'\\u003c')+'</script>',{html:true});}})
 .transform(response);
}

function productClarityFacts(p={}){
 const clean=v=>String(v??'').replace(/\b(?:unspecified|no especificado|unknown|n\/a)\b/gi,' ').replace(/\s+/g,' ').trim();
 const text=[clean(p.concentration),clean(p.type),clean(p.name||p.title)].join(' ');
 const concentration=text.match(/extrait(?: de parfum)?|eau de parfum|eau de toilette|eau de cologne|\b(?:EDP|EDT|EDC|parfum)\b/i)?.[0]||'';
 const pack=[clean(p.packaging),clean(p.condition),clean(p.type),clean(p.name||p.title)].join(' ');
 const packaging=/\bunboxed\b|\bsin caja\b/i.test(pack)?'unboxed':/\btester\b|\bprobador\b/i.test(pack)?'tester':/\bgift\s*set\b|\bcoffret\b/i.test(pack)?'gift':/\bretail[ -]box(?:ed)?\b|\bboxed\b/i.test(pack)?'boxed':'';
 return {concentration,packaging};
}
async function withProductOrderClarity(request,response,env){
 const path=new URL(request.url).pathname.replace(/\/+$/,''),protectedPaths=["/es/brand/byredo","/es/brand/davidoff","/es/brand/jean-paul-gaultier","/es/brand/valentino","/es/guias/best-carolina-herrera-gift","/es/guias/best-chanel-fragrances-under-50","/es/guias/best-dolce-gabbana-for-the-office","/es/guias/bleu-de-chanel-edp-frente-a-parfum","/es/guias/bleu-de-chanel-edp-vs-parfum","/es/guias/carolina-herrera-frente-a-yves-saint-laurent","/es/guias/como-comprobar-fragancias-de-armaf","/es/guias/como-comprobar-fragancias-de-calvin-klein","/es/guias/como-comprobar-fragancias-de-creed","/es/guias/como-comprobar-fragancias-de-giorgio-armani","/es/guias/como-comprobar-fragancias-de-montblanc","/es/guias/fragancias-de-affordable-por-menos-de-50-dolares","/es/guias/fragancias-de-chanel-por-menos-de-50-dolares","/es/guias/hugo-boss-frente-a-calvin-klein","/es/guias/is-montblanc-authentic-how-to-verify","/es/guias/mejores-fragancias-de-dolce-gabbana-para-la-oficina","/es/guias/mejores-fragancias-de-hugo-boss-para-la-oficina","/es/guias/mejores-fragancias-de-tom-ford-para-la-oficina","/es/guias/mejores-fragancias-de-yves-saint-laurent-para-la-oficina","/es/guias/mfk-frente-a-creed","/es/guias/montale-frente-a-lattafa","/es/guias/perfumes-creed-aventus-aroma-precio-y-como-elegir","/es/guias/perfumes-givenchy-preguntas-y-como-elegir","/es/guias/perfumes-hugo-boss-preguntas-y-como-elegir","/es/guias/perfumes-jo-malone-preguntas-y-como-elegir","/es/guias/regalos-de-fragancias-carolina-herrera","/es/guias/regalos-de-fragancias-dolce-gabbana","/es/guias/sauvage-edp-vs-elixir","/es/guias/tom-ford-frente-a-creed","/es/guias/versace-eros-edt-frente-a-edp-vs-parfum","/es/guias/versace-eros-edt-vs-edp-vs-parfum","/es/guias/ysl-y-frente-a-ysl-libre","/es/preguntas-frecuentes","/es/productos/adidas-ice-dive-eau-de-toilette-spray-3-4-oz","/es/productos/adrienne-vittadini-av-eau-de-parfum-spray-3-oz","/es/productos/aeropostale-pink-mango-body-mist-spray-8-oz","/es/productos/afnan-zimaya-ghali-imperial-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/afnan-zimaya-ode-to-rose-royale-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/agatha-ruiz-de-la-prada-gotas-de-color-eau-de-toilette-spray-3-4-oz","/es/productos/air-val-international-nba-eau-de-toilette-spray-tester-3-4-oz","/es/productos/ajyad-amany-eau-de-parfum-spray-3-4-oz","/es/productos/al-haramain-amber-oud-aqua-dubai-extrait-de-parfum-spray-3-33-oz","/es/productos/al-haramain-zahara-ajwa-dubai-extrait-de-parfum-spray-3-33-oz","/es/productos/al-haramain-zahara-amber-dubai-extrait-de-parfum-spray-3-33-oz","/es/productos/alfa-romeo-red-eau-de-toilette-spray-4-2-oz","/es/productos/alfred-dunhill-dunhill-arabian-desert-eau-de-parfum-spray-3-4-oz","/es/productos/andy-hilfiger-andrew-charles-american-tobacco-eau-de-toilette-spray-3-3-oz","/es/productos/animale-shower-gel-3-4-oz","/es/productos/archived-sku-544170","/es/productos/archived-sku-553592","/es/productos/archived-sku-557867","/es/productos/archived-sku-563080","/es/productos/archived-sku-564731","/es/productos/archived-sku-568481","/es/productos/archived-sku-568484","/es/productos/archived-sku-572720","/es/productos/archived-sku-572777","/es/productos/archived-sku-574017","/es/productos/ariana-grande-mod-vanilla-body-mist-8-oz","/es/productos/armaf-cloud-eau-de-parfum-spray-3-4-oz","/es/productos/armaf-club-de-nuit-private-key-to-my-life-extrait-de-parfum-spray-unisex-3-4-oz","/es/productos/armaf-odyssey-limoni-deodorant-spray-6-8-oz","/es/productos/atralia-1878-prestige-oud-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/atralia-1878-royal-oud-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/atralia-elixir-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/atralia-imperiale-unus-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/attar-collection-musk-kashmir-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/attar-collection-the-persian-gold-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/avon-perceive-cologne-spray-3-4-oz","/es/productos/azha-nouf-eau-de-parfum-spray-3-33-oz","/es/productos/azzaro-the-most-wanted-parfum-spray-1-7-oz","/es/productos/azzaro-wanted-after-shave-balm-3-4-oz","/es/productos/badgley-mischka-mark-james-fresh-floral-body-mist-8-oz","/es/productos/banana-republic-dark-cherry-amber-eau-de-parfum-spray-unisex-2-5-oz","/es/productos/barbour-coastal-eau-de-parfum-spray-3-4-oz","/es/productos/bob-mackie-iridescence-eau-de-parfum-spray-1-7-oz","/es/productos/bodycology-freesia-fragrance-mist-spray-8-oz","/es/productos/bodycology-strawberry-cheesecake-fragrance-mist-spray-8-oz","/es/productos/bodycology-whipped-vanilla-fragrance-mist-8-oz","/es/productos/burberry-eau-de-parfum-spray-3-3-oz","/es/productos/bvlgari-omnia-crystalline-eau-de-toilette-spray-3-4-oz","/es/productos/calvin-klein-eternity-moment-eau-de-parfum-spray-3-4-oz","/es/productos/caneza-mezmar-mocha-blend-eau-de-parfum-spray-3-4-oz","/es/productos/caneza-prisca-eau-de-parfum-spray-3-4-oz","/es/productos/caneza-rose-on-fire-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/caneza-veleno-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/cartier-la-panthere-eau-de-toilette-spray-3-3-oz","/es/productos/cher-decades-90s-couture-eau-de-parfum-spray-1-oz","/es/productos/chevignon-150cc-deodorant-spray-tester-5-oz","/es/productos/chic-n-glam-trendy-private-collection-eau-de-parfum-spray-unboxed-3-3-oz","/es/productos/christian-siriano-silhouette-intimate-body-lotion-6-7-oz","/es/productos/cindy-crawford-the-diamond-eau-de-parfum-spray-3-4-oz","/es/productos/cindy-crawford-the-diamond-eau-de-parfum-spray-unboxed-3-4-oz","/es/productos/clean-reserve-sel-santal-eau-de-parfum-spray-3-4-oz","/es/productos/clean-reserve-solar-bloom-eau-de-parfum-spray-unisex-unboxed-3-4-oz","/es/productos/coach-dreams-sunset-mini-edp-0-15-oz","/es/productos/coach-mini-edp-15-oz","/es/productos/coty-aspen-cologne-spray-4-oz","/es/productos/cristiano-ronaldo-cr7-fearless-body-spray-6-8-oz","/es/productos/cristiano-ronaldo-cr7-game-on-eau-de-toilette-spray-3-4-oz","/es/productos/cubano-copper-eau-de-toilette-spray-4-oz","/es/productos/dana-navy-cologne-spray-unboxed-3-4-oz","/es/productos/demeter-christmas-tree-cologne-spray-4-oz","/es/productos/demeter-laundromat-cologne-spray-4-oz","/es/productos/disney-frozen-elsa-eau-de-toilette-spray-3-4-oz","/es/productos/dumont-paris-dumont-murjan-sultana-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/dumont-paris-dumont-soprano-elite-eau-de-parfum-spray-3-4-oz","/es/productos/dumont-paris-dumont-trista-elegance-eau-de-parfum-spray-3-4-oz","/es/productos/emor-london-oud-no-9-eau-de-parfum-spray-unisex-4-2-oz","/es/productos/english-laundry-armour-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-charmer-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-crown-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-no-7-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-primrose-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-throne-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-windsor-pour-homme-eau-de-parfum-spray-3-4-oz","/es/productos/escada-magnetic-dream-eau-de-parfum-spray-2-5-oz","/es/productos/everlast-eau-de-toilette-spray-1-7-oz","/es/productos/evody-parfums-reve-danthala","/es/productos/faconnable-face-a-face-eau-de-toilette-spray-5-oz","/es/productos/flavia-dolce-roma-eau-de-parfum-spray-3-4-oz","/es/productos/ford-50-years-ford-mustang-eau-de-parfum-spray-3-4-oz","/es/productos/forever-21-vanilla-sunrise-eau-de-parfum-spray-3-4-oz","/es/productos/fragluxe-water-made-eau-de-toilette-spray-3-3-oz","/es/productos/fragrance-world-mocha-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/fragrance-world-volute-intense-eau-de-parfum-spray-2-7-oz","/es/productos/gap-sunshine-eau-de-toilette-spray-3-4-oz","/es/productos/giorgio-beverly-hills-giorgio-eau-de-toilette-spray-tester-3-oz","/es/productos/guess-seductive-homme-noir-after-shave-unboxed-3-4-oz","/es/productos/hamidi-envy-gold-eau-de-parfum-spray-3-4-oz","/es/productos/izod-eau-de-toilette-spray-3-4-oz","/es/productos/izod-legacy-green-eau-de-toilette-spray-3-4-oz","/es/productos/jean-paul-gaultier-le-beau-paradise-garden-eau-de-parfum-spray-2-5-oz","/es/productos/jenni-rivera-forever-eau-de-parfum-spray-3-4-oz","/es/productos/jenny-glow-love-eau-de-parfum-spray-3-4-oz","/es/productos/jessica-mcclintock-jessica-mc-clintock-eau-de-parfum-spray-1-7-oz","/es/productos/jessica-mcclintock-jessica-mc-clintock-gunne-sax-eau-de-parfum-spray-3-4-oz","/es/productos/jo-milano-sweet-marshmallow-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/judith-ripka-aqua-sky-eau-de-parfum-spray-3-4-oz","/es/productos/juicy-couture-viva-la-juicy-duo-roller-ball-viva-la-juicy-viva-la-juicy-gold-couture-33-oz","/es/productos/kathy-hilton-my-secret-eau-de-parfum-spray-1-7-oz","/es/productos/kenneth-cole-black-eau-de-parfum-spray-3-4-oz","/es/productos/kensie-so-pretty-eau-de-parfum-spray-3-4-oz","/es/productos/kenzo-kashaya-de-kenzo-eau-de-toilette-spray-2-5-oz","/es/productos/khalis-sensi-luxury-collection-eau-de-parfum-spray-3-4-oz","/es/productos/khalis-sweet-cherry-eternal-collection-eau-de-parfum-spray-3-4-oz","/es/productos/khalis-the-sheik-n-77-luxury-gold-edition-eau-de-parfum-spray-3-4-oz","/es/productos/lacoste-eau-de-lacoste-l-12-12-blanc-eau-de-toilette-spray-3-3-oz","/es/productos/lacoste-eau-de-lacoste-l-12-12-rose-eau-de-parfum-spray-1-7-oz","/es/productos/lacoste-joy-of-pink-eau-de-toilette-spray-1-oz","/es/productos/lancome-idole-peach-n-roses-eau-de-parfum-spray-3-4-oz","/es/productos/lattafa-shabaabi-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/maison-alhambra-glacier-heaven-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/maison-alhambra-luminous-gris-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/marina-de-bourbon-tendre-reverence-eau-de-parfum-spray-3-4-oz","/es/productos/marvel-captain-marvel-eau-de-parfum-spray-3-4-oz","/es/productos/matrix-eau-de-parfum-spray-3-4-oz","/es/productos/messi-eau-de-parfum-spray-unboxed-3-38-oz","/es/productos/montale-amber-musk-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/montale-nepal-aoud-eau-de-parfum-spray-3-4-oz","/es/productos/morgan-de-toi-red-eau-de-parfum-spray-3-3-oz","/es/productos/myrurgia-yacht-man-blue-eau-de-toilette-spray-3-4-oz","/es/productos/nanette-lepore-colors-of-nanette-body-lotion-6-8-oz","/es/productos/nasma-najwa-eau-de-parfum-spray-3-3-oz","/es/productos/nicole-miller-nectar-de-peche-eau-de-parfum-spray-3-4-oz","/es/productos/nine-west-fearless-eau-de-parfum-spray-3-4-oz","/es/productos/nu-parfums-black-is-black-2","/es/productos/oscar-de-la-renta-alibi-eau-de-parfum-spray-unboxed-3-4-oz","/es/productos/oscar-de-la-renta-bella-night-eau-de-parfum-spray-3-4-oz","/es/productos/oscar-de-la-renta-esprit-doscar-amour-eau-de-parfum-spray-3-3-oz","/es/productos/paco-rabanne-black-xs-eau-de-parfum-spray-new-packaging-1-7-oz","/es/productos/parfums-gres-caline-sweet-appeal","/es/productos/paris-corner-green-bet-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/perry-ellis-360-navy-eau-de-toilette-spray-3-4-oz","/es/productos/perry-ellis-360-red-eau-de-toilette-spray-3-4-oz","/es/productos/perry-ellis-360-red-shower-gel-unboxed-3-oz","/es/productos/perry-ellis-oud-black-vanilla-absolute-eau-de-parfum-spray-3-4-oz","/es/productos/pino-silvestre-black-forest-eau-de-toilette-spray-4-2-oz","/es/productos/pino-silvestre-black-forest-eau-de-toilette-spray-tester-4-2-oz","/es/productos/police-colognes-police-contemporary-silver-allure","/es/productos/police-colognes-police-to-be-the-queen","/es/productos/proenza-schouler-arizona-eau-de-parfum-intense-spray-1-7-oz","/es/productos/puma-animagical-eau-de-toilette-spray-1-3-oz","/es/productos/rasasi-aiyara-eau-de-parfum-spray-3-38-oz-2","/es/productos/rasasi-arabian-prive-shaden-eau-de-parfum-spray-2-36-oz","/es/productos/rasasi-hawas-viper-eau-de-parfum-spray-3-38-oz","/es/productos/rasasi-maa-arwaak-eau-de-parfum-spray-1-66-oz","/es/productos/rasasi-wojdan-eau-de-parfum-spray-3-4-oz","/es/productos/remy-latour-cigar-supreme-noir-eau-de-parfum-spray-3-3-oz","/es/productos/rihanah-ana-assali-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/risala-amore-eterno-eau-de-parfum-spray-3-4-oz","/es/productos/risala-elite-kefi-frappe-eau-de-parfum-spray-3-4-oz","/es/productos/robert-graham-fortitude-blended-essence-3-4-oz","/es/productos/rodin-olio-lusso-3-eau-de-toilette-spray-unisex-3-4-oz","/es/productos/roja-parfums-roja-diaghilev","/es/productos/roja-parfums-roja-enigma-aoud","/es/productos/roja-parfums-roja-qatar","/es/productos/royall-fragrances-royall-lyme-all-purpose-lotion-cologne-8-oz","/es/productos/sapil-bound-eau-de-parfum-spray-3-4-oz","/es/productos/sarah-jessica-parker-lovely-eau-de-parfum-spray-5-oz","/es/productos/scentora-231-extrait-de-parfum-spray-1-7-oz","/es/productos/the-house-of-oud-get-the-feeling-eau-de-parfum-spray-unisex-2-5-oz","/es/productos/tonino-lamborghini-lamborghini-acqua-eau-de-toilette-spray-4-2-oz","/es/productos/usher-ur-eau-de-toilette-spray-3-4-oz","/es/productos/versace-pour-homme-dylan-blue-after-shave-balm-3-4-oz","/es/productos/vertus-chaos-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/victorias-secret-bombshell-soiree-eau-de-parfum-spray-3-4-oz","/es/productos/victorias-secret-scandalous-eau-de-parfum-spray-1-7-oz","/es/productos/victory-international-thrill-eau-de-parfum-spray-manufacturer-low-filled-3-4-oz","/es/productos/yves-saint-laurent-y-eau-de-parfum-refillable-spray-unboxed-0-33-oz","/es/productos/yzy-perfume-black-point-eau-de-parfum-spray-3-4-oz","/es/productos/yzy-perfume-dis-lui-extreme-eau-de-parfum-spray-3-4-oz","/es/productos/zirh-international-corduroy-eau-de-toilette-spray-2-5-oz","/es/productos/zirh-international-zirh-ikon-eau-de-toilette-spray-unboxed-4-2-oz"];
 if(request.method!=='GET'||response.status!==200||!response.headers.get('content-type')?.includes('text/html')||protectedPaths.includes(path))return response;
 const isProduct=/^\/(?:products|es\/productos)\/[a-z0-9-]+$/.test(path);
 if(!isProduct){if(!['','/es','/shop','/es/tienda'].includes(path)&&!/^\/(?:brand|shop|es\/(?:marca|brand|tienda))\//.test(path))return response;const config={path,product:{},protectedPaths};return new HTMLRewriter().on('body',{element(el){el.append('<script type="application/json" id="pdp-clarity-data">'+JSON.stringify(config).replace(/</g,'\\u003c')+'</script><script defer src="/assets/pdp-order-clarity.js"></script>',{html:true});}}).transform(response);}
 const product=await getProductBySlug(path.split('/').pop(),env,request);if(!product)return publicPageError(request,503);
 const es=path.startsWith('/es/'),facts=productClarityFacts(product),pack={tester:'Tester',unboxed:es?'Sin caja':'Unboxed',gift:es?'Set de regalo':'Gift Set',boxed:es?'Caja de venta':'Retail Box'},policy=es?'/es/envios-y-devoluciones':'/shipping-and-returns';
 const text=es?'Envío estándar en EE. UU.: gratis en pedidos de $50 o más; $7.95 por debajo de $50. Devoluciones elegibles sin abrir durante 30 días. Revisa el total con impuestos antes de pagar.':'Standard US shipping: free on orders $50 or more; $7.95 below $50. Eligible unopened returns within 30 days. Check the total including tax before paying.';
 const note='<p id="pdp-order-clarity" data-no-translation style="font-size:14px;line-height:1.5;margin:10px 0">'+text+' <a href="'+policy+'">'+(es?'Condiciones de envío y devolución':'Shipping and return terms')+'</a></p>';
 const data={path,product:{name:product.name,type:product.type,condition:product.condition,concentration:product.concentration,packaging:product.packaging},protectedPaths};
 const rw=new HTMLRewriter().on('#pdAddBtn',{element(el){el.after(note,{html:true});}}).on('body',{element(el){el.append('<script type="application/json" id="pdp-clarity-data">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script><script defer src="/assets/pdp-order-clarity.js"></script>',{html:true});}});
 for(const [index,value]of [[3,facts.concentration],[7,pack[facts.packaging]||'']]){const selector='[data-product-specifications] tr:nth-child('+index+')';if(!value)rw.on(selector,{element(el){el.remove();}});else rw.on(selector+' td',{element(el){el.setInnerContent(escapeHtml(value),{html:true});}});}
 return rw.transform(response);
}

// wave-buyer-guide-links:start
const WAVE_BUYER_GUIDE_HUBS={"/brand/lancome":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/lancome\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/lancome-flagship-editions-bottle-size-check\">Lancome perfume: flagship editions and bottle size checks</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/marca/lancome":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/marca/lancome\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/lancome-ediciones-principales-tamano-frasco\">Lancome perfume: ediciones principales y tamaños del frasco</a></li></ul></nav><!-- wave-buyer-guides:end -->","/brand/givenchy":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/givenchy\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/givenchy-vs-prada-everyday-designer-bottle-check\">Givenchy vs Prada: an everyday designer bottle checklist</a></li><li><a href=\"/guides/perfume-for-women-floral-vanilla-signature-gift-check\">Perfume for women: floral, vanilla and signature gift checks</a></li><li><a href=\"/guides/designer-vs-middle-eastern-fragrance-bottle-value-checklist\">Designer vs Middle Eastern fragrance: a bottle value checklist</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/marca/givenchy":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/marca/givenchy\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/givenchy-vs-prada-lista-frasco-diario\">Givenchy vs Prada: lista del frasco de diseñador para diario</a></li><li><a href=\"/es/guias/perfumes-mujer-floral-vainilla-regalo-aroma-personal\">Perfumes para mujer: floral, vainilla y regalo de aroma personal</a></li><li><a href=\"/es/guias/disenador-vs-oriente-medio-lista-valor-frasco\">Diseñador vs Oriente Medio: lista del valor de cada frasco</a></li></ul></nav><!-- wave-buyer-guides:end -->","/brand/prada":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/prada\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/givenchy-vs-prada-everyday-designer-bottle-check\">Givenchy vs Prada: an everyday designer bottle checklist</a></li><li><a href=\"/guides/designer-vs-middle-eastern-fragrance-bottle-value-checklist\">Designer vs Middle Eastern fragrance: a bottle value checklist</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/marca/prada":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/marca/prada\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/givenchy-vs-prada-lista-frasco-diario\">Givenchy vs Prada: lista del frasco de diseñador para diario</a></li><li><a href=\"/es/guias/disenador-vs-oriente-medio-lista-valor-frasco\">Diseñador vs Oriente Medio: lista del valor de cada frasco</a></li></ul></nav><!-- wave-buyer-guides:end -->","/brand/marc-jacobs":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/marc-jacobs\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/marc-jacobs-daisy-line-bottle-size-checklist\">Marc Jacobs perfume: Daisy bottle and size checklist</a></li><li><a href=\"/guides/perfume-for-women-floral-vanilla-signature-gift-check\">Perfume for women: floral, vanilla and signature gift checks</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/brand/marc-jacobs":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/brand/marc-jacobs\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/marc-jacobs-daisy-linea-lista-tamano-frasco\">Marc Jacobs perfume: lista de frascos y tamaños de Daisy</a></li><li><a href=\"/es/guias/perfumes-mujer-floral-vainilla-regalo-aroma-personal\">Perfumes para mujer: floral, vainilla y regalo de aroma personal</a></li></ul></nav><!-- wave-buyer-guides:end -->","/brand/tom-ford":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/tom-ford\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/tom-ford-cologne-concentration-size-comparison\">Tom Ford cologne: compare concentration labels and sizes</a></li><li><a href=\"/guides/cologne-for-men-daily-office-bottle-shortlist-check\">Cologne for men: a daily and office bottle shortlist check</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/marca/tom-ford":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/marca/tom-ford\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/tom-ford-colonia-comparar-concentracion-tamano\">Tom Ford cologne: compara concentración indicada y tamaños</a></li><li><a href=\"/es/guias/colonias-hombre-diario-oficina-revisar-frascos\">Colonias para hombre: revisa una lista para diario y oficina</a></li></ul></nav><!-- wave-buyer-guides:end -->","/brand/chanel":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/chanel\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/lancome-flagship-editions-bottle-size-check\">Lancome perfume: flagship editions and bottle size checks</a></li><li><a href=\"/guides/tom-ford-cologne-concentration-size-comparison\">Tom Ford cologne: compare concentration labels and sizes</a></li><li><a href=\"/guides/chanel-perfume-concentrations-bottle-size-check\">Chanel perfume: concentration labels and bottle size checks</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/marca/chanel":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/marca/chanel\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/lancome-ediciones-principales-tamano-frasco\">Lancome perfume: ediciones principales y tamaños del frasco</a></li><li><a href=\"/es/guias/tom-ford-colonia-comparar-concentracion-tamano\">Tom Ford cologne: compara concentración indicada y tamaños</a></li><li><a href=\"/es/guias/chanel-perfume-concentraciones-tamano-frasco\">Chanel perfume: concentración indicada y tamaños del frasco</a></li></ul></nav><!-- wave-buyer-guides:end -->","/brand/french-avenue":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/french-avenue\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/french-avenue-vs-khadlaj-fragrance-house-bottle-check\">French Avenue vs Khadlaj: compare exact fragrance listings</a></li><li><a href=\"/guides/arabiyat-prestige-vs-french-avenue-bottle-format-comparison\">Arabiyat Prestige vs French Avenue: bottle and format comparison</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/brand/french-avenue":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/brand/french-avenue\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/french-avenue-vs-khadlaj-comparar-casas-frascos\">French Avenue vs Khadlaj: compara fichas exactas de perfumes</a></li><li><a href=\"/es/guias/arabiyat-prestige-vs-french-avenue-comparar-frasco-formato\">Arabiyat Prestige vs French Avenue: compara frasco y formato</a></li></ul></nav><!-- wave-buyer-guides:end -->","/brand/khadlaj":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/khadlaj\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/french-avenue-vs-khadlaj-fragrance-house-bottle-check\">French Avenue vs Khadlaj: compare exact fragrance listings</a></li><li><a href=\"/guides/arabiyat-prestige-vs-french-avenue-bottle-format-comparison\">Arabiyat Prestige vs French Avenue: bottle and format comparison</a></li><li><a href=\"/guides/designer-vs-middle-eastern-fragrance-bottle-value-checklist\">Designer vs Middle Eastern fragrance: a bottle value checklist</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/brand/khadlaj":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/brand/khadlaj\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/french-avenue-vs-khadlaj-comparar-casas-frascos\">French Avenue vs Khadlaj: compara fichas exactas de perfumes</a></li><li><a href=\"/es/guias/arabiyat-prestige-vs-french-avenue-comparar-frasco-formato\">Arabiyat Prestige vs French Avenue: compara frasco y formato</a></li><li><a href=\"/es/guias/disenador-vs-oriente-medio-lista-valor-frasco\">Diseñador vs Oriente Medio: lista del valor de cada frasco</a></li></ul></nav><!-- wave-buyer-guides:end -->","/brand/arabiyat-prestige":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/arabiyat-prestige\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/french-avenue-vs-khadlaj-fragrance-house-bottle-check\">French Avenue vs Khadlaj: compare exact fragrance listings</a></li><li><a href=\"/guides/arabiyat-prestige-vs-french-avenue-bottle-format-comparison\">Arabiyat Prestige vs French Avenue: bottle and format comparison</a></li><li><a href=\"/guides/designer-vs-middle-eastern-fragrance-bottle-value-checklist\">Designer vs Middle Eastern fragrance: a bottle value checklist</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/brand/arabiyat-prestige":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/brand/arabiyat-prestige\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/french-avenue-vs-khadlaj-comparar-casas-frascos\">French Avenue vs Khadlaj: compara fichas exactas de perfumes</a></li><li><a href=\"/es/guias/arabiyat-prestige-vs-french-avenue-comparar-frasco-formato\">Arabiyat Prestige vs French Avenue: compara frasco y formato</a></li><li><a href=\"/es/guias/disenador-vs-oriente-medio-lista-valor-frasco\">Diseñador vs Oriente Medio: lista del valor de cada frasco</a></li></ul></nav><!-- wave-buyer-guides:end -->","/brand/guerlain":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/guerlain\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/warm-spicy-vanilla-perfume-profile-label-check\">Warm spicy and vanilla perfume profiles: read the merchant wording</a></li><li><a href=\"/guides/guerlain-shalimar-editions-bottle-format-check\">Guerlain Shalimar editions: check the bottle, spray and refill</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/brand/guerlain":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/brand/guerlain\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/perfume-calido-especiado-vainilla-revisar-perfil\">Perfiles cálidos especiados y de vainilla: lee la descripción</a></li><li><a href=\"/es/guias/guerlain-shalimar-ediciones-formato-frasco\">Ediciones de Guerlain Shalimar: revisa frasco, spray y recambio</a></li></ul></nav><!-- wave-buyer-guides:end -->","/brand/parfums-de-marly":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/parfums-de-marly\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/parfums-de-marly-althair-warm-niche-bottle-check\">Parfums de Marly Althair: a warm niche style bottle checklist</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/marca/parfums-de-marly":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/marca/parfums-de-marly\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/parfums-de-marly-althair-perfil-calido-frasco\">Parfums de Marly Althair: lista del frasco de estilo nicho cálido</a></li></ul></nav><!-- wave-buyer-guides:end -->","/brand/lattafa":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/lattafa\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/lattafa-vs-armaf-value-bottle-delivered-cost-check\">Lattafa vs Armaf: value bottles and delivered cost checks</a></li><li><a href=\"/guides/designer-vs-middle-eastern-fragrance-bottle-value-checklist\">Designer vs Middle Eastern fragrance: a bottle value checklist</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/marca/lattafa":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/marca/lattafa\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/lattafa-vs-armaf-valor-frasco-coste-envio\">Lattafa vs Armaf: valor del frasco y coste con envío</a></li><li><a href=\"/es/guias/disenador-vs-oriente-medio-lista-valor-frasco\">Diseñador vs Oriente Medio: lista del valor de cada frasco</a></li></ul></nav><!-- wave-buyer-guides:end -->","/brand/armaf":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/brand/armaf\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/lattafa-vs-armaf-value-bottle-delivered-cost-check\">Lattafa vs Armaf: value bottles and delivered cost checks</a></li><li><a href=\"/guides/cologne-for-men-daily-office-bottle-shortlist-check\">Cologne for men: a daily and office bottle shortlist check</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/marca/armaf":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/marca/armaf\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/lattafa-vs-armaf-valor-frasco-coste-envio\">Lattafa vs Armaf: valor del frasco y coste con envío</a></li><li><a href=\"/es/guias/colonias-hombre-diario-oficina-revisar-frascos\">Colonias para hombre: revisa una lista para diario y oficina</a></li></ul></nav><!-- wave-buyer-guides:end -->","/shop/mens-cologne":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/shop/mens-cologne\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/cologne-for-men-daily-office-bottle-shortlist-check\">Cologne for men: a daily and office bottle shortlist check</a></li><li><a href=\"/guides/designer-vs-middle-eastern-fragrance-bottle-value-checklist\">Designer vs Middle Eastern fragrance: a bottle value checklist</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/tienda/colonias-para-hombre":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/tienda/colonias-para-hombre\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/colonias-hombre-diario-oficina-revisar-frascos\">Colonias para hombre: revisa una lista para diario y oficina</a></li><li><a href=\"/es/guias/disenador-vs-oriente-medio-lista-valor-frasco\">Diseñador vs Oriente Medio: lista del valor de cada frasco</a></li></ul></nav><!-- wave-buyer-guides:end -->","/shop/womens-perfume":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/shop/womens-perfume\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/perfume-for-women-floral-vanilla-signature-gift-check\">Perfume for women: floral, vanilla and signature gift checks</a></li><li><a href=\"/guides/designer-vs-middle-eastern-fragrance-bottle-value-checklist\">Designer vs Middle Eastern fragrance: a bottle value checklist</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/tienda/perfumes-para-mujer":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/tienda/perfumes-para-mujer\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/perfumes-mujer-floral-vainilla-regalo-aroma-personal\">Perfumes para mujer: floral, vainilla y regalo de aroma personal</a></li><li><a href=\"/es/guias/disenador-vs-oriente-medio-lista-valor-frasco\">Diseñador vs Oriente Medio: lista del valor de cada frasco</a></li></ul></nav><!-- wave-buyer-guides:end -->","/discover/curated-delivered-under-50":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/discover/curated-delivered-under-50\" aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><p>Exact catalog research paths, not scent substitutes, performance rankings or setting guarantees.</p><ul><li><a href=\"/guides/classic-floral-perfume-everyday-choice-check\">Classic floral perfume for everyday plans: compare the exact bottle</a></li><li><a href=\"/guides/clean-aquatic-green-perfume-catalog-comparison\">Clean aquatic and green scents: compare descriptions, not guarantees</a></li><li><a href=\"/guides/warm-spicy-vanilla-perfume-profile-label-check\">Warm spicy and vanilla perfume profiles: read the merchant wording</a></li><li><a href=\"/guides/compare-two-perfumes-fast-exact-sku-check\">Compare two perfumes fast: an exact SKU checklist</a></li><li><a href=\"/guides/small-three-bottle-perfume-rotation-planning\">Plan a small three bottle perfume rotation without buying duplicates</a></li><li><a href=\"/guides/guerlain-shalimar-editions-bottle-format-check\">Guerlain Shalimar editions: check the bottle, spray and refill</a></li><li><a href=\"/guides/ysl-libre-vs-libre-intense-bottle-size-check\">YSL Libre vs Libre Intense: compare exact bottles and sizes</a></li><li><a href=\"/guides/parfums-de-marly-althair-warm-niche-bottle-check\">Parfums de Marly Althair: a warm niche style bottle checklist</a></li><li><a href=\"/guides/french-avenue-vs-khadlaj-fragrance-house-bottle-check\">French Avenue vs Khadlaj: compare exact fragrance listings</a></li><li><a href=\"/guides/givenchy-vs-prada-everyday-designer-bottle-check\">Givenchy vs Prada: an everyday designer bottle checklist</a></li><li><a href=\"/guides/lancome-flagship-editions-bottle-size-check\">Lancome perfume: flagship editions and bottle size checks</a></li><li><a href=\"/guides/valentino-designer-lines-bottle-format-check\">Valentino perfume: designer lines and bottle format checks</a></li><li><a href=\"/guides/tom-ford-cologne-concentration-size-comparison\">Tom Ford cologne: compare concentration labels and sizes</a></li><li><a href=\"/guides/marc-jacobs-daisy-line-bottle-size-checklist\">Marc Jacobs perfume: Daisy bottle and size checklist</a></li><li><a href=\"/guides/lattafa-vs-armaf-value-bottle-delivered-cost-check\">Lattafa vs Armaf: value bottles and delivered cost checks</a></li><li><a href=\"/guides/chanel-perfume-concentrations-bottle-size-check\">Chanel perfume: concentration labels and bottle size checks</a></li><li><a href=\"/guides/arabiyat-prestige-vs-french-avenue-bottle-format-comparison\">Arabiyat Prestige vs French Avenue: bottle and format comparison</a></li><li><a href=\"/guides/cologne-for-men-daily-office-bottle-shortlist-check\">Cologne for men: a daily and office bottle shortlist check</a></li><li><a href=\"/guides/perfume-for-women-floral-vanilla-signature-gift-check\">Perfume for women: floral, vanilla and signature gift checks</a></li><li><a href=\"/guides/designer-vs-middle-eastern-fragrance-bottle-value-checklist\">Designer vs Middle Eastern fragrance: a bottle value checklist</a></li></ul></nav><!-- wave-buyer-guides:end -->","/es/descubrir/curated-delivered-under-50":"<!-- wave-buyer-guides:start --><nav data-wave-buyer-guides data-hub-path=\"/es/descubrir/curated-delivered-under-50\" aria-label=\"Guías de compra y comparaciones\"><h2>Guías de compra y comparaciones</h2><p>Vías de investigación de fichas exactas, no sustitutos aromáticos, clasificaciones de rendimiento ni garantías de contexto.</p><ul><li><a href=\"/es/guias/perfume-floral-clasico-eleccion-diaria\">Perfume floral clásico para diario: compara el frasco exacto</a></li><li><a href=\"/es/guias/perfumes-limpios-acuaticos-verdes-comparar-fichas\">Aromas limpios acuáticos y verdes: compara descripciones</a></li><li><a href=\"/es/guias/perfume-calido-especiado-vainilla-revisar-perfil\">Perfiles cálidos especiados y de vainilla: lee la descripción</a></li><li><a href=\"/es/guias/comparar-dos-perfumes-rapido-sku-exacto\">Compara dos perfumes rápido: lista del SKU exacto</a></li><li><a href=\"/es/guias/planificar-rotacion-pequena-tres-perfumes\">Planifica una rotación pequeña de tres perfumes sin duplicar compras</a></li><li><a href=\"/es/guias/guerlain-shalimar-ediciones-formato-frasco\">Ediciones de Guerlain Shalimar: revisa frasco, spray y recambio</a></li><li><a href=\"/es/guias/ysl-libre-vs-libre-intense-frasco-tamano\">YSL Libre vs Libre Intense: compara frascos y tamaños exactos</a></li><li><a href=\"/es/guias/parfums-de-marly-althair-perfil-calido-frasco\">Parfums de Marly Althair: lista del frasco de estilo nicho cálido</a></li><li><a href=\"/es/guias/french-avenue-vs-khadlaj-comparar-casas-frascos\">French Avenue vs Khadlaj: compara fichas exactas de perfumes</a></li><li><a href=\"/es/guias/givenchy-vs-prada-lista-frasco-diario\">Givenchy vs Prada: lista del frasco de diseñador para diario</a></li><li><a href=\"/es/guias/lancome-ediciones-principales-tamano-frasco\">Lancome perfume: ediciones principales y tamaños del frasco</a></li><li><a href=\"/es/guias/valentino-lineas-disenador-formato-frasco\">Valentino perfume: líneas de diseñador y formatos del frasco</a></li><li><a href=\"/es/guias/tom-ford-colonia-comparar-concentracion-tamano\">Tom Ford cologne: compara concentración indicada y tamaños</a></li><li><a href=\"/es/guias/marc-jacobs-daisy-linea-lista-tamano-frasco\">Marc Jacobs perfume: lista de frascos y tamaños de Daisy</a></li><li><a href=\"/es/guias/lattafa-vs-armaf-valor-frasco-coste-envio\">Lattafa vs Armaf: valor del frasco y coste con envío</a></li><li><a href=\"/es/guias/chanel-perfume-concentraciones-tamano-frasco\">Chanel perfume: concentración indicada y tamaños del frasco</a></li><li><a href=\"/es/guias/arabiyat-prestige-vs-french-avenue-comparar-frasco-formato\">Arabiyat Prestige vs French Avenue: compara frasco y formato</a></li><li><a href=\"/es/guias/colonias-hombre-diario-oficina-revisar-frascos\">Colonias para hombre: revisa una lista para diario y oficina</a></li><li><a href=\"/es/guias/perfumes-mujer-floral-vainilla-regalo-aroma-personal\">Perfumes para mujer: floral, vainilla y regalo de aroma personal</a></li><li><a href=\"/es/guias/disenador-vs-oriente-medio-lista-valor-frasco\">Diseñador vs Oriente Medio: lista del valor de cada frasco</a></li></ul></nav><!-- wave-buyer-guides:end -->"};
const WAVE_BUYER_GUIDE_PROTECTED=["/es/brand/byredo","/es/brand/davidoff","/es/brand/jean-paul-gaultier","/es/brand/valentino","/es/guias/best-carolina-herrera-gift","/es/guias/best-chanel-fragrances-under-50","/es/guias/best-dolce-gabbana-for-the-office","/es/guias/bleu-de-chanel-edp-frente-a-parfum","/es/guias/bleu-de-chanel-edp-vs-parfum","/es/guias/carolina-herrera-frente-a-yves-saint-laurent","/es/guias/como-comprobar-fragancias-de-armaf","/es/guias/como-comprobar-fragancias-de-calvin-klein","/es/guias/como-comprobar-fragancias-de-creed","/es/guias/como-comprobar-fragancias-de-giorgio-armani","/es/guias/como-comprobar-fragancias-de-montblanc","/es/guias/fragancias-de-affordable-por-menos-de-50-dolares","/es/guias/fragancias-de-chanel-por-menos-de-50-dolares","/es/guias/hugo-boss-frente-a-calvin-klein","/es/guias/is-montblanc-authentic-how-to-verify","/es/guias/mejores-fragancias-de-dolce-gabbana-para-la-oficina","/es/guias/mejores-fragancias-de-hugo-boss-para-la-oficina","/es/guias/mejores-fragancias-de-tom-ford-para-la-oficina","/es/guias/mejores-fragancias-de-yves-saint-laurent-para-la-oficina","/es/guias/mfk-frente-a-creed","/es/guias/montale-frente-a-lattafa","/es/guias/perfumes-creed-aventus-aroma-precio-y-como-elegir","/es/guias/perfumes-givenchy-preguntas-y-como-elegir","/es/guias/perfumes-hugo-boss-preguntas-y-como-elegir","/es/guias/perfumes-jo-malone-preguntas-y-como-elegir","/es/guias/regalos-de-fragancias-carolina-herrera","/es/guias/regalos-de-fragancias-dolce-gabbana","/es/guias/sauvage-edp-vs-elixir","/es/guias/tom-ford-frente-a-creed","/es/guias/versace-eros-edt-frente-a-edp-vs-parfum","/es/guias/versace-eros-edt-vs-edp-vs-parfum","/es/guias/ysl-y-frente-a-ysl-libre","/es/preguntas-frecuentes","/es/productos/adidas-ice-dive-eau-de-toilette-spray-3-4-oz","/es/productos/adrienne-vittadini-av-eau-de-parfum-spray-3-oz","/es/productos/aeropostale-pink-mango-body-mist-spray-8-oz","/es/productos/afnan-zimaya-ghali-imperial-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/afnan-zimaya-ode-to-rose-royale-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/agatha-ruiz-de-la-prada-gotas-de-color-eau-de-toilette-spray-3-4-oz","/es/productos/air-val-international-nba-eau-de-toilette-spray-tester-3-4-oz","/es/productos/ajyad-amany-eau-de-parfum-spray-3-4-oz","/es/productos/al-haramain-amber-oud-aqua-dubai-extrait-de-parfum-spray-3-33-oz","/es/productos/al-haramain-zahara-ajwa-dubai-extrait-de-parfum-spray-3-33-oz","/es/productos/al-haramain-zahara-amber-dubai-extrait-de-parfum-spray-3-33-oz","/es/productos/alfa-romeo-red-eau-de-toilette-spray-4-2-oz","/es/productos/alfred-dunhill-dunhill-arabian-desert-eau-de-parfum-spray-3-4-oz","/es/productos/andy-hilfiger-andrew-charles-american-tobacco-eau-de-toilette-spray-3-3-oz","/es/productos/animale-shower-gel-3-4-oz","/es/productos/archived-sku-544170","/es/productos/archived-sku-553592","/es/productos/archived-sku-557867","/es/productos/archived-sku-563080","/es/productos/archived-sku-564731","/es/productos/archived-sku-568481","/es/productos/archived-sku-568484","/es/productos/archived-sku-572720","/es/productos/archived-sku-572777","/es/productos/archived-sku-574017","/es/productos/ariana-grande-mod-vanilla-body-mist-8-oz","/es/productos/armaf-cloud-eau-de-parfum-spray-3-4-oz","/es/productos/armaf-club-de-nuit-private-key-to-my-life-extrait-de-parfum-spray-unisex-3-4-oz","/es/productos/armaf-odyssey-limoni-deodorant-spray-6-8-oz","/es/productos/atralia-1878-prestige-oud-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/atralia-1878-royal-oud-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/atralia-elixir-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/atralia-imperiale-unus-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/attar-collection-musk-kashmir-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/attar-collection-the-persian-gold-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/avon-perceive-cologne-spray-3-4-oz","/es/productos/azha-nouf-eau-de-parfum-spray-3-33-oz","/es/productos/azzaro-the-most-wanted-parfum-spray-1-7-oz","/es/productos/azzaro-wanted-after-shave-balm-3-4-oz","/es/productos/badgley-mischka-mark-james-fresh-floral-body-mist-8-oz","/es/productos/banana-republic-dark-cherry-amber-eau-de-parfum-spray-unisex-2-5-oz","/es/productos/barbour-coastal-eau-de-parfum-spray-3-4-oz","/es/productos/bob-mackie-iridescence-eau-de-parfum-spray-1-7-oz","/es/productos/bodycology-freesia-fragrance-mist-spray-8-oz","/es/productos/bodycology-strawberry-cheesecake-fragrance-mist-spray-8-oz","/es/productos/bodycology-whipped-vanilla-fragrance-mist-8-oz","/es/productos/burberry-eau-de-parfum-spray-3-3-oz","/es/productos/bvlgari-omnia-crystalline-eau-de-toilette-spray-3-4-oz","/es/productos/calvin-klein-eternity-moment-eau-de-parfum-spray-3-4-oz","/es/productos/caneza-mezmar-mocha-blend-eau-de-parfum-spray-3-4-oz","/es/productos/caneza-prisca-eau-de-parfum-spray-3-4-oz","/es/productos/caneza-rose-on-fire-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/caneza-veleno-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/cartier-la-panthere-eau-de-toilette-spray-3-3-oz","/es/productos/cher-decades-90s-couture-eau-de-parfum-spray-1-oz","/es/productos/chevignon-150cc-deodorant-spray-tester-5-oz","/es/productos/chic-n-glam-trendy-private-collection-eau-de-parfum-spray-unboxed-3-3-oz","/es/productos/christian-siriano-silhouette-intimate-body-lotion-6-7-oz","/es/productos/cindy-crawford-the-diamond-eau-de-parfum-spray-3-4-oz","/es/productos/cindy-crawford-the-diamond-eau-de-parfum-spray-unboxed-3-4-oz","/es/productos/clean-reserve-sel-santal-eau-de-parfum-spray-3-4-oz","/es/productos/clean-reserve-solar-bloom-eau-de-parfum-spray-unisex-unboxed-3-4-oz","/es/productos/coach-dreams-sunset-mini-edp-0-15-oz","/es/productos/coach-mini-edp-15-oz","/es/productos/coty-aspen-cologne-spray-4-oz","/es/productos/cristiano-ronaldo-cr7-fearless-body-spray-6-8-oz","/es/productos/cristiano-ronaldo-cr7-game-on-eau-de-toilette-spray-3-4-oz","/es/productos/cubano-copper-eau-de-toilette-spray-4-oz","/es/productos/dana-navy-cologne-spray-unboxed-3-4-oz","/es/productos/demeter-christmas-tree-cologne-spray-4-oz","/es/productos/demeter-laundromat-cologne-spray-4-oz","/es/productos/disney-frozen-elsa-eau-de-toilette-spray-3-4-oz","/es/productos/dumont-paris-dumont-murjan-sultana-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/dumont-paris-dumont-soprano-elite-eau-de-parfum-spray-3-4-oz","/es/productos/dumont-paris-dumont-trista-elegance-eau-de-parfum-spray-3-4-oz","/es/productos/emor-london-oud-no-9-eau-de-parfum-spray-unisex-4-2-oz","/es/productos/english-laundry-armour-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-charmer-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-crown-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-no-7-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-primrose-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-throne-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-windsor-pour-homme-eau-de-parfum-spray-3-4-oz","/es/productos/escada-magnetic-dream-eau-de-parfum-spray-2-5-oz","/es/productos/everlast-eau-de-toilette-spray-1-7-oz","/es/productos/evody-parfums-reve-danthala","/es/productos/faconnable-face-a-face-eau-de-toilette-spray-5-oz","/es/productos/flavia-dolce-roma-eau-de-parfum-spray-3-4-oz","/es/productos/ford-50-years-ford-mustang-eau-de-parfum-spray-3-4-oz","/es/productos/forever-21-vanilla-sunrise-eau-de-parfum-spray-3-4-oz","/es/productos/fragluxe-water-made-eau-de-toilette-spray-3-3-oz","/es/productos/fragrance-world-mocha-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/fragrance-world-volute-intense-eau-de-parfum-spray-2-7-oz","/es/productos/gap-sunshine-eau-de-toilette-spray-3-4-oz","/es/productos/giorgio-beverly-hills-giorgio-eau-de-toilette-spray-tester-3-oz","/es/productos/guess-seductive-homme-noir-after-shave-unboxed-3-4-oz","/es/productos/hamidi-envy-gold-eau-de-parfum-spray-3-4-oz","/es/productos/izod-eau-de-toilette-spray-3-4-oz","/es/productos/izod-legacy-green-eau-de-toilette-spray-3-4-oz","/es/productos/jean-paul-gaultier-le-beau-paradise-garden-eau-de-parfum-spray-2-5-oz","/es/productos/jenni-rivera-forever-eau-de-parfum-spray-3-4-oz","/es/productos/jenny-glow-love-eau-de-parfum-spray-3-4-oz","/es/productos/jessica-mcclintock-jessica-mc-clintock-eau-de-parfum-spray-1-7-oz","/es/productos/jessica-mcclintock-jessica-mc-clintock-gunne-sax-eau-de-parfum-spray-3-4-oz","/es/productos/jo-milano-sweet-marshmallow-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/judith-ripka-aqua-sky-eau-de-parfum-spray-3-4-oz","/es/productos/juicy-couture-viva-la-juicy-duo-roller-ball-viva-la-juicy-viva-la-juicy-gold-couture-33-oz","/es/productos/kathy-hilton-my-secret-eau-de-parfum-spray-1-7-oz","/es/productos/kenneth-cole-black-eau-de-parfum-spray-3-4-oz","/es/productos/kensie-so-pretty-eau-de-parfum-spray-3-4-oz","/es/productos/kenzo-kashaya-de-kenzo-eau-de-toilette-spray-2-5-oz","/es/productos/khalis-sensi-luxury-collection-eau-de-parfum-spray-3-4-oz","/es/productos/khalis-sweet-cherry-eternal-collection-eau-de-parfum-spray-3-4-oz","/es/productos/khalis-the-sheik-n-77-luxury-gold-edition-eau-de-parfum-spray-3-4-oz","/es/productos/lacoste-eau-de-lacoste-l-12-12-blanc-eau-de-toilette-spray-3-3-oz","/es/productos/lacoste-eau-de-lacoste-l-12-12-rose-eau-de-parfum-spray-1-7-oz","/es/productos/lacoste-joy-of-pink-eau-de-toilette-spray-1-oz","/es/productos/lancome-idole-peach-n-roses-eau-de-parfum-spray-3-4-oz","/es/productos/lattafa-shabaabi-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/maison-alhambra-glacier-heaven-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/maison-alhambra-luminous-gris-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/marina-de-bourbon-tendre-reverence-eau-de-parfum-spray-3-4-oz","/es/productos/marvel-captain-marvel-eau-de-parfum-spray-3-4-oz","/es/productos/matrix-eau-de-parfum-spray-3-4-oz","/es/productos/messi-eau-de-parfum-spray-unboxed-3-38-oz","/es/productos/montale-amber-musk-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/montale-nepal-aoud-eau-de-parfum-spray-3-4-oz","/es/productos/morgan-de-toi-red-eau-de-parfum-spray-3-3-oz","/es/productos/myrurgia-yacht-man-blue-eau-de-toilette-spray-3-4-oz","/es/productos/nanette-lepore-colors-of-nanette-body-lotion-6-8-oz","/es/productos/nasma-najwa-eau-de-parfum-spray-3-3-oz","/es/productos/nicole-miller-nectar-de-peche-eau-de-parfum-spray-3-4-oz","/es/productos/nine-west-fearless-eau-de-parfum-spray-3-4-oz","/es/productos/nu-parfums-black-is-black-2","/es/productos/oscar-de-la-renta-alibi-eau-de-parfum-spray-unboxed-3-4-oz","/es/productos/oscar-de-la-renta-bella-night-eau-de-parfum-spray-3-4-oz","/es/productos/oscar-de-la-renta-esprit-doscar-amour-eau-de-parfum-spray-3-3-oz","/es/productos/paco-rabanne-black-xs-eau-de-parfum-spray-new-packaging-1-7-oz","/es/productos/parfums-gres-caline-sweet-appeal","/es/productos/paris-corner-green-bet-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/perry-ellis-360-navy-eau-de-toilette-spray-3-4-oz","/es/productos/perry-ellis-360-red-eau-de-toilette-spray-3-4-oz","/es/productos/perry-ellis-360-red-shower-gel-unboxed-3-oz","/es/productos/perry-ellis-oud-black-vanilla-absolute-eau-de-parfum-spray-3-4-oz","/es/productos/pino-silvestre-black-forest-eau-de-toilette-spray-4-2-oz","/es/productos/pino-silvestre-black-forest-eau-de-toilette-spray-tester-4-2-oz","/es/productos/police-colognes-police-contemporary-silver-allure","/es/productos/police-colognes-police-to-be-the-queen","/es/productos/proenza-schouler-arizona-eau-de-parfum-intense-spray-1-7-oz","/es/productos/puma-animagical-eau-de-toilette-spray-1-3-oz","/es/productos/rasasi-aiyara-eau-de-parfum-spray-3-38-oz-2","/es/productos/rasasi-arabian-prive-shaden-eau-de-parfum-spray-2-36-oz","/es/productos/rasasi-hawas-viper-eau-de-parfum-spray-3-38-oz","/es/productos/rasasi-maa-arwaak-eau-de-parfum-spray-1-66-oz","/es/productos/rasasi-wojdan-eau-de-parfum-spray-3-4-oz","/es/productos/remy-latour-cigar-supreme-noir-eau-de-parfum-spray-3-3-oz","/es/productos/rihanah-ana-assali-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/risala-amore-eterno-eau-de-parfum-spray-3-4-oz","/es/productos/risala-elite-kefi-frappe-eau-de-parfum-spray-3-4-oz","/es/productos/robert-graham-fortitude-blended-essence-3-4-oz","/es/productos/rodin-olio-lusso-3-eau-de-toilette-spray-unisex-3-4-oz","/es/productos/roja-parfums-roja-diaghilev","/es/productos/roja-parfums-roja-enigma-aoud","/es/productos/roja-parfums-roja-qatar","/es/productos/royall-fragrances-royall-lyme-all-purpose-lotion-cologne-8-oz","/es/productos/sapil-bound-eau-de-parfum-spray-3-4-oz","/es/productos/sarah-jessica-parker-lovely-eau-de-parfum-spray-5-oz","/es/productos/scentora-231-extrait-de-parfum-spray-1-7-oz","/es/productos/the-house-of-oud-get-the-feeling-eau-de-parfum-spray-unisex-2-5-oz","/es/productos/tonino-lamborghini-lamborghini-acqua-eau-de-toilette-spray-4-2-oz","/es/productos/usher-ur-eau-de-toilette-spray-3-4-oz","/es/productos/versace-pour-homme-dylan-blue-after-shave-balm-3-4-oz","/es/productos/vertus-chaos-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/victorias-secret-bombshell-soiree-eau-de-parfum-spray-3-4-oz","/es/productos/victorias-secret-scandalous-eau-de-parfum-spray-1-7-oz","/es/productos/victory-international-thrill-eau-de-parfum-spray-manufacturer-low-filled-3-4-oz","/es/productos/yves-saint-laurent-y-eau-de-parfum-refillable-spray-unboxed-0-33-oz","/es/productos/yzy-perfume-black-point-eau-de-parfum-spray-3-4-oz","/es/productos/yzy-perfume-dis-lui-extreme-eau-de-parfum-spray-3-4-oz","/es/productos/zirh-international-corduroy-eau-de-toilette-spray-2-5-oz","/es/productos/zirh-international-zirh-ikon-eau-de-toilette-spray-unboxed-4-2-oz"];
async function withWaveBuyerGuideLinks(request,response,env){
 const url=new URL(request.url),path=url.pathname;
 if(request.method!=='GET'||response.status!==200||!response.headers.get('content-type')?.includes('text/html')||url.search||WAVE_BUYER_GUIDE_PROTECTED.includes(path)||!Object.hasOwn(WAVE_BUYER_GUIDE_HUBS,path))return response;
 let inserted=false;
 return new HTMLRewriter().on('[data-wave-buyer-guides]',{element(e){e.remove();}}).on('main',{element(e){if(inserted)return;inserted=true;e.append(WAVE_BUYER_GUIDE_HUBS[path],{html:true});}}).on('body',{element(e){e.append('<!-- wave-buyer-guides-client:start --><script defer src="/assets/wave-buyer-guide-links.js"></script><!-- wave-buyer-guides-client:end -->',{html:true});}}).transform(response);
}
// wave-buyer-guide-links:end

// pdp-buyer-guide-links:start
const PDP_BUYER_GUIDE_DATA={"version":1,"guides":{"21":{"pair":21,"en":"/guides/classic-floral-perfume-everyday-choice-check","es":"/es/guias/perfume-floral-clasico-eleccion-diaria","titleEn":"Classic floral perfume for everyday plans: compare the exact bottle","titleEs":"Perfume floral clásico para diario: compara el frasco exacto"},"22":{"pair":22,"en":"/guides/clean-aquatic-green-perfume-catalog-comparison","es":"/es/guias/perfumes-limpios-acuaticos-verdes-comparar-fichas","titleEn":"Clean aquatic and green scents: compare descriptions, not guarantees","titleEs":"Aromas limpios acuáticos y verdes: compara descripciones"},"23":{"pair":23,"en":"/guides/warm-spicy-vanilla-perfume-profile-label-check","es":"/es/guias/perfume-calido-especiado-vainilla-revisar-perfil","titleEn":"Warm spicy and vanilla perfume profiles: read the merchant wording","titleEs":"Perfiles cálidos especiados y de vainilla: lee la descripción"},"24":{"pair":24,"en":"/guides/compare-two-perfumes-fast-exact-sku-check","es":"/es/guias/comparar-dos-perfumes-rapido-sku-exacto","titleEn":"Compare two perfumes fast: an exact SKU checklist","titleEs":"Compara dos perfumes rápido: lista del SKU exacto"},"25":{"pair":25,"en":"/guides/small-three-bottle-perfume-rotation-planning","es":"/es/guias/planificar-rotacion-pequena-tres-perfumes","titleEn":"Plan a small three bottle perfume rotation without buying duplicates","titleEs":"Planifica una rotación pequeña de tres perfumes sin duplicar compras"},"26":{"pair":26,"en":"/guides/guerlain-shalimar-editions-bottle-format-check","es":"/es/guias/guerlain-shalimar-ediciones-formato-frasco","titleEn":"Guerlain Shalimar editions: check the bottle, spray and refill","titleEs":"Ediciones de Guerlain Shalimar: revisa frasco, spray y recambio"},"27":{"pair":27,"en":"/guides/ysl-libre-vs-libre-intense-bottle-size-check","es":"/es/guias/ysl-libre-vs-libre-intense-frasco-tamano","titleEn":"YSL Libre vs Libre Intense: compare exact bottles and sizes","titleEs":"YSL Libre vs Libre Intense: compara frascos y tamaños exactos"},"28":{"pair":28,"en":"/guides/parfums-de-marly-althair-warm-niche-bottle-check","es":"/es/guias/parfums-de-marly-althair-perfil-calido-frasco","titleEn":"Parfums de Marly Althair: a warm niche style bottle checklist","titleEs":"Parfums de Marly Althair: lista del frasco de estilo nicho cálido"},"29":{"pair":29,"en":"/guides/french-avenue-vs-khadlaj-fragrance-house-bottle-check","es":"/es/guias/french-avenue-vs-khadlaj-comparar-casas-frascos","titleEn":"French Avenue vs Khadlaj: compare exact fragrance listings","titleEs":"French Avenue vs Khadlaj: compara fichas exactas de perfumes"},"30":{"pair":30,"en":"/guides/givenchy-vs-prada-everyday-designer-bottle-check","es":"/es/guias/givenchy-vs-prada-lista-frasco-diario","titleEn":"Givenchy vs Prada: an everyday designer bottle checklist","titleEs":"Givenchy vs Prada: lista del frasco de diseñador para diario"},"31":{"pair":31,"en":"/guides/lancome-flagship-editions-bottle-size-check","es":"/es/guias/lancome-ediciones-principales-tamano-frasco","titleEn":"Lancome perfume: flagship editions and bottle size checks","titleEs":"Lancome perfume: ediciones principales y tamaños del frasco"},"32":{"pair":32,"en":"/guides/valentino-designer-lines-bottle-format-check","es":"/es/guias/valentino-lineas-disenador-formato-frasco","titleEn":"Valentino perfume: designer lines and bottle format checks","titleEs":"Valentino perfume: líneas de diseñador y formatos del frasco"},"33":{"pair":33,"en":"/guides/tom-ford-cologne-concentration-size-comparison","es":"/es/guias/tom-ford-colonia-comparar-concentracion-tamano","titleEn":"Tom Ford cologne: compare concentration labels and sizes","titleEs":"Tom Ford cologne: compara concentración indicada y tamaños"},"34":{"pair":34,"en":"/guides/marc-jacobs-daisy-line-bottle-size-checklist","es":"/es/guias/marc-jacobs-daisy-linea-lista-tamano-frasco","titleEn":"Marc Jacobs perfume: Daisy bottle and size checklist","titleEs":"Marc Jacobs perfume: lista de frascos y tamaños de Daisy"},"35":{"pair":35,"en":"/guides/lattafa-vs-armaf-value-bottle-delivered-cost-check","es":"/es/guias/lattafa-vs-armaf-valor-frasco-coste-envio","titleEn":"Lattafa vs Armaf: value bottles and delivered cost checks","titleEs":"Lattafa vs Armaf: valor del frasco y coste con envío"},"36":{"pair":36,"en":"/guides/chanel-perfume-concentrations-bottle-size-check","es":"/es/guias/chanel-perfume-concentraciones-tamano-frasco","titleEn":"Chanel perfume: concentration labels and bottle size checks","titleEs":"Chanel perfume: concentración indicada y tamaños del frasco"},"37":{"pair":37,"en":"/guides/arabiyat-prestige-vs-french-avenue-bottle-format-comparison","es":"/es/guias/arabiyat-prestige-vs-french-avenue-comparar-frasco-formato","titleEn":"Arabiyat Prestige vs French Avenue: bottle and format comparison","titleEs":"Arabiyat Prestige vs French Avenue: compara frasco y formato"},"38":{"pair":38,"en":"/guides/cologne-for-men-daily-office-bottle-shortlist-check","es":"/es/guias/colonias-hombre-diario-oficina-revisar-frascos","titleEn":"Cologne for men: a daily and office bottle shortlist check","titleEs":"Colonias para hombre: revisa una lista para diario y oficina"},"39":{"pair":39,"en":"/guides/perfume-for-women-floral-vanilla-signature-gift-check","es":"/es/guias/perfumes-mujer-floral-vainilla-regalo-aroma-personal","titleEn":"Perfume for women: floral, vanilla and signature gift checks","titleEs":"Perfumes para mujer: floral, vainilla y regalo de aroma personal"},"40":{"pair":40,"en":"/guides/designer-vs-middle-eastern-fragrance-bottle-value-checklist","es":"/es/guias/disenador-vs-oriente-medio-lista-valor-frasco","titleEn":"Designer vs Middle Eastern fragrance: a bottle value checklist","titleEs":"Diseñador vs Oriente Medio: lista del valor de cada frasco"},"41":{"pair":41,"en":"/guides/versace-everyday-designer-fragrance-comparison","es":"/es/guias/versace-comparar-fragancias-disenador-uso-diario","titleEn":"Versace everyday designer fragrance: compare exact bottle editions","titleEs":"Versace para uso diario: compara ediciones exactas del frasco"},"42":{"pair":42,"en":"/guides/jean-paul-gaultier-vs-paco-rabanne-bottle-concentration-check","es":"/es/guias/jean-paul-gaultier-vs-paco-rabanne-frasco-concentracion","titleEn":"Jean Paul Gaultier vs Paco Rabanne: bottle and concentration checks","titleEs":"Jean Paul Gaultier vs Paco Rabanne: frasco y concentración"},"43":{"pair":43,"en":"/guides/fresh-blue-woody-designer-cologne-comparison","es":"/es/guias/comparar-colonias-disenador-frescas-azules-amaderadas","titleEn":"Fresh, blue and woody designer cologne: a catalog comparison","titleEs":"Colonias de diseñador frescas, azules y amaderadas: comparación"},"44":{"pair":44,"en":"/guides/travel-spray-mini-full-size-bottle-value-checklist","es":"/es/guias/spray-viaje-mini-frasco-grande-lista-valor","titleEn":"Travel spray, mini and full size bottles: a value checklist","titleEs":"Spray de viaje, mini y frasco grande: lista para comparar valor"},"45":{"pair":45,"en":"/guides/fragrance-gift-sets-single-bottle-delivered-cost-comparison","es":"/es/guias/sets-regalo-fragancia-frasco-individual-coste-envio","titleEn":"Fragrance gift sets vs single bottles: compare delivered cost","titleEs":"Sets de regalo y frascos individuales: compara coste con envío"}},"byBrand":{"elizabeth arden":[39,25,22,21],"tommy hilfiger":[21],"nautica":[38,25,22],"calvin klein":[44,25,24,23],"guerlain":[26,23],"yves saint laurent":[27],"ysl":[27],"parfums de marly":[28],"french avenue":[37,29],"khadlaj":[40,37,29],"arabiyat prestige":[40,37,29],"givenchy":[40,39,30],"prada":[40,30],"lancome":[31],"chanel":[36,33,31],"valentino":[32],"tom ford":[38,33],"marc jacobs":[39,34],"lattafa":[40,35],"armaf":[38,35],"versace":[44,43,41],"jean paul gaultier":[42],"paco rabanne":[45,42],"davidoff":[45,43],"dolce & gabbana":[43],"dolce and gabbana":[43],"dolce&gabbana":[43],"d&g":[43]},"bySku":{"400148":[40,39,30],"400389":[24],"400520":[25,24],"401731":[39,25,21],"402022":[21],"402074":[45,43],"413708":[22],"425075":[38,25,22],"440158":[34],"441820":[39,34],"446248":[45],"454936":[44,41],"456436":[44],"456675":[44],"458682":[40,30],"482714":[26],"483115":[26],"497824":[31],"498150":[43,41],"501445":[45],"502609":[42],"511837":[45],"514857":[31],"526215":[33],"532550":[36],"532566":[36],"532705":[36],"532708":[36],"533218":[42],"534903":[38,33],"535137":[44],"535900":[38,35],"539408":[43],"539459":[26],"546848":[31],"547531":[27],"547537":[33],"548048":[32],"548459":[27],"551416":[35],"552392":[32],"552403":[32],"552777":[32],"554295":[41],"561667":[40,37,29],"562386":[34],"563816":[40,35],"564634":[35],"565548":[28],"565710":[40,29],"566342":[27],"566344":[27],"566681":[42],"567870":[37,29],"568132":[28],"571506":[23],"572674":[37],"573756":[33],"573839":[23],"574924":[42]},"protectedPaths":["/es/brand/byredo","/es/brand/davidoff","/es/brand/jean-paul-gaultier","/es/brand/valentino","/es/guias/best-carolina-herrera-gift","/es/guias/best-chanel-fragrances-under-50","/es/guias/best-dolce-gabbana-for-the-office","/es/guias/bleu-de-chanel-edp-frente-a-parfum","/es/guias/bleu-de-chanel-edp-vs-parfum","/es/guias/carolina-herrera-frente-a-yves-saint-laurent","/es/guias/como-comprobar-fragancias-de-armaf","/es/guias/como-comprobar-fragancias-de-calvin-klein","/es/guias/como-comprobar-fragancias-de-creed","/es/guias/como-comprobar-fragancias-de-giorgio-armani","/es/guias/como-comprobar-fragancias-de-montblanc","/es/guias/fragancias-de-affordable-por-menos-de-50-dolares","/es/guias/fragancias-de-chanel-por-menos-de-50-dolares","/es/guias/hugo-boss-frente-a-calvin-klein","/es/guias/is-montblanc-authentic-how-to-verify","/es/guias/mejores-fragancias-de-dolce-gabbana-para-la-oficina","/es/guias/mejores-fragancias-de-hugo-boss-para-la-oficina","/es/guias/mejores-fragancias-de-tom-ford-para-la-oficina","/es/guias/mejores-fragancias-de-yves-saint-laurent-para-la-oficina","/es/guias/mfk-frente-a-creed","/es/guias/montale-frente-a-lattafa","/es/guias/perfumes-creed-aventus-aroma-precio-y-como-elegir","/es/guias/perfumes-givenchy-preguntas-y-como-elegir","/es/guias/perfumes-hugo-boss-preguntas-y-como-elegir","/es/guias/perfumes-jo-malone-preguntas-y-como-elegir","/es/guias/regalos-de-fragancias-carolina-herrera","/es/guias/regalos-de-fragancias-dolce-gabbana","/es/guias/sauvage-edp-vs-elixir","/es/guias/tom-ford-frente-a-creed","/es/guias/versace-eros-edt-frente-a-edp-vs-parfum","/es/guias/versace-eros-edt-vs-edp-vs-parfum","/es/guias/ysl-y-frente-a-ysl-libre","/es/preguntas-frecuentes","/es/productos/adidas-ice-dive-eau-de-toilette-spray-3-4-oz","/es/productos/adrienne-vittadini-av-eau-de-parfum-spray-3-oz","/es/productos/aeropostale-pink-mango-body-mist-spray-8-oz","/es/productos/afnan-zimaya-ghali-imperial-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/afnan-zimaya-ode-to-rose-royale-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/agatha-ruiz-de-la-prada-gotas-de-color-eau-de-toilette-spray-3-4-oz","/es/productos/air-val-international-nba-eau-de-toilette-spray-tester-3-4-oz","/es/productos/ajyad-amany-eau-de-parfum-spray-3-4-oz","/es/productos/al-haramain-amber-oud-aqua-dubai-extrait-de-parfum-spray-3-33-oz","/es/productos/al-haramain-zahara-ajwa-dubai-extrait-de-parfum-spray-3-33-oz","/es/productos/al-haramain-zahara-amber-dubai-extrait-de-parfum-spray-3-33-oz","/es/productos/alfa-romeo-red-eau-de-toilette-spray-4-2-oz","/es/productos/alfred-dunhill-dunhill-arabian-desert-eau-de-parfum-spray-3-4-oz","/es/productos/andy-hilfiger-andrew-charles-american-tobacco-eau-de-toilette-spray-3-3-oz","/es/productos/animale-shower-gel-3-4-oz","/es/productos/archived-sku-544170","/es/productos/archived-sku-553592","/es/productos/archived-sku-557867","/es/productos/archived-sku-563080","/es/productos/archived-sku-564731","/es/productos/archived-sku-568481","/es/productos/archived-sku-568484","/es/productos/archived-sku-572720","/es/productos/archived-sku-572777","/es/productos/archived-sku-574017","/es/productos/ariana-grande-mod-vanilla-body-mist-8-oz","/es/productos/armaf-cloud-eau-de-parfum-spray-3-4-oz","/es/productos/armaf-club-de-nuit-private-key-to-my-life-extrait-de-parfum-spray-unisex-3-4-oz","/es/productos/armaf-odyssey-limoni-deodorant-spray-6-8-oz","/es/productos/atralia-1878-prestige-oud-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/atralia-1878-royal-oud-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/atralia-elixir-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/atralia-imperiale-unus-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/attar-collection-musk-kashmir-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/attar-collection-the-persian-gold-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/avon-perceive-cologne-spray-3-4-oz","/es/productos/azha-nouf-eau-de-parfum-spray-3-33-oz","/es/productos/azzaro-the-most-wanted-parfum-spray-1-7-oz","/es/productos/azzaro-wanted-after-shave-balm-3-4-oz","/es/productos/badgley-mischka-mark-james-fresh-floral-body-mist-8-oz","/es/productos/banana-republic-dark-cherry-amber-eau-de-parfum-spray-unisex-2-5-oz","/es/productos/barbour-coastal-eau-de-parfum-spray-3-4-oz","/es/productos/bob-mackie-iridescence-eau-de-parfum-spray-1-7-oz","/es/productos/bodycology-freesia-fragrance-mist-spray-8-oz","/es/productos/bodycology-strawberry-cheesecake-fragrance-mist-spray-8-oz","/es/productos/bodycology-whipped-vanilla-fragrance-mist-8-oz","/es/productos/burberry-eau-de-parfum-spray-3-3-oz","/es/productos/bvlgari-omnia-crystalline-eau-de-toilette-spray-3-4-oz","/es/productos/calvin-klein-eternity-moment-eau-de-parfum-spray-3-4-oz","/es/productos/caneza-mezmar-mocha-blend-eau-de-parfum-spray-3-4-oz","/es/productos/caneza-prisca-eau-de-parfum-spray-3-4-oz","/es/productos/caneza-rose-on-fire-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/caneza-veleno-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/cartier-la-panthere-eau-de-toilette-spray-3-3-oz","/es/productos/cher-decades-90s-couture-eau-de-parfum-spray-1-oz","/es/productos/chevignon-150cc-deodorant-spray-tester-5-oz","/es/productos/chic-n-glam-trendy-private-collection-eau-de-parfum-spray-unboxed-3-3-oz","/es/productos/christian-siriano-silhouette-intimate-body-lotion-6-7-oz","/es/productos/cindy-crawford-the-diamond-eau-de-parfum-spray-3-4-oz","/es/productos/cindy-crawford-the-diamond-eau-de-parfum-spray-unboxed-3-4-oz","/es/productos/clean-reserve-sel-santal-eau-de-parfum-spray-3-4-oz","/es/productos/clean-reserve-solar-bloom-eau-de-parfum-spray-unisex-unboxed-3-4-oz","/es/productos/coach-dreams-sunset-mini-edp-0-15-oz","/es/productos/coach-mini-edp-15-oz","/es/productos/coty-aspen-cologne-spray-4-oz","/es/productos/cristiano-ronaldo-cr7-fearless-body-spray-6-8-oz","/es/productos/cristiano-ronaldo-cr7-game-on-eau-de-toilette-spray-3-4-oz","/es/productos/cubano-copper-eau-de-toilette-spray-4-oz","/es/productos/dana-navy-cologne-spray-unboxed-3-4-oz","/es/productos/demeter-christmas-tree-cologne-spray-4-oz","/es/productos/demeter-laundromat-cologne-spray-4-oz","/es/productos/disney-frozen-elsa-eau-de-toilette-spray-3-4-oz","/es/productos/dumont-paris-dumont-murjan-sultana-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/dumont-paris-dumont-soprano-elite-eau-de-parfum-spray-3-4-oz","/es/productos/dumont-paris-dumont-trista-elegance-eau-de-parfum-spray-3-4-oz","/es/productos/emor-london-oud-no-9-eau-de-parfum-spray-unisex-4-2-oz","/es/productos/english-laundry-armour-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-charmer-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-crown-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-no-7-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-primrose-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-throne-eau-de-parfum-spray-3-4-oz","/es/productos/english-laundry-windsor-pour-homme-eau-de-parfum-spray-3-4-oz","/es/productos/escada-magnetic-dream-eau-de-parfum-spray-2-5-oz","/es/productos/everlast-eau-de-toilette-spray-1-7-oz","/es/productos/evody-parfums-reve-danthala","/es/productos/faconnable-face-a-face-eau-de-toilette-spray-5-oz","/es/productos/flavia-dolce-roma-eau-de-parfum-spray-3-4-oz","/es/productos/ford-50-years-ford-mustang-eau-de-parfum-spray-3-4-oz","/es/productos/forever-21-vanilla-sunrise-eau-de-parfum-spray-3-4-oz","/es/productos/fragluxe-water-made-eau-de-toilette-spray-3-3-oz","/es/productos/fragrance-world-mocha-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/fragrance-world-volute-intense-eau-de-parfum-spray-2-7-oz","/es/productos/gap-sunshine-eau-de-toilette-spray-3-4-oz","/es/productos/giorgio-beverly-hills-giorgio-eau-de-toilette-spray-tester-3-oz","/es/productos/guess-seductive-homme-noir-after-shave-unboxed-3-4-oz","/es/productos/hamidi-envy-gold-eau-de-parfum-spray-3-4-oz","/es/productos/izod-eau-de-toilette-spray-3-4-oz","/es/productos/izod-legacy-green-eau-de-toilette-spray-3-4-oz","/es/productos/jean-paul-gaultier-le-beau-paradise-garden-eau-de-parfum-spray-2-5-oz","/es/productos/jenni-rivera-forever-eau-de-parfum-spray-3-4-oz","/es/productos/jenny-glow-love-eau-de-parfum-spray-3-4-oz","/es/productos/jessica-mcclintock-jessica-mc-clintock-eau-de-parfum-spray-1-7-oz","/es/productos/jessica-mcclintock-jessica-mc-clintock-gunne-sax-eau-de-parfum-spray-3-4-oz","/es/productos/jo-milano-sweet-marshmallow-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/judith-ripka-aqua-sky-eau-de-parfum-spray-3-4-oz","/es/productos/juicy-couture-viva-la-juicy-duo-roller-ball-viva-la-juicy-viva-la-juicy-gold-couture-33-oz","/es/productos/kathy-hilton-my-secret-eau-de-parfum-spray-1-7-oz","/es/productos/kenneth-cole-black-eau-de-parfum-spray-3-4-oz","/es/productos/kensie-so-pretty-eau-de-parfum-spray-3-4-oz","/es/productos/kenzo-kashaya-de-kenzo-eau-de-toilette-spray-2-5-oz","/es/productos/khalis-sensi-luxury-collection-eau-de-parfum-spray-3-4-oz","/es/productos/khalis-sweet-cherry-eternal-collection-eau-de-parfum-spray-3-4-oz","/es/productos/khalis-the-sheik-n-77-luxury-gold-edition-eau-de-parfum-spray-3-4-oz","/es/productos/lacoste-eau-de-lacoste-l-12-12-blanc-eau-de-toilette-spray-3-3-oz","/es/productos/lacoste-eau-de-lacoste-l-12-12-rose-eau-de-parfum-spray-1-7-oz","/es/productos/lacoste-joy-of-pink-eau-de-toilette-spray-1-oz","/es/productos/lancome-idole-peach-n-roses-eau-de-parfum-spray-3-4-oz","/es/productos/lattafa-shabaabi-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/maison-alhambra-glacier-heaven-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/maison-alhambra-luminous-gris-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/marina-de-bourbon-tendre-reverence-eau-de-parfum-spray-3-4-oz","/es/productos/marvel-captain-marvel-eau-de-parfum-spray-3-4-oz","/es/productos/matrix-eau-de-parfum-spray-3-4-oz","/es/productos/messi-eau-de-parfum-spray-unboxed-3-38-oz","/es/productos/montale-amber-musk-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/montale-nepal-aoud-eau-de-parfum-spray-3-4-oz","/es/productos/morgan-de-toi-red-eau-de-parfum-spray-3-3-oz","/es/productos/myrurgia-yacht-man-blue-eau-de-toilette-spray-3-4-oz","/es/productos/nanette-lepore-colors-of-nanette-body-lotion-6-8-oz","/es/productos/nasma-najwa-eau-de-parfum-spray-3-3-oz","/es/productos/nicole-miller-nectar-de-peche-eau-de-parfum-spray-3-4-oz","/es/productos/nine-west-fearless-eau-de-parfum-spray-3-4-oz","/es/productos/nu-parfums-black-is-black-2","/es/productos/oscar-de-la-renta-alibi-eau-de-parfum-spray-unboxed-3-4-oz","/es/productos/oscar-de-la-renta-bella-night-eau-de-parfum-spray-3-4-oz","/es/productos/oscar-de-la-renta-esprit-doscar-amour-eau-de-parfum-spray-3-3-oz","/es/productos/paco-rabanne-black-xs-eau-de-parfum-spray-new-packaging-1-7-oz","/es/productos/parfums-gres-caline-sweet-appeal","/es/productos/paris-corner-green-bet-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/perry-ellis-360-navy-eau-de-toilette-spray-3-4-oz","/es/productos/perry-ellis-360-red-eau-de-toilette-spray-3-4-oz","/es/productos/perry-ellis-360-red-shower-gel-unboxed-3-oz","/es/productos/perry-ellis-oud-black-vanilla-absolute-eau-de-parfum-spray-3-4-oz","/es/productos/pino-silvestre-black-forest-eau-de-toilette-spray-4-2-oz","/es/productos/pino-silvestre-black-forest-eau-de-toilette-spray-tester-4-2-oz","/es/productos/police-colognes-police-contemporary-silver-allure","/es/productos/police-colognes-police-to-be-the-queen","/es/productos/proenza-schouler-arizona-eau-de-parfum-intense-spray-1-7-oz","/es/productos/puma-animagical-eau-de-toilette-spray-1-3-oz","/es/productos/rasasi-aiyara-eau-de-parfum-spray-3-38-oz-2","/es/productos/rasasi-arabian-prive-shaden-eau-de-parfum-spray-2-36-oz","/es/productos/rasasi-hawas-viper-eau-de-parfum-spray-3-38-oz","/es/productos/rasasi-maa-arwaak-eau-de-parfum-spray-1-66-oz","/es/productos/rasasi-wojdan-eau-de-parfum-spray-3-4-oz","/es/productos/remy-latour-cigar-supreme-noir-eau-de-parfum-spray-3-3-oz","/es/productos/rihanah-ana-assali-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/risala-amore-eterno-eau-de-parfum-spray-3-4-oz","/es/productos/risala-elite-kefi-frappe-eau-de-parfum-spray-3-4-oz","/es/productos/robert-graham-fortitude-blended-essence-3-4-oz","/es/productos/rodin-olio-lusso-3-eau-de-toilette-spray-unisex-3-4-oz","/es/productos/roja-parfums-roja-diaghilev","/es/productos/roja-parfums-roja-enigma-aoud","/es/productos/roja-parfums-roja-qatar","/es/productos/royall-fragrances-royall-lyme-all-purpose-lotion-cologne-8-oz","/es/productos/sapil-bound-eau-de-parfum-spray-3-4-oz","/es/productos/sarah-jessica-parker-lovely-eau-de-parfum-spray-5-oz","/es/productos/scentora-231-extrait-de-parfum-spray-1-7-oz","/es/productos/the-house-of-oud-get-the-feeling-eau-de-parfum-spray-unisex-2-5-oz","/es/productos/tonino-lamborghini-lamborghini-acqua-eau-de-toilette-spray-4-2-oz","/es/productos/usher-ur-eau-de-toilette-spray-3-4-oz","/es/productos/versace-pour-homme-dylan-blue-after-shave-balm-3-4-oz","/es/productos/vertus-chaos-eau-de-parfum-spray-unisex-3-4-oz","/es/productos/victorias-secret-bombshell-soiree-eau-de-parfum-spray-3-4-oz","/es/productos/victorias-secret-scandalous-eau-de-parfum-spray-1-7-oz","/es/productos/victory-international-thrill-eau-de-parfum-spray-manufacturer-low-filled-3-4-oz","/es/productos/yves-saint-laurent-y-eau-de-parfum-refillable-spray-unboxed-0-33-oz","/es/productos/yzy-perfume-black-point-eau-de-parfum-spray-3-4-oz","/es/productos/yzy-perfume-dis-lui-extreme-eau-de-parfum-spray-3-4-oz","/es/productos/zirh-international-corduroy-eau-de-toilette-spray-2-5-oz","/es/productos/zirh-international-zirh-ikon-eau-de-toilette-spray-unboxed-4-2-oz"]};
function selectPdpBuyerGuides(product,path,data){
 if(!product||!/^\/(?:products|es\/productos)\/[a-z0-9-]+$/.test(path)||data.protectedPaths.includes(path))return [];
 if(path.split('/').pop()!==product.slug)return [];
 const exact=data.bySku[String(product.id)]||[],brand=data.byBrand[String(product.brand||'').toLowerCase().trim()]||[];
 return [...new Set([...exact,...brand])].slice(0,3);
}
async function withRelatedBuyerGuides(request,response,env){
 const url=new URL(request.url),path=url.pathname;
 if(request.method!=='GET'||response.status!==200||url.search||!response.headers.get('content-type')?.includes('text/html')||!/^\/(?:products|es\/productos)\/[a-z0-9-]+$/.test(path)||PDP_BUYER_GUIDE_DATA.protectedPaths.includes(path))return response;
 // Reuses the existing catalog cache. Missing catalog/product adds no links and
 // never changes the response status or weakens any upstream outage behavior.
 let product;try{product=await getProductBySlug(path.split('/').pop(),env,request);}catch(_){return response;}
 const selected=selectPdpBuyerGuides(product,path,PDP_BUYER_GUIDE_DATA);if(!selected.length)return response;
 const es=path.startsWith('/es/'),heading=es?'Guías de compra relacionadas':'Related Buyer Guides';
 const note=es?'Investigación de fichas de la misma marca o SKU, no equivalencias de aroma ni garantías de uso.':'Research for this brand or exact SKU, not scent equivalence or use guarantees.';
 const block='<!-- pdp-buyer-guides:start --><nav data-pdp-buyer-guides aria-label="'+heading+'"><h2>'+heading+'</h2><p>'+note+'</p><ul>'+selected.map(id=>{const g=PDP_BUYER_GUIDE_DATA.guides[id];return '<li><a href="'+g[es?'es':'en']+'">'+escapeHtml(g[es?'titleEs':'titleEn'])+'</a></li>';}).join('')+'</ul></nav><!-- pdp-buyer-guides:end -->';
 let inserted=false;return new HTMLRewriter().on('[data-pdp-buyer-guides]',{element(e){e.remove();}}).on('#view-product',{element(e){if(inserted)return;inserted=true;e.append(block,{html:true});}}).transform(response);
}
// pdp-buyer-guide-links:end

// wave6-hub-links:start
const WAVE6_HUB_GUIDES={"/brand/versace":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/versace-everyday-designer-fragrance-comparison\">Versace everyday designer fragrance: compare exact bottle editions</a></li><li><a href=\"/guides/fresh-blue-woody-designer-cologne-comparison\">Fresh, blue and woody designer cologne: a catalog comparison</a></li><li><a href=\"/guides/travel-spray-mini-full-size-bottle-value-checklist\">Travel spray, mini and full size bottles: a value checklist</a></li></ul></nav><!-- wave6-hub-guides:end -->","/es/marca/versace":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/versace-comparar-fragancias-disenador-uso-diario\">Versace para uso diario: compara ediciones exactas del frasco</a></li><li><a href=\"/es/guias/comparar-colonias-disenador-frescas-azules-amaderadas\">Colonias de diseñador frescas, azules y amaderadas: comparación</a></li><li><a href=\"/es/guias/spray-viaje-mini-frasco-grande-lista-valor\">Spray de viaje, mini y frasco grande: lista para comparar valor</a></li></ul></nav><!-- wave6-hub-guides:end -->","/brand/jean-paul-gaultier":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/jean-paul-gaultier-vs-paco-rabanne-bottle-concentration-check\">Jean Paul Gaultier vs Paco Rabanne: bottle and concentration checks</a></li></ul></nav><!-- wave6-hub-guides:end -->","/brand/paco-rabanne":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/jean-paul-gaultier-vs-paco-rabanne-bottle-concentration-check\">Jean Paul Gaultier vs Paco Rabanne: bottle and concentration checks</a></li><li><a href=\"/guides/fragrance-gift-sets-single-bottle-delivered-cost-comparison\">Fragrance gift sets vs single bottles: compare delivered cost</a></li></ul></nav><!-- wave6-hub-guides:end -->","/es/marca/paco-rabanne":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/jean-paul-gaultier-vs-paco-rabanne-frasco-concentracion\">Jean Paul Gaultier vs Paco Rabanne: frasco y concentración</a></li><li><a href=\"/es/guias/sets-regalo-fragancia-frasco-individual-coste-envio\">Sets de regalo y frascos individuales: compara coste con envío</a></li></ul></nav><!-- wave6-hub-guides:end -->","/brand/dolce-and-gabbana":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/fresh-blue-woody-designer-cologne-comparison\">Fresh, blue and woody designer cologne: a catalog comparison</a></li></ul></nav><!-- wave6-hub-guides:end -->","/es/marca/dolce-gabbana":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/comparar-colonias-disenador-frescas-azules-amaderadas\">Colonias de diseñador frescas, azules y amaderadas: comparación</a></li></ul></nav><!-- wave6-hub-guides:end -->","/brand/yves-saint-laurent":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/yves-saint-laurent-mens-cologne-bottle-concentration-check\">Yves Saint Laurent men&#39;s cologne: bottle and concentration check</a></li><li><a href=\"/guides/eau-de-toilette-vs-eau-de-parfum-bottle-value-sizing-check\">Eau de Toilette vs Eau de Parfum: bottle value and sizing checks</a></li><li><a href=\"/guides/holiday-mothers-day-fathers-day-fragrance-gift-checklist\">Holiday, Mother&#39;s Day and Father&#39;s Day fragrance gift checklist</a></li></ul></nav><!-- wave6-hub-guides:end -->","/es/marca/yves-saint-laurent":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/yves-saint-laurent-colonias-hombre-frasco-concentracion\">Yves Saint Laurent para hombre: frasco y concentración</a></li><li><a href=\"/es/guias/eau-de-toilette-vs-eau-de-parfum-valor-tamano-frasco\">Eau de Toilette vs Eau de Parfum: valor y tamaño del frasco</a></li><li><a href=\"/es/guias/fiestas-dia-madre-dia-padre-lista-regalos-fragancias\">Fiestas, Día de la Madre y Día del Padre: lista de regalos</a></li></ul></nav><!-- wave6-hub-guides:end -->","/brand/carolina-herrera":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/carolina-herrera-designer-perfume-bottle-size-comparison\">Carolina Herrera designer perfume: bottle and size comparison</a></li><li><a href=\"/guides/holiday-mothers-day-fathers-day-fragrance-gift-checklist\">Holiday, Mother&#39;s Day and Father&#39;s Day fragrance gift checklist</a></li></ul></nav><!-- wave6-hub-guides:end -->","/es/marca/carolina-herrera":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/carolina-herrera-perfumes-disenador-comparar-frasco-tamano\">Carolina Herrera: compara frasco y tamaño de perfumes</a></li><li><a href=\"/es/guias/fiestas-dia-madre-dia-padre-lista-regalos-fragancias\">Fiestas, Día de la Madre y Día del Padre: lista de regalos</a></li></ul></nav><!-- wave6-hub-guides:end -->","/brand/dior":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/eau-de-toilette-vs-eau-de-parfum-bottle-value-sizing-check\">Eau de Toilette vs Eau de Parfum: bottle value and sizing checks</a></li></ul></nav><!-- wave6-hub-guides:end -->","/es/marca/dior":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/eau-de-toilette-vs-eau-de-parfum-valor-tamano-frasco\">Eau de Toilette vs Eau de Parfum: valor y tamaño del frasco</a></li></ul></nav><!-- wave6-hub-guides:end -->","/brand/giorgio-armani":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/eau-de-toilette-vs-eau-de-parfum-bottle-value-sizing-check\">Eau de Toilette vs Eau de Parfum: bottle value and sizing checks</a></li></ul></nav><!-- wave6-hub-guides:end -->","/es/marca/giorgio-armani":"<!-- wave6-hub-guides:start --><nav data-wave6-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/eau-de-toilette-vs-eau-de-parfum-valor-tamano-frasco\">Eau de Toilette vs Eau de Parfum: valor y tamaño del frasco</a></li></ul></nav><!-- wave6-hub-guides:end -->"};
async function withWave6HubGuides(request,response){
 const url=new URL(request.url),path=url.pathname;
 if(request.method!=='GET'||url.search||response.status!==200||!response.headers.get('content-type')?.includes('text/html')||!Object.hasOwn(WAVE6_HUB_GUIDES,path))return response;
 let inserted=false;return new HTMLRewriter().on('[data-wave6-hub-guides]',{element(e){e.remove();}}).on('main',{element(e){if(inserted)return;inserted=true;e.append(WAVE6_HUB_GUIDES[path],{html:true});}}).transform(response);
}
// wave6-hub-links:end

// wave7-hub-links:start
const WAVE7_HUB_GUIDES={"/brand/burberry":"<!-- wave7-hub-guides:start --><nav data-wave7-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/burberry-womens-perfume-line-bottle-format-comparison\">Burberry women’s perfume: compare line and bottle format</a></li></ul></nav><!-- wave7-hub-guides:end -->","/es/marca/burberry":"<!-- wave7-hub-guides:start --><nav data-wave7-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/burberry-perfumes-mujer-linea-formato-frasco\">Burberry para mujer: compara línea y formato del frasco</a></li></ul></nav><!-- wave7-hub-guides:end -->","/brand/coach":"<!-- wave7-hub-guides:start --><nav data-wave7-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/coach-vs-jimmy-choo-perfume-delivered-under-50-check\">Coach vs Jimmy Choo perfume: check delivered cost under $50</a></li></ul></nav><!-- wave7-hub-guides:end -->","/es/brand/coach":"<!-- wave7-hub-guides:start --><nav data-wave7-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/coach-vs-jimmy-choo-perfumes-menos-50-con-envio\">Coach vs Jimmy Choo: comprueba menos de $50 con envío</a></li></ul></nav><!-- wave7-hub-guides:end -->","/brand/jimmy-choo":"<!-- wave7-hub-guides:start --><nav data-wave7-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/coach-vs-jimmy-choo-perfume-delivered-under-50-check\">Coach vs Jimmy Choo perfume: check delivered cost under $50</a></li><li><a href=\"/guides/tester-vs-sealed-retail-designer-fragrance-bottle-checklist\">Tester vs sealed retail bottle: a designer fragrance checklist</a></li></ul></nav><!-- wave7-hub-guides:end -->","/es/brand/jimmy-choo":"<!-- wave7-hub-guides:start --><nav data-wave7-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/coach-vs-jimmy-choo-perfumes-menos-50-con-envio\">Coach vs Jimmy Choo: comprueba menos de $50 con envío</a></li><li><a href=\"/es/guias/tester-vs-frasco-venta-sellado-lista-perfumes-disenador\">Tester vs frasco de venta sellado: lista de perfumes de diseñador</a></li></ul></nav><!-- wave7-hub-guides:end -->"};
async function withWave7HubGuides(request,response){
 const url=new URL(request.url),path=url.pathname;
 if(request.method!=='GET'||url.search||response.status!==200||!response.headers.get('content-type')?.includes('text/html')||!Object.hasOwn(WAVE7_HUB_GUIDES,path))return response;
 let inserted=false;return new HTMLRewriter().on('[data-wave7-hub-guides]',{element(e){e.remove();}}).on('main',{element(e){if(inserted)return;inserted=true;e.append(WAVE7_HUB_GUIDES[path],{html:true});}}).transform(response);
}
// wave7-hub-links:end

// wave8-hub-links:start
const WAVE8_HUB_GUIDES={"/brand/calvin-klein":"<!-- wave8-hub-guides:start --><nav data-wave8-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/calvin-klein-flagship-lines-bottle-size-comparison\">Calvin Klein flagship lines: compare exact bottle sizes</a></li><li><a href=\"/guides/niche-vs-designer-perfume-concentration-bottle-format-guide\">Niche vs designer perfume: compare concentration and bottle format</a></li><li><a href=\"/guides/perfume-bottle-seal-box-concentration-verification-checklist\">Perfume bottle checks: seal, box and concentration verification</a></li></ul></nav><!-- wave8-hub-guides:end -->","/es/marca/calvin-klein":"<!-- wave8-hub-guides:start --><nav data-wave8-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/calvin-klein-lineas-principales-comparar-tamano-frasco\">Calvin Klein: compara tamaños de sus líneas principales</a></li><li><a href=\"/es/guias/perfume-nicho-vs-disenador-concentracion-formato-frasco\">Perfume de nicho y diseñador: compara concentración y formato</a></li><li><a href=\"/es/guias/perfume-verificar-precinto-caja-concentracion-frasco\">Verifica el frasco de perfume: precinto, caja y concentración</a></li></ul></nav><!-- wave8-hub-guides:end -->","/brand/elizabeth-arden":"<!-- wave8-hub-guides:start --><nav data-wave8-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/elizabeth-arden-classic-floral-green-value-bottle-check\">Elizabeth Arden classics: check floral and green bottle value</a></li></ul></nav><!-- wave8-hub-guides:end -->","/es/brand/elizabeth-arden":"<!-- wave8-hub-guides:start --><nav data-wave8-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/elizabeth-arden-clasicos-florales-verdes-comprobar-frasco-valor\">Clásicos Elizabeth Arden: comprueba frasco y valor floral y verde</a></li></ul></nav><!-- wave8-hub-guides:end -->","/brand/nautica":"<!-- wave8-hub-guides:start --><nav data-wave8-hub-guides aria-label=\"Buyer Guides &amp; Comparisons\"><h2>Buyer Guides &amp; Comparisons</h2><ul><li><a href=\"/guides/nautica-vs-classic-aquatic-mens-cologne-delivered-under-50\">Nautica vs classic aquatic cologne: check delivered cost under $50</a></li><li><a href=\"/guides/perfume-bottle-seal-box-concentration-verification-checklist\">Perfume bottle checks: seal, box and concentration verification</a></li></ul></nav><!-- wave8-hub-guides:end -->","/es/marca/nautica":"<!-- wave8-hub-guides:start --><nav data-wave8-hub-guides aria-label=\"Guías de compra y comparativas\"><h2>Guías de compra y comparativas</h2><ul><li><a href=\"/es/guias/nautica-vs-colonias-acuaticas-clasicas-hombre-menos-50-envio\">Nautica y colonias acuáticas clásicas: comprueba menos de $50 con envío</a></li><li><a href=\"/es/guias/perfume-verificar-precinto-caja-concentracion-frasco\">Verifica el frasco de perfume: precinto, caja y concentración</a></li></ul></nav><!-- wave8-hub-guides:end -->"};
async function withWave8HubGuides(request,response){
 const url=new URL(request.url),path=url.pathname;
 if(request.method!=='GET'||url.search||response.status!==200||!response.headers.get('content-type')?.includes('text/html')||!Object.hasOwn(WAVE8_HUB_GUIDES,path))return response;
 let inserted=false;return new HTMLRewriter().on('[data-wave8-hub-guides]',{element(e){e.remove();}}).on('main',{element(e){if(inserted)return;inserted=true;e.append(WAVE8_HUB_GUIDES[path],{html:true});}}).transform(response);
}
// wave8-hub-links:end

// wave9-authority:start
const WAVE9_AUTHORITY={"/brand/lancome":{"title":"Lancome Perfume | Compare Bottle Sizes & Concentrations","description":"Compare line, concentration and bottle size. Free US shipping at $50; $7.95 below. Eligible unopened returns within 30 days.","block":"<!-- wave9-authority:start --><section data-wave9-authority><h2>Compare catalog listings before choosing</h2><p>55 catalog SKU records; 54 with confirmed availability. Size and packaging variants count separately, not unique fragrances.</p><table><caption>Active examples, not a ranking</caption><thead><tr><th>SKU</th><th>Exact line and format</th><th>Listed size</th></tr></thead><tbody><tr><td>497824</td><td><a href=\"/products/lancome-la-vie-est-belle-eau-de-parfum-spray-1-7-oz\">Lancome La Vie Est Belle Eau De Parfum Spray 1.7 oz</a></td><td>1.7 oz</td></tr><tr><td>514857</td><td><a href=\"/products/lancome-la-vie-est-belle-eau-de-parfum-spray-3-4-oz\">Lancome La Vie Est Belle Eau De Parfum Spray 3.4 oz</a></td><td>3.4 oz</td></tr><tr><td>546848</td><td><a href=\"/products/lancome-idole-eau-de-parfum-spray-1-7-oz\">Lancome Idole Eau De Parfum Spray 1.7 oz</a></td><td>1.7 oz</td></tr><tr><td>571692</td><td><a href=\"/products/lancome-idole-eau-de-parfum-spray-3-4-oz\">Lancome Idole Eau De Parfum Spray 3.4 oz</a></td><td>3.4 oz</td></tr></tbody></table><p>Facts: names, SKUs, sizes and format labels come from the catalog. Advice: confirm exact concentration and packaging before paying. EDT and EDP do not guarantee percentages or wear time.</p><p>US shipping: $7.95 below $50 and free on eligible orders at $50. Add tax to delivered cost. Eligible unopened returns within 30 days; not opened scent testing.</p><nav aria-label=\"Categories and brands\"><a href=\"/shop/mens-cologne\">Cologne and cologne for men</a> · <a href=\"/brand/dior\">Dior</a> · <a href=\"/brand/chanel\">Chanel</a> · <a href=\"/brand/giorgio-armani\">Giorgio Armani</a> · <a href=\"/brand/versace\">Versace</a> · <a href=\"/brand/yves-saint-laurent\">Yves Saint Laurent</a> · <a href=\"/brand/calvin-klein\">Calvin Klein</a> · <a href=\"/brand/nautica\">Nautica</a></nav><h3>Related buying guides</h3><ul><li><a href=\"/guides/lancome-la-vie-est-belle-vs-idole-bottle-concentration-comparison\">Lancome La Vie Est Belle vs Idole: bottle and concentration checks</a></li></ul><p><a href=\"/discover/curated-delivered-under-50\">Check delivered under $50</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p><script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"ItemList\",\"@id\":\"https://www.perfumeregistry.com/brand/lancome#buyer-comparison\",\"name\":\"Example listings to compare\",\"numberOfItems\":4,\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"url\":\"https://www.perfumeregistry.com/products/lancome-la-vie-est-belle-eau-de-parfum-spray-1-7-oz\",\"name\":\"Lancome La Vie Est Belle Eau De Parfum Spray 1.7 oz\"},{\"@type\":\"ListItem\",\"position\":2,\"url\":\"https://www.perfumeregistry.com/products/lancome-la-vie-est-belle-eau-de-parfum-spray-3-4-oz\",\"name\":\"Lancome La Vie Est Belle Eau De Parfum Spray 3.4 oz\"},{\"@type\":\"ListItem\",\"position\":3,\"url\":\"https://www.perfumeregistry.com/products/lancome-idole-eau-de-parfum-spray-1-7-oz\",\"name\":\"Lancome Idole Eau De Parfum Spray 1.7 oz\"},{\"@type\":\"ListItem\",\"position\":4,\"url\":\"https://www.perfumeregistry.com/products/lancome-idole-eau-de-parfum-spray-3-4-oz\",\"name\":\"Lancome Idole Eau De Parfum Spray 3.4 oz\"}]}</script></section><!-- wave9-authority:end -->","catalogSkuCount":55,"activeSkuCount":54,"sampleSkus":["497824","514857","546848","571692"],"guideLinks":[{"route":"/guides/lancome-la-vie-est-belle-vs-idole-bottle-concentration-comparison","title":"Lancome La Vie Est Belle vs Idole: bottle and concentration checks"}],"lang":"en"},"/es/marca/lancome":{"title":"Lancome: compara perfumes, tamaños y concentración","description":"Compara línea, concentración y tamaño. Envío en EE. UU. gratis desde $50; $7.95 por debajo. Devoluciones elegibles sin abrir en 30 días.","block":"<!-- wave9-authority:start --><section data-wave9-authority><h2>Compara fichas antes de elegir</h2><p>55 fichas del catálogo; 54 con disponibilidad confirmada. Los tamaños y embalajes cuentan como fichas distintas, no fragancias únicas.</p><table><caption>Ejemplos activos, no una clasificación</caption><thead><tr><th>SKU</th><th>Línea y formato exactos</th><th>Tamaño indicado</th></tr></thead><tbody><tr><td>497824</td><td><a href=\"/es/productos/lancome-la-vie-est-belle-eau-de-parfum-spray-1-7-oz\">Lancome La Vie Est Belle Eau De Parfum Spray 1.7 oz</a></td><td>1.7 oz</td></tr><tr><td>514857</td><td><a href=\"/es/productos/lancome-la-vie-est-belle-eau-de-parfum-spray-3-4-oz\">Lancome La Vie Est Belle Eau De Parfum Spray 3.4 oz</a></td><td>3.4 oz</td></tr><tr><td>546848</td><td><a href=\"/es/productos/lancome-idole-eau-de-parfum-spray-1-7-oz\">Lancome Idole Eau De Parfum Spray 1.7 oz</a></td><td>1.7 oz</td></tr><tr><td>571692</td><td><a href=\"/es/productos/lancome-idole-eau-de-parfum-spray-3-4-oz\">Lancome Idole Eau De Parfum Spray 3.4 oz</a></td><td>3.4 oz</td></tr></tbody></table><p>Datos: nombres, SKU, tamaños y etiquetas proceden del catálogo. Consejo: confirma la concentración y embalaje exactos antes de pagar. EDT y EDP no garantizan porcentajes ni duración.</p><p>Envío en EE. UU.: $7.95 por debajo de $50 y gratis en pedidos elegibles desde $50. Suma impuestos al coste entregado. Devoluciones elegibles sin abrir en 30 días; no para probar el aroma tras abrir.</p><nav aria-label=\"Categorías y marcas\"><a href=\"/es/tienda/colonias-para-hombre\">Colonias y colonias para hombre</a> · <a href=\"/es/marca/dior\">Dior</a> · <a href=\"/es/marca/chanel\">Chanel</a> · <a href=\"/es/marca/giorgio-armani\">Giorgio Armani</a> · <a href=\"/es/marca/versace\">Versace</a> · <a href=\"/es/marca/yves-saint-laurent\">Yves Saint Laurent</a> · <a href=\"/es/marca/calvin-klein\">Calvin Klein</a> · <a href=\"/es/marca/nautica\">Nautica</a></nav><h3>Guías relacionadas</h3><ul><li><a href=\"/es/guias/lancome-la-vie-est-belle-vs-idole-frasco-concentracion\">Lancome La Vie Est Belle e Idole: frasco y concentración</a></li></ul><p><a href=\"/es/descubrir/curated-delivered-under-50\">Comprueba menos de $50 con envío</a> · <a href=\"/es/envios-y-devoluciones\">Envíos y devoluciones</a></p><script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"ItemList\",\"@id\":\"https://www.perfumeregistry.com/es/marca/lancome#buyer-comparison\",\"name\":\"Ejemplos de fichas para comparar\",\"numberOfItems\":4,\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"url\":\"https://www.perfumeregistry.com/es/productos/lancome-la-vie-est-belle-eau-de-parfum-spray-1-7-oz\",\"name\":\"Lancome La Vie Est Belle Eau De Parfum Spray 1.7 oz\"},{\"@type\":\"ListItem\",\"position\":2,\"url\":\"https://www.perfumeregistry.com/es/productos/lancome-la-vie-est-belle-eau-de-parfum-spray-3-4-oz\",\"name\":\"Lancome La Vie Est Belle Eau De Parfum Spray 3.4 oz\"},{\"@type\":\"ListItem\",\"position\":3,\"url\":\"https://www.perfumeregistry.com/es/productos/lancome-idole-eau-de-parfum-spray-1-7-oz\",\"name\":\"Lancome Idole Eau De Parfum Spray 1.7 oz\"},{\"@type\":\"ListItem\",\"position\":4,\"url\":\"https://www.perfumeregistry.com/es/productos/lancome-idole-eau-de-parfum-spray-3-4-oz\",\"name\":\"Lancome Idole Eau De Parfum Spray 3.4 oz\"}]}</script></section><!-- wave9-authority:end -->","catalogSkuCount":55,"activeSkuCount":54,"sampleSkus":["497824","514857","546848","571692"],"guideLinks":[{"route":"/es/guias/lancome-la-vie-est-belle-vs-idole-frasco-concentracion","title":"Lancome La Vie Est Belle e Idole: frasco y concentración"}],"lang":"es"},"/brand/chanel":{"title":"Chanel Perfume | Compare Bottle Sizes & Concentrations","description":"Compare line, concentration and bottle size. Free US shipping at $50; $7.95 below. Eligible unopened returns within 30 days.","block":"<!-- wave9-authority:start --><section data-wave9-authority><h2>Compare catalog listings before choosing</h2><p>10 catalog SKU records; 8 with confirmed availability. Size and packaging variants count separately, not unique fragrances.</p><table><caption>Active examples, not a ranking</caption><thead><tr><th>SKU</th><th>Exact line and format</th><th>Listed size</th></tr></thead><tbody><tr><td>532738</td><td><a href=\"/products/chanel-egoiste-eau-de-toilette-spray-3-3-oz\">Chanel Egoiste Eau De Toilette Spray 3.3 oz</a></td><td>3.3 oz</td></tr><tr><td>532760</td><td><a href=\"/products/chanel-allure-eau-de-toilette-spray-3-4-oz\">Chanel Allure Eau De Toilette Spray 3.4 oz</a></td><td>3.4 oz</td></tr><tr><td>532708</td><td><a href=\"/products/chanel-coco-mademoiselle-eau-de-parfum-spray-1-7-oz\">Chanel Coco Mademoiselle Eau De Parfum Spray 1.7 oz</a></td><td>1.7 oz</td></tr></tbody></table><p>Bleu de Chanel and Allure Homme Sport have no current records in this snapshot. The examples above are other lines, not substitutes or offers for those two lines.</p><p>Facts: names, SKUs, sizes and format labels come from the catalog. Advice: confirm exact concentration and packaging before paying. EDT and EDP do not guarantee percentages or wear time.</p><p>US shipping: $7.95 below $50 and free on eligible orders at $50. Add tax to delivered cost. Eligible unopened returns within 30 days; not opened scent testing.</p><nav aria-label=\"Categories and brands\"><a href=\"/shop/mens-cologne\">Cologne and cologne for men</a> · <a href=\"/brand/dior\">Dior</a> · <a href=\"/brand/chanel\">Chanel</a> · <a href=\"/brand/giorgio-armani\">Giorgio Armani</a> · <a href=\"/brand/versace\">Versace</a> · <a href=\"/brand/yves-saint-laurent\">Yves Saint Laurent</a> · <a href=\"/brand/calvin-klein\">Calvin Klein</a> · <a href=\"/brand/nautica\">Nautica</a></nav><h3>Related buying guides</h3><ul><li><a href=\"/guides/chanel-bleu-de-chanel-vs-allure-homme-sport-concentration-size-check\">Bleu de Chanel vs Allure Homme Sport: verify concentration and size</a></li><li><a href=\"/guides/cologne-for-men-starter-fresh-woody-spicy-bottle-shortlist\">Cologne for men: a starter checklist for fresh, woody and spicy profiles</a></li></ul><p><a href=\"/discover/curated-delivered-under-50\">Check delivered under $50</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p><script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"ItemList\",\"@id\":\"https://www.perfumeregistry.com/brand/chanel#buyer-comparison\",\"name\":\"Example listings to compare\",\"numberOfItems\":3,\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"url\":\"https://www.perfumeregistry.com/products/chanel-egoiste-eau-de-toilette-spray-3-3-oz\",\"name\":\"Chanel Egoiste Eau De Toilette Spray 3.3 oz\"},{\"@type\":\"ListItem\",\"position\":2,\"url\":\"https://www.perfumeregistry.com/products/chanel-allure-eau-de-toilette-spray-3-4-oz\",\"name\":\"Chanel Allure Eau De Toilette Spray 3.4 oz\"},{\"@type\":\"ListItem\",\"position\":3,\"url\":\"https://www.perfumeregistry.com/products/chanel-coco-mademoiselle-eau-de-parfum-spray-1-7-oz\",\"name\":\"Chanel Coco Mademoiselle Eau De Parfum Spray 1.7 oz\"}]}</script></section><!-- wave9-authority:end -->","catalogSkuCount":10,"activeSkuCount":8,"sampleSkus":["532738","532760","532708"],"guideLinks":[{"route":"/guides/chanel-bleu-de-chanel-vs-allure-homme-sport-concentration-size-check","title":"Bleu de Chanel vs Allure Homme Sport: verify concentration and size"},{"route":"/guides/cologne-for-men-starter-fresh-woody-spicy-bottle-shortlist","title":"Cologne for men: a starter checklist for fresh, woody and spicy profiles"}],"lang":"en"},"/es/marca/chanel":{"title":"Chanel: compara perfumes, tamaños y concentración","description":"Compara línea, concentración y tamaño. Envío en EE. UU. gratis desde $50; $7.95 por debajo. Devoluciones elegibles sin abrir en 30 días.","block":"<!-- wave9-authority:start --><section data-wave9-authority><h2>Compara fichas antes de elegir</h2><p>10 fichas del catálogo; 8 con disponibilidad confirmada. Los tamaños y embalajes cuentan como fichas distintas, no fragancias únicas.</p><table><caption>Ejemplos activos, no una clasificación</caption><thead><tr><th>SKU</th><th>Línea y formato exactos</th><th>Tamaño indicado</th></tr></thead><tbody><tr><td>532738</td><td><a href=\"/es/productos/chanel-egoiste-eau-de-toilette-spray-3-3-oz\">Chanel Egoiste Eau De Toilette Spray 3.3 oz</a></td><td>3.3 oz</td></tr><tr><td>532760</td><td><a href=\"/es/productos/chanel-allure-eau-de-toilette-spray-3-4-oz\">Chanel Allure Eau De Toilette Spray 3.4 oz</a></td><td>3.4 oz</td></tr><tr><td>532708</td><td><a href=\"/es/productos/chanel-coco-mademoiselle-eau-de-parfum-spray-1-7-oz\">Chanel Coco Mademoiselle Eau De Parfum Spray 1.7 oz</a></td><td>1.7 oz</td></tr></tbody></table><p>Bleu de Chanel y Allure Homme Sport no tienen fichas actuales en esta captura. Los ejemplos de arriba son otras líneas, no sustitutos ni ofertas de esas dos líneas.</p><p>Datos: nombres, SKU, tamaños y etiquetas proceden del catálogo. Consejo: confirma la concentración y embalaje exactos antes de pagar. EDT y EDP no garantizan porcentajes ni duración.</p><p>Envío en EE. UU.: $7.95 por debajo de $50 y gratis en pedidos elegibles desde $50. Suma impuestos al coste entregado. Devoluciones elegibles sin abrir en 30 días; no para probar el aroma tras abrir.</p><nav aria-label=\"Categorías y marcas\"><a href=\"/es/tienda/colonias-para-hombre\">Colonias y colonias para hombre</a> · <a href=\"/es/marca/dior\">Dior</a> · <a href=\"/es/marca/chanel\">Chanel</a> · <a href=\"/es/marca/giorgio-armani\">Giorgio Armani</a> · <a href=\"/es/marca/versace\">Versace</a> · <a href=\"/es/marca/yves-saint-laurent\">Yves Saint Laurent</a> · <a href=\"/es/marca/calvin-klein\">Calvin Klein</a> · <a href=\"/es/marca/nautica\">Nautica</a></nav><h3>Guías relacionadas</h3><ul><li><a href=\"/es/guias/chanel-bleu-de-chanel-vs-allure-homme-sport-concentracion-tamano\">Bleu de Chanel y Allure Homme Sport: verifica concentración y tamaño</a></li><li><a href=\"/es/guias/colonias-hombre-lista-inicial-frescas-amaderadas-especiadas\">Colonias para hombre: lista inicial fresca, amaderada y especiada</a></li></ul><p><a href=\"/es/descubrir/curated-delivered-under-50\">Comprueba menos de $50 con envío</a> · <a href=\"/es/envios-y-devoluciones\">Envíos y devoluciones</a></p><script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"ItemList\",\"@id\":\"https://www.perfumeregistry.com/es/marca/chanel#buyer-comparison\",\"name\":\"Ejemplos de fichas para comparar\",\"numberOfItems\":3,\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"url\":\"https://www.perfumeregistry.com/es/productos/chanel-egoiste-eau-de-toilette-spray-3-3-oz\",\"name\":\"Chanel Egoiste Eau De Toilette Spray 3.3 oz\"},{\"@type\":\"ListItem\",\"position\":2,\"url\":\"https://www.perfumeregistry.com/es/productos/chanel-allure-eau-de-toilette-spray-3-4-oz\",\"name\":\"Chanel Allure Eau De Toilette Spray 3.4 oz\"},{\"@type\":\"ListItem\",\"position\":3,\"url\":\"https://www.perfumeregistry.com/es/productos/chanel-coco-mademoiselle-eau-de-parfum-spray-1-7-oz\",\"name\":\"Chanel Coco Mademoiselle Eau De Parfum Spray 1.7 oz\"}]}</script></section><!-- wave9-authority:end -->","catalogSkuCount":10,"activeSkuCount":8,"sampleSkus":["532738","532760","532708"],"guideLinks":[{"route":"/es/guias/chanel-bleu-de-chanel-vs-allure-homme-sport-concentracion-tamano","title":"Bleu de Chanel y Allure Homme Sport: verifica concentración y tamaño"},{"route":"/es/guias/colonias-hombre-lista-inicial-frescas-amaderadas-especiadas","title":"Colonias para hombre: lista inicial fresca, amaderada y especiada"}],"lang":"es"},"/brand/marc-jacobs":{"title":"Marc Jacobs Perfume | Compare Bottle Sizes & Concentrations","description":"Compare line, concentration and bottle size. Free US shipping at $50; $7.95 below. Eligible unopened returns within 30 days.","block":"<!-- wave9-authority:start --><section data-wave9-authority><h2>Compare catalog listings before choosing</h2><p>62 catalog SKU records; 59 with confirmed availability. Size and packaging variants count separately, not unique fragrances.</p><table><caption>Active examples, not a ranking</caption><thead><tr><th>SKU</th><th>Exact line and format</th><th>Listed size</th></tr></thead><tbody><tr><td>440158</td><td><a href=\"/products/marc-jacobs-daisy-eau-de-toilette-spray-3-4-oz\">Marc Jacobs Daisy Eau De Toilette Spray 3.4 oz</a></td><td>3.4 oz</td></tr><tr><td>483300</td><td><a href=\"/products/marc-jacobs-daisy-eau-so-fresh-eau-de-toilette-spray-4-2-oz\">Marc Jacobs Daisy Eau So Fresh Eau De Toilette Spray 4.2 oz</a></td><td>4.2 oz</td></tr><tr><td>541349</td><td><a href=\"/products/marc-jacobs-daisy-love-eau-de-toilette-spray-3-4-oz\">Marc Jacobs Daisy Love Eau De Toilette Spray 3.4 oz</a></td><td>3.4 oz</td></tr></tbody></table><p>Facts: names, SKUs, sizes and format labels come from the catalog. Advice: confirm exact concentration and packaging before paying. EDT and EDP do not guarantee percentages or wear time.</p><p>US shipping: $7.95 below $50 and free on eligible orders at $50. Add tax to delivered cost. Eligible unopened returns within 30 days; not opened scent testing.</p><nav aria-label=\"Categories and brands\"><a href=\"/shop/mens-cologne\">Cologne and cologne for men</a> · <a href=\"/brand/dior\">Dior</a> · <a href=\"/brand/chanel\">Chanel</a> · <a href=\"/brand/giorgio-armani\">Giorgio Armani</a> · <a href=\"/brand/versace\">Versace</a> · <a href=\"/brand/yves-saint-laurent\">Yves Saint Laurent</a> · <a href=\"/brand/calvin-klein\">Calvin Klein</a> · <a href=\"/brand/nautica\">Nautica</a></nav><h3>Related buying guides</h3><ul><li><a href=\"/guides/marc-jacobs-daisy-eau-so-fresh-daisy-love-bottle-checklist\">Marc Jacobs Daisy, Eau So Fresh and Daisy Love: bottle checklist</a></li></ul><p><a href=\"/discover/curated-delivered-under-50\">Check delivered under $50</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p><script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"ItemList\",\"@id\":\"https://www.perfumeregistry.com/brand/marc-jacobs#buyer-comparison\",\"name\":\"Example listings to compare\",\"numberOfItems\":3,\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"url\":\"https://www.perfumeregistry.com/products/marc-jacobs-daisy-eau-de-toilette-spray-3-4-oz\",\"name\":\"Marc Jacobs Daisy Eau De Toilette Spray 3.4 oz\"},{\"@type\":\"ListItem\",\"position\":2,\"url\":\"https://www.perfumeregistry.com/products/marc-jacobs-daisy-eau-so-fresh-eau-de-toilette-spray-4-2-oz\",\"name\":\"Marc Jacobs Daisy Eau So Fresh Eau De Toilette Spray 4.2 oz\"},{\"@type\":\"ListItem\",\"position\":3,\"url\":\"https://www.perfumeregistry.com/products/marc-jacobs-daisy-love-eau-de-toilette-spray-3-4-oz\",\"name\":\"Marc Jacobs Daisy Love Eau De Toilette Spray 3.4 oz\"}]}</script></section><!-- wave9-authority:end -->","catalogSkuCount":62,"activeSkuCount":59,"sampleSkus":["440158","483300","541349"],"guideLinks":[{"route":"/guides/marc-jacobs-daisy-eau-so-fresh-daisy-love-bottle-checklist","title":"Marc Jacobs Daisy, Eau So Fresh and Daisy Love: bottle checklist"}],"lang":"en"},"/es/brand/marc-jacobs":{"title":"Marc Jacobs: compara perfumes, tamaños y concentración","description":"Compara línea, concentración y tamaño. Envío en EE. UU. gratis desde $50; $7.95 por debajo. Devoluciones elegibles sin abrir en 30 días.","block":"<!-- wave9-authority:start --><section data-wave9-authority><h2>Compara fichas antes de elegir</h2><p>62 fichas del catálogo; 59 con disponibilidad confirmada. Los tamaños y embalajes cuentan como fichas distintas, no fragancias únicas.</p><table><caption>Ejemplos activos, no una clasificación</caption><thead><tr><th>SKU</th><th>Línea y formato exactos</th><th>Tamaño indicado</th></tr></thead><tbody><tr><td>440158</td><td><a href=\"/es/productos/marc-jacobs-daisy-eau-de-toilette-spray-3-4-oz\">Marc Jacobs Daisy Eau De Toilette Spray 3.4 oz</a></td><td>3.4 oz</td></tr><tr><td>483300</td><td><a href=\"/es/productos/marc-jacobs-daisy-eau-so-fresh-eau-de-toilette-spray-4-2-oz\">Marc Jacobs Daisy Eau So Fresh Eau De Toilette Spray 4.2 oz</a></td><td>4.2 oz</td></tr><tr><td>541349</td><td><a href=\"/es/productos/marc-jacobs-daisy-love-eau-de-toilette-spray-3-4-oz\">Marc Jacobs Daisy Love Eau De Toilette Spray 3.4 oz</a></td><td>3.4 oz</td></tr></tbody></table><p>Datos: nombres, SKU, tamaños y etiquetas proceden del catálogo. Consejo: confirma la concentración y embalaje exactos antes de pagar. EDT y EDP no garantizan porcentajes ni duración.</p><p>Envío en EE. UU.: $7.95 por debajo de $50 y gratis en pedidos elegibles desde $50. Suma impuestos al coste entregado. Devoluciones elegibles sin abrir en 30 días; no para probar el aroma tras abrir.</p><nav aria-label=\"Categorías y marcas\"><a href=\"/es/tienda/colonias-para-hombre\">Colonias y colonias para hombre</a> · <a href=\"/es/marca/dior\">Dior</a> · <a href=\"/es/marca/chanel\">Chanel</a> · <a href=\"/es/marca/giorgio-armani\">Giorgio Armani</a> · <a href=\"/es/marca/versace\">Versace</a> · <a href=\"/es/marca/yves-saint-laurent\">Yves Saint Laurent</a> · <a href=\"/es/marca/calvin-klein\">Calvin Klein</a> · <a href=\"/es/marca/nautica\">Nautica</a></nav><h3>Guías relacionadas</h3><ul><li><a href=\"/es/guias/marc-jacobs-daisy-eau-so-fresh-daisy-love-lista-frasco\">Marc Jacobs Daisy, Eau So Fresh y Daisy Love: lista del frasco</a></li></ul><p><a href=\"/es/descubrir/curated-delivered-under-50\">Comprueba menos de $50 con envío</a> · <a href=\"/es/envios-y-devoluciones\">Envíos y devoluciones</a></p><script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"ItemList\",\"@id\":\"https://www.perfumeregistry.com/es/brand/marc-jacobs#buyer-comparison\",\"name\":\"Ejemplos de fichas para comparar\",\"numberOfItems\":3,\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"url\":\"https://www.perfumeregistry.com/es/productos/marc-jacobs-daisy-eau-de-toilette-spray-3-4-oz\",\"name\":\"Marc Jacobs Daisy Eau De Toilette Spray 3.4 oz\"},{\"@type\":\"ListItem\",\"position\":2,\"url\":\"https://www.perfumeregistry.com/es/productos/marc-jacobs-daisy-eau-so-fresh-eau-de-toilette-spray-4-2-oz\",\"name\":\"Marc Jacobs Daisy Eau So Fresh Eau De Toilette Spray 4.2 oz\"},{\"@type\":\"ListItem\",\"position\":3,\"url\":\"https://www.perfumeregistry.com/es/productos/marc-jacobs-daisy-love-eau-de-toilette-spray-3-4-oz\",\"name\":\"Marc Jacobs Daisy Love Eau De Toilette Spray 3.4 oz\"}]}</script></section><!-- wave9-authority:end -->","catalogSkuCount":62,"activeSkuCount":59,"sampleSkus":["440158","483300","541349"],"guideLinks":[{"route":"/es/guias/marc-jacobs-daisy-eau-so-fresh-daisy-love-lista-frasco","title":"Marc Jacobs Daisy, Eau So Fresh y Daisy Love: lista del frasco"}],"lang":"es"},"/shop/mens-cologne":{"title":"Cologne for Men | Compare Bottle Sizes & Concentrations","description":"Compare line, concentration and bottle size. Free US shipping at $50; $7.95 below. Eligible unopened returns within 30 days.","block":"<!-- wave9-authority:start --><section data-wave9-authority><h2>Compare catalog listings before choosing</h2><p>4098 catalog SKU records; 3764 with confirmed availability. Size and packaging variants count separately, not unique fragrances.</p><table><caption>Active examples, not a ranking</caption><thead><tr><th>SKU</th><th>Exact line and format</th><th>Listed size</th></tr></thead><tbody><tr><td>425075</td><td><a href=\"/products/nautica-voyage-eau-de-toilette-spray-3-4-oz\">Nautica Voyage Eau De Toilette Spray 3.4 oz</a></td><td>3.4 oz</td></tr><tr><td>400028</td><td><a href=\"/products/calvin-klein-obsession-eau-de-toilette-spray-2-5-oz\">Calvin Klein Obsession Eau De Toilette Spray 2.5 oz</a></td><td>2.5 oz</td></tr><tr><td>532738</td><td><a href=\"/products/chanel-egoiste-eau-de-toilette-spray-3-3-oz\">Chanel Egoiste Eau De Toilette Spray 3.3 oz</a></td><td>3.3 oz</td></tr><tr><td>412657</td><td><a href=\"/products/christian-dior-eau-sauvage-eau-de-toilette-spray-3-4-oz\">Christian Dior Eau Sauvage Eau De Toilette Spray 3.4 oz</a></td><td>3.4 oz</td></tr><tr><td>416544</td><td><a href=\"/products/giorgio-armani-acqua-di-gio-eau-de-toilette-spray-3-3-oz\">Giorgio Armani Acqua Di Gio Eau De Toilette Spray 3.3 oz</a></td><td>3.3 oz</td></tr><tr><td>538124</td><td><a href=\"/products/yves-saint-laurent-y-eau-de-toilette-spray-3-3-oz\">Yves Saint Laurent Y Eau De Toilette Spray 3.3 oz</a></td><td>3.3 oz</td></tr><tr><td>531619</td><td><a href=\"/products/christian-dior-sauvage-eau-de-toilette-spray-3-4-oz\">Christian Dior Sauvage Eau De Toilette Spray 3.4 oz</a></td><td>3.4 oz</td></tr></tbody></table><p>Facts: names, SKUs, sizes and format labels come from the catalog. Advice: confirm exact concentration and packaging before paying. EDT and EDP do not guarantee percentages or wear time.</p><p>US shipping: $7.95 below $50 and free on eligible orders at $50. Add tax to delivered cost. Eligible unopened returns within 30 days; not opened scent testing.</p><nav aria-label=\"Categories and brands\"><a href=\"/shop/mens-cologne\">Cologne and cologne for men</a> · <a href=\"/brand/dior\">Dior</a> · <a href=\"/brand/chanel\">Chanel</a> · <a href=\"/brand/giorgio-armani\">Giorgio Armani</a> · <a href=\"/brand/versace\">Versace</a> · <a href=\"/brand/yves-saint-laurent\">Yves Saint Laurent</a> · <a href=\"/brand/calvin-klein\">Calvin Klein</a> · <a href=\"/brand/nautica\">Nautica</a></nav><h3>Related buying guides</h3><ul><li><a href=\"/guides/cologne-eau-de-cologne-eau-de-toilette-strength-price-guide\">Cologne, Eau de Cologne and EDT: compare labels before strength and price</a></li><li><a href=\"/guides/cologne-for-men-starter-fresh-woody-spicy-bottle-shortlist\">Cologne for men: a starter checklist for fresh, woody and spicy profiles</a></li></ul><p><a href=\"/discover/curated-delivered-under-50\">Check delivered under $50</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p><script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"ItemList\",\"@id\":\"https://www.perfumeregistry.com/shop/mens-cologne#buyer-comparison\",\"name\":\"Example listings to compare\",\"numberOfItems\":7,\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"url\":\"https://www.perfumeregistry.com/products/nautica-voyage-eau-de-toilette-spray-3-4-oz\",\"name\":\"Nautica Voyage Eau De Toilette Spray 3.4 oz\"},{\"@type\":\"ListItem\",\"position\":2,\"url\":\"https://www.perfumeregistry.com/products/calvin-klein-obsession-eau-de-toilette-spray-2-5-oz\",\"name\":\"Calvin Klein Obsession Eau De Toilette Spray 2.5 oz\"},{\"@type\":\"ListItem\",\"position\":3,\"url\":\"https://www.perfumeregistry.com/products/chanel-egoiste-eau-de-toilette-spray-3-3-oz\",\"name\":\"Chanel Egoiste Eau De Toilette Spray 3.3 oz\"},{\"@type\":\"ListItem\",\"position\":4,\"url\":\"https://www.perfumeregistry.com/products/christian-dior-eau-sauvage-eau-de-toilette-spray-3-4-oz\",\"name\":\"Christian Dior Eau Sauvage Eau De Toilette Spray 3.4 oz\"},{\"@type\":\"ListItem\",\"position\":5,\"url\":\"https://www.perfumeregistry.com/products/giorgio-armani-acqua-di-gio-eau-de-toilette-spray-3-3-oz\",\"name\":\"Giorgio Armani Acqua Di Gio Eau De Toilette Spray 3.3 oz\"},{\"@type\":\"ListItem\",\"position\":6,\"url\":\"https://www.perfumeregistry.com/products/yves-saint-laurent-y-eau-de-toilette-spray-3-3-oz\",\"name\":\"Yves Saint Laurent Y Eau De Toilette Spray 3.3 oz\"},{\"@type\":\"ListItem\",\"position\":7,\"url\":\"https://www.perfumeregistry.com/products/christian-dior-sauvage-eau-de-toilette-spray-3-4-oz\",\"name\":\"Christian Dior Sauvage Eau De Toilette Spray 3.4 oz\"}]}</script></section><!-- wave9-authority:end -->","catalogSkuCount":4098,"activeSkuCount":3764,"sampleSkus":["425075","400028","532738","412657","416544","538124","531619"],"guideLinks":[{"route":"/guides/cologne-eau-de-cologne-eau-de-toilette-strength-price-guide","title":"Cologne, Eau de Cologne and EDT: compare labels before strength and price"},{"route":"/guides/cologne-for-men-starter-fresh-woody-spicy-bottle-shortlist","title":"Cologne for men: a starter checklist for fresh, woody and spicy profiles"}],"lang":"en"},"/es/tienda/colonias-para-hombre":{"title":"Colonias para hombre: compara tamaños y concentración","description":"Compara línea, concentración y tamaño. Envío en EE. UU. gratis desde $50; $7.95 por debajo. Devoluciones elegibles sin abrir en 30 días.","block":"<!-- wave9-authority:start --><section data-wave9-authority><h2>Compara fichas antes de elegir</h2><p>4098 fichas del catálogo; 3764 con disponibilidad confirmada. Los tamaños y embalajes cuentan como fichas distintas, no fragancias únicas.</p><table><caption>Ejemplos activos, no una clasificación</caption><thead><tr><th>SKU</th><th>Línea y formato exactos</th><th>Tamaño indicado</th></tr></thead><tbody><tr><td>425075</td><td><a href=\"/es/productos/nautica-voyage-eau-de-toilette-spray-3-4-oz\">Nautica Voyage Eau De Toilette Spray 3.4 oz</a></td><td>3.4 oz</td></tr><tr><td>400028</td><td><a href=\"/es/productos/calvin-klein-obsession-eau-de-toilette-spray-2-5-oz\">Calvin Klein Obsession Eau De Toilette Spray 2.5 oz</a></td><td>2.5 oz</td></tr><tr><td>532738</td><td><a href=\"/es/productos/chanel-egoiste-eau-de-toilette-spray-3-3-oz\">Chanel Egoiste Eau De Toilette Spray 3.3 oz</a></td><td>3.3 oz</td></tr><tr><td>412657</td><td><a href=\"/es/productos/christian-dior-eau-sauvage-eau-de-toilette-spray-3-4-oz\">Christian Dior Eau Sauvage Eau De Toilette Spray 3.4 oz</a></td><td>3.4 oz</td></tr><tr><td>416544</td><td><a href=\"/es/productos/giorgio-armani-acqua-di-gio-eau-de-toilette-spray-3-3-oz\">Giorgio Armani Acqua Di Gio Eau De Toilette Spray 3.3 oz</a></td><td>3.3 oz</td></tr><tr><td>538124</td><td><a href=\"/es/productos/yves-saint-laurent-y-eau-de-toilette-spray-3-3-oz\">Yves Saint Laurent Y Eau De Toilette Spray 3.3 oz</a></td><td>3.3 oz</td></tr><tr><td>531619</td><td><a href=\"/es/productos/christian-dior-sauvage-eau-de-toilette-spray-3-4-oz\">Christian Dior Sauvage Eau De Toilette Spray 3.4 oz</a></td><td>3.4 oz</td></tr></tbody></table><p>Datos: nombres, SKU, tamaños y etiquetas proceden del catálogo. Consejo: confirma la concentración y embalaje exactos antes de pagar. EDT y EDP no garantizan porcentajes ni duración.</p><p>Envío en EE. UU.: $7.95 por debajo de $50 y gratis en pedidos elegibles desde $50. Suma impuestos al coste entregado. Devoluciones elegibles sin abrir en 30 días; no para probar el aroma tras abrir.</p><nav aria-label=\"Categorías y marcas\"><a href=\"/es/tienda/colonias-para-hombre\">Colonias y colonias para hombre</a> · <a href=\"/es/marca/dior\">Dior</a> · <a href=\"/es/marca/chanel\">Chanel</a> · <a href=\"/es/marca/giorgio-armani\">Giorgio Armani</a> · <a href=\"/es/marca/versace\">Versace</a> · <a href=\"/es/marca/yves-saint-laurent\">Yves Saint Laurent</a> · <a href=\"/es/marca/calvin-klein\">Calvin Klein</a> · <a href=\"/es/marca/nautica\">Nautica</a></nav><h3>Guías relacionadas</h3><ul><li><a href=\"/es/guias/colonia-eau-de-cologne-eau-de-toilette-intensidad-precio\">Colonia, Eau de Cologne y EDT: compara etiquetas antes de intensidad y precio</a></li><li><a href=\"/es/guias/colonias-hombre-lista-inicial-frescas-amaderadas-especiadas\">Colonias para hombre: lista inicial fresca, amaderada y especiada</a></li></ul><p><a href=\"/es/descubrir/curated-delivered-under-50\">Comprueba menos de $50 con envío</a> · <a href=\"/es/envios-y-devoluciones\">Envíos y devoluciones</a></p><script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"ItemList\",\"@id\":\"https://www.perfumeregistry.com/es/tienda/colonias-para-hombre#buyer-comparison\",\"name\":\"Ejemplos de fichas para comparar\",\"numberOfItems\":7,\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"url\":\"https://www.perfumeregistry.com/es/productos/nautica-voyage-eau-de-toilette-spray-3-4-oz\",\"name\":\"Nautica Voyage Eau De Toilette Spray 3.4 oz\"},{\"@type\":\"ListItem\",\"position\":2,\"url\":\"https://www.perfumeregistry.com/es/productos/calvin-klein-obsession-eau-de-toilette-spray-2-5-oz\",\"name\":\"Calvin Klein Obsession Eau De Toilette Spray 2.5 oz\"},{\"@type\":\"ListItem\",\"position\":3,\"url\":\"https://www.perfumeregistry.com/es/productos/chanel-egoiste-eau-de-toilette-spray-3-3-oz\",\"name\":\"Chanel Egoiste Eau De Toilette Spray 3.3 oz\"},{\"@type\":\"ListItem\",\"position\":4,\"url\":\"https://www.perfumeregistry.com/es/productos/christian-dior-eau-sauvage-eau-de-toilette-spray-3-4-oz\",\"name\":\"Christian Dior Eau Sauvage Eau De Toilette Spray 3.4 oz\"},{\"@type\":\"ListItem\",\"position\":5,\"url\":\"https://www.perfumeregistry.com/es/productos/giorgio-armani-acqua-di-gio-eau-de-toilette-spray-3-3-oz\",\"name\":\"Giorgio Armani Acqua Di Gio Eau De Toilette Spray 3.3 oz\"},{\"@type\":\"ListItem\",\"position\":6,\"url\":\"https://www.perfumeregistry.com/es/productos/yves-saint-laurent-y-eau-de-toilette-spray-3-3-oz\",\"name\":\"Yves Saint Laurent Y Eau De Toilette Spray 3.3 oz\"},{\"@type\":\"ListItem\",\"position\":7,\"url\":\"https://www.perfumeregistry.com/es/productos/christian-dior-sauvage-eau-de-toilette-spray-3-4-oz\",\"name\":\"Christian Dior Sauvage Eau De Toilette Spray 3.4 oz\"}]}</script></section><!-- wave9-authority:end -->","catalogSkuCount":4098,"activeSkuCount":3764,"sampleSkus":["425075","400028","532738","412657","416544","538124","531619"],"guideLinks":[{"route":"/es/guias/colonia-eau-de-cologne-eau-de-toilette-intensidad-precio","title":"Colonia, Eau de Cologne y EDT: compara etiquetas antes de intensidad y precio"},{"route":"/es/guias/colonias-hombre-lista-inicial-frescas-amaderadas-especiadas","title":"Colonias para hombre: lista inicial fresca, amaderada y especiada"}],"lang":"es"}};
async function withWave9Authority(request,response){
 const url=new URL(request.url),plan=WAVE9_AUTHORITY[url.pathname];
 if(!plan||request.method!=='GET'||url.search||response.status!==200||!response.headers.get('content-type')?.includes('text/html'))return response;
 let inserted=false;return new HTMLRewriter().on('title',{element(e){e.setInnerContent(plan.title);}}).on('meta[name="description"]',{element(e){e.setAttribute('content',plan.description);}}).on('[data-wave9-authority]',{element(e){e.remove();}}).on('main',{element(e){if(inserted)return;inserted=true;e.append(plan.block,{html:true});}}).transform(response);
}
// wave9-authority:end

// Exact approved guide response metadata only. Authored bytes remain pinned.
const historicalDefaultGuides={"/guides/lattafa-yara-scent-profile-and-authenticity-guide":"/guides/lattafa-yara-scent-profile-and-authenticity-guide","/es/guias/guia-lattafa-yara-notas-duracion-y-como-verificar":"/guides/lattafa-yara-scent-profile-and-authenticity-guide","/guides/lancome-la-vie-est-belle-notes-longevity-and-buying-guide":"/guides/lancome-la-vie-est-belle-notes-longevity-and-buying-guide","/es/guias/guia-lancome-la-vie-est-belle-notas-fijacion-y-eleccion":"/guides/lancome-la-vie-est-belle-notes-longevity-and-buying-guide","/guides/billie-eilish-perfumes-scent-profiles-and-season-guide":"/guides/billie-eilish-perfumes-scent-profiles-and-season-guide","/es/guias/guia-perfumes-billie-eilish-perfiles-y-temporada":"/guides/billie-eilish-perfumes-scent-profiles-and-season-guide","/guides/xerjoff-erba-pura-notes-projection-and-authenticity-guide":"/guides/xerjoff-erba-pura-notes-projection-and-authenticity-guide","/es/guias/guia-xerjoff-erba-pura-notas-proyeccion-y-autenticidad":"/guides/xerjoff-erba-pura-notes-projection-and-authenticity-guide","/guides/mfk-baccarat-rouge-540-and-grand-soir-buying-guide":"/guides/mfk-baccarat-rouge-540-and-grand-soir-buying-guide","/es/guias/guia-mfk-baccarat-rouge-540-y-grand-soir-como-elegir":"/guides/mfk-baccarat-rouge-540-and-grand-soir-buying-guide","/guides/ysl-libre-and-ysl-myslf-scent-and-occasion-guide":"/guides/ysl-libre-and-ysl-myslf-scent-and-occasion-guide","/es/guias/guia-ysl-libre-y-ysl-myslf-notas-y-ocasiones":"/guides/ysl-libre-and-ysl-myslf-scent-and-occasion-guide","/guides/prada-paradoxe-and-prada-fragrances-buying-guide":"/guides/prada-paradoxe-and-prada-fragrances-buying-guide","/es/guias/guia-prada-paradoxe-y-fragancias-prada-como-elegir":"/guides/prada-paradoxe-and-prada-fragrances-buying-guide","/guides/bharara-king-and-mandarin-sky-scent-and-performance-guide":"/guides/bharara-king-and-mandarin-sky-scent-and-performance-guide","/es/guias/guia-bharara-king-y-mandarin-sky-notas-y-rendimiento":"/guides/bharara-king-and-mandarin-sky-scent-and-performance-guide","/guides/stronger-with-you-intensely-and-bottle-sizes-guide":"/guides/stronger-with-you-intensely-and-bottle-sizes-guide","/es/guias/guia-stronger-with-you-intensely-y-tamanos-de-botella":"/guides/stronger-with-you-intensely-and-bottle-sizes-guide","/guides/scandal-and-la-bomba-carolina-herrera-notes-and-guide":"/guides/scandal-and-la-bomba-carolina-herrera-notes-and-guide","/es/guias/guia-scandal-y-la-bomba-carolina-herrera-notas-y-uso":"/guides/scandal-and-la-bomba-carolina-herrera-notes-and-guide","/guides/paris-hilton-and-celebrity-perfumes-wear-guide":"/guides/paris-hilton-and-celebrity-perfumes-wear-guide","/es/guias/guia-perfumes-paris-hilton-y-celebridades-uso-y-eleccion":"/guides/paris-hilton-and-celebrity-perfumes-wear-guide","/guides/victoria-secret-bombshell-and-body-mists-guide":"/guides/victoria-secret-bombshell-and-body-mists-guide","/es/guias/guia-victoria-secret-bombshell-y-brumas-como-elegir":"/guides/victoria-secret-bombshell-and-body-mists-guide","/guides/good-girl-carolina-herrera-versions-and-sizes-guide":"/guides/good-girl-carolina-herrera-versions-and-sizes-guide","/es/guias/guia-good-girl-carolina-herrera-ediciones-y-tamanos":"/guides/good-girl-carolina-herrera-versions-and-sizes-guide","/guides/dior-homme-and-miss-dior-notes-and-wear-guide":"/guides/dior-homme-and-miss-dior-notes-and-wear-guide","/es/guias/guia-dior-homme-y-miss-dior-notas-y-ocasiones":"/guides/dior-homme-and-miss-dior-notes-and-wear-guide","/guides/burberry-her-and-burberry-goddess-scent-guide":"/guides/burberry-her-and-burberry-goddess-scent-guide","/es/guias/guia-burberry-her-y-burberry-goddess-notas-y-eleccion":"/guides/burberry-her-and-burberry-goddess-scent-guide","/guides/invictus-and-1-million-night-elixir-wear-guide":"/guides/invictus-and-1-million-night-elixir-wear-guide","/es/guias/guia-invictus-y-1-million-night-elixir-notas-y-uso":"/guides/invictus-and-1-million-night-elixir-wear-guide","/guides/acqua-di-gio-and-armani-code-travel-sizes-guide":"/guides/acqua-di-gio-and-armani-code-travel-sizes-guide","/es/guias/guia-acqua-di-gio-y-armani-code-tamanos-de-viaje":"/guides/acqua-di-gio-and-armani-code-travel-sizes-guide","/guides/jovan-musk-and-classic-musk-scents-guide":"/guides/jovan-musk-and-classic-musk-scents-guide","/es/guias/guia-jovan-musk-y-fragancias-almizcladas-clasicas":"/guides/jovan-musk-and-classic-musk-scents-guide","/guides/elizabeth-taylor-and-vintage-floral-perfumes-guide":"/guides/elizabeth-taylor-and-vintage-floral-perfumes-guide","/es/guias/guia-elizabeth-taylor-y-perfumes-florales-clasicos":"/guides/elizabeth-taylor-and-vintage-floral-perfumes-guide","/guides/kenneth-cole-reaction-and-casual-body-sprays-guide":"/guides/kenneth-cole-reaction-and-casual-body-sprays-guide","/es/guias/guia-kenneth-cole-reaction-y-sprays-casuales":"/guides/kenneth-cole-reaction-and-casual-body-sprays-guide","/guides/cartier-and-hermes-luxury-scent-profiles-guide":"/guides/cartier-and-hermes-luxury-scent-profiles-guide","/es/guias/guia-cartier-y-hermes-perfiles-de-lujo-y-uso":"/guides/cartier-and-hermes-luxury-scent-profiles-guide","/guides/ralph-lauren-and-polo-red-sizes-and-guide":"/guides/ralph-lauren-and-polo-red-sizes-and-guide","/es/guias/guia-ralph-lauren-y-polo-red-tamanos-y-eleccion":"/guides/ralph-lauren-and-polo-red-sizes-and-guide","/guides/gucci-flora-and-gucci-scents-wear-guide":"/guides/gucci-flora-and-gucci-scents-wear-guide","/es/guias/guia-gucci-flora-y-fragancias-gucci-notas-y-uso":"/guides/gucci-flora-and-gucci-scents-wear-guide","/guides/dolce-gabbana-light-blue-and-84-oz-sizes-guide":"/guides/dolce-gabbana-light-blue-and-84-oz-sizes-guide","/es/guias/guia-dolce-gabbana-light-blue-y-grandes-formatos":"/guides/dolce-gabbana-light-blue-and-84-oz-sizes-guide","/guides/spicebomb-night-vision-and-evening-wear-guide":"/guides/spicebomb-night-vision-and-evening-wear-guide","/es/guias/guia-spicebomb-night-vision-y-fragancias-de-noche":"/guides/spicebomb-night-vision-and-evening-wear-guide","/guides/boss-bottled-night-and-hugo-boss-20ml-guide":"/guides/boss-bottled-night-and-hugo-boss-20ml-guide","/es/guias/guia-boss-bottled-night-y-hugo-boss-20ml-guia":"/guides/boss-bottled-night-and-hugo-boss-20ml-guide","/guides/ramz-lattafa-and-qaed-al-fursan-profile-guide":"/guides/ramz-lattafa-and-qaed-al-fursan-profile-guide","/es/guias/guia-ramz-lattafa-y-qaed-al-fursan-notas-y-duracion":"/guides/ramz-lattafa-and-qaed-al-fursan-profile-guide","/guides/game-of-spades-and-niche-inspired-scents-guide":"/guides/game-of-spades-and-niche-inspired-scents-guide","/es/guias/guia-game-of-spades-y-perfiles-inspirados-en-nicho":"/guides/game-of-spades-and-niche-inspired-scents-guide","/guides/ariana-grande-and-sweet-gourmand-perfumes-guide":"/guides/ariana-grande-and-sweet-gourmand-perfumes-guide","/es/guias/guia-ariana-grande-y-perfumes-dulces-gourmand":"/guides/ariana-grande-and-sweet-gourmand-perfumes-guide","/guides/tory-burch-and-coach-love-sizes-and-guide":"/guides/tory-burch-and-coach-love-sizes-and-guide","/es/guias/guia-tory-burch-y-coach-love-notas-y-tamanos":"/guides/tory-burch-and-coach-love-sizes-and-guide","/guides/nautica-blue-and-everyday-fresh-colognes-guide":"/guides/nautica-blue-and-everyday-fresh-colognes-guide","/es/guias/guia-nautica-blue-y-colonias-frescas-diarias":"/guides/nautica-blue-and-everyday-fresh-colognes-guide","/guides/angel-mugler-25ml-and-amber-patchouli-guide":"/guides/angel-mugler-25ml-and-amber-patchouli-guide","/es/guias/guia-angel-mugler-25ml-y-notas-ambar-y-patchouli":"/guides/angel-mugler-25ml-and-amber-patchouli-guide","/guides/night-de-paris-and-affordable-evening-scents-guide":"/guides/night-de-paris-and-affordable-evening-scents-guide","/es/guias/guia-night-de-paris-y-fragancias-accesibles-de-noche":"/guides/night-de-paris-and-affordable-evening-scents-guide"};
const genderBaseWorker = {...historicalContinuityWorker,async fetch(request,env,ctx){const response=await historicalContinuityWorker.fetch(request,env,ctx),target=historicalDefaultGuides[new URL(request.url).pathname];if(!target||request.method!=='GET'||response.status!==200||!/text\/html/i.test(response.headers.get('content-type')||''))return response;return new HTMLRewriter().on('head',{element(el){el.append('<link rel="alternate" hreflang="x-default" href="'+SITE_URL+target+'">',{html:true});}}).transform(response);}};

// Shared gender normalization and factual product specification.
/* Catalog metadata normalization only; never infer from names or scent notes. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ProductGender=factory();})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const aliases={men:'Men',man:'Men',male:'Men',mens:'Men',hombre:'Men',hombres:'Men',women:'Women',woman:'Women',female:'Women',womens:'Women',mujer:'Women',mujeres:'Women',unisex:'Unisex'};
 const clean=value=>String(value??'').normalize('NFKC').trim().toLowerCase();
 function normalize(product){const p=product||{},raw=clean(p.gender),gender=aliases[raw]||null,category={mens:'Men',womens:'Women',unisex:'Unisex'}[clean(p.category)]||null;
  // The explicit unisex category repairs the legacy binary supplier mapping.
  if(category==='Unisex')return 'Unisex';
  if(raw&&!gender)return null;
  if(gender&&category&&gender!==category)return null;
  return gender||category;
 }
 function label(product,es=false){const value=normalize(product);return (es?{Men:'Hombre',Women:'Mujer',Unisex:'Unisex'}:{Men:'Men',Women:'Women',Unisex:'Unisex'})[value]||(es?'No indicado':'Not specified');}
 function text(product,es=false){return(es?'Género: ':'Gender: ')+label(product,es);}
 function item(line,product,es=false){const source=product||{},value=normalize(source),display=text(source,es),strip=s=>String(s||'').replace(/(?:\s*·\s*)?(?:Gender|Género):[^·]*(?=·|$)/gi,'').trim();return {...line,gender:value,genderLabel:label(source,es),type:source.type||line.type||'',variant:[strip(line.variant),display].filter(Boolean).join(' · '),displayName:[strip(line.displayName||line.name),display].filter(Boolean).join(' · ')};}
 return Object.freeze({normalize,label,text,item});
});

export default {...genderBaseWorker,async fetch(request,env,ctx){const response=await genderBaseWorker.fetch(request,env,ctx),url=new URL(request.url),brandMatch=url.pathname.match(/^\/(brand|es\/(?:brand|marca))\/([^/]+)\/?$/),brandSlug=brandMatch&&({'mont-blanc':'montblanc','dolce-and-gabbana':'dolce-gabbana','mfk':'maison-francis-kurkdjian'}[brandMatch[2]]||brandMatch[2]),hub=brandSlug&&BRAND_HUBS[brandSlug];if(hub&&request.method==='GET'&&response.status===200&&/text\/html/i.test(response.headers.get('content-type')||'')){const protectedBrand=brandMatch[1]==='es/brand'&&['valentino','jean-paul-gaultier','byredo','davidoff'].includes(brandMatch[2]),meta=SEO_PRESENTATION.brandMeta(hub.name,brandMatch[1]!=='brand');if(protectedBrand)meta.title=SEO_PRESENTATION.collectionMeta('Fragancias '+hub.name,true).title;return new HTMLRewriter().on('h1',{element(e){if(protectedBrand)e.setInnerContent('Fragancias '+hub.name);}}).on('title',{element(e){e.setInnerContent(meta.title);}}).on('meta[property="og:title"],meta[name="twitter:title"]',{element(e){e.setAttribute('content',meta.title);}}).on('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]',{element(e){e.setAttribute('content',meta.description);}}).transform(response);}const match=url.pathname.match(/^\/(?:products|es\/productos)\/([^/]+)$/);if(!match||request.method!=='GET'||response.status!==200||!/text\/html/i.test(response.headers.get('content-type')||''))return response;const catalog=await getCachedCatalog(env,request),product=catalog&&getCatalogIndexes(catalog).bySlug.get(match[1]);if(!product)return response;const text=globalThis.ProductGender.text(product,url.pathname.startsWith('/es/'));return new HTMLRewriter().on('#pdVerifiedCues',{element(el){el.append('<p data-product-gender data-no-translation data-gender-product-slug="'+escapeHtml(product.slug)+'">'+text+'</p>',{html:true});}}).transform(response);}};
