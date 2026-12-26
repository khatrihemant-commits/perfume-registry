'use strict';
// Serializable, presentation-only helpers shared with the edge. Never change catalog facts.
function createSeoPresentation(data={}){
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
}
function loadData(){
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),root=path.resolve(__dirname,'../..');
 const c={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(fs.readFileSync(require('./catalog-build-config.cjs').configPath(root),'utf8'),c);
 const guides=Object.fromEntries(Object.entries(require('../generate-citation-guides.cjs').load()).map(([slug,g])=>[slug,{...g,...g.cycle71Legacy,...g.cycle74Legacy,...g.cycle75Legacy}])),routes={...require('../spanish-route-map.json')},aliases={montblanc:'mont-blanc','dolce-gabbana':'dolce-and-gabbana',mfk:'maison-francis-kurkdjian'},bySku={};
 // Retired duplicates 301 to their replacement; never emit internal links to them.
 for(const r of require('../data/retired-guide-routes.json')){delete guides[r.slug];delete routes[r.en];}
 for(const d of require('./cycle78-guides.cjs').specs)delete routes['/guides/'+d.slug];
 for(const d of require('./cycle76-guides.cjs').specs)delete routes['/guides/'+d.slug];
 for(const d of require('./cycle75-guides.cjs').specs)delete routes['/guides/'+d.slug];
 for(const d of require('./cycle74-guides.cjs').specs)delete routes['/guides/'+d.slug];
 for(const d of require('../data/cycle73-candidates.json'))delete routes[d.en];
 for(const d of [...require('./cycle68-guides.cjs').definitions,...require('./cycle70-guides.cjs').definitions,...require('./cycle71-guides.cjs').specs])delete routes['/guides/'+d.slug];
 const available=Object.values(guides).filter(g=>!g.editorialWithdrawn&&!g.cycle68Guide&&!g.cycle70Guide&&!g.cycle71Guide&&!g.cycle74NewGuide&&!g.cycle75NewGuide&&!g.cycle76NewGuide&&!g.cycle78NewGuide),manifest=require('../brand-question-guide-manifest.json');
 const link=g=>({href:'/guides/'+g.slug,label:g.title});
 for(const g of available)for(const id of g.featuredSkus||[])(bySku[id]??=[]).push(link(g));
 const brands=Object.entries(c.window.BRAND_HUBS).filter(([slug])=>slug!=='mfk').map(([slug,b])=>({path:'/brand/'+(aliases[slug]||slug),names:(b.matchers||[b.name]).map(n=>n.toLowerCase()),guides:manifest.filter(g=>g.shoppingPath==='/brand/'+(aliases[slug]||slug)).map(g=>guides[g.slug]).filter(g=>g&&!g.editorialWithdrawn).map(link)}));
 const routeContext={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/spanish-routes.js'),'utf8'),routeContext);
 for(const brand of brands)routes[brand.path]=routeContext.window.englishRouteToSpanish(brand.path);
 const dictionary=JSON.parse(fs.readFileSync(path.join(root,'assets/spanish-ui-overrides.json'),'utf8'));
 const collections=require('./catalog-hubs.cjs').hubs(JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8'))).map(h=>({en:h.en,es:h.es,titleEn:h.titleEn,titleEs:h.titleEs,ids:h.items.map(p=>String(p.id))}));for(const h of collections)routes[h.en]=h.es;
 return {collections,brands,bySku,routes,spanishTitles:Object.fromEntries(available.map(g=>['/guides/'+g.slug,dictionary[g.title]||'']))};
}
module.exports={createSeoPresentation,loadData};
