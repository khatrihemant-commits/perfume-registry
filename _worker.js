import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';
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
  const title=budget(name,Math.max(12,60-suffix.length))+suffix;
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
 return {brandMatch,brandCards,brandResources,packaging,merchantProperties,collectionMeta,collectionLinks,collectionNav,breadcrumbNav,budget,compact,metadata,productMeta,identifiers,imageAlt,brandIndex,links,nav};
})({"collections":[{"en":"/discover/concentration-edp","es":"/es/descubrir/concentration-edp","titleEn":"Eau de Parfum fragrances","titleEs":"Fragancias Eau de Parfum","ids":["400042","400050","400057","400148","400268","400279","400280","400300","400303","400315","400542","400567","400577","400673","400678","400680","400691","400810","400868","400881","401097","401098","401101","401118","401248","401280","401557","401559","401592","401629","401722","401731","401735","401789","401913","401986","402113","402120","402121","402165","402171","402219","402323","402425","402428","402488","402579","402582","402646","402852","402984","403004","403005","403027","403029","403030","403059","403060","403105","403158","403170","403190","403258","403260","403264","403340","403341","403464","403486","403539","403555","403557","403719","405020","405021","408313","410440","412561","412573","412575","412675","412684","412692","412745","412777","412997","413009","413027","413032","413053","413084","413087","413094","413172","413307","413535","413723","413909","413912","413923","414014","414040","414099","414250","414254","414270","414313","414386","414389","414394","414418","415705","415706","415815","415820","415830","415831","415912","415913","415928","415959","416023","416025","416105","416106","416107","416347","416421","416425","416491","416492","416493","416498","416527","416769","416887","416893","416901","416924","417066","417067","417072","417121","417134","417373","417377","417512","417551","417559","417593","417617","417686","417687","417695","417696","417891","417907","418020","418060","418072","418260","418263","418264","418276","418277","418315","418454","418527","418618","418622","418657","418700","418867","418877","419227","419625","419884","420246","420247","420248","420425","420446","420723","421423","421436","421756","422015","422040","423249","423305","423307","423340","423438","423463","424002","424006","424326","424686","424687","425088","425389","425485","426438","426441","426510","427238","427777","429134","429141","429219","429230","429839","430652","430706","431115","431264","431530","431645","431897","431914","433196","433340","434377","434471","434507","434618","434691","436593","436594","436595","436596","436778","436967","437738","439915","440210","440564","440570","441211","441815","442266","442449","442621","442707","444146","444278","445539","445540","445544","445894","445951","445969","445970","446012","446216","446461","446848","446858","446888","446927","447157","447164","447222","447540","447541","448782","449179","449696","449817","449977","450193","450237","450548","450566","451335","452321","452409","452512","452835","452938","452942","452954","454249","454402","454431","454557","454564","454653","454661","454695","454758","454794","454855","455661","455979","456086","456091","456104","456128","456172","456259","456619","457389","457588","457620","457719","457817","458072","458341","458560","458682","458822","458938","459095","459226","459344","459414","459611","459965","460217","460237","460247","460358","460420","460534","460845","460865","461179","461338","461401","461531","461619","461624","461696","461728","461755","461982","461991","462032","462035","462475","462563","462622","462725","462798","462833","462851","462997","462998","462999","463004","463008","463402","463495","463666","463772","463783","464022","464023","464100","464187","464213","464382","464407","464427","464429","464476","464775","464802","465003","465168","465179","465186","465246","465248","465268","465289","465300","465308","465424","465438","465608","465878","466046","466379","466456","466520","466616","466653","466789","466931","466964","466971","467065","467077","467174","467210","467211","467223","467384","467660","467671","467804","467838","467917","476294","476549","476602","477612","477730","479200","479625","480643","480764","480828","480961","481091","481565","481570","481571","481572","481619","481658","481883","481884","482259","482464","482466","482569","482654","482714","482776","482908","483129","483151","483163","483166","483168","483174","483320","483324","483344","483563","483632","483688","483741","483743","483744","483745","483817","489374","489575","489685","489689","489830","490259","490526","490619","490691","490739","490759","491086","491304","491305","491357","491373","491461","491644","491712","491902","492056","492106","492152","492291","492296","492382","492386","492478","492530","492551","492886","492891","492928","492972","492977","496869","497179","497214","497391","497399","497728","497824","497882","498101","498163","498259","498263","498291","498598","498603","498677","498688","498693","499006","499012","499198","499399","499437","499522","499761","499975","499990","500008","500017","500108","500123","500179","500317","500345","500366","500367","500415","500570","500577","500596","500691","501013","501041","501093","501302","501338","501383","501386","501451","501613","501622","501639","501669","501799","501886","501924","501936","502060","502099","502151","502242","502340","502509","502623","502643","502657","502758","502782","502824","502836","502837","502838","503155","503196","503298","503362","503380","503439","503459","503460","503467","503475","503519","510552","511038","511045","511259","511671","511682","511839","511951","512062","512345","512348","512531","513028","513121","513122","513583","513590","513759","513838","514059","514141","514200","514204","514233","514251","514280","514304","514313","514350","514668","514670","514671","514827","514856","514857","514870","514903","515022","515093","515318","515330","515337","515379","515383","515387","515643","515724","515778","515828","515860","515863","515868","515870","515952","515954","515960","516090","516094","516230","516278","516498","516606","516676","516679","516682","516683","516684","516686","516687","516692","516732","516734","516779","516780","516781","516782","516783","516856","516888","516908","516917","516954","516994","516995","516996","517038","517063","517091","517100","517103","517115","517122","517302","517436","517530","517580","517636","517659","517713","517749","517751","517752","517776","517791","517822","517890","517936","518008","518123","518147","518165","518167","518168","518171","518198","518215","518221","518227","518249","518250","518257","518258","518260","518261","518262","518263","518266","518267","518268","518269","518271","518276","518305","518307","518308","518346","518369","518406","518408","518412","518531","518594","518606","518613","518618","518631","518711","518712","518713","518715","518761","518784","518796","525600","525962","526096","526215","526216","526217","526429","526671","526690","527499","527969","527970","528653","528668","528693","528948","528953","528971","529201","529581","529582","529590","529898","529910","529920","530003","530106","530195","530197","530215","530519","530524","530529","530747","530750","530752","530757","530988","531015","531039","531040","531084","531085","531147","531181","531456","531590","531592","531612","531643","531650","531700","531753","531766","531771","531772","531776","531791","531952","532550","532566","532708","532813","532892","532900","533072","533086","533095","533100","533148","533157","533192","533211","533217","533219","533242","533270","533275","533276","533281","533282","533306","533311","533336","533343","533360","533382","533430","533441","533448","533471","533475","533525","533531","533551","533568","533574","533575","533577","533620","533733","533740","533747","533763","533765","533782","533799","533827","533835","533840","533899","533900","533959","533968","533970","534047","534128","534130","534151","534165","534193","534222","534272","534286","534289","534314","534346","534400","534401","534402","534404","534447","534453","534457","534460","534462","534466","534467","534469","534479","534557","534588","534592","534597","534618","534645","534684","534688","534689","534696","534727","534770","534771","534774","534785","534789","534791","534795","534903","534927","535018","535023","535051","535064","535075","535080","535123","535138","535142","535162","535170","535221","535228","535275","535276","535301","535323","535364","535381","535429","535434","535451","535494","535587","535615","535617","535681","535722","535801","535834","535839","535848","535849","535875","535881","535882","535909","535949","535988","535994","535996","536014","536022","536028","536029","536030","536034","536036","536038","536040","536041","536073","536077","536081","536105","536140","536150","536167","536173","536215","536216","536218","536222","536247","536250","536252","536273","536277","536278","536279","536310","536375","536411","536417","536466","536467","536468","536469","536470","536490","536494","536496","536509","536515","536516","536523","536526","536552","536555","536578","536581","536679","536711","536717","536757","536759","536775","536800","536902","536903","536905","536906","536908","536909","536913","536914","536915","536918","536954","536955","536985","537009","537012","537018","537019","537020","537036","537059","537069","537140","537166","537174","537175","537196","537218","537220","537405","537409","537411","537500","537519","537546","537547","537548","537553","537563","537593","537623","537640","537645","537646","537649","537650","537651","537657","537680","537792","537795","537798","537808","537810","537835","537867","537869","537880","537891","537893","537904","537940","537943","537968","537977","537993","537994","538023","538035","538125","538126","538127","538128","538129","538130","538134","538148","538152","538153","538155","538156","538160","538180","538243","538244","538257","538258","538259","538265","538266","538279","538280","538281","538282","538283","538300","538305","538306","538309","538310","538313","538314","538316","538317","538329","538350","538373","538380","538396","538446","538448","538455","538456","538459","538461","538488","538507","538512","538563","538566","538578","538579","538584","538633","538634","538638","538655","538656","538734","538751","538770","538855","538862","538887","538905","538910","538918","538985","539142","539149","539163","539171","539172","539173","539174","539175","539220","539233","539242","539251","539254","539314","539338","539385","539391","539404","539435","539443","539454","539459","539463","539587","539594","539599","539632","539641","539642","539729","539756","539762","539791","539830","539848","539882","539912","539918","539929","539930","539931","539972","539973","539983","539984","539985","539987","539989","539995","540004","540060","540112","540113","540114","540116","540117","540118","540119","540120","540122","540123","540124","540125","540126","540129","540130","540131","540132","540133","540135","540136","540149","540150","540165","540168","540171","540185","540283","540285","540291","540292","540313","540316","540333","540354","540448","540467","540507","540512","540532","540567","540572","540577","540667","540672","540692","540731","540745","540767","540773","540782","540784","540787","540789","540790","540801","540825","540828","540834","540838","540935","540972","541040","541041","541042","541045","541049","541118","541120","541124","541125","541213","541214","541216","541220","541225","541233","541251","541272","541273","541277","541279","541280","541285","541287","541290","541291","541292","541312","541314","541317","541353","541362","541363","541373","541376","541377","541417","541484","541570","541571","541572","541573","541577","541579","541586","541589","541673","541676","541683","541684","541750","541753","541755","541756","541757","541762","541800","541807","541818","541819","541822","541823","541824","541825","541831","541839","541841","541849","541856","541857","541860","541861","541905","541906","541907","541918","541919","541957","541993","542000","542002","542004","542005","542006","542014","542018","542042","542060","542076","542130","542132","542136","542137","542139","542151","542157","542159","542160","542161","542163","542164","542165","542166","542167","542171","542186","542190","542227","542234","542242","542243","542245","542291","542298","542347","542351","542354","542380","542409","542417","542425","542444","542449","542453","542458","542462","542484","542500","542501","542502","542503","542504","542506","542508","542509","542510","542512","542513","542515","542525","542537","542538","542539","542540","542614","542655","542662","542707","542813","542820","542908","542919","542988","542998","543003","543049","543060","543073","543127","543128","543130","543170","543173","543192","543223","543244","543308","543314","543321","543337","543338","543339","543349","543350","543351","543352","543354","543427","543429","543430","543438","543439","543441","543445","543449","543450","543460","543461","543464","543465","543468","543473","543480","543482","543526","543554","543563","543569","543584","543591","543631","543632","543635","543637","543640","543645","543646","543648","543649","543650","543651","543653","543654","543656","543657","543659","543660","543661","543664","543666","543667","543668","543672","543674","543676","543677","543678","543679","543680","543681","543682","543685","543686","543702","543703","543709","543710","543711","543712","543715","543716","543733","543739","543745","543783","543798","543838","543844","543876","543941","543970","543981","543982","544044","544046","544047","544092","544102","544109","544115","544168","544200","544218","544230","544232","544233","544238","544353","544651","544798","544847","544878","544887","544999","545045","545065","545108","545121","545126","545131","545150","545170","545171","545173","545188","545195","545196","545217","545221","545229","545230","545309","545318","545319","545327","545331","545332","545334","545340","545344","545350","545359","545367","545383","545420","545434","545440","545441","545442","545450","545497","545499","545500","545509","545523","545547","545549","545552","545554","545557","545570","545644","545662","545682","545695","545780","545796","545855","545880","545889","545893","545894","545896","545898","545900","545901","545921","545922","545925","545927","545937","545976","545999","546003","546005","546006","546009","546010","546011","546032","546033","546035","546045","546092","546127","546129","546130","546133","546140","546141","546142","546143","546144","546145","546147","546148","546152","546156","546160","546165","546182","546230","546233","546239","546248","546256","546258","546277","546282","546326","546331","546340","546341","546342","546343","546346","546347","546348","546350","546352","546363","546372","546397","546442","546444","546455","546468","546478","546486","546489","546492","546493","546500","546503","546559","546573","546582","546585","546595","546602","546613","546619","546745","546746","546758","546759","546760","546767","546771","546848","546877","546878","546890","546951","546952","546962","546963","546964","546977","547054","547115","547128","547132","547147","547161","547178","547179","547230","547245","547272","547283","547289","547293","547294","547320","547322","547340","547344","547405","547426","547438","547439","547441","547449","547478","547513","547518","547531","547537","547552","547556","547561","547571","547583","547584","547587","547590","547591","547595","547596","547600","547602","547603","547606","547611","547612","547632","547651","547657","547659","547680","547758","547760","547762","547769","547774","547784","547787","547789","547795","547814","547833","547841","547859","547868","547875","547883","547884","547893","547933","547934","547936","547941","547953","547955","547960","547973","547988","548003","548008","548025","548034","548048","548060","548079","548136","548142","548151","548154","548167","548168","548171","548173","548176","548179","548181","548229","548271","548286","548287","548323","548351","548390","548427","548438","548454","548459","548461","548468","548472","548473","548530","548545","548574","548579","548617","548626","548631","548632","548636","548700","548708","548716","548718","548729","548780","548786","548850","548890","548893","548898","548899","548906","548908","548909","548910","549008","549035","549111","549116","549167","549177","549180","549182","549192","549215","549238","549249","549276","549279","549363","549387","549391","549393","549394","549395","549557","549576","549767","549772","549923","549926","549940","549949","550120","550126","550134","550145","550152","550220","550225","550230","550231","550245","550321","550339","550342","550347","550357","550364","550365","550372","550384","550386","550387","550424","550426","550432","550433","550444","550445","550450","550451","550455","550456","550457","550458","550459","550460","550463","550465","550469","550484","550485","550504","550506","550509","550510","550511","550513","550514","550517","550518","550519","550520","550521","550526","550527","550528","550529","550530","550531","550533","550534","550540","550541","550547","550557","550558","550559","550561","550563","550571","550572","550574","550576","550579","550582","550584","550590","550591","550592","550600","550637","550639","550650","550666","550669","550670","550677","550678","550682","550686","550693","550698","550707","550708","550749","550774","550811","550812","550814","550815","550816","550817","550818","550819","550840","550917","550920","550974","550991","550992","550993","550994","550996","550997","550999","551002","551003","551004","551005","551006","551007","551010","551038","551071","551090","551096","551107","551142","551154","551224","551272","551283","551284","551316","551332","551341","551347","551363","551365","551366","551374","551375","551376","551380","551389","551391","551396","551416","551420","551421","551422","551428","551430","551433","551441","551442","551443","551444","551449","551459","551460","551464","551469","551470","551471","551475","551481","551482","551483","551484","551498","551500","551501","551502","551509","551514","551515","551519","551542","551646","551662","551665","551675","551676","551730","551755","551812","551830","551831","551832","551835","551836","551837","551863","551866","551872","551887","551904","551928","551964","551971","551973","551974","551975","551976","551981","551982","551983","552010","552078","552107","552119","552120","552125","552131","552134","552145","552390","552393","552396","552400","552403","552413","552417","552420","552421","552424","552426","552434","552460","552467","552481","552484","552571","552572","552584","552592","552593","552710","552711","552777","552845","552860","552863","552912","553033","553064","553083","553119","553158","553179","553180","553187","553190","553198","553199","553201","553204","553251","553261","553294","553307","553331","553332","553391","553433","553446","553449","553467","553490","553492","553493","553494","553500","553502","553521","553522","553566","553663","553683","553720","553753","553763","553780","553808","553810","553891","553917","553930","553932","554033","554069","554087","554088","554089","554117","554119","554184","554205","554225","554245","554247","554248","554268","554295","554296","554297","554303","554311","554312","554325","554326","554327","554329","554330","554331","554332","554334","554337","554342","554344","554345","554351","554352","554353","554360","554361","554379","554381","554431","554543","554551","554568","554570","554571","554573","554574","554575","554576","554582","554660","554669","554728","554767","554786","554793","554796","554797","554801","554802","554803","554804","554805","554806","554807","554810","554811","554812","554814","554815","554827","554828","554829","554830","554837","554838","554839","554840","554841","554842","554843","554844","554845","554846","554849","554851","554853","554854","554865","554880","554893","554925","554950","554952","554954","554955","554956","554957","554958","554959","554960","554975","555000","555011","555017","555042","555043","555049","555061","555067","555074","555102","555127","555243","555244","555245","555246","555248","555270","555288","555292","555295","555385","555390","555436","555444","555454","555478","555528","555613","555691","555700","555760","555784","555786","555787","555788","555789","555790","555791","555793","555794","555795","555796","555798","555836","555839","555906","555914","555919","555921","555922","555923","555924","555925","555926","555927","555945","555946","555951","555953","556007","556074","556116","556148","556182","556199","556225","556226","556227","556228","556230","556231","556232","556234","556235","556237","556244","556247","556248","556249","556250","556358","556374","556375","556376","556377","556384","556426","556434","556561","556582","556587","556594","556598","556601","556622","556623","556671","556676","556703","556705","556717","556722","556742","556761","556762","556841","556862","556867","556884","556885","556935","556985","557064","557097","557156","557173","557225","557254","557262","557390","557397","557436","557440","557456","557457","557486","557489","557491","557496","557532","557533","557563","557584","557590","557609","557642","557670","557671","557673","557679","557680","557683","557685","557686","557687","557688","557689","557690","557691","557692","557693","557694","557695","557696","557706","557755","557759","557782","557790","557796","557797","557814","557817","557848","557855","557856","557857","557880","557892","557897","557902","557910","557933","557978","557980","557981","558017","558036","558040","558052","558055","558096","558170","558191","558298","558306","558313","558315","558326","558350","558371","558408","558420","558452","558496","558611","558621","558624","558625","558669","558674","558675","558682","558702","558707","558714","558718","558768","558769","558771","558777","558778","558781","558783","558784","558789","558847","558861","558879","558897","558899","558931","558956","558962","558989","558993","558997","559027","559047","559066","559068","559071","559073","559089","559095","559116","559120","559124","559134","559135","559163","559167","559176","559190","559192","559248","559270","559280","559289","559293","559295","559296","559299","559313","559329","559333","559373","559388","559411","559412","559420","559428","559460","559468","559477","559480","559525","559570","559571","559572","559585","559586","559612","559614","559616","559620","559637","559638","559640","559645","559647","559648","559649","559650","559651","559652","559657","559658","559677","559703","559705","559709","559716","559725","559738","559750","559753","559762","559806","559807","559813","559885","559886","559891","559933","559934","559935","559936","559982","559991","559994","559995","559997","560023","560025","560041","560042","560096","560200","560201","560204","560205","560206","560228","560303","560304","560307","560320","560323","560326","560365","560428","560433","560508","560550","560563","560581","560586","560587","560588","560589","560592","560599","560610","560611","560612","560621","560643","560667","560688","560737","560740","560753","560754","560755","560756","560767","560768","560769","560788","560804","560828","560829","560830","560832","560833","560834","560848","560863","560870","560871","560872","560877","560878","560891","560893","560894","560895","560896","560899","560964","560980","560986","560987","561024","561025","561033","561041","561042","561043","561044","561046","561049","561071","561099","561100","561101","561103","561114","561117","561127","561133","561139","561140","561175","561194","561204","561205","561207","561210","561220","561224","561273","561274","561281","561282","561285","561286","561303","561318","561319","561331","561338","561339","561341","561342","561343","561344","561345","561347","561348","561349","561350","561351","561352","561353","561355","561356","561358","561359","561361","561362","561364","561365","561366","561367","561377","561399","561434","561435","561441","561477","561524","561562","561582","561583","561618","561621","561622","561624","561667","561668","561671","561687","561699","561703","561713","561730","561734","561746","561749","561750","561752","561755","561764","561765","561766","561767","561781","561785","561786","561787","561789","561793","561811","561821","561847","561849","561851","561855","561873","561875","561876","561880","561881","561900","561919","561925","561926","561932","561964","562031","562032","562077","562081","562112","562129","562152","562167","562170","562172","562185","562191","562192","562198","562210","562223","562260","562261","562264","562266","562271","562272","562281","562283","562284","562285","562287","562289","562290","562296","562341","562342","562343","562353","562355","562361","562362","562368","562369","562373","562374","562376","562380","562383","562384","562385","562389","562421","562422","562423","562424","562438","562439","562444","562464","562465","562466","562467","562468","562469","562473","562495","562501","562521","562553","562569","562586","562590","562607","562632","562651","562691","562692","562693","562700","562703","562705","562711","562712","562717","562723","562742","562743","562747","562754","562774","562788","562803","562804","562813","562832","562836","562837","562848","562849","562851","562852","562876","562886","562894","562895","562896","562897","562898","562899","562911","562942","562943","562959","562976","562984","562990","562992","562994","562996","563047","563048","563069","563075","563090","563093","563094","563096","563106","563131","563183","563184","563188","563190","563201","563233","563244","563245","563279","563304","563307","563361","563368","563389","563393","563412","563425","563429","563430","563433","563434","563436","563438","563439","563440","563476","563489","563510","563515","563518","563519","563520","563521","563522","563523","563524","563525","563527","563528","563529","563530","563531","563532","563533","563535","563536","563581","563605","563618","563619","563622","563646","563655","563679","563680","563681","563684","563685","563687","563688","563700","563767","563780","563782","563797","563798","563800","563801","563803","563805","563806","563807","563809","563811","563812","563813","563816","563817","563818","563819","563820","563823","563824","563825","563829","563832","563833","563835","563836","563837","563838","563840","563843","563845","563851","563871","563884","563888","563909","563915","563916","563939","563941","563952","563955","564002","564017","564026","564027","564032","564033","564034","564035","564036","564038","564090","564094","564106","564128","564134","564145","564148","564149","564150","564152","564154","564155","564188","564189","564190","564218","564221","564226","564228","564230","564236","564253","564258","564260","564263","564266","564267","564268","564277","564282","564288","564292","564298","564300","564305","564308","564318","564319","564320","564321","564322","564326","564327","564330","564331","564337","564356","564358","564359","564360","564361","564362","564364","564368","564369","564370","564372","564374","564375","564376","564377","564379","564380","564381","564382","564385","564389","564406","564407","564408","564409","564410","564411","564422","564424","564425","564427","564428","564437","564442","564444","564447","564448","564457","564494","564504","564519","564520","564521","564537","564561","564587","564594","564624","564625","564626","564634","564636","564638","564642","564648","564649","564650","564651","564652","564655","564671","564673","564677","564678","564679","564680","564681","564682","564683","564696","564714","564716","564719","564721","564722","564726","564729","564732","564733","564734","564735","564736","564740","564742","564743","564744","564746","564747","564748","564749","564750","564751","564753","564754","564755","564756","564757","564759","564760","564761","564762","564763","564764","564765","564766","564769","564779","564780","564786","564790","564797","564806","564826","564829","564841","564842","564843","564844","564845","564850","564854","564855","564856","564857","564858","564859","564860","564861","564862","564863","564864","564865","564866","564867","564868","564869","564870","564871","564872","564873","564874","564875","564876","564877","564878","564880","564881","564895","564900","564902","564903","564904","564905","564906","564914","564915","564918","564932","564934","564936","564937","564938","564939","564941","564942","564950","564959","564960","564961","564962","564963","564964","564966","564969","564970","564974","564975","564976","565000","565006","565007","565008","565010","565011","565012","565014","565015","565016","565018","565019","565020","565022","565023","565024","565032","565038","565039","565040","565041","565042","565043","565064","565069","565070","565071","565072","565095","565098","565116","565119","565121","565122","565123","565125","565128","565129","565130","565131","565132","565135","565136","565142","565143","565144","565145","565147","565169","565175","565177","565179","565180","565181","565187","565188","565189","565190","565197","565208","565216","565217","565220","565222","565227","565242","565258","565273","565278","565279","565280","565281","565288","565299","565305","565310","565311","565317","565337","565339","565341","565342","565343","565346","565347","565353","565355","565356","565369","565370","565371","565373","565375","565376","565381","565382","565393","565394","565395","565396","565397","565398","565403","565404","565405","565407","565412","565413","565414","565415","565417","565421","565424","565431","565433","565434","565436","565437","565438","565445","565448","565453","565454","565457","565459","565460","565462","565463","565464","565466","565468","565469","565470","565473","565474","565476","565477","565480","565481","565482","565485","565486","565488","565494","565499","565504","565505","565508","565512","565516","565520","565546","565547","565548","565552","565557","565564","565565","565567","565569","565570","565579","565590","565591","565592","565612","565615","565622","565624","565625","565626","565627","565632","565633","565634","565636","565694","565695","565696","565697","565698","565699","565710","565711","565712","565713","565714","565715","565716","565717","565722","565724","565725","565726","565727","565728","565729","565731","565732","565733","565734","565737","565738","565750","565751","565752","565753","565755","565756","565757","565758","565759","565760","565761","565762","565763","565764","565765","565766","565767","565772","565773","565778","565780","565781","565782","565783","565786","565797","565798","565803","565804","565813","565815","565818","565832","565835","565836","565837","565838","565839","565840","565855","565870","565877","565878","565879","565880","565883","565885","565886","565887","565888","565889","565890","565891","565892","565893","565894","565896","565897","565898","565899","565900","565904","565924","565925","565926","565927","565928","565932","565933","565934","565935","565940","565943","565944","565963","565965","565971","565973","565974","565979","565980","565983","565991","565992","565998","566003","566007","566008","566010","566011","566013","566014","566015","566017","566018","566029","566031","566033","566035","566045","566063","566091","566092","566093","566095","566100","566102","566103","566110","566130","566138","566139","566140","566143","566146","566149","566163","566164","566166","566179","566200","566203","566204","566209","566215","566218","566219","566220","566222","566223","566224","566228","566230","566231","566232","566233","566234","566235","566236","566238","566239","566240","566244","566248","566251","566252","566255","566256","566264","566265","566280","566282","566285","566290","566292","566294","566295","566296","566297","566298","566299","566301","566302","566303","566309","566313","566315","566316","566317","566319","566320","566321","566322","566323","566324","566325","566327","566328","566329","566330","566331","566332","566333","566334","566335","566336","566337","566338","566339","566340","566342","566344","566346","566348","566350","566351","566352","566353","566354","566355","566357","566358","566359","566360","566362","566363","566364","566365","566367","566368","566375","566376","566379","566383","566384","566385","566386","566387","566388","566389","566390","566391","566396","566397","566399","566400","566401","566402","566403","566404","566405","566409","566410","566411","566412","566413","566414","566415","566417","566418","566419","566421","566422","566424","566427","566429","566431","566432","566433","566437","566439","566443","566444","566445","566446","566447","566448","566449","566450","566451","566452","566453","566454","566455","566456","566464","566465","566466","566468","566471","566473","566477","566478","566480","566482","566484","566485","566488","566491","566492","566493","566503","566505","566508","566517","566518","566522","566523","566524","566525","566526","566527","566530","566531","566532","566533","566534","566535","566536","566537","566538","566539","566540","566541","566542","566543","566544","566545","566546","566547","566550","566551","566552","566553","566555","566557","566558","566559","566560","566564","566565","566570","566572","566573","566577","566582","566584","566601","566602","566603","566616","566620","566622","566624","566625","566630","566632","566645","566646","566650","566662","566668","566669","566674","566677","566678","566682","566683","566684","566685","566699","566705","566714","566740","566742","566759","566760","566761","566762","566768","566777","566793","566794","566796","566821","566854","566871","566874","566876","566877","566878","566884","566885","566886","566888","566891","566896","566898","566904","566905","566906","566909","566910","566911","566912","566913","566914","566917","566918","566952","566964","566966","566970","566981","566983","566984","566994","566995","567010","567011","567013","567017","567055","567062","567064","567066","567067","567072","567073","567074","567075","567076","567077","567078","567079","567081","567084","567085","567086","567088","567089","567090","567094","567096","567097","567098","567099","567100","567102","567103","567105","567106","567108","567117","567118","567121","567124","567125","567126","567127","567137","567141","567149","567152","567156","567158","567160","567163","567165","567174","567177","567186","567192","567194","567196","567197","567198","567199","567208","567211","567215","567217","567221","567222","567223","567228","567229","567230","567231","567232","567233","567234","567237","567241","567242","567243","567244","567245","567247","567268","567273","567277","567284","567287","567289","567290","567291","567292","567294","567295","567299","567301","567304","567306","567307","567308","567323","567324","567326","567331","567332","567333","567339","567340","567341","567343","567352","567353","567366","567368","567369","567375","567384","567385","567399","567422","567426","567432","567452","567469","567475","567478","567479","567480","567481","567482","567483","567485","567486","567487","567488","567492","567493","567494","567495","567501","567503","567504","567520","567540","567569","567581","567594","567595","567596","567598","567599","567603","567604","567607","567619","567625","567631","567632","567633","567634","567635","567647","567648","567650","567656","567667","567669","567670","567671","567691","567699","567700","567703","567705","567706","567707","567708","567712","567713","567714","567715","567717","567718","567719","567721","567722","567724","567728","567729","567731","567744","567747","567782","567791","567808","567809","567810","567811","567812","567813","567814","567815","567816","567819","567822","567825","567829","567830","567831","567833","567837","567838","567842","567845","567847","567858","567870","567871","567872","567873","567874","567875","567883","567884","567892","567898","567899","567900","567959","567961","567962","567966","567967","567982","567984","567986","567996","568021","568022","568023","568030","568041","568043","568052","568063","568064","568065","568067","568084","568093","568094","568096","568108","568120","568124","568125","568127","568138","568146","568150","568151","568152","568157","568158","568159","568161","568166","568169","568172","568173","568174","568175","568178","568179","568180","568181","568182","568183","568185","568186","568187","568188","568189","568190","568191","568192","568194","568195","568196","568197","568199","568200","568201","568202","568203","568204","568205","568206","568217","568221","568226","568227","568228","568229","568230","568233","568235","568255","568266","568273","568274","568275","568276","568285","568288","568290","568292","568294","568296","568297","568305","568308","568309","568315","568316","568317","568318","568319","568320","568321","568322","568323","568324","568325","568326","568327","568328","568331","568332","568335","568337","568338","568339","568340","568357","568358","568371","568381","568383","568384","568385","568386","568388","568390","568391","568392","568393","568394","568397","568398","568399","568400","568401","568403","568408","568418","568428","568433","568434","568442","568443","568444","568446","568451","568452","568453","568454","568455","568456","568461","568466","568476","568487","568496","568501","568502","568504","568506","568508","568526","568530","568531","568533","568541","568542","568543","568551","568552","568553","568554","568556","568557","568559","568561","568563","568568","568570","568577","568578","568579","568580","568584","568587","568588","568590","568592","568593","568596","568599","568600","568601","568602","568608","568609","568610","568611","568612","568613","568614","568615","568616","568626","568631","568632","568637","568644","568646","568649","568652","568654","568657","568660","568661","568662","568663","568701","568702","568703","568704","568705","568706","568716","568717","568725","568726","568727","568734","568738","568741","568742","568744","568745","568746","568748","568751","568752","568753","568755","568756","568757","568758","568759","568760","568762","568763","568764","568765","568766","568786","568789","568793","568801","568802","568803","568804","568805","568807","568808","568810","568811","568816","568818","568819","568821","568822","568823","568824","568826","568828","568829","568839","568840","568841","568842","568843","568844","568845","568846","568847","568848","568849","568850","568851","568852","568865","568866","568867","568884","568885","568886","568888","568890","568892","568893","568894","568895","568896","568897","568899","568901","568902","568903","568904","568905","568906","568907","568908","568909","568910","568912","568913","568914","568915","568917","568918","568919","568920","568921","568922","568923","568926","568927","568934","568935","568936","568937","568938","568939","568940","568941","568942","568943","568946","568947","568948","568949","568956","569004","569005","569017","569051","569052","569055","569056","569059","569060","569061","569064","569067","569068","569069","569071","569072","569073","569074","569075","569076","569077","569078","569079","569080","569082","569093","569095","569096","569097","569103","569105","569107","569111","569115","569116","569117","569121","569122","569123","569124","569127","569128","569130","569131","569134","569145","569153","569157","569158","569159","569184","569202","569215","569217","569218","569219","569220","569221","569222","569223","569224","569225","569226","569227","569230","569231","569232","569233","569235","569236","569237","569238","569239","569240","569241","569242","569244","569245","569246","569248","569249","569251","569252","569253","569254","569255","569256","569257","569258","569259","569260","569261","569262","569263","569264","569265","569266","569267","569268","569269","569270","569271","569272","569273","569274","569275","569276","569277","569278","569279","569280","569281","569285","569302","569303","569304","569305","569306","569308","569313","569324","569325","569345","569346","569347","569349","569374","569377","569380","569381","569382","569383","569384","569390","569402","569404","569416","569417","569436","569441","569442","569443","569444","569445","569446","569447","569448","569449","569455","569456","569458","569459","569460","569464","569465","569466","569467","569468","569469","569470","569471","569472","569473","569474","569475","569476","569477","569478","569486","569487","569488","569489","569491","569493","569496","569498","569499","569500","569501","569502","569503","569504","569505","569506","569507","569508","569509","569510","569511","569512","569513","569514","569515","569516","569518","569519","569521","569522","569523","569524","569525","569526","569527","569528","569529","569530","569532","569533","569534","569535","569536","569537","569538","569539","569540","569541","569542","569543","569544","569545","569547","569548","569549","569551","569552","569553","569554","569555","569556","569558","569559","569560","569563","569566","569567","569570","569571","569572","569583","569586","569587","569589","569594","569595","569599","569600","569607","569608","569609","569610","569611","569612","569613","569615","569623","569625","569629","569630","569631","569638","569641","569643","569644","569649","569652","569684","569686","569687","569690","569701","569704","569706","569715","569718","569731","569734","569747","569750","569755","569758","569759","569763","569771","569772","569773","569774","569794","569795","569796","569797","569798","569799","569800","569801","569802","569803","569806","569807","569809","569810","569811","569812","569814","569818","569819","569822","569824","569825","569826","569827","569828","569830","569833","569834","569835","569836","569837","569838","569839","569840","569841","569842","569843","569844","569845","569846","569847","569848","569849","569850","569851","569853","569854","569855","569857","569860","569865","569866","569867","569868","569870","569871","569873","569875","569876","569877","569878","569879","569881","569882","569883","569884","569885","569886","569887","569890","569891","569892","569894","569895","569896","569897","569898","569900","569903","569904","569905","569906","569907","569908","569909","569910","569912","569913","569914","569917","569918","569919","569920","569921","569923","569927","569928","569929","569935","569939","569940","569941","569942","569946","569947","569948","569949","569952","569954","569957","569958","569964","569965","569966","569967","569968","569969","569970","569971","569972","569973","569974","569975","569976","569978","569979","569980","569981","569983","569984","569985","569986","569988","569989","569990","569991","569992","569993","569994","569995","569996","569997","569998","569999","570000","570001","570002","570004","570005","570007","570008","570009","570011","570012","570013","570014","570015","570016","570017","570018","570019","570020","570021","570022","570023","570024","570025","570026","570027","570029","570030","570031","570032","570035","570037","570038","570040","570058","570059","570061","570063","570064","570065","570066","570069","570072","570080","570081","570090","570092","570093","570094","570095","570097","570098","570101","570102","570103","570158","570165","570169","570170","570171","570172","570173","570175","570178","570179","570180","570182","570183","570184","570186","570188","570189","570190","570191","570195","570197","570199","570201","570202","570204","570207","570209","570212","570213","570218","570219","570222","570223","570225","570226","570228","570229","570230","570231","570232","570233","570235","570236","570237","570238","570239","570240","570249","570253","570254","570259","570260","570261","570267","570268","570275","570278","570281","570288","570290","570294","570297","570298","570299","570301","570312","570335","570338","570342","570347","570348","570350","570351","570352","570360","570385","570393","570413","570414","570415","570418","570419","570420","570423","570431","570434","570435","570436","570447","570456","570458","570459","570460","570481","570482","570494","570505","570506","570507","570508","570509","570520","570537","570540","570541","570543","570544","570551","570555","570559","570561","570564","570565","570566","570567","570568","570572","570573","570581","570592","570633","570634","570635","570636","570637","570664","570668","570669","570671","570673","570680","570681","570682","570683","570685","570686","570689","570690","570692","570703","570708","570716","570726","570727","570728","570734","570735","570736","570737","570738","570748","570749","570751","570752","570756","570757","570758","570762","570763","570764","570765","570766","570767","570768","570769","570770","570771","570772","570773","570774","570778","570779","570789","570799","570801","570802","570803","570814","570820","570821","570826","570831","570882","570893","570895","570904","570906","570913","570916","570918","570919","570921","570925","570926","570929","570933","570935","570938","570939","570940","570941","570943","570945","570947","570948","570949","570950","570951","570952","570953","570954","570955","570956","570957","570958","570959","570960","570961","570962","570963","570964","570965","570966","570967","570968","570969","570970","570971","570972","570973","570976","570977","570981","570982","570984","570987","570990","570995","570996","570997","570998","571000","571001","571002","571003","571004","571005","571006","571007","571008","571009","571011","571012","571013","571014","571019","571020","571021","571022","571024","571025","571027","571034","571035","571037","571039","571040","571041","571042","571044","571045","571046","571047","571049","571050","571052","571053","571054","571055","571056","571057","571063","571064","571066","571067","571075","571076","571079","571086","571098","571099","571100","571103","571105","571106","571116","571117","571118","571154","571155","571158","571159","571160","571166","571176","571189","571190","571193","571194","571195","571196","571198","571202","571206","571210","571240","571241","571242","571270","571271","571272","571273","571279","571280","571281","571282","571283","571284","571285","571287","571289","571290","571292","571294","571295","571296","571297","571299","571300","571301","571305","571307","571308","571309","571311","571312","571315","571316","571317","571318","571319","571320","571321","571322","571323","571325","571326","571327","571332","571358","571365","571366","571369","571370","571374","571375","571376","571377","571382","571411","571413","571420","571426","571427","571428","571429","571430","571431","571432","571433","571435","571443","571446","571448","571453","571455","571457","571458","571461","571463","571481","571488","571497","571503","571523","571530","571541","571543","571548","571552","571553","571554","571555","571568","571572","571600","571602","571604","571617","571619","571634","571637","571646","571647","571684","571688","571689","571692","571698","571699","571700","571701","571709","571716","571733","571738","571740","571745","571746","571749","571750","571751","571752","571753","571764","571766","571768","571769","571770","571776","571793","571794","571795","571798","571800","571803","571810","571811","571812","571813","571814","571815","571816","571833","571835","571838","571842","571843","571845","571846","571847","571848","571849","571850","571851","571853","571854","571855","571856","571859","571861","571862","571863","571864","571865","571866","571876","571878","571879","571882","571883","571885","571892","571895","571898","571899","571911","571926","571950","571951","571957","571958","571959","571961","571990","571991","571992","572003","572046","572056","572058","572061","572078","572079","572085","572086","572087","572100","572125","572128","572129","572131","572146","572147","572150","572151","572156","572157","572158","572165","572168","572170","572171","572176","572177","572180","572187","572191","572193","572218","572219","572220","572225","572226","572228","572243","572253","572258","572261","572270","572271","572277","572280","572296","572299","572304","572323","572324","572325","572326","572338","572343","572347","572355","572356","572365","572366","572368","572381","572386","572387","572394","572395","572396","572397","572398","572399","572424","572425","572458","572459","572462","572463","572464","572465","572466","572471","572483","572484","572485","572486","572488","572489","572490","572491","572504","572505","572514","572519","572533","572535","572590","572616","572620","572621","572639","572666","572671","572672","572673","572675","572682","572683","572690","572691","572698","572704","572707","572708","572717","572731","572795","572829","572830","572832","572833","572836","572856","572857","572858","572859","572860","572862","572864","572867","572869","572870","572871","572872","572883","572884","572886","572889","572890","572892","572894","572900","572901","572902","572905","572908","572913","572919","572920","572924","572926","572932","572933","572934","572935","572936","572938","572939","572941","572947","572949","572951","572956","572959","572960","572961","572963","572969","572970","572971","572976","572983","572986","572989","572992","573000","573021","573022","573023","573027","573028","573029","573034","573035","573038","573039","573044","573046","573049","573056","573057","573062","573070","573074","573081","573082","573083","573084","573085","573087","573088","573091","573092","573097","573098","573102","573105","573107","573111","573119","573120","573124","573126","573128","573131","573132","573133","573244","573249","573250","573251","573255","573260","573261","573264","573271","573279","573288","573297","573300","573303","573304","573305","573306","573308","573309","573311","573317","573318","573323","573325","573330","573333","573334","573342","573343","573346","573347","573348","573349","573350","573351","573352","573354","573356","573357","573358","573360","573367","573369","573379","573382","573385","573387","573388","573389","573390","573391","573392","573393","573394","573395","573397","573398","573399","573400","573402","573403","573406","573407","573408","573410","573412","573420","573423","573426","573427","573428","573429","573430","573432","573433","573438","573439","573441","573442","573443","573444","573445","573447","573448","573450","573459","573464","573466","573477","573478","573484","573487","573490","573491","573492","573493","573494","573496","573498","573501","573502","573503","573504","573511","573514","573517","573518","573519","573520","573522","573523","573525","573526","573527","573532","573534","573536","573537","573541","573543","573545","573549","573554","573555","573561","573563","573565","573566","573567","573568","573569","573570","573577","573578","573579","573580","573581","573596","573598","573599","573600","573601","573603","573604","573609","573610","573611","573613","573616","573617","573618","573619","573620","573623","573627","573628","573629","573630","573631","573632","573636","573638","573639","573646","573649","573650","573659","573660","573663","573664","573665","573666","573667","573668","573669","573670","573671","573672","573675","573676","573677","573678","573679","573681","573682","573683","573684","573685","573686","573688","573689","573690","573691","573692","573693","573694","573695","573696","573698","573699","573701","573703","573704","573705","573706","573707","573708","573709","573710","573711","573712","573713","573714","573715","573716","573717","573721","573722","573729","573730","573731","573734","573736","573739","573741","573750","573753","573754","573758","573761","573762","573768","573771","573773","573775","573781","573790","573791","573792","573793","573795","573796","573798","573800","573801","573803","573804","573805","573807","573808","573814","573815","573816","573817","573819","573820","573824","573829","573830","573832","573833","573835","573836","573839","573842","573843","573844","573845","573852","573857","573862","573863","573867","573872","573873","573874","573875","573876","573877","573878","573879","573881","573882","573883","573885","573887","573888","573896","573897","573899","573900","573902","573911","573912","573913","573914","573916","573917","573918","573919","573920","573921","573922","573923","573924","573925","573926","573927","573928","573929","573930","573931","573937","573943","573944","573945","573946","573947","573950","573953","573955","573956","573961","573962","573963","573965","573967","573968","573970","573971","573972","573973","573974","573975","573976","573977","573979","573980","573981","573982","573983","573984","573985","573986","573987","573988","573989","573990","573991","573992","573993","573994","573996","573997","573998","573999","574001","574002","574003","574004","574006","574008","574009","574010","574015","574016","574018","574019","574021","574023","574025","574026","574027","574029","574030","574031","574032","574033","574034","574035","574039","574040","574044","574045","574046","574047","574048","574049","574050","574052","574056","574057","574058","574059","574060","574061","574062","574064","574065","574066","574068","574069","574070","574072","574073","574074","574075","574076","574077","574078","574079","574080","574081","574082","574083","574084","574085","574086","574089","574090","574091","574092","574093","574094","574095","574096","574097","574098","574100","574101","574102","574104","574111","574113","574114","574115","574116","574117","574118","574119","574120","574121","574122","574123","574124","574125","574127","574128","574129","574130","574131","574132","574137","574138","574140","574142","574143","574144","574145","574146","574147","574149","574150","574151","574153","574154","574155","574156","574158","574160","574161","574162","574163","574164","574165","574166","574167","574168","574169","574171","574173","574174","574175","574178","574185","574186","574194","574195","574196","574198","574203","574205","574209","574213","574216","574219","574220","574221","574222","574223","574225","574226","574227","574229","574230","574231","574233","574234","574235","574238","574240","574241","574242","574246","574247","574248","574249","574251","574252","574254","574255","574256","574258","574262","574264","574266","574267","574268","574273","574278","574280","574281","574282","574283","574285","574291","574292","574297","574298","574300","574306","574307","574308","574310","574311","574313","574314","574315","574317","574319","574321","574322","574324","574325","574329","574331","574334","574335","574336","574338","574349","574350","574352","574356","574360","574362","574363","574364","574366","574369","574370","574373","574374","574375","574377","574378","574379","574383","574384","574386","574387","574388","574393","574399","574403","574405","574406","574413","574414","574415","574416","574418","574419","574422","574424","574425","574428","574430","574431","574434","574437","574438","574439","574440","574442","574443","574445","574446","574447","574448","574449","574450","574451","574452","574453","574454","574457","574458","574466","574468","574469","574473","574479","574481","574483","574484","574489","574491","574492","574493","574494","574495","574496","574497","574501","574505","574508","574512","574513","574514","574515","574516","574517","574519","574520","574525","574526","574527","574528","574531","574548","574552","574553","574554","574576","574577","574584","574586","574592","574601","574613","574615","574626","574630","574633","574635","574639","574641","574643","574647","574649","574651","574658","574664","574665","574666","574667","574669","574670","574672","574680","574682","574683","574685","574686","574704","574706","574708","574709","574718","574731","574732","574738","574739","574741","574742","574747","574748","574751","574760","574761","574774","574804","574805","574806","574807","574808","574809","574810","574812","574813","574814","574815","574816","574817","574818","574819","574821","574822","574823","574824","574826","574831","574832","574834","574835","574836","574837","574838","574841"]},{"en":"/discover/concentration-edt","es":"/es/descubrir/concentration-edt","titleEn":"Eau de Toilette fragrances","titleEs":"Fragancias Eau de Toilette","ids":["400012","400016","400028","400037","400038","400068","400105","400169","400184","400197","400202","400209","400216","400231","400253","400256","400265","400269","400288","400327","400338","400359","400373","400385","400389","400390","400396","400398","400401","400471","400475","400482","400489","400490","400494","400500","400506","400509","400511","400517","400520","400528","400537","400595","400601","400620","400650","400683","400700","400707","400725","400749","400781","400793","400828","400867","400896","400909","400915","400917","400975","400981","400988","400999","401017","401019","401043","401058","401073","401083","401216","401237","401264","401278","401445","401457","401470","401605","401615","401692","401792","401805","401812","401822","401829","401918","401922","401979","402022","402023","402027","402038","402040","402048","402054","402059","402060","402074","402077","402086","402092","402096","402102","402135","402139","402144","402159","402218","402243","402254","402274","402316","402366","402393","402402","402403","402419","402420","402424","402474","402476","402602","402612","402625","402660","402685","402698","402724","402820","402880","402915","402940","402941","402956","402972","402982","402983","402995","402998","403001","403067","403089","403107","403255","403257","403261","403262","403279","403284","403323","403334","403335","403345","403346","403350","403353","403399","403400","403456","403457","403458","403515","403520","403535","403546","403547","403548","403554","403556","403574","403604","403606","403674","403703","403706","403721","403730","403735","403738","403740","404773","410436","411197","411205","411210","411518","412376","412385","412386","412389","412430","412431","412449","412558","412559","412560","412564","412565","412584","412652","412654","412657","412669","412682","412683","412691","412776","412859","412949","412958","412967","412995","413018","413058","413064","413073","413158","413173","413186","413188","413203","413205","413209","413228","413247","413294","413308","413339","413343","413358","413493","413513","413515","413550","413595","413597","413602","413618","413622","413645","413736","413748","413785","413811","413813","413816","413927","413960","413979","413990","413991","413998","414002","414008","414009","414020","414034","414055","414057","414079","414082","414083","414089","414090","414095","414123","414141","414204","414249","414255","414339","414350","414353","414367","414373","414471","414479","414481","414572","414583","414587","414588","414597","414602","414604","414610","414615","415740","415794","415795","415796","415814","415819","415833","415834","415841","415842","415845","415846","415860","415861","415909","415910","415917","416013","416207","416365","416381","416384","416394","416410","416537","416544","416545","416555","416677","416679","416693","416731","416732","416739","416749","416919","416928","416933","416952","416990","417014","417046","417208","417211","417236","417252","417257","417328","417352","417381","417456","417516","417542","417544","417578","417581","417582","417584","417599","417603","417614","417648","417670","417681","417682","417685","417691","417692","417709","417744","417804","417833","417848","417884","417887","417888","418010","418030","418041","418046","418085","418090","418165","418167","418170","418177","418217","418220","418223","418296","418303","418312","418313","418364","418590","418596","418597","418606","418636","418639","418640","418648","418742","418895","418901","418905","418906","418968","418971","419388","419554","419560","419616","419861","420013","420035","420200","420203","420250","420266","420267","420457","420574","420674","420688","420720","421416","421591","421595","421596","421623","422047","422664","423092","423245","423256","423278","423284","423285","423317","423327","423335","423527","424011","424578","424727","424728","424735","424753","424987","425072","425075","425079","425082","425154","425161","425172","425358","425391","425842","425850","425860","426319","426320","426334","426353","426356","426357","426358","426448","426449","426646","427025","427029","427031","427251","428870","428965","428971","429247","429252","429492","429671","429836","430640","430646","430655","431181","431244","432677","432808","433214","433215","434321","434478","434506","434562","434582","435221","435234","435261","435355","435444","435832","435833","436040","436042","436177","436192","436517","436525","436979","438866","439232","439309","439623","439640","439693","439696","440158","440209","440252","440253","440427","440571","440873","440877","441015","441017","441018","441083","441255","441284","441525","441617","441774","441785","441820","442450","442641","442824","443320","443327","444015","444527","444825","445526","445533","445535","445542","445550","445893","445907","445918","445925","445929","445931","445940","445964","445968","445971","445986","445987","445989","445993","445997","446002","446003","446006","446009","446010","446041","446042","446167","446172","446195","446203","446225","446226","446248","446339","446362","446563","446566","446570","446644","446694","446747","446755","446759","446826","446833","446863","446866","447094","447120","447235","447457","447463","447532","447542","447547","447583","447606","448577","448677","448734","448763","448765","448767","448769","448821","448832","449134","449170","449183","449265","449364","449618","449680","449697","449963","449978","450272","450273","450293","450557","450934","451319","451870","452320","452610","452641","452719","452860","452914","453050","453437","453466","453483","454161","454244","454421","454563","454879","454936","455224","455225","455311","455314","455320","455322","455439","455700","455960","456182","456436","456437","456592","456639","456643","456662","456675","456723","457140","457141","457231","457263","457343","457346","457404","457564","457587","457642","457722","457794","457900","458073","458074","458157","458333","458411","458768","459163","459337","459461","459484","459599","459823","459945","460047","460141","460164","460218","460226","460232","460272","460297","460446","460476","460496","460682","460836","460889","460919","460929","461143","461203","461312","461337","461347","461369","461458","461621","461697","461729","461777","461779","461908","461973","462020","462023","462036","462043","462061","462146","462207","462264","462271","462484","462490","462497","462633","462634","462694","462722","462723","462774","462816","463000","463002","463003","463006","463007","463009","463045","463191","463256","463287","463389","463410","463448","463452","463778","463779","463780","463782","463917","464083","464185","464289","464314","464383","464531","464563","464587","464726","464923","464978","465006","465009","465097","465249","465493","465649","465703","465705","465808","466052","466081","466275","466404","466413","466724","466809","466902","467066","467088","467288","467324","467393","467417","467425","467432","467500","467629","467646","467647","467684","467709","467737","467746","467830","467891","476505","476566","476597","476775","478912","478913","478952","479587","479827","480108","480226","480227","480235","480269","480451","480943","480960","481166","481272","481457","481458","481459","481460","481522","481566","481569","481699","481863","481887","482209","482313","482382","482456","482478","482508","482570","482609","482707","482794","482889","482893","482907","482920","483115","483152","483177","483213","483300","483312","483328","483391","483403","483485","483494","483580","483773","483778","483781","483825","483847","489229","489293","489383","489386","489403","489514","489518","489520","489643","489688","489848","489858","490509","490623","490690","490722","490740","490918","490922","490928","490982","491085","491171","491422","491455","491503","491718","491752","491872","491936","492049","492054","492064","492155","492170","492273","492311","492357","492358","492371","492378","492395","492572","492598","492635","492651","492652","492689","492766","492775","492778","492780","492781","492793","492908","492925","496689","496747","496795","496808","496836","496838","496839","496840","496847","496960","497093","497202","497216","497223","497587","497589","497590","497722","497763","498013","498150","498153","498200","498255","498257","498262","498271","498337","498355","498367","498481","498482","498543","498568","498570","498578","498632","498680","498682","498683","498705","498710","498862","498913","499105","499106","499159","499312","499398","499493","499586","499601","499628","499630","499657","499658","499672","499773","499953","500071","500240","500343","500449","500529","500571","500574","500589","500627","500708","500797","500819","500936","500989","501098","501118","501128","501153","501189","501341","501367","501377","501406","501408","501426","501432","501445","501446","501447","501491","501492","501501","501504","501542","501567","501593","501605","501628","501650","501700","501723","501947","502025","502083","502157","502339","502421","502492","502564","502592","502609","502620","502621","502625","502627","502628","502629","502689","502747","502748","502749","502772","503053","503060","503207","503225","503443","503468","503474","503517","503524","510789","511007","511016","511034","511043","511291","511668","511673","511690","511753","511837","512063","513030","513031","513119","513263","513451","513459","513832","514054","514067","514274","514281","514315","514602","514614","514672","514901","515003","515166","515181","515191","515193","515196","515328","515341","515362","515546","515632","515646","515647","515710","515784","515867","515871","515879","515943","515967","516066","516068","516071","516089","516093","516194","516195","516219","516277","516280","516511","516594","516663","516702","516851","516880","516910","516921","516945","516989","516990","517004","517054","517238","517348","517363","517425","517604","517620","517624","517633","517634","517640","517705","517865","517889","517938","517976","518146","518162","518187","518188","518189","518245","518299","518539","518540","518563","518564","518626","518671","518802","524543","524828","524922","524923","526050","526574","526648","526681","527466","527504","528997","529200","529588","529893","529911","530196","530199","530456","530538","530993","531008","531033","531152","531180","531599","531619","531690","531764","531819","531828","531841","531842","531871","532848","532858","532865","532873","532884","532939","533041","533066","533081","533120","533147","533155","533156","533218","533271","533289","533304","533324","533327","533334","533344","533396","533416","533432","533442","533459","533483","533540","533640","533642","533681","533690","533719","533784","533833","533925","533942","533960","533990","534113","534122","534152","534156","534162","534163","534191","534290","534301","534303","534325","534341","534350","534355","534356","534357","534486","534520","534530","534531","534567","534731","534752","534783","534787","534803","534885","534921","534934","534939","534975","534976","535022","535052","535059","535117","535137","535169","535248","535300","535302","535358","535359","535385","535402","535404","535414","535415","535417","535431","535448","535579","535638","535690","535694","535703","535724","535788","535823","535883","535900","535910","535937","535948","535976","535997","536064","536101","536111","536131","536132","536183","536191","536211","536248","536267","536306","536309","536349","536473","536475","536484","536498","536510","536520","536532","536587","536633","536644","536646","536765","536853","536854","536935","536956","536990","537035","537138","537219","537309","537477","537488","537495","537508","537517","537525","537549","537550","537702","537712","537809","537833","537872","537875","537894","537937","537964","537965","537984","537989","537991","538005","538044","538124","538219","538231","538252","538260","538349","538399","538400","538404","538444","538486","538490","538576","538612","538637","538709","538767","538869","538874","538959","538986","539027","539073","539074","539075","539081","539084","539086","539143","539198","539232","539236","539257","539259","539339","539342","539434","539447","539647","539809","539878","539881","539893","540027","540155","540241","540254","540272","540279","540295","540296","540304","540305","540395","540440","540456","540493","540527","540568","540646","540649","540735","540809","540850","540851","540852","540926","541111","541186","541203","541234","541331","541333","541335","541344","541349","541358","541365","541419","541535","541542","541545","541546","541547","541551","541583","541675","541685","541811","541813","541908","541915","541952","542012","542038","542087","542131","542201","542240","542244","542406","542433","542483","542603","542640","542686","542702","542777","542799","542814","542895","542921","542938","542981","542987","542991","542992","543040","543103","543110","543112","543121","543182","543186","543216","543247","543256","543260","543266","543269","543390","543407","543435","543436","543547","543561","543593","543595","543597","543598","543602","543609","543767","543777","543799","543891","543925","543979","544010","544028","544037","544099","544144","544154","544213","544237","544240","544251","544298","544314","544790","544916","544918","545099","545113","545129","545147","545164","545282","545320","545348","545349","545360","545392","545419","545437","545498","545543","545564","545576","545688","545749","545772","545779","545852","545866","545947","546059","546124","546184","546226","546271","546278","546279","546392","546393","546399","546430","546479","546484","546519","546527","546556","546640","546748","546754","546755","546785","546856","547135","547180","547184","547185","547204","547234","547267","547274","547282","547307","547378","547383","547472","547485","547515","547534","547544","547547","547565","547566","547598","547712","547727","547740","547761","547781","547782","547797","547812","547815","547871","547880","547888","547942","547948","548059","548277","548310","548340","548391","548392","548413","548419","548467","548534","548581","548597","548614","548691","548695","548709","548710","548770","549060","549117","549222","549358","549359","549396","549514","549587","549779","549784","549842","549936","550143","550232","550233","550238","550300","550317","550348","550350","550351","550352","550354","550359","550418","550434","550436","550464","550483","550502","550661","550679","550680","550690","550691","550692","550695","550710","550729","550835","550841","550915","550972","551112","551274","551276","551277","551280","551358","551360","551507","551551","551555","551658","551674","551683","551768","551770","551775","551794","551799","551802","551814","551884","551903","551908","551957","551968","552051","552052","552137","552392","552422","552475","552531","552576","552598","552633","552634","552636","552640","552661","552832","552851","552964","553059","553133","553191","553207","553220","553302","553341","553344","553415","553460","553549","553655","553777","553975","554126","554130","554141","554186","554206","554218","554273","554280","554339","554396","554531","554580","554587","554594","554698","554722","554769","554770","554771","554825","554850","554951","555065","555113","555148","555301","555392","555393","555499","555534","555578","555600","555601","555603","555604","555608","555785","555834","555835","555840","555871","555875","556037","556166","556197","556203","556204","556285","556397","556412","556453","556454","556460","556461","556481","556482","556619","556713","556724","556776","556784","556910","556943","556948","557018","557143","557193","557252","557256","557391","557430","557451","557483","557536","557542","557559","557562","557643","557645","557700","557702","557849","557945","558011","558028","558047","558072","558073","558080","558088","558097","558106","558119","558163","558291","558300","558353","558363","558438","558446","558510","558516","558559","558721","558724","558779","558841","558848","558873","558880","558883","558887","558891","558988","559000","559011","559117","559121","559133","559261","559262","559264","559279","559282","559283","559287","559291","559301","559303","559310","559311","559331","559332","559334","559389","559401","559402","559405","559409","559467","559469","559483","559698","559820","559864","559909","559998","560026","560039","560137","560236","560274","560327","560423","560443","560548","560601","560613","560614","560757","560766","560775","560793","560836","560843","560852","560857","560910","560911","560912","560970","561008","561010","561035","561055","561105","561112","561296","561297","561423","561454","561541","561546","561664","561840","561874","561901","561998","562048","562132","562153","562157","562209","562273","562274","562278","562279","562282","562301","562302","562326","562378","562379","562386","562393","562478","562505","562507","562519","562528","562529","562603","562629","562642","562671","562683","562736","562744","562772","562888","562914","562946","562960","562961","562999","563000","563006","563020","563022","563041","563059","563082","563204","563217","563234","563308","563441","563606","563607","563609","563635","563638","563645","563650","563665","563781","563880","563882","563901","563917","563944","564005","564008","564010","564046","564061","564064","564203","564209","564219","564265","564269","564270","564280","564289","564293","564294","564302","564304","564315","564328","564332","564335","564340","564432","564433","564461","564503","564536","564576","564577","564578","564596","564610","564641","564653","564784","564814","564819","564828","564883","564884","564885","564886","564887","564889","564890","564892","564893","564896","564897","564899","564908","564910","564913","564921","565034","565063","565079","565099","565148","565167","565168","565204","565245","565307","565372","565377","565442","565475","565484","565503","565544","565563","565580","565588","565589","565613","565623","565629","565630","565635","565649","565650","565654","565655","565692","565693","565707","565708","565745","565746","565907","565909","565911","565913","565915","565917","565918","565929","565930","565937","565939","565941","565942","565957","565960","565961","565966","566004","566044","566046","566048","566049","566050","566051","566067","566068","566069","566071","566080","566096","566104","566105","566106","566123","566180","566196","566214","566243","566262","566271","566272","566286","566300","566304","566305","566306","566307","566308","566310","566318","566349","566377","566408","566474","566475","566476","566479","566486","566487","566495","566496","566497","566498","566499","566501","566507","566514","566516","566561","566568","566576","566581","566590","566631","566640","566649","566688","566744","566783","566784","566789","566799","566800","566819","566820","566828","566861","566890","566892","566895","566924","566967","567012","567056","567059","567060","567061","567204","567205","567209","567210","567224","567225","567235","567239","567248","567313","567321","567350","567428","567429","567446","567454","567461","567489","567490","567491","567497","567498","567514","567529","567530","567531","567533","567534","567535","567546","567548","567549","567570","567571","567573","567668","567690","567730","567836","567839","567902","567940","567963","567979","567989","568020","568039","568061","568070","568071","568072","568073","568074","568075","568076","568077","568078","568079","568098","568112","568129","568149","568220","568225","568249","568250","568251","568253","568260","568293","568313","568333","568351","568359","568369","568405","568489","568527","568528","568529","568576","568586","568589","568591","568595","568638","568639","568668","568669","568670","568671","568673","568675","568718","568719","568720","568721","568722","568743","568790","568827","568945","569046","569132","569282","569287","569289","569296","569297","569298","569300","569301","569322","569328","569329","569330","569331","569332","569336","569340","569367","569368","569376","569379","569385","569419","569420","569479","569482","569568","569579","569580","569581","569582","569584","569585","569588","569590","569591","569592","569593","569597","569602","569634","569635","569656","569658","569659","569660","569663","569664","569666","569668","569671","569673","569674","569676","569678","569691","569692","569693","569694","569707","569709","569720","569738","569740","569751","569760","569805","569817","569856","569864","569893","569922","569953","569955","569956","569963","570043","570044","570045","570049","570050","570084","570085","570087","570088","570105","570107","570108","570109","570110","570111","570112","570113","570115","570116","570117","570119","570120","570122","570124","570126","570128","570129","570130","570131","570132","570133","570134","570135","570136","570137","570138","570139","570140","570142","570144","570146","570147","570149","570150","570161","570163","570193","570247","570255","570262","570272","570273","570274","570276","570280","570285","570286","570300","570330","570331","570396","570416","570438","570440","570448","570484","570485","570486","570487","570488","570491","570493","570501","570534","570538","570632","570654","570781","570822","570823","570824","570827","570931","571028","571080","571081","571083","571096","571110","571111","571112","571115","571153","571191","571192","571205","571217","571219","571225","571235","571263","571264","571267","571275","571278","571303","571350","571351","571355","571357","571359","571360","571361","571362","571363","571364","571367","571368","571436","571437","571441","571442","571494","571512","571513","571516","571578","571581","571582","571583","571584","571588","571589","571592","571593","571635","571645","571728","571748","571758","571767","571785","571868","571869","571870","571877","571880","571935","571955","572161","572208","572231","572235","572244","572272","572367","572374","572382","572388","572417","572418","572426","572427","572428","572430","572476","572492","572498","572520","572524","572583","572668","572694","572711","572715","572724","572734","572772","572842","572855","572911","572912","572917","572918","572921","572922","572966","573068","573073","573075","573078","573079","573080","573093","573103","573113","573240","573274","573289","573290","573291","573315","573319","573440","573451","573465","573467","573468","573469","573471","573473","573479","573480","573481","573485","573486","573488","573495","573500","573508","573515","573521","573530","573533","573560","573572","573583","573597","573606","573625","573643","573652","573657","573724","573725","573727","573728","573794","573834","573837","573846","573849","573850","573895","573964","573969","574007","574103","574106","574107","574108","574110","574134","574135","574136","574187","574188","574189","574204","574214","574270","574305","574312","574320","574340","574341","574342","574348","574367","574368","574389","574390","574391","574420","574436","574478","574498","574503","574510","574532","574533","574589","574600","574614","574637","574659","574662","574674","574675","574687","574694","574702","574740"]},{"en":"/discover/concentration-edc","es":"/es/descubrir/concentration-edc","titleEn":"Eau de Cologne fragrances","titleEs":"Fragancias Eau de Cologne","ids":["401883","403206","403338","403339","412633","414134","414522","415791","415792","415793","416445","416446","416454","416457","416467","416633","424607","431253","436770","439229","439949","446380","447531","450140","456103","456545","460499","461006","465201","465820","467232","467963","501400","516039","516949","529909","533314","534900","535202","535600","535701","537365","538553","538554","539180","539660","539698","543138","547113","548902","552105","552106","552466","552861","553197","553336","553647","553648","555736","556043","556699","557816","557840","558846","559653","559654","560689","560691","562377","562828","563942","564014","564271","564568","564805","564907","566311","566769","566957","566958","567537","567636","567637","567638","567639","567640","567641","567642","569357","569358","569621","570269","570378","571070","572416","574269","574353","574663","574710"]},{"en":"/discover/concentration-extrait","es":"/es/descubrir/concentration-extrait","titleEn":"Extrait de Parfum fragrances","titleEs":"Fragancias Extrait de Parfum","ids":["535625","535628","535629","536008","537908","537911","537912","537913","537914","539716","539718","539719","540339","540920","540921","540922","540924","540925","540930","540931","540932","541039","542050","543885","543886","545185","545186","545187","545211","546099","546102","546110","546168","546361","546362","546369","546371","546376","546382","546388","546420","546429","546453","546475","547256","547259","547363","547597","547890","548028","549946","550135","550287","550288","550289","550290","550291","550292","550293","550324","550378","550422","550438","550522","550549","550550","550552","550553","550568","550569","550570","550662","550664","550665","550671","551074","551412","551414","551536","551538","551798","551801","551821","551822","551827","551843","551853","552057","552058","552059","552060","552061","552062","552063","552064","552066","552067","552068","552069","552070","552071","552072","554855","554857","555609","555729","555730","556224","556429","557328","557400","557487","557986","558745","558746","558751","558752","558754","558757","558762","558764","559560","560067","560749","560888","561001","561209","562128","563172","563173","563174","563804","563830","563839","563841","563873","564130","564363","564365","564366","564371","564724","564725","564979","564980","564985","564987","564988","564989","564990","565068","565276","565277","565303","565321","565323","565324","565325","565326","565327","565329","565330","565332","565333","565334","565336","565360","565362","565568","565700","565701","565702","565703","565719","565720","565721","565881","565882","565920","565921","565922","565923","566168","566208","566237","566467","566469","566470","566494","566795","566798","566971","566972","566973","566974","566975","566976","566977","566978","566979","566980","566985","566986","566987","566988","566989","566990","566991","566992","566993","566996","566997","566998","566999","567001","567003","567005","567006","567007","567009","567159","567218","567219","567220","567260","567261","567265","567296","567297","567298","567526","567538","567539","567543","567544","567575","567702","567709","567711","567720","567732","567733","567820","567823","567827","567834","567840","567869","567930","567931","568104","568164","568165","568198","568330","568409","568548","568569","568658","568659","568860","568861","568965","568970","568975","568978","568979","568980","568981","568982","568983","568984","568985","568986","568987","568988","568990","568991","568992","568993","568994","568995","568997","569085","569086","569089","569090","569099","569101","569102","569106","569108","569110","569112","569113","569114","569118","569119","569120","569125","569126","569133","569135","569136","569137","569138","569140","569142","569143","569144","569146","569148","569150","569151","569152","569154","569160","569161","569162","569163","569164","569165","569166","569168","569171","569173","569174","569175","569176","569177","569179","569180","569185","569187","569190","569192","569193","569194","569195","569196","569197","569198","569199","569201","569203","569205","569206","569209","569211","569213","570074","570075","570076","570077","570078","570079","570083","570089","570154","570157","570159","570160","570243","570245","570264","570265","570336","570356","570410","570684","570694","570759","570760","570761","570775","570776","570777","570853","570897","570899","570900","570908","570912","570944","571015","571016","571170","571171","571172","571173","571174","571329","571330","571331","571492","571704","571705","572263","572264","572384","572521","572669","572674","572725","572847","572849","572942","572943","572944","572945","572973","572978","572980","572981","572990","573012","573013","573019","573020","573031","573032","573037","573076","573077","573089","573114","573129","573238","573256","573275","573301","573361","573405","573409","573550","573614","573719","573723","573732","573733","573751","573752","573810","573811","573813","573821","573822","573823","573825","573826","573827","573828","573831","573910","573957","573958","574000","574022","574087","574088","574139","574200","574236","574277","574279","574286","574287","574288","574289","574290","574316","574318","574392","574397","574398","574400","574401","574402","574426","574459","574462","574463","574486","574506","574585","574587"]},{"en":"/discover/price-under-25","es":"/es/descubrir/price-under-25","titleEn":"Under $25 fragrances","titleEs":"Fragancias: Menos de 25 USD","ids":["400280","400373","400376","400417","400475","400497","400508","400511","400514","400519","400528","400620","400683","400896","400975","400976","400993","400996","401123","401457","401692","401812","401822","401829","401868","401918","401922","402010","402038","402054","402069","402102","402139","402144","402274","402472","402518","402542","402875","402915","402940","402941","402956","402982","402983","402995","403004","403005","403029","403030","403059","403060","403089","403107","403150","403170","403284","403334","403335","403337","403340","403456","403457","403458","403515","403520","403535","403644","403703","403706","403721","403730","403735","403738","403740","412376","412564","412565","412682","412683","412684","412691","412745","412799","412802","413079","413119","413183","413307","413368","413709","413723","413825","413874","413883","413887","413923","413960","414002","414008","414014","414034","414052","414466","414467","414513","414519","414522","415792","415793","415796","415909","415910","415912","416105","416417","416450","416495","416731","416769","417014","417067","417072","417161","417236","417328","417352","417456","417507","417512","417544","417584","417617","417648","417670","417678","417679","417806","418454","418527","418590","418596","418597","418700","418837","418862","420986","421235","421416","421436","421591","421614","422037","422810","422976","422977","423336","424006","424578","424614","425079","425088","425154","425380","425386","425391","425485","426353","426356","426357","426358","428140","428866","428870","428965","429252","431530","433196","433665","434478","434562","434618","434848","434864","434874","435221","435395","436040","436042","436177","436185","436192","436428","436593","436594","436595","436596","436770","436946","439082","439136","439232","439304","439751","441017","441080","441249","445526","445924","445969","445997","446203","446217","446226","446339","446362","446747","447222","448832","448933","449266","449364","449708","449980","450544","450754","450934","452641","452719","452860","452942","453474","454758","455224","455225","455518","455635","455979","456545","456622","456662","456675","457140","457141","457346","458338","458372","458376","458525","459136","459536","460050","460141","460226","460494","460566","460570","460919","460926","461369","461384","461621","461777","461779","461812","461908","462020","462207","462484","462633","462997","462998","462999","463000","463002","463003","463004","463006","463007","463008","463009","463410","463778","463779","463780","463782","463783","464100","464314","464775","464802","464923","464978","465179","465181","465586","465705","465820","466275","466789","467223","467298","467425","467643","467671","467684","467737","467746","467835","467838","478102","480108","480226","480227","480235","481166","481272","481359","481364","481457","481458","481459","481460","481566","482209","482313","482619","482620","482623","482625","482688","482889","483166","483232","483312","483320","483324","483328","483344","483391","483773","483781","489858","490474","490722","490918","491171","491305","491422","491752","491902","491936","492054","492072","492155","492311","492371","492432","492530","492618","492620","492726","492775","492793","492886","492891","493000","496795","496808","497093","497179","497218","497587","497592","497875","497962","498013","498153","498163","498337","498355","498572","498580","498682","498683","498688","498710","498962","499105","499106","499312","499493","499657","499658","499689","499691","499692","499761","499932","499986","500179","500936","501013","501260","501367","501491","501492","501540","501650","501799","502242","502382","502412","502413","502414","502509","502564","502592","502643","502747","502762","502790","502792","502814","503324","503362","503467","503468","511045","511668","511673","512364","513003","513031","513759","513843","514054","514059","514200","514313","514912","515166","515181","515298","515438","515546","515643","515784","515867","515943","515952","515954","515981","516038","516546","516594","516851","516879","516895","516917","516954","516989","516990","517004","517054","517348","517425","517604","517633","517801","517802","517803","518533","518802","524567","524815","524828","525600","526428","526518","526520","526582","526671","529201","529588","529893","530506","530508","530531","530750","531015","531084","531152","531783","531871","531926","531927","531928","531933","532854","532873","532939","533086","533329","533387","533396","533441","533463","533483","533491","533494","533507","533726","533729","533731","533751","533879","533984","533986","533987","534012","534025","534118","534289","534290","534357","534404","534486","534517","534520","534554","534555","534556","534727","534770","534771","534774","534791","534885","534921","534975","534976","535022","535137","535358","535359","535381","535404","535429","535579","535788","535839","535868","535875","535948","535949","535976","536014","536074","536075","536076","536111","536132","536169","536183","536190","536191","536309","536348","536484","536496","536509","536552","536581","536633","536871","536954","536955","536956","536990","537500","537546","537548","537867","537937","537968","537977","537979","537993","538125","538224","538301","538351","538480","538751","538767","538770","538795","538818","538996","539073","539074","539180","539254","539345","539830","539876","539878","539881","539884","539928","539964","540065","540155","540171","540279","540374","540387","540395","540440","540527","540683","540686","540729","540738","540760","540777","540779","540785","540788","540940","541186","541203","541218","541225","541235","541254","541417","541695","541764","541765","541811","541952","542008","542354","542386","542462","542702","542991","543028","543040","543061","543091","543103","543112","543117","543121","543125","543248","543384","543387","543429","543485","543503","543595","543597","543598","543602","543832","543846","543876","543951","543968","544037","544122","544264","545099","545348","545349","545350","545419","545420","545431","545498","545499","545543","545564","545576","545682","545688","545924","545947","545956","545967","545969","546124","546184","546190","546234","546235","546236","546237","546238","546240","546304","546482","546856","547076","547143","547179","547272","547340","547359","547388","547390","547478","547515","547607","547761","547762","547814","547841","547859","547941","547942","548277","548279","548310","548375","548392","548438","548534","548581","548718","548756","548898","548908","549008","549049","549142","549180","549269","549358","549434","549492","549493","549788","549919","549940","550231","550372","550418","550455","550456","550457","550458","550460","550463","550464","550502","550525","550574","550601","550629","550632","550635","550650","550659","550691","550692","550693","550707","550708","550710","550729","550761","550841","550996","551132","551133","551274","551472","551546","551664","551775","551787","551802","551812","551878","551879","551893","551903","551906","551907","551918","551927","552052","552137","552355","552531","552593","552632","552635","552636","552637","552638","552639","552641","552736","552737","552845","552853","552856","552857","552858","552863","552912","552956","553266","553302","553307","553433","553567","553608","553613","553624","553632","553633","553635","553637","553638","553640","553641","553642","553643","553644","553646","553650","553651","553664","553678","553892","554135","554186","554206","554226","554361","554362","554366","554367","554383","554406","554407","554594","554620","554722","554765","554769","554772","554854","554893","554944","555017","555065","555191","555436","555569","555736","556004","556040","556061","556062","556074","556089","556166","556205","556206","556457","556481","556482","556582","556635","556699","556705","556776","556784","556832","556932","556934","556937","557202","557203","557215","557252","557323","557329","557451","557473","557474","557559","557778","557784","557785","557786","557787","557840","558082","558083","558084","558085","558163","558452","558462","558487","558709","558710","558711","558712","558719","558721","558725","558883","558884","558886","558887","558891","558897","558899","558958","558988","558989","558993","559011","559019","559071","559117","559271","559279","559289","559293","559301","559303","559312","559435","559458","559469","559480","559509","559627","559687","559689","559698","559864","559909","560228","560344","560349","560586","560587","560588","560589","560594","560595","560596","560597","560598","560600","560606","560609","560615","560616","560618","560661","560700","560753","560754","560755","560756","560951","560964","560970","560972","561009","561033","561056","561112","561125","561126","561156","561432","561464","561755","561804","561998","562176","562278","562282","562327","562332","562383","562444","562586","562744","562780","562828","562897","562898","562899","562926","562927","563018","563224","563348","563441","563446","563583","563622","563652","563809","563867","563942","564158","564203","564267","564268","564269","564270","564271","564278","564283","564284","564292","564298","564318","564332","564337","564382","564413","564414","564415","564416","564417","564418","564419","564420","564446","564519","564520","564521","564610","564726","564740","564814","564816","564856","564858","564883","564884","564885","564886","564887","564889","564890","564896","564897","564899","564913","564930","565016","565069","565070","565071","565072","565079","565147","565234","565238","565239","565310","565363","565365","565375","565485","565649","565650","565653","565674","565676","565688","565692","565693","565809","565854","565858","565859","565860","565861","565862","565863","565866","565867","565868","565907","565909","565910","565911","565913","565915","565918","565919","565929","565937","565939","565940","565941","565942","565943","565944","566007","566008","566010","566011","566013","566014","566015","566018","566048","566049","566050","566051","566079","566112","566113","566123","566155","566156","566158","566160","566188","566262","566299","566323","566325","566327","566329","566330","566334","566335","566339","566340","566349","566358","566377","566384","566385","566400","566401","566402","566409","566411","566415","566419","566427","566432","566476","566482","566487","566499","566501","566512","566562","566640","566649","566652","566722","566744","566760","566783","566875","566957","567066","567073","567076","567096","567137","567224","567371","567404","567481","567482","567514","567548","567549","567583","567588","567636","567639","567640","567668","567731","567795","567831","567833","567836","567839","567948","567964","567979","567999","568006","568070","568071","568072","568073","568074","568075","568076","568077","568078","568079","568083","568089","568111","568133","568146","568150","568151","568162","568207","568238","568239","568240","568241","568242","568243","568244","568245","568250","568251","568293","568313","568314","568317","568333","568451","568456","568457","568460","568517","568519","568528","568552","568554","568568","568587","568591","568592","568608","568616","568618","568619","568719","568720","568721","568745","568746","568759","568760","568818","568819","568820","568821","568822","568823","568826","568929","569055","569056","569059","569060","569061","569103","569238","569263","569266","569267","569268","569269","569271","569272","569273","569275","569278","569281","569286","569288","569291","569292","569293","569296","569297","569298","569300","569301","569302","569303","569304","569305","569306","569308","569313","569322","569323","569324","569325","569328","569329","569330","569331","569332","569336","569340","569345","569346","569347","569348","569349","569358","569362","569363","569364","569369","569370","569371","569372","569385","569389","569390","569391","569394","569395","569396","569397","569398","569399","569400","569403","569405","569406","569407","569408","569411","569412","569414","569418","569419","569421","569424","569425","569427","569428","569429","569430","569431","569432","569434","569435","569437","569496","569498","569507","569508","569509","569521","569522","569529","569531","569539","569540","569542","569543","569547","569548","569549","569554","569556","569559","569560","569562","569577","569579","569580","569581","569582","569584","569585","569586","569587","569589","569591","569592","569594","569597","569602","569604","569607","569626","569635","569652","569666","569674","569675","569676","569678","569680","569684","569686","569687","569691","569692","569693","569694","569701","569773","569793","569811","569817","569818","569822","569826","569853","569854","569855","569857","569865","569892","569894","569895","569896","569897","569898","569906","569908","569909","569910","569912","569914","569922","569923","569927","569928","569929","569964","569968","569969","569970","570009","570011","570012","570013","570014","570015","570016","570020","570021","570022","570023","570024","570025","570026","570029","570031","570043","570045","570065","570084","570085","570087","570088","570093","570094","570095","570097","570098","570101","570102","570103","570107","570108","570109","570110","570111","570112","570113","570115","570116","570117","570119","570120","570122","570124","570126","570128","570129","570130","570131","570132","570133","570134","570135","570136","570137","570138","570139","570140","570142","570144","570146","570147","570149","570150","570163","570183","570191","570193","570198","570207","570209","570212","570213","570222","570226","570255","570262","570267","570272","570275","570276","570280","570281","570285","570286","570287","570288","570289","570290","570291","570292","570293","570294","570295","570296","570297","570298","570299","570300","570316","570318","570327","570330","570331","570369","570370","570371","570378","570390","570394","570396","570419","570423","570431","570434","570435","570436","570442","570444","570448","570482","570485","570486","570487","570488","570495","570496","570497","570537","570561","570595","570688","570696","570703","570711","570725","570799","570827","570833","570834","570836","570843","570844","570845","570848","570854","570856","570861","570862","570865","570866","570867","570871","570872","570876","570877","570878","570879","570884","570886","570891","570906","570913","570916","570918","570919","570942","570974","570975","570979","570985","570986","570988","570989","570991","570993","571035","571061","571062","571073","571090","571092","571094","571095","571096","571098","571099","571100","571158","571161","571163","571178","571183","571186","571187","571191","571192","571193","571194","571202","571209","571211","571212","571213","571216","571218","571220","571222","571223","571227","571228","571230","571231","571232","571247","571248","571250","571257","571258","571260","571267","571268","571275","571278","571284","571294","571300","571308","571309","571310","571312","571315","571316","571317","571319","571320","571322","571323","571325","571326","571327","571341","571342","571344","571345","571347","571350","571351","571354","571355","571357","571359","571361","571362","571363","571365","571367","571399","571400","571408","571436","571437","571441","571442","571463","571467","571468","571495","571496","571497","571535","571538","571578","571581","571582","571583","571584","571585","571587","571588","571589","571592","571593","571594","571596","571598","571600","571601","571602","571603","571604","571605","571606","571608","571631","571653","571672","571678","571728","571733","571741","571743","571756","571758","571770","571785","571799","571829","571851","571859","571863","571877","571923","571935","572079","572142","572166","572226","572228","572243","572388","572419","572420","572423","572424","572431","572432","572469","572476","572498","572583","572585","572589","572623","572624","572627","572643","572644","572663","572668","572683","572690","572698","572711","572716","572717","572724","572752","572772","572797","572799","572844","573092","573242","573249","573252","573261","573262","573271","573274","573289","573290","573291","573319","573333","573352","573380","573426","573430","573445","573471","573473","573479","573485","573492","573532","573546","573560","573572","573603","573606","573616","573670","573675","573676","573677","573680","573684","573685","573686","573697","573700","573702","573789","573799","573803","573805","573807","573858","573859","573943","573962","574023","574035","574056","574061","574062","574308","574320","574331","574340","574341","574348","574368","574380","574381","574383","574384","574387","574393","574424","574429","574504","574651","574653","574656","574680","574686","574687","574708","574740","574741","574742","574823","574826"]},{"en":"/discover/price-25-50","es":"/es/descubrir/price-25-50","titleEn":"$25–under $50 fragrances","titleEs":"Fragancias: De 25 a menos de 50 USD","ids":["400016","400021","400028","400038","400042","400050","400057","400184","400197","400202","400209","400216","400265","400268","400269","400279","400288","400315","400349","400359","400385","400389","400390","400396","400398","400401","400416","400471","400482","400489","400490","400494","400500","400506","400509","400517","400520","400537","400542","400650","400668","400678","400680","400749","400773","400781","400793","400828","400867","400981","400988","401019","401073","401097","401118","401166","401216","401278","401280","401411","401557","401559","401592","401615","401629","401731","401792","401875","401979","401986","402022","402023","402027","402040","402048","402059","402060","402068","402074","402077","402086","402092","402096","402159","402165","402243","402254","402292","402393","402402","402419","402420","402424","402425","402470","402474","402476","402523","402549","402579","402582","402612","402646","402685","402698","402724","402852","402972","402998","403001","403027","403037","403067","403158","403190","403255","403257","403258","403260","403261","403262","403264","403274","403275","403279","403323","403338","403345","403346","403399","403400","403464","403546","403547","403548","403554","403557","403574","403641","403719","404773","408313","410436","412385","412386","412389","412430","412558","412559","412560","412561","412573","412575","412646","412669","412692","412995","412997","413009","413027","413032","413053","413058","413064","413066","413073","413077","413084","413087","413094","413186","413247","413308","413339","413343","413358","413515","413595","413597","413602","413618","413645","413693","413708","413717","413736","413748","413760","413813","413816","413828","413885","413892","413903","413906","413909","413912","414009","414055","414089","414090","414095","414123","414204","414270","414339","414343","414386","414389","414394","414471","414473","414479","414481","414500","414510","414583","414588","414599","414600","414606","415791","415794","415795","415830","415831","415833","415834","415841","415860","415861","415913","415917","415928","415959","416106","416107","416384","416394","416421","416425","416446","416454","416457","416467","416491","416492","416493","416498","416538","416633","416677","416679","416693","416732","416919","416924","416928","416933","416990","417066","417129","417134","417198","417208","417211","417252","417257","417516","417547","417551","417579","417581","417582","417599","417603","417614","417681","417685","417686","417691","417692","417696","417804","417833","417887","417888","417971","418010","418030","418060","418072","418085","418090","418164","418263","418264","418276","418277","418292","418296","418303","418313","418364","418441","418569","418571","418639","418841","418877","418901","418905","418906","418968","418971","419227","419554","419606","419881","419884","420013","420035","420200","420242","420246","420247","420248","420267","420425","420457","420574","420674","420720","420723","421423","421595","423245","423284","423285","423305","423317","423327","423438","423463","423473","423527","424011","424326","424607","424686","424727","424728","424753","425075","425148","425149","425150","425151","425152","425161","425358","425389","425842","425860","425897","426319","426334","426359","426360","426361","426362","426363","426364","426365","426366","426368","426369","426373","426375","426377","426378","426379","426380","426381","426386","426387","426388","426389","426390","426391","426392","426393","426394","426396","426397","426398","426399","426400","426401","426402","426404","426405","426471","426472","426473","426476","426480","426481","426483","426485","426487","426488","426490","426491","426493","426646","427025","427238","427559","427561","427562","427564","427565","427567","427568","427569","427571","427572","427574","427575","427576","427577","427777","428943","428944","428945","428946","428947","428949","428951","429247","429254","429255","429492","429836","430640","430646","430658","430659","430660","431253","431264","431645","431897","431914","433337","433350","434321","434377","434474","434506","434528","434548","434567","434691","434709","434710","434711","435234","435261","435832","435833","435866","436778","436967","436979","437738","438866","439309","439491","439696","439915","440210","440252","440427","440564","440570","440571","440873","440877","441018","441525","441618","441774","441815","442449","442707","443320","443327","444527","445893","445894","445907","445925","445929","445931","445970","445971","445986","445987","445993","446009","446010","446012","446172","446195","446225","446248","446380","446563","446566","446570","446644","446694","446755","446826","446858","446863","446866","446888","446927","447032","447120","447164","447225","447531","447532","447540","447541","447542","447547","447583","447606","448032","448577","448677","448734","448763","448765","448769","448782","448815","448821","448931","448932","448934","448935","448936","448939","448940","448941","448942","448943","448946","448947","448948","448949","448951","448954","448955","448956","448957","449007","449009","449183","449618","449697","449817","449977","449978","450140","450193","450272","450293","450557","450566","451319","451335","451870","452294","452409","452562","452563","452566","452567","452570","452571","452576","452610","452835","453483","454161","454309","454402","454421","454557","454563","454564","454653","454879","455439","455610","455611","455661","455700","456103","456104","456172","456592","456619","456671","457231","457343","457404","457588","457620","457642","458072","458074","458093","458258","458323","458324","458341","458768","458822","458929","459163","459226","459337","459414","459524","459611","459617","459624","459945","460047","460164","460217","460218","460232","460235","460237","460247","460466","460476","460496","460682","460865","460990","461006","461203","461337","461347","461401","461531","461619","461696","461728","461729","462032","462035","462036","462043","462146","462264","462475","462490","462563","462634","462697","462702","462722","462723","462770","462816","462833","462851","463031","463045","463399","463448","463666","463772","463917","464185","464187","464206","464211","464213","464407","464429","464531","464587","464726","464899","465003","465036","465168","465186","465246","465248","465249","465308","465649","465703","465808","466404","466413","466520","466722","466809","466855","466931","466964","466971","467066","467088","467316","467324","467393","467417","467646","467647","467660","467709","467804","467830","467891","467917","476294","476505","476597","476775","477612","478912","478913","478952","479587","479827","480269","480451","480764","480828","481091","481522","481565","481569","481570","481572","481618","481619","481658","481883","481884","481887","482019","482259","482456","482478","482508","482569","482707","482776","482794","482893","482907","482908","483129","483152","483168","483177","483213","483230","483403","483485","483563","483659","483661","483688","483817","483847","488832","489229","489293","489383","489563","489564","489643","489685","489688","489689","490517","490623","490690","490739","490740","490928","490982","491085","491455","491503","492049","492064","492170","492291","492382","492395","492551","492635","492651","492652","492689","492752","492766","492908","492925","492972","492977","496689","496960","497050","497059","497202","497391","497763","498101","498255","498257","498259","498291","498367","498543","498568","498570","498632","498705","498749","498862","498913","499437","499586","499630","499672","499773","499953","500071","500366","500367","500432","500529","500571","500574","500708","500797","500989","501093","501098","501118","501341","501383","501408","501432","501447","501451","501501","501542","501567","501593","501605","501613","501622","501723","501886","501936","502025","502060","502151","502157","502339","502340","502398","502492","502625","502627","502629","502659","502748","502758","502848","502849","502850","502851","502852","502862","502863","502864","502865","503053","503060","503180","503225","503298","503302","503380","503443","503460","503474","503475","510789","511016","511034","511043","511291","511682","511690","511839","512063","513028","514141","514204","514235","514274","514281","514304","514315","514614","514656","514658","514903","515196","515318","515362","515379","515632","515710","515724","515778","515870","515967","516066","516071","516089","516090","516093","516094","516219","516277","516280","516511","516734","516782","516902","516903","516949","516994","516995","516996","517064","517065","517066","517067","517068","517070","517071","517072","517238","517624","517634","517659","517791","517810","517822","517865","517890","517936","517976","518008","518123","518322","518323","518324","518325","518326","518539","518540","518563","518594","518606","518671","524543","524639","524641","526050","526574","526698","526700","526701","526702","527466","527969","527970","528668","528948","529200","529590","530106","530456","530529","530988","531039","531040","531147","531456","531764","531766","531771","531772","531819","532848","532853","532858","532884","533066","533081","533148","533157","533219","533271","533281","533324","533334","533336","533343","533344","533360","533442","533448","533484","533485","533531","533551","533608","533690","533719","533740","533782","533784","533799","533840","533925","533990","534095","534096","534097","534098","534099","534100","534122","534151","534191","534287","534325","534400","534401","534402","534457","534557","534684","534696","534731","535064","535142","535188","535221","535333","535385","535414","535415","535417","535431","535600","535681","535690","535910","535937","535988","535996","535997","536064","536077","536101","536105","536211","536248","536267","536277","536278","536279","536349","536411","536480","536644","536646","536717","536853","537009","537012","537018","537218","537220","537327","537365","537409","537411","537495","537508","537517","537547","537549","537550","537808","537809","537872","537875","537891","537893","537965","537984","537989","537991","537994","538126","538127","538134","538219","538231","538243","538244","538258","538259","538260","538265","538266","538279","538280","538281","538282","538283","538305","538306","538310","538313","538314","538316","538317","538329","538349","538350","538373","538399","538400","538404","538444","538507","538656","538709","538734","538905","538910","538918","539027","539075","539081","539086","539198","539232","539233","539236","539242","539339","539587","539594","539647","539660","539762","539791","539848","539972","539973","539985","540004","540060","540218","540272","540283","540291","540292","540295","540296","540304","540305","540467","540493","540568","540646","540745","540850","540851","540852","541021","541027","541036","541062","541111","541120","541213","541233","541344","541358","541376","541419","541685","541800","541908","541915","541993","542131","542151","542164","542165","542166","542167","542171","542186","542190","542240","542267","542347","542351","542380","542409","542483","542525","542606","542607","542777","542813","542850","542919","542921","542938","542939","542942","542952","542954","542959","542981","542987","542992","543049","543064","543127","543128","543130","543170","543247","543354","543390","543430","543438","543439","543445","543465","543468","543547","543561","543563","543745","543767","543799","543836","543838","543891","544010","544046","544047","544115","544237","544238","544240","544298","544790","544916","544918","544999","545108","545126","545131","545147","545158","545160","545164","545309","545318","545319","545320","545334","545340","545360","545466","545500","545509","545523","545779","545889","545922","545936","545937","546003","546009","546010","546239","546248","546258","546259","546282","546303","546342","546343","546392","546393","546484","546486","546500","546503","546640","546748","546754","546755","546890","546951","546952","547054","547113","547116","547128","547132","547180","547234","547267","547274","547320","547322","547344","547462","547465","547467","547470","547485","547547","547556","547565","547566","547571","547598","547740","547758","547781","547782","547784","547788","547789","547797","547812","547815","547880","547960","547978","548034","548079","548136","548142","548154","548287","548308","548322","548327","548413","548419","548427","548467","548468","548545","548626","548636","548640","548646","548647","548676","548680","548688","548696","548709","548710","548890","548899","548902","548906","548909","549060","549182","549222","549229","549359","549514","549587","549760","549809","549842","549920","549921","549926","549936","549949","550119","550152","550220","550232","550233","550238","550300","550317","550321","550331","550351","550352","550354","550357","550359","550459","550469","550590","550592","550637","550670","550690","550774","550816","550817","550818","550819","550878","551002","551010","551142","551224","551276","551277","551280","551301","551372","551428","551459","551460","551469","551475","551488","551551","551658","551770","551794","551799","551866","551904","551908","551924","551968","551971","551973","551974","551983","551987","552010","552051","552134","552145","552150","552421","552422","552424","552571","552572","552598","552633","552634","552640","552661","552711","552777","552851","552919","553033","553059","553064","553119","553133","553158","553179","553187","553197","553198","553199","553201","553204","553220","553294","553331","553332","553336","553341","553344","553415","553446","553549","553615","553647","553648","553663","553683","553720","553777","553808","553915","553975","554046","554087","554088","554089","554184","554218","554248","554311","554312","554360","554379","554543","554770","554786","554797","554849","554853","554950","554951","554952","554975","554990","554991","555000","555053","555061","555067","555113","555292","555301","555321","555384","555390","555393","555444","555478","555613","555785","555834","555835","555839","555840","555871","555906","555926","555927","555946","556037","556043","556080","556081","556082","556084","556085","556087","556090","556091","556092","556093","556094","556099","556100","556101","556102","556103","556105","556106","556108","556109","556129","556247","556248","556249","556250","556285","556397","556434","556453","556454","556460","556461","556594","556713","556717","556786","556787","556788","556790","556791","556792","556794","556796","556797","556798","556799","556800","556801","556804","556805","556806","556807","556809","556810","556811","556812","556813","556814","556815","556816","556817","556819","556820","556821","556822","556823","556824","556846","556848","556850","556867","556884","556885","556890","556891","556892","556910","556935","557044","557098","557099","557100","557102","557103","557104","557108","557112","557113","557114","557116","557117","557118","557119","557120","557122","557123","557124","557126","557129","557130","557131","557132","557133","557135","557136","557137","557138","557139","557143","557193","557225","557254","557256","557391","557430","557496","557562","557584","557642","557643","557645","557670","557673","557679","557695","557700","557759","557797","557814","557816","557849","557856","557857","557945","557946","558011","558047","558072","558097","558350","558371","558420","558516","558724","558768","558778","558779","558848","558861","558997","559000","559073","559080","559121","559261","559262","559264","559270","559282","559283","559295","559296","559310","559311","559332","559388","559389","559401","559402","559409","559411","559412","559420","559460","559467","559483","559647","559648","559649","559650","559651","559652","559654","559806","559807","559820","559891","559933","559934","559998","560200","560303","560304","560550","560592","560599","560601","560614","560621","560667","560672","560689","560691","560694","560698","560701","560704","560709","560719","560740","560757","560766","560793","560804","560805","560833","560834","560836","560857","560899","560910","560912","560986","560987","561008","561010","561055","561101","561102","561133","561173","561285","561338","561339","561341","561342","561343","561344","561345","561347","561348","561349","561350","561351","561352","561353","561355","561356","561358","561359","561361","561362","561364","561365","561366","561367","561423","561434","561454","561477","561524","561541","561546","561622","561624","561664","561667","561668","561671","561687","561699","561703","561713","561730","561734","561746","561749","561750","561752","561764","561765","561781","561786","561787","561793","561811","561847","561849","561851","561874","561881","561901","561919","562031","562081","562132","562174","562223","562260","562261","562272","562273","562274","562281","562285","562287","562307","562309","562326","562377","562378","562379","562384","562385","562389","562393","562397","562421","562422","562423","562424","562468","562469","562478","562528","562529","562603","562642","562683","562717","562736","562743","562788","562836","562852","562895","562896","562914","562959","562960","562961","562999","563000","563047","563069","563075","563082","563090","563093","563094","563096","563155","563173","563217","563226","563308","563412","563416","563425","563515","563518","563519","563521","563522","563525","563528","563529","563530","563531","563532","563533","563536","563680","563681","563684","563685","563687","563688","563696","563724","563797","563798","563800","563801","563803","563805","563806","563807","563811","563812","563813","563817","563818","563819","563820","563823","563824","563825","563830","563832","563833","563836","563838","563839","563841","563851","563873","563880","563882","563901","563916","563917","563955","564017","564026","564027","564032","564033","564035","564036","564046","564061","564064","564134","564190","564209","564230","564260","564265","564266","564277","564280","564288","564289","564293","564294","564319","564320","564321","564322","564356","564360","564361","564362","564364","564368","564369","564370","564372","564379","564380","564437","564468","564494","564568","564587","564624","564625","564626","564636","564638","564649","564650","564655","564671","564673","564722","564724","564725","564729","564732","564733","564734","564735","564746","564747","564748","564749","564750","564751","564753","564754","564755","564756","564759","564760","564761","564763","564764","564765","564766","564769","564779","564805","564845","564855","564857","564892","564895","564900","564902","564903","564907","564908","564914","564934","564936","564938","564941","564959","564961","564974","564975","564976","565000","565006","565007","565008","565010","565011","565012","565014","565015","565018","565019","565020","565022","565023","565032","565095","565104","565105","565106","565107","565114","565119","565121","565122","565123","565125","565128","565129","565130","565131","565132","565142","565143","565144","565145","565168","565189","565204","565216","565217","565220","565222","565227","565273","565278","565299","565311","565337","565338","565372","565373","565376","565377","565382","565404","565405","565407","565433","565445","565448","565453","565475","565476","565477","565480","565481","565482","565486","565499","565546","565563","565565","565569","565570","565623","565630","565694","565696","565697","565698","565707","565708","565710","565711","565712","565713","565714","565715","565716","565717","565722","565725","565726","565727","565728","565729","565731","565732","565733","565734","565737","565738","565745","565746","565753","565756","565757","565758","565766","565805","565806","565822","565844","565845","565846","565848","565849","565850","565852","565877","565878","565879","565880","565881","565882","565883","565885","565886","565887","565888","565889","565890","565891","565892","565893","565894","565896","565897","565898","565899","565900","565917","565925","565926","565927","565928","565930","565932","565933","565935","565963","565998","566003","566038","566039","566041","566067","566071","566080","566091","566093","566095","566096","566100","566102","566103","566104","566110","566163","566164","566166","566189","566190","566191","566196","566214","566215","566218","566219","566220","566222","566224","566228","566230","566231","566232","566233","566234","566235","566239","566252","566255","566256","566264","566265","566272","566285","566294","566296","566297","566300","566304","566305","566306","566307","566308","566309","566310","566324","566326","566328","566331","566332","566336","566337","566338","566348","566351","566352","566360","566363","566367","566379","566383","566387","566388","566389","566390","566391","566396","566403","566404","566405","566410","566412","566413","566414","566417","566433","566444","566445","566446","566447","566448","566449","566450","566451","566464","566467","566468","566469","566470","566474","566475","566477","566478","566480","566485","566494","566496","566504","566507","566508","566514","566522","566523","566524","566525","566526","566527","566530","566531","566532","566533","566534","566535","566536","566537","566538","566539","566540","566541","566542","566543","566544","566545","566546","566547","566550","566551","566552","566553","566555","566557","566558","566559","566561","566568","566576","566589","566590","566620","566624","566625","566650","566769","566777","566793","566794","566795","566796","566818","566828","566854","566871","566874","566876","566877","566878","566884","566885","566886","566888","566890","566891","566892","566898","566913","566914","566924","566958","566964","566969","566995","567011","567012","567017","567053","567064","567067","567072","567074","567075","567077","567078","567079","567081","567084","567085","567086","567088","567089","567090","567094","567100","567102","567103","567105","567108","567117","567118","567121","567124","567125","567126","567127","567141","567204","567205","567208","567209","567210","567215","567217","567221","567223","567229","567230","567232","567233","567234","567235","567260","567261","567265","567268","567289","567290","567294","567299","567301","567304","567307","567308","567313","567368","567448","567464","567469","567478","567483","567488","567489","567490","567491","567492","567493","567494","567495","567497","567498","567501","567503","567504","567529","567530","567531","567533","567534","567535","567537","567546","567561","567575","567607","567619","567631","567632","567633","567634","567635","567637","567638","567641","567642","567709","567711","567712","567717","567720","567810","567811","567812","567813","567814","567815","567816","567819","567820","567822","567823","567825","567827","567834","567837","567838","567842","567845","567847","567871","567883","567924","567930","567940","567989","568008","568009","568061","568065","568093","568094","568098","568112","568129","568138","568152","568161","568165","568166","568172","568174","568178","568179","568180","568182","568183","568185","568186","568187","568188","568190","568191","568194","568197","568200","568201","568202","568203","568204","568220","568221","568228","568229","568230","568252","568253","568285","568288","568294","568296","568297","568319","568320","568321","568322","568323","568324","568325","568328","568331","568337","568352","568353","568381","568383","568384","568385","568386","568388","568390","568391","568392","568397","568398","568399","568400","568401","568403","568408","568442","568443","568444","568452","568476","568487","568502","568504","568508","568527","568529","568577","568579","568580","568584","568586","568593","568631","568632","568637","568638","568645","568646","568649","568657","568660","568661","568662","568668","568671","568673","568675","568701","568702","568705","568706","568717","568727","568738","568741","568742","568753","568789","568790","568793","568839","568884","568886","568888","568890","568892","568893","568894","568895","568899","568901","568902","568903","568904","568905","568906","568907","568908","568909","568910","568912","568913","568914","568915","568917","568918","568919","568920","568926","568927","568934","568935","568936","568937","569046","569064","569067","569068","569069","569071","569072","569073","569074","569075","569076","569077","569078","569079","569080","569082","569095","569108","569113","569114","569120","569121","569122","569123","569132","569133","569134","569135","569136","569140","569142","569143","569144","569145","569148","569150","569151","569152","569153","569157","569158","569159","569160","569161","569166","569168","569171","569174","569175","569177","569179","569180","569184","569185","569187","569190","569192","569193","569194","569195","569196","569197","569199","569201","569202","569205","569209","569211","569213","569218","569219","569220","569221","569222","569223","569224","569225","569226","569227","569230","569231","569232","569233","569235","569237","569239","569240","569241","569244","569245","569246","569248","569249","569251","569252","569253","569254","569255","569256","569257","569258","569259","569260","569261","569262","569264","569265","569270","569274","569276","569277","569279","569280","569287","569289","569357","569367","569368","569381","569416","569417","569420","569436","569438","569439","569441","569442","569443","569444","569445","569446","569447","569448","569449","569450","569451","569452","569453","569454","569455","569456","569458","569459","569460","569462","569464","569465","569466","569467","569468","569469","569470","569471","569472","569473","569474","569475","569476","569477","569478","569479","569482","569486","569487","569488","569489","569491","569493","569499","569500","569501","569502","569503","569504","569505","569506","569510","569511","569512","569513","569514","569515","569516","569518","569519","569523","569524","569525","569526","569527","569528","569530","569532","569533","569534","569535","569536","569537","569538","569541","569544","569545","569551","569552","569553","569555","569558","569563","569568","569571","569583","569588","569590","569593","569595","569608","569634","569641","569643","569644","569668","569671","569673","569690","569715","569720","569738","569740","569763","569798","569801","569802","569809","569810","569812","569814","569819","569824","569825","569830","569833","569834","569835","569836","569837","569838","569839","569840","569841","569842","569843","569844","569845","569846","569847","569848","569849","569851","569864","569866","569867","569868","569870","569871","569873","569875","569876","569877","569878","569879","569881","569882","569883","569884","569885","569886","569887","569890","569891","569893","569904","569905","569907","569913","569935","569939","569941","569942","569955","569956","569957","569958","569965","569966","569967","569971","569972","569973","569974","569975","569976","569978","569979","569980","569981","569983","569984","569985","569986","569988","569989","569990","569991","569992","569993","569994","569995","569996","569997","569998","569999","570000","570001","570002","570004","570005","570007","570008","570017","570018","570019","570027","570030","570032","570037","570038","570040","570044","570049","570050","570058","570059","570061","570063","570064","570066","570075","570076","570077","570078","570083","570089","570092","570105","570165","570178","570179","570180","570182","570184","570186","570188","570189","570190","570195","570199","570201","570204","570218","570219","570223","570231","570232","570233","570235","570245","570247","570260","570261","570273","570301","570307","570338","570347","570350","570351","570418","570438","570440","570458","570460","570481","570491","570501","570506","570541","570544","570555","570564","570572","570573","570632","570664","570671","570680","570687","570690","570708","570756","570757","570758","570759","570761","570776","570777","570781","570838","570839","570840","570846","570853","570858","570864","570870","570874","570875","570882","570887","570888","570889","570893","570895","570897","570899","570900","570905","570908","570926","570929","570931","570933","570935","570938","570939","570940","570941","570947","570948","570949","570950","570951","570959","570960","570962","570963","570964","570965","570966","570967","570968","570969","570970","570971","570976","570977","570981","570982","570990","571010","571012","571013","571014","571017","571020","571021","571024","571025","571034","571037","571039","571040","571041","571044","571045","571046","571047","571049","571050","571052","571053","571054","571055","571057","571063","571064","571066","571067","571068","571070","571106","571110","571111","571112","571115","571116","571117","571154","571159","571160","571170","571171","571172","571173","571174","571190","571210","571217","571219","571225","571242","571263","571270","571271","571272","571273","571279","571280","571281","571282","571283","571285","571287","571289","571290","571292","571295","571296","571297","571299","571301","571307","571318","571321","571332","571334","571358","571360","571364","571366","571368","571370","571374","571375","571377","571379","571381","571382","571420","571435","571453","571455","571458","571459","571481","571482","571485","571494","571508","571516","571523","571530","571543","571548","571552","571553","571555","571559","571568","571646","571647","571684","571740","571745","571746","571748","571749","571767","571769","571794","571795","571800","571810","571811","571812","571813","571814","571815","571816","571817","571820","571821","571842","571853","571855","571861","571862","571868","571869","571870","571878","571879","571880","571882","571883","571895","571901","571902","571903","571911","572056","572058","572083","572085","572086","572087","572100","572118","572146","572168","572176","572187","572218","572242","572244","572272","572277","572296","572343","572368","572395","572396","572412","572416","572417","572418","572421","572422","572428","572430","572484","572488","572504","572505","572524","572535","572591","572596","572597","572613","572616","572620","572621","572670","572671","572672","572673","572675","572676","572677","572680","572682","572694","572707","572725","572733","572830","572842","572887","572905","572935","572936","572937","572938","572939","572941","572947","572949","572951","572978","572984","573016","573024","573034","573035","573049","573063","573068","573070","573091","573093","573097","573105","573112","573124","573131","573240","573244","573255","573267","573279","573288","573296","573297","573300","573304","573305","573306","573323","573347","573348","573350","573351","573358","573360","573367","573369","573379","573385","573387","573391","573397","573398","573399","573400","573402","573403","573407","573408","573409","573412","573420","573423","573427","573429","573432","573433","573438","573439","573440","573441","573443","573444","573447","573448","573451","573465","573467","573468","573469","573477","573480","573481","573487","573489","573493","573494","573495","573497","573517","573521","573522","573527","573530","573563","573580","573581","573591","573593","573595","573601","573604","573609","573610","573611","573625","573657","573665","573667","573688","573689","573690","573691","573692","573693","573694","573695","573696","573698","573699","573701","573703","573704","573705","573706","573707","573708","573709","573710","573711","573712","573713","573714","573715","573716","573717","573724","573725","573727","573728","573750","573753","573768","573771","573773","573781","573790","573804","573814","573816","573817","573819","573826","573827","573829","573830","573832","573852","573861","573862","573865","573866","573872","573873","573874","573875","573876","573877","573878","573879","573881","573882","573883","573886","573910","573911","573913","573914","573945","573947","573950","573951","573956","573958","573971","573972","573973","573974","573979","573980","573981","573982","573983","573984","573985","573986","573987","573988","573989","573991","573992","573998","574003","574004","574006","574008","574009","574010","574012","574025","574026","574027","574029","574030","574031","574032","574033","574034","574039","574040","574044","574045","574046","574047","574048","574049","574050","574052","574058","574059","574060","574066","574070","574087","574090","574097","574109","574112","574113","574114","574115","574116","574117","574118","574119","574120","574121","574122","574123","574127","574128","574134","574137","574140","574142","574143","574147","574150","574151","574153","574156","574160","574161","574162","574163","574164","574165","574166","574167","574168","574169","574171","574173","574174","574175","574178","574185","574186","574189","574196","574198","574203","574204","574209","574213","574214","574219","574220","574221","574222","574223","574225","574226","574227","574229","574230","574231","574234","574235","574236","574240","574241","574242","574246","574247","574248","574249","574252","574254","574255","574256","574258","574262","574264","574266","574267","574268","574269","574270","574279","574280","574281","574285","574286","574287","574288","574289","574290","574291","574300","574305","574306","574312","574314","574315","574317","574322","574324","574325","574329","574334","574335","574336","574338","574342","574347","574362","574363","574367","574370","574374","574378","574379","574382","574388","574389","574390","574391","574399","574402","574403","574413","574418","574420","574425","574430","574431","574434","574436","574457","574462","574463","574468","574469","574470","574473","574476","574477","574478","574479","574481","574486","574489","574497","574501","574503","574517","574532","574533","574589","574641","574647","574655","574662","574664","574665","574669","574674","574682","574683","574694","574702","574706","574709","574731","574732","574747","574748","574751","574760","574761","574774","574803","574805","574806","574807","574808","574809","574810","574819","574821","574822","574831","574832","574834","574835","574836","574841"]},{"en":"/discover/price-50-100","es":"/es/descubrir/price-50-100","titleEn":"$50–under $100 fragrances","titleEs":"Fragancias: De 50 a menos de 100 USD","ids":["400037","400068","400148","400169","400231","400245","400253","400256","400300","400595","400601","400673","400810","400868","400909","400915","400917","400999","401017","401083","401101","401204","401205","401210","401211","401213","401214","401237","401264","401271","401470","401499","401722","401789","401805","401883","402121","402135","402171","402218","402219","402316","402323","402428","402488","402625","402660","402820","402880","402984","403105","403206","403207","403253","403254","403273","403339","403486","403555","403556","403674","410440","411197","411205","411210","412431","412479","412633","412675","412776","412777","412808","412809","412949","412958","412967","413172","413188","413294","413493","413513","413535","413550","413622","413785","413927","413990","413991","414020","414021","414040","414057","414099","414141","414346","414350","414373","414572","414587","414594","414597","414602","414604","414610","415705","415706","415740","415814","415842","416013","416207","416347","416445","416537","416543","416739","416749","416887","416952","417046","417373","417377","417542","417559","417578","417593","417682","417687","417695","417848","417884","417891","417907","418019","418020","418039","418041","418046","418165","418167","418170","418171","418177","418217","418220","418223","418260","418312","418315","418606","418622","418640","418648","418895","419560","419616","419625","419861","420203","420266","420688","421596","421623","422015","422047","422664","423092","423249","423307","423335","423471","424002","424687","424735","424987","425172","425850","426320","426441","426448","426449","426510","427029","427031","429141","429219","429671","430652","430655","431181","431244","432677","432808","433214","433215","433340","434471","434507","434582","435355","435444","436517","436525","438966","439229","439623","439693","439949","440158","440209","440253","441083","441284","441617","441785","441820","442266","442450","442621","442641","442824","444146","444278","444825","445533","445544","445550","445918","445940","445964","445968","445989","446002","446006","446041","446042","446216","446461","446759","446833","446848","447094","447235","447463","448767","449134","449179","449265","449680","449696","449963","450273","450548","452320","452321","452914","452954","453000","453466","454244","454661","454695","455314","455320","455960","456436","456437","456639","457263","457389","457719","457722","457794","457817","457900","458073","458157","458333","458938","459095","459461","459484","459599","459823","460297","460358","460446","460836","460889","460929","461154","461155","461193","461312","461338","461697","461973","461991","462061","462271","462497","462622","462694","463191","463256","463287","463389","463452","463495","464022","464023","465097","465493","465608","466046","466052","466081","466379","466456","466616","466653","466724","466902","467077","467210","467384","467500","476549","476566","476602","477730","480643","480943","480961","481571","481699","481863","482382","482570","482609","483151","483174","483300","483580","483632","489403","489514","489518","489830","490259","490509","490516","490619","490691","490759","490922","491304","491357","491373","491461","491644","491712","491872","492056","492106","492273","492357","492358","492386","492572","497214","497216","497223","497399","497589","497590","497728","497882","498271","498598","498603","498677","498680","498693","499012","499198","499388","499398","499399","499628","500008","500108","500240","500345","500415","500449","500570","500589","500596","500627","501153","501189","501302","501338","501386","501400","501406","501426","501445","501446","501504","501628","501639","501700","501924","501947","502083","502099","502609","502620","502621","502623","502628","502657","502689","502749","502838","503196","503207","503439","511007","511038","511753","511951","512531","513030","513119","513381","513590","513832","513838","514067","514233","514251","514280","514350","514602","514668","514670","514671","514672","514870","514901","515022","515093","515193","515328","515337","515341","515383","515646","515647","515860","515960","516039","516068","516194","516195","516278","516294","516663","516779","516780","516781","516783","516856","516880","516905","516921","516945","517363","517422","517530","517580","517636","517640","517705","517751","517752","517776","517889","517938","518187","518188","518189","518198","518245","518299","518308","518346","518488","518490","518491","518564","518613","518626","518631","518761","518784","518796","525962","527499","528653","529582","530524","531008","531085","531599","531643","531650","531753","531791","531828","531841","531842","531952","532865","533072","533095","533120","533147","533155","533156","533217","533242","533270","533275","533276","533282","533289","533306","533311","533327","533620","533640","533681","533747","533786","533899","533942","533959","533960","533968","534047","534113","534152","534156","534162","534163","534222","534286","534301","534303","534314","534341","534350","534530","534531","534567","534588","534592","534613","534618","534645","534688","534752","534783","534789","534795","534796","534803","534939","535051","535052","535080","535117","535123","535300","535301","535323","535364","535402","535434","535448","535587","535638","535703","535724","535834","535883","535900","535909","535938","536028","536131","536167","536250","536252","536306","536339","536341","536342","536417","536475","536498","536510","536516","536711","536757","536759","536765","536775","536854","537035","537140","537166","537219","537277","537309","537330","537477","537488","537525","537563","537593","537712","537810","537835","537940","537964","538044","538128","538129","538130","538180","538252","538257","538300","538380","538486","538578","538579","538612","538634","538637","538638","538655","538874","538959","539084","539163","539175","539220","539251","539257","539259","539338","539342","539348","539361","539385","539463","539607","539729","539809","539882","539893","539912","539918","539931","539983","539984","539989","539995","540027","540165","540175","540185","540254","540285","540456","540532","540567","540692","540735","540767","540773","540809","540834","540926","540935","541124","541125","541214","541220","541234","541331","541333","541335","541349","541377","541484","541542","541545","541547","541577","541579","541676","541762","541813","541919","542038","542159","542244","542406","542417","542425","542453","542484","542603","542640","542655","542662","542686","542707","542793","542794","542796","542799","542814","542908","542922","542953","543073","543175","543186","543216","543256","543260","543269","543308","543314","543321","543407","543427","543435","543441","543442","543443","543449","543450","543473","543554","543591","543593","543609","543777","543783","543798","543941","543979","544092","544102","544168","544200","544213","544218","544251","544798","545065","545113","545129","545150","545188","545217","545229","545282","545331","545332","545344","545359","545392","545437","545441","545442","545662","545772","545852","545855","545866","545893","545894","545901","545925","546005","546006","546011","546032","546035","546059","546092","546127","546160","546168","546182","546226","546256","546271","546277","546279","546326","546331","546341","546346","546347","546348","546350","546352","546397","546399","546478","546479","546492","546519","546527","546556","546559","546585","546595","546785","546841","546877","546878","547135","547161","547185","547204","547245","547282","547293","547294","547306","547307","547382","547383","547438","547472","547518","547651","547727","547760","547769","547774","547787","547833","547868","547871","547875","547891","547893","547973","547988","548059","548151","548168","548271","548286","548305","548306","548340","548348","548349","548351","548461","548472","548473","548574","548579","548632","548667","548681","548700","548770","548780","548855","549276","549279","549363","549387","549391","549393","549395","549396","549779","549784","550079","550082","550126","550145","550245","550364","550365","550384","550386","550387","550451","550465","550484","550485","550584","550591","550639","550666","550669","550677","550678","550679","550680","550682","550695","550698","550749","550814","550815","550840","550915","550920","550974","550991","550992","550993","550994","550997","551005","551007","551038","551112","551154","551316","551416","551430","551507","551519","551555","551646","551665","551755","551768","551814","551835","551836","551837","551863","551964","551975","551994","552125","552131","552390","552400","552420","552460","552466","552475","552592","552832","552850","552860","553207","553251","553261","553449","553460","553655","553753","554033","554126","554130","554141","554225","554242","554247","554268","554280","554303","554580","554582","554587","554660","554728","554767","554771","554825","554850","554851","554925","555074","555102","555270","555392","555534","555578","555608","555700","555793","555875","555893","555945","555951","555953","556148","556182","556199","556244","556370","556412","556561","556587","556601","556609","556623","556671","556722","556862","556943","556948","557018","557483","557491","557532","557542","557590","557609","557671","557680","557690","557691","557692","557693","557696","557702","557755","557817","557848","557855","557880","557897","557902","557910","557981","558017","558028","558052","558073","558080","558088","558089","558096","558106","558170","558291","558326","558363","558559","558621","558625","558674","558675","558769","558771","558777","558789","558841","558859","558880","558956","559047","559089","559095","559116","559163","559176","559280","559287","559291","559299","559313","559329","559331","559333","559405","559428","559570","559599","559620","559640","559645","559653","559657","559677","559703","559705","559725","559885","559886","559935","559936","559991","560025","560026","560137","560204","560205","560206","560236","560307","560327","560423","560443","560610","560611","560612","560773","560788","560828","560829","560830","560832","560843","560861","560911","560980","561035","561105","561114","561117","561175","561204","561207","561273","561274","561281","561282","561286","561303","561381","561518","561583","561618","561876","561926","561932","561964","562048","562112","562151","562152","562153","562157","562172","562191","562198","562209","562264","562279","562283","562284","562289","562290","562302","562341","562342","562361","562368","562369","562386","562464","562519","562632","562691","562692","562693","562700","562703","562711","562712","562723","562747","562772","562774","562804","562813","562837","562894","562911","562942","562943","562946","562976","562990","562992","562994","562996","563020","563041","563048","563059","563106","563131","563172","563174","563183","563184","563234","563304","563307","563361","563368","563430","563433","563434","563436","563438","563439","563440","563510","563520","563523","563524","563527","563535","563581","563609","563618","563619","563635","563638","563645","563650","563655","563700","563767","563780","563804","563816","563829","563835","563837","563840","563843","563871","563884","563888","563915","563944","564014","564034","564090","564106","564135","564145","564148","564149","564150","564152","564154","564176","564221","564253","564258","564282","564300","564304","564305","564315","564328","564330","564331","564335","564358","564359","564363","564365","564366","564371","564385","564389","564407","564408","564410","564411","564422","564424","564425","564433","564447","564448","564461","564464","564465","564466","564467","564471","564472","564503","564504","564536","564561","564634","564641","564648","564651","564652","564653","564696","564714","564716","564719","564721","564742","564743","564744","564757","564762","564780","564784","564786","564790","564806","564819","564828","564841","564842","564843","564844","564850","564854","564859","564860","564861","564862","564863","564864","564865","564866","564867","564868","564869","564870","564871","564872","564873","564874","564875","564876","564877","564878","564880","564881","564893","564904","564905","564906","564910","564915","564921","564937","564939","564942","564960","564966","564969","564970","565024","565033","565034","565039","565040","565041","565042","565043","565063","565064","565099","565116","565135","565136","565167","565175","565177","565179","565197","565208","565242","565245","565279","565280","565281","565303","565305","565307","565317","565346","565353","565369","565370","565371","565381","565393","565421","565424","565442","565484","565488","565494","565504","565520","565544","565555","565556","565557","565564","565567","565568","565612","565613","565629","565632","565633","565634","565635","565654","565695","565699","565700","565701","565702","565703","565720","565721","565724","565750","565751","565752","565755","565759","565760","565761","565762","565763","565764","565765","565767","565778","565780","565781","565782","565813","565870","565920","565921","565922","565923","565924","565934","565957","565961","565971","565974","565979","565983","565991","565992","566044","566045","566046","566069","566105","566106","566138","566139","566146","566149","566168","566204","566223","566236","566237","566238","566251","566271","566280","566292","566295","566301","566311","566315","566318","566320","566321","566322","566333","566346","566350","566355","566359","566362","566364","566365","566368","566376","566397","566424","566452","566453","566454","566455","566465","566466","566471","566473","566479","566484","566488","566491","566492","566493","566495","566497","566498","566503","566560","566570","566577","566581","566602","566603","566622","566631","566632","566699","566798","566799","566800","566821","566861","566895","566896","566909","566910","566911","566912","566917","566918","566952","566966","566967","566970","566994","567010","567059","567062","567097","567106","567149","567152","567158","567186","567192","567198","567199","567211","567218","567219","567220","567222","567225","567228","567231","567237","567239","567248","567273","567277","567284","567291","567292","567295","567296","567297","567298","567350","567352","567353","567369","567375","567422","567426","567428","567431","567452","567454","567461","567479","567480","567485","567486","567487","567569","567570","567571","567573","567594","567603","567604","567625","567647","567648","567650","567656","567670","567671","567690","567691","567700","567702","567703","567707","567708","567713","567714","567715","567718","567719","567721","567722","567724","567728","567729","567730","567732","567733","567744","567747","567791","567829","567830","567840","567869","567870","567872","567873","567874","567875","567892","567931","567966","567967","567986","568020","568021","568022","568023","568030","568039","568052","568063","568064","568067","568149","568157","568164","568173","568175","568181","568189","568192","568195","568196","568198","568199","568205","568206","568226","568227","568233","568235","568249","568292","568305","568308","568309","568315","568316","568318","568326","568327","568330","568357","568358","568359","568369","568393","568394","568405","568409","568416","568434","568438","568446","568453","568454","568489","568506","568526","568548","568551","568553","568556","568557","568559","568561","568563","568569","568576","568578","568588","568589","568595","568600","568601","568602","568639","568652","568654","568663","568669","568670","568703","568704","568716","568718","568726","568734","568743","568744","568756","568762","568763","568765","568802","568803","568804","568805","568807","568808","568810","568811","568816","568824","568840","568885","568921","568945","568946","568947","568949","569004","569005","569085","569086","569089","569090","569093","569096","569097","569099","569101","569102","569105","569106","569107","569110","569111","569112","569115","569116","569117","569118","569119","569124","569125","569126","569127","569128","569130","569131","569137","569138","569146","569154","569162","569163","569164","569165","569173","569176","569198","569203","569206","569215","569217","569236","569242","569285","569374","569376","569379","569380","569382","569384","569402","569404","569567","569570","569572","569610","569611","569612","569613","569629","569630","569631","569649","569656","569663","569664","569696","569709","569718","569747","569751","569758","569759","569760","569794","569795","569796","569797","569799","569803","569806","569807","569808","569828","569850","569860","569900","569903","569917","569918","569919","569920","569921","569934","569940","569946","569947","569948","569949","570035","570069","570072","570079","570080","570081","570090","570154","570157","570158","570159","570160","570175","570202","570228","570229","570230","570236","570239","570243","570254","570269","570274","570348","570356","570360","570393","570413","570415","570416","570456","570484","570493","570494","570505","570520","570534","570538","570540","570551","570557","570565","570566","570567","570568","570581","570634","570636","570637","570654","570673","570681","570682","570683","570684","570686","570689","570692","570716","570718","570726","570727","570734","570735","570736","570737","570748","570749","570751","570760","570762","570763","570764","570765","570766","570767","570768","570769","570770","570771","570772","570773","570774","570775","570778","570779","570802","570803","570814","570820","570824","570835","570841","570847","570855","570859","570868","570869","570904","570912","570943","570944","570952","570953","570954","570955","570956","570957","570958","570961","570972","570973","570984","570987","570994","570995","570996","570997","570998","571000","571001","571003","571005","571006","571007","571008","571011","571015","571016","571019","571022","571056","571059","571083","571118","571153","571176","571189","571205","571235","571264","571303","571305","571311","571333","571335","571336","571337","571338","571376","571384","571386","571387","571390","571391","571392","571394","571395","571396","571397","571413","571426","571428","571429","571432","571457","571492","571513","571541","571554","571617","571618","571619","571635","571645","571677","571699","571700","571701","571704","571705","571716","571766","571776","571798","571803","571818","571835","571838","571843","571845","571846","571847","571848","571849","571850","571854","571856","571864","571865","571866","571885","571898","571899","571926","571941","571955","571961","572061","572089","572125","572129","572131","572147","572150","572161","572171","572177","572191","572208","572225","572231","572235","572253","572254","572258","572261","572266","572280","572299","572323","572324","572325","572326","572366","572374","572382","572384","572386","572387","572394","572397","572398","572399","572425","572426","572427","572458","572483","572485","572486","572489","572490","572491","572519","572669","572674","572706","572715","572731","572734","572773","572833","572836","572840","572847","572849","572855","572862","572879","572881","572883","572926","572932","572933","572934","572942","572943","572944","572945","572964","572973","572980","572981","572989","572998","573004","573006","573012","573014","573018","573019","573020","573027","573038","573039","573046","573056","573075","573076","573077","573082","573085","573089","573098","573103","573114","573120","573129","573132","573250","573251","573259","573260","573264","573265","573266","573268","573269","573270","573330","573334","573342","573343","573346","573349","573354","573356","573388","573389","573390","573392","573393","573394","573395","573405","573406","573410","573413","573414","573415","573416","573428","573442","573478","573482","573486","573488","573490","573491","573498","573502","573519","573520","573523","573525","573526","573528","573535","573536","573541","573545","573554","573565","573577","573578","573579","573583","573590","573594","573597","573599","573600","573613","573627","573628","573629","573630","573631","573632","573643","573646","573652","573668","573669","573671","573672","573678","573679","573681","573682","573683","573744","573758","573775","573779","573800","573808","573810","573811","573813","573815","573820","573821","573822","573823","573824","573825","573828","573831","573834","573836","573850","573863","573867","573885","573888","573896","573897","573899","573900","573912","573916","573917","573918","573919","573920","573921","573922","573923","573924","573925","573926","573927","573928","573929","573930","573931","573934","573944","573946","573953","573955","573957","573965","573968","573970","573975","573976","573977","573990","573993","573994","573996","573997","573999","574000","574007","574015","574016","574021","574022","574057","574064","574065","574067","574068","574069","574072","574073","574074","574075","574076","574077","574078","574079","574080","574081","574082","574083","574084","574085","574086","574088","574089","574091","574092","574093","574094","574095","574096","574098","574099","574100","574101","574102","574106","574110","574111","574124","574125","574129","574130","574131","574132","574135","574136","574138","574139","574144","574145","574146","574149","574154","574188","574205","574216","574233","574238","574251","574273","574277","574278","574282","574283","574297","574313","574349","574350","574353","574358","574359","574386","574392","574397","574398","574400","574401","574404","574405","574406","574419","574422","574426","574428","574437","574438","574439","574440","574442","574443","574445","574446","574447","574448","574449","574450","574451","574452","574453","574454","574455","574458","574471","574491","574493","574494","574495","574496","574498","574505","574506","574507","574508","574510","574513","574514","574515","574516","574519","574520","574525","574526","574528","574552","574557","574584","574585","574586","574592","574614","574615","574639","574649","574658","574659","574663","574667","574672","574685","574710","574717","574718","574812","574813","574814","574815","574816","574817","574818","574824","574837","574838"]},{"en":"/discover/price-100-plus","es":"/es/descubrir/price-100-plus","titleEn":"$100 and up fragrances","titleEs":"Fragancias: 100 USD o más","ids":["400012","400105","400303","400327","400338","400567","400577","400691","400700","400707","400725","400881","401043","401058","401098","401248","401445","401498","401605","401607","401735","401913","402113","402120","402366","402403","402602","403341","403350","403353","403539","403604","403606","403664","405020","405021","411518","412449","412584","412652","412654","412657","412859","413018","413158","413173","413202","413203","413205","413209","413228","413811","413979","413998","414079","414082","414083","414134","414249","414250","414254","414255","414313","414353","414367","414418","414535","414615","415815","415819","415820","415845","415846","416023","416025","416365","416381","416410","416527","416544","416545","416555","416893","416901","417121","417381","417709","417744","418618","418636","418657","418742","418867","419388","420250","420446","421756","422040","423256","423278","423340","425072","425082","426438","427251","428971","429134","429230","429839","430706","431115","439640","441015","441211","441255","444015","445535","445539","445540","445542","445951","445983","446003","446167","446636","447157","447415","447457","448290","449170","450237","452512","452938","453050","453437","454249","454431","454794","454855","454936","455311","455322","456086","456091","456128","456182","456259","456643","456723","457564","457587","458411","458560","458682","459344","459965","460272","460420","460499","460534","460845","461143","461146","461179","461458","461624","461755","461982","462023","462473","462725","462774","462798","463402","464072","464083","464289","464382","464383","464427","464476","464563","465006","465009","465201","465268","465289","465300","465424","465438","465878","467065","467174","467211","467232","467236","467288","467432","467629","467963","479200","479625","480960","482464","482466","482654","482714","482920","483115","483163","483494","483741","483743","483744","483745","483778","483825","489374","489386","489520","489575","489848","490526","491086","491718","492152","492296","492378","492478","492598","492778","492780","492781","492928","496747","496836","496838","496839","496840","496847","496869","497722","497824","498150","498200","498262","498263","498481","498482","498578","499006","499159","499522","499601","499975","499990","500017","500123","500317","500343","500577","500691","500819","501041","501128","501377","501669","502421","502772","502782","502824","502836","502837","503155","503459","503517","503519","503524","510552","511259","511671","511837","512062","512345","512348","513121","513122","513263","513451","513459","513583","513623","514604","514827","514856","514857","515003","515191","515330","515387","515554","515828","515863","515868","515871","515879","516230","516378","516498","516606","516676","516679","516682","516683","516684","516686","516687","516692","516702","516732","516888","516908","516910","517038","517063","517091","517100","517103","517115","517122","517302","517436","517620","517713","517749","518146","518147","518162","518165","518167","518168","518171","518215","518221","518227","518249","518250","518257","518258","518260","518261","518262","518263","518266","518267","518268","518269","518271","518276","518305","518307","518369","518393","518394","518397","518406","518408","518412","518531","518618","518711","518712","518713","518715","518789","524922","524923","526096","526215","526216","526217","526429","526648","526681","526690","527504","528693","528953","528971","528997","529581","529898","529909","529910","529911","529920","530003","530195","530196","530197","530199","530215","530519","530538","530747","530752","530757","530993","531033","531180","531181","531590","531592","531612","531619","531690","531700","531776","532550","532566","532708","532813","532892","532900","533041","533100","533192","533211","533218","533304","533314","533382","533416","533430","533432","533459","533471","533475","533525","533540","533568","533574","533575","533577","533633","533642","533733","533763","533765","533827","533833","533835","533900","533970","534128","534130","534165","534193","534272","534346","534355","534356","534447","534453","534460","534462","534466","534467","534469","534479","534568","534597","534600","534611","534628","534689","534785","534787","534900","534903","534927","534934","535018","535023","535039","535059","535075","535138","535162","535169","535170","535202","535228","535238","535248","535275","535276","535302","535451","535474","535494","535514","535515","535615","535617","535625","535628","535629","535694","535701","535722","535801","535823","535848","535849","535881","535882","535994","536008","536022","536029","536030","536034","536036","536038","536040","536041","536073","536081","536140","536150","536173","536215","536216","536218","536222","536247","536273","536294","536310","536375","536466","536467","536468","536469","536470","536473","536490","536494","536515","536520","536523","536526","536532","536555","536578","536587","536679","536800","536902","536903","536905","536906","536908","536909","536913","536914","536915","536918","536935","536985","537019","537020","537036","537059","537069","537138","537174","537175","537196","537254","537264","537267","537274","537405","537519","537553","537623","537640","537645","537646","537649","537650","537651","537657","537680","537702","537792","537795","537798","537833","537869","537880","537894","537904","537908","537911","537912","537913","537914","537943","538005","538023","538035","538069","538089","538124","538141","538143","538148","538152","538153","538155","538156","538160","538183","538309","538396","538446","538448","538455","538456","538459","538461","538488","538490","538512","538553","538554","538563","538566","538576","538584","538633","538855","538862","538869","538887","538985","538986","539142","539143","539149","539171","539172","539173","539174","539314","539391","539404","539434","539435","539443","539447","539454","539459","539599","539632","539641","539642","539698","539716","539718","539719","539720","539721","539722","539723","539725","539756","539929","539930","539987","540059","540112","540113","540114","540116","540117","540118","540119","540120","540122","540123","540124","540125","540126","540129","540130","540131","540132","540133","540135","540136","540149","540150","540168","540241","540313","540316","540333","540339","540340","540354","540448","540507","540512","540572","540577","540649","540667","540672","540731","540782","540784","540787","540789","540790","540801","540825","540828","540838","540920","540921","540922","540924","540925","540930","540931","540932","540972","541039","541040","541041","541042","541045","541049","541118","541216","541241","541251","541272","541273","541277","541279","541280","541285","541287","541290","541291","541292","541312","541314","541317","541353","541362","541363","541365","541373","541535","541546","541551","541570","541571","541572","541573","541583","541586","541589","541673","541675","541683","541684","541750","541753","541755","541756","541757","541807","541818","541819","541822","541823","541824","541825","541831","541839","541841","541849","541856","541857","541860","541861","541905","541906","541907","541918","541957","541998","542000","542002","542004","542005","542006","542012","542014","542018","542042","542050","542060","542076","542087","542130","542132","542136","542137","542139","542157","542160","542161","542163","542201","542227","542230","542233","542234","542242","542243","542245","542291","542298","542433","542444","542449","542458","542500","542501","542502","542503","542504","542506","542508","542509","542510","542512","542513","542515","542537","542538","542539","542540","542614","542720","542735","542820","542895","542988","542998","543003","543060","543110","543138","543173","543182","543192","543223","543244","543266","543337","543338","543339","543349","543350","543351","543352","543436","543460","543461","543464","543480","543482","543526","543569","543578","543583","543584","543590","543631","543632","543635","543637","543640","543645","543646","543648","543649","543650","543651","543653","543654","543656","543657","543659","543660","543661","543664","543666","543667","543668","543672","543674","543676","543677","543678","543679","543680","543681","543682","543685","543686","543702","543703","543709","543710","543711","543712","543715","543716","543733","543739","543844","543885","543886","543925","543970","543981","543982","544028","544044","544099","544109","544144","544154","544230","544232","544233","544314","544353","544651","544847","544878","544887","545045","545121","545170","545171","545173","545185","545186","545187","545195","545196","545211","545221","545230","545327","545367","545383","545400","545434","545440","545450","545497","545547","545549","545552","545554","545557","545570","545644","545695","545705","545749","545780","545796","545880","545896","545898","545900","545921","545927","545976","545999","546033","546045","546099","546102","546110","546129","546130","546133","546140","546141","546142","546143","546144","546145","546147","546148","546152","546156","546163","546165","546230","546233","546278","546340","546361","546362","546363","546368","546369","546371","546372","546376","546382","546388","546420","546429","546430","546442","546444","546450","546453","546455","546468","546475","546489","546493","546573","546582","546602","546613","546619","546745","546746","546758","546759","546760","546767","546771","546848","546962","546963","546964","546977","547115","547130","547147","547178","547184","547230","547256","547259","547283","547289","547305","547363","547378","547405","547426","547439","547441","547449","547513","547531","547534","547537","547544","547552","547561","547583","547584","547587","547590","547591","547595","547596","547597","547600","547602","547603","547606","547611","547612","547632","547657","547659","547680","547712","547795","547883","547884","547888","547890","547933","547934","547936","547948","547953","547955","548003","548008","548025","548028","548048","548060","548167","548171","548173","548176","548179","548181","548229","548323","548390","548391","548454","548459","548530","548597","548614","548617","548628","548631","548645","548679","548691","548695","548707","548708","548716","548729","548786","548845","548850","548893","548910","549035","549111","549116","549117","549123","549167","549177","549192","549215","549238","549249","549394","549557","549576","549767","549772","549923","549946","550120","550134","550135","550143","550225","550230","550287","550288","550289","550290","550291","550292","550293","550324","550339","550342","550347","550348","550350","550378","550416","550422","550424","550426","550432","550433","550434","550436","550438","550444","550445","550450","550483","550504","550506","550509","550510","550511","550513","550514","550517","550518","550519","550520","550521","550522","550526","550527","550528","550529","550530","550531","550533","550534","550540","550541","550547","550549","550550","550552","550553","550557","550558","550559","550561","550563","550568","550569","550570","550571","550572","550576","550579","550582","550600","550661","550662","550664","550665","550671","550686","550811","550812","550835","550917","550972","550999","551003","551004","551006","551071","551074","551090","551096","551107","551272","551283","551284","551332","551341","551347","551358","551360","551363","551365","551366","551374","551375","551376","551380","551389","551391","551393","551396","551412","551414","551420","551421","551422","551433","551434","551441","551442","551443","551444","551449","551464","551470","551471","551481","551482","551483","551484","551498","551500","551501","551502","551509","551514","551515","551536","551538","551542","551554","551662","551674","551675","551676","551683","551730","551798","551801","551821","551822","551827","551830","551831","551832","551843","551853","551872","551884","551887","551928","551957","551976","551981","551982","552057","552058","552059","552060","552061","552062","552063","552064","552066","552067","552068","552069","552070","552071","552072","552078","552105","552106","552107","552119","552120","552153","552158","552392","552393","552396","552399","552403","552413","552417","552426","552434","552467","552481","552484","552576","552584","552710","552861","552964","553083","553180","553190","553191","553391","553467","553490","553492","553493","553494","553500","553502","553521","553522","553566","553628","553629","553630","553631","553763","553780","553810","553890","553891","553917","553924","553930","553932","554069","554117","554119","554205","554245","554273","554295","554296","554297","554325","554326","554327","554329","554330","554331","554332","554334","554337","554339","554342","554344","554345","554351","554352","554353","554381","554396","554431","554531","554551","554568","554570","554571","554573","554574","554575","554576","554669","554698","554793","554796","554801","554802","554803","554804","554805","554806","554807","554810","554811","554812","554814","554815","554827","554828","554829","554830","554837","554838","554839","554840","554841","554842","554843","554844","554845","554846","554855","554857","554865","554880","554954","554955","554956","554957","554958","554959","554960","555011","555026","555042","555043","555049","555127","555148","555243","555244","555245","555246","555248","555288","555295","555385","555454","555499","555528","555600","555601","555603","555604","555609","555691","555701","555729","555730","555760","555784","555786","555787","555788","555789","555790","555791","555794","555795","555796","555798","555836","555914","555919","555921","555922","555923","555924","555925","556007","556077","556116","556197","556203","556204","556224","556225","556226","556227","556228","556230","556231","556232","556234","556235","556237","556246","556258","556358","556374","556375","556376","556377","556384","556426","556429","556598","556619","556622","556676","556703","556724","556742","556761","556762","556825","556827","556828","556829","556831","556841","556985","557064","557097","557156","557173","557262","557317","557328","557390","557397","557400","557436","557440","557456","557457","557486","557487","557489","557533","557536","557563","557683","557685","557686","557687","557688","557689","557694","557706","557782","557790","557796","557892","557933","557978","557980","557986","558036","558040","558055","558119","558191","558298","558300","558306","558313","558315","558353","558408","558438","558446","558450","558496","558510","558611","558622","558624","558669","558682","558702","558707","558714","558718","558745","558746","558751","558752","558754","558757","558762","558764","558766","558781","558783","558784","558846","558847","558873","558879","558931","558962","559027","559066","559068","559118","559120","559124","559133","559134","559135","559167","559190","559192","559248","559334","559373","559468","559477","559525","559560","559571","559572","559585","559586","559598","559612","559614","559616","559637","559638","559658","559709","559716","559738","559750","559753","559762","559813","559982","559994","559995","559997","560023","560039","560041","560042","560067","560096","560201","560274","560320","560323","560326","560365","560428","560433","560508","560548","560563","560581","560613","560643","560688","560737","560749","560767","560768","560769","560775","560801","560848","560852","560863","560870","560871","560872","560877","560878","560888","560891","560893","560894","560895","560896","561001","561024","561025","561041","561042","561043","561044","561046","561049","561071","561099","561100","561103","561127","561139","561140","561194","561196","561205","561209","561210","561220","561224","561231","561296","561297","561307","561318","561319","561331","561377","561399","561435","561441","561562","561582","561621","561766","561767","561775","561785","561789","561821","561840","561855","561873","561875","561880","561900","561925","562032","562077","562128","562129","562150","562167","562170","562185","562192","562210","562266","562271","562296","562301","562343","562353","562355","562362","562373","562374","562376","562380","562438","562439","562465","562466","562467","562473","562495","562501","562505","562507","562521","562553","562569","562590","562607","562629","562651","562671","562705","562740","562742","562754","562803","562832","562848","562849","562851","562876","562886","562888","562984","563006","563022","563024","563162","563188","563190","563201","563204","563233","563241","563244","563245","563279","563389","563393","563429","563474","563476","563489","563605","563606","563607","563646","563665","563679","563781","563782","563845","563909","563939","563941","563952","564002","564005","564008","564010","564038","564094","564128","564130","564155","564188","564189","564218","564219","564226","564228","564236","564262","564263","564302","564308","564326","564327","564340","564374","564375","564376","564377","564381","564390","564406","564409","564427","564428","564432","564442","564444","564457","564537","564576","564577","564578","564594","564596","564642","564677","564678","564679","564680","564681","564682","564683","564736","564797","564826","564829","564918","564932","564950","564962","564963","564964","564979","564980","564985","564987","564988","564989","564990","565038","565068","565098","565109","565148","565169","565180","565181","565187","565188","565190","565194","565258","565276","565277","565286","565288","565321","565323","565324","565325","565326","565327","565329","565330","565332","565333","565334","565336","565339","565341","565342","565343","565347","565355","565356","565360","565362","565394","565395","565396","565397","565398","565403","565412","565413","565414","565415","565417","565431","565434","565436","565437","565438","565454","565457","565459","565460","565462","565463","565464","565466","565468","565469","565470","565473","565474","565503","565505","565508","565512","565516","565547","565548","565552","565579","565580","565588","565589","565590","565591","565592","565594","565615","565622","565624","565625","565626","565627","565636","565655","565719","565772","565773","565783","565786","565797","565798","565803","565804","565815","565817","565818","565832","565835","565836","565837","565838","565839","565840","565855","565904","565960","565965","565966","565973","565980","566004","566017","566029","566031","566033","566035","566063","566068","566092","566130","566140","566143","566179","566180","566200","566203","566208","566209","566240","566243","566244","566248","566282","566286","566290","566298","566302","566303","566313","566316","566317","566319","566342","566344","566353","566354","566357","566375","566386","566399","566408","566418","566420","566421","566422","566428","566429","566431","566437","566439","566443","566456","566486","566505","566509","566516","566517","566518","566564","566565","566572","566573","566582","566583","566584","566601","566616","566630","566645","566646","566662","566668","566669","566674","566677","566678","566681","566682","566683","566684","566685","566688","566705","566714","566716","566740","566742","566759","566761","566762","566768","566784","566789","566801","566802","566803","566804","566805","566808","566809","566810","566811","566813","566819","566820","566889","566899","566904","566905","566906","566971","566972","566973","566974","566975","566976","566977","566978","566979","566980","566981","566983","566984","566985","566986","566987","566988","566989","566990","566991","566992","566993","566996","566997","566998","566999","567001","567003","567005","567006","567007","567009","567013","567055","567056","567060","567061","567098","567099","567156","567159","567160","567163","567165","567174","567177","567194","567196","567197","567241","567242","567243","567244","567245","567247","567287","567306","567321","567323","567324","567325","567326","567331","567332","567333","567334","567339","567340","567341","567343","567366","567372","567384","567385","567399","567429","567432","567446","567475","567520","567526","567538","567539","567540","567543","567544","567581","567595","567596","567598","567599","567667","567669","567692","567693","567699","567705","567706","567736","567782","567808","567809","567853","567858","567884","567898","567899","567900","567902","567959","567961","567962","567963","567982","567984","567996","568041","568043","568084","568096","568104","568106","568108","568120","568124","568125","568127","568141","568158","568159","568169","568217","568225","568255","568260","568266","568273","568274","568275","568276","568290","568332","568335","568338","568339","568340","568351","568371","568418","568420","568428","568433","568455","568461","568466","568496","568501","568520","568530","568531","568533","568541","568542","568543","568570","568571","568581","568590","568596","568599","568609","568610","568611","568612","568613","568614","568615","568626","568644","568658","568659","568722","568725","568748","568750","568751","568752","568755","568757","568758","568764","568766","568786","568801","568827","568828","568829","568841","568842","568843","568844","568845","568846","568847","568848","568849","568850","568851","568852","568860","568861","568865","568866","568867","568896","568897","568922","568923","568938","568939","568940","568941","568942","568943","568948","568956","568965","568970","568975","568978","568979","568980","568981","568982","568983","568984","568985","568986","568987","568988","568990","568991","568992","568993","568994","568995","568997","569017","569048","569049","569051","569052","569054","569282","569377","569383","569566","569599","569600","569609","569615","569621","569623","569625","569638","569658","569659","569660","569697","569698","569699","569702","569704","569706","569707","569724","569731","569734","569745","569750","569755","569771","569772","569774","569800","569805","569827","569856","569859","569952","569953","569954","569963","570074","570161","570169","570170","570171","570172","570173","570197","570225","570237","570238","570240","570249","570253","570259","570264","570265","570268","570278","570312","570335","570336","570342","570352","570385","570398","570399","570410","570414","570420","570447","570459","570507","570508","570509","570543","570559","570592","570633","570635","570668","570669","570685","570694","570704","570728","570738","570752","570789","570801","570821","570822","570823","570825","570826","570831","570850","570880","570881","570883","570921","570925","570945","571002","571004","571009","571027","571028","571042","571075","571076","571079","571080","571081","571086","571103","571105","571155","571164","571166","571195","571196","571198","571206","571207","571208","571240","571241","571329","571330","571331","571339","571369","571411","571427","571430","571431","571433","571443","571446","571448","571461","571488","571503","571512","571521","571545","571572","571634","571637","571688","571689","571692","571694","571695","571696","571697","571698","571709","571738","571750","571751","571752","571753","571755","571764","571768","571793","571833","571876","571892","571950","571951","571957","571958","571959","571990","571991","571992","572003","572046","572073","572078","572128","572151","572153","572155","572156","572157","572158","572159","572165","572170","572180","572182","572193","572219","572220","572263","572264","572270","572271","572304","572338","572347","572355","572356","572365","572367","572381","572429","572459","572462","572463","572464","572465","572466","572471","572492","572514","572520","572521","572533","572590","572639","572666","572691","572704","572708","572709","572795","572829","572832","572834","572835","572851","572852","572853","572856","572857","572858","572859","572860","572861","572864","572865","572866","572867","572868","572869","572870","572871","572872","572878","572880","572882","572884","572886","572889","572890","572891","572892","572893","572894","572896","572897","572898","572899","572900","572901","572902","572907","572908","572909","572910","572911","572912","572913","572914","572915","572917","572918","572919","572920","572921","572922","572924","572925","572953","572954","572955","572956","572957","572958","572959","572960","572961","572963","572965","572966","572967","572969","572970","572971","572974","572976","572983","572985","572986","572990","572991","572992","572993","572994","572995","572996","572999","573000","573001","573002","573003","573007","573008","573009","573010","573011","573013","573015","573017","573021","573022","573023","573028","573029","573031","573032","573037","573044","573047","573048","573050","573051","573057","573062","573064","573065","573071","573072","573073","573074","573078","573079","573080","573081","573083","573084","573087","573088","573100","573101","573102","573107","573108","573111","573113","573119","573125","573126","573128","573133","573134","573238","573256","573257","573258","573263","573275","573276","573301","573303","573308","573309","573311","573315","573317","573318","573325","573345","573357","573361","573382","573450","573459","573462","573464","573466","573483","573484","573496","573500","573501","573503","573504","573506","573508","573510","573511","573514","573515","573518","573531","573533","573534","573537","573543","573547","573549","573550","573555","573557","573561","573566","573567","573568","573569","573570","573574","573576","573596","573598","573614","573617","573618","573619","573620","573623","573636","573638","573639","573649","573650","573654","573658","573659","573660","573663","573664","573666","573719","573721","573722","573723","573729","573730","573731","573732","573733","573734","573736","573739","573741","573747","573751","573752","573754","573756","573761","573762","573764","573765","573791","573792","573793","573794","573795","573796","573798","573801","573833","573835","573837","573839","573840","573841","573842","573843","573844","573845","573846","573849","573853","573854","573857","573884","573887","573891","573892","573895","573898","573902","573905","573937","573941","573942","573960","573961","573963","573964","573967","573969","574001","574002","574018","574019","574103","574104","574107","574108","574126","574155","574158","574187","574194","574195","574200","574292","574293","574298","574307","574310","574311","574316","574318","574319","574321","574346","574352","574354","574355","574356","574357","574360","574364","574366","574369","574373","574375","574377","574385","574414","574415","574416","574417","574456","574459","574466","574472","574483","574484","574490","574492","574509","574512","574527","574531","574548","574553","574554","574574","574575","574576","574577","574587","574600","574601","574609","574613","574626","574630","574631","574632","574633","574635","574637","574643","574648","574661","574666","574668","574670","574675","574704","574738","574739","574804","574833"]}],"brands":[{"path":"/brand/4711","names":["4711"],"guides":[]},{"path":"/brand/viktor-and-rolf","names":["viktor & rolf"],"guides":[]},{"path":"/brand/boucheron","names":["boucheron"],"guides":[]},{"path":"/brand/jo-malone","names":["jo malone"],"guides":[]},{"path":"/brand/juicy-couture","names":["juicy couture"],"guides":[]},{"path":"/brand/lancome","names":["lancome"],"guides":[]},{"path":"/brand/parfums-de-marly","names":["parfums de marly"],"guides":[]},{"path":"/brand/ralph-lauren","names":["ralph lauren"],"guides":[]},{"path":"/brand/nautica","names":["nautica"],"guides":[]},{"path":"/brand/cartier","names":["cartier"],"guides":[]},{"path":"/brand/tom-ford","names":["tom ford"],"guides":[]},{"path":"/brand/versace","names":["versace"],"guides":[{"href":"/guides/versace-perfume-questions-and-buying-guide","label":"Versace Perfumes: Crystal Editions, Seasons and Bottle Checks"}]},{"path":"/brand/chanel","names":["chanel"],"guides":[{"href":"/guides/chanel-perfume-questions-and-buying-guide","label":"Chanel Perfumes: N°5, Coco Mademoiselle and Format Questions"}]},{"path":"/brand/dior","names":["dior","christian dior"],"guides":[]},{"path":"/brand/creed","names":["creed"],"guides":[]},{"path":"/brand/yves-saint-laurent","names":["yves saint laurent","ysl"],"guides":[{"href":"/guides/yves-saint-laurent-perfume-questions-and-buying-guide","label":"Yves Saint Laurent Perfumes: Libre, Black Opium and Choosing a First Bottle"}]},{"path":"/brand/armaf","names":["armaf"],"guides":[{"href":"/guides/armaf-perfume-questions-and-buying-guide","label":"Armaf Perfumes: Club de Nuit Versions, Comparisons and Value"}]},{"path":"/brand/calvin-klein","names":["calvin klein"],"guides":[]},{"path":"/brand/hugo-boss","names":["hugo boss"],"guides":[{"href":"/guides/hugo-boss-perfume-questions-and-buying-guide","label":"Hugo Boss Perfumes: Boss Bottled, HUGO and First-Bottle Questions"}]},{"path":"/brand/burberry","names":["burberry"],"guides":[{"href":"/guides/burberry-perfume-questions-and-buying-guide","label":"Burberry Perfumes: Goddess Formats, Her and Everyday Expectations"}]},{"path":"/brand/gucci","names":["gucci"],"guides":[{"href":"/guides/gucci-perfume-questions-and-buying-guide","label":"Gucci Perfumes: Bloom, Flora, Guilty and Collection Choices"}]},{"path":"/brand/giorgio-armani","names":["giorgio armani","armani"],"guides":[{"href":"/guides/giorgio-armani-perfume-questions-and-buying-guide","label":"Giorgio Armani Perfumes: Acqua di Giò Versions and Collection Decisions"}]},{"path":"/brand/paco-rabanne","names":["paco rabanne"],"guides":[{"href":"/guides/paco-rabanne-perfume-questions-and-buying-guide","label":"Paco Rabanne Perfumes: 1 Million, Rabanne Names and Sweetness Questions"}]},{"path":"/brand/dolce-and-gabbana","names":["dolce & gabbana","dolce and gabbana","dolce&gabbana","d&g"],"guides":[]},{"path":"/brand/prada","names":["prada"],"guides":[{"href":"/guides/prada-perfume-questions-and-buying-guide","label":"Prada Perfumes: Paradoxe Refills, Versions and Daily Use"}]},{"path":"/brand/bvlgari","names":["bvlgari","bulgari"],"guides":[{"href":"/guides/bvlgari-perfume-questions-and-buying-guide","label":"Bvlgari Perfumes: Omnia, Man and Luxury Comparisons"}]},{"path":"/brand/mont-blanc","names":["montblanc","mont blanc"],"guides":[]},{"path":"/brand/afnan","names":["afnan"],"guides":[{"href":"/guides/afnan-perfume-questions-and-buying-guide","label":"Afnan Perfumes: 9PM, Supremacy and Resemblance Questions"}]},{"path":"/brand/lattafa","names":["lattafa"],"guides":[]},{"path":"/brand/mancera","names":["mancera"],"guides":[{"href":"/guides/mancera-perfume-questions-and-buying-guide","label":"Mancera Perfumes: Cedrat Boisé, Gourmands and Performance Claims"}]},{"path":"/brand/montale","names":["montale"],"guides":[{"href":"/guides/montale-perfume-questions-and-buying-guide","label":"Montale Perfumes: Intense Café, Aluminum Bottles and Wear Questions"}]},{"path":"/brand/givenchy","names":["givenchy"],"guides":[{"href":"/guides/givenchy-perfume-questions-and-buying-guide","label":"Givenchy Perfumes: L’Interdit, Gentleman and Modern Versions"}]},{"path":"/brand/maison-francis-kurkdjian","names":["maison francis kurkdjian","mfk","kurkdjian","baccarat rouge"],"guides":[{"href":"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide","label":"Maison Francis Kurkdjian Perfumes: Baccarat Rouge Versions, Price and Sampling"}]},{"path":"/brand/carolina-herrera","names":["carolina herrera"],"guides":[{"href":"/guides/carolina-herrera-perfume-questions-and-buying-guide","label":"Carolina Herrera Perfumes: Good Girl Editions, Bottles and Gifting"}]},{"path":"/brand/demeter","names":["demeter"],"guides":[]},{"path":"/brand/al-haramain","names":["al haramain"],"guides":[]},{"path":"/brand/fragluxe","names":["fragluxe"],"guides":[]},{"path":"/brand/maison-alhambra","names":["maison alhambra"],"guides":[]},{"path":"/brand/rasasi","names":["rasasi"],"guides":[]},{"path":"/brand/hermes","names":["hermes","hermès"],"guides":[]},{"path":"/brand/guess","names":["guess"],"guides":[]},{"path":"/brand/kilian","names":["kilian"],"guides":[]},{"path":"/brand/risala","names":["risala"],"guides":[]},{"path":"/brand/xerjoff","names":["xerjoff"],"guides":[]},{"path":"/brand/perry-ellis","names":["perry ellis"],"guides":[]},{"path":"/brand/arabiyat-prestige","names":["arabiyat prestige"],"guides":[]},{"path":"/brand/jimmy-choo","names":["jimmy choo"],"guides":[]},{"path":"/brand/swiss-arabian","names":["swiss arabian"],"guides":[]},{"path":"/brand/fragrance-world","names":["fragrance world"],"guides":[]},{"path":"/brand/dumont-paris","names":["dumont paris"],"guides":[]},{"path":"/brand/police-colognes","names":["police colognes"],"guides":[]},{"path":"/brand/khalis","names":["khalis"],"guides":[]},{"path":"/brand/victorias-secret","names":["victoria's secret","victoria’s secret"],"guides":[]},{"path":"/brand/jo-milano","names":["jo milano"],"guides":[]},{"path":"/brand/guerlain","names":["guerlain"],"guides":[]},{"path":"/brand/elizabeth-arden","names":["elizabeth arden"],"guides":[]},{"path":"/brand/french-avenue","names":["french avenue"],"guides":[]},{"path":"/brand/hamidi","names":["hamidi"],"guides":[]},{"path":"/brand/anfar","names":["anfar"],"guides":[]},{"path":"/brand/jean-paul-gaultier","names":["jean paul gaultier"],"guides":[]},{"path":"/brand/al-zaafaran","names":["al zaafaran"],"guides":[]},{"path":"/brand/riiffs","names":["riiffs"],"guides":[]},{"path":"/brand/tiziana-terenzi","names":["tiziana terenzi"],"guides":[]},{"path":"/brand/ajmal","names":["ajmal"],"guides":[]},{"path":"/brand/liz-claiborne","names":["liz claiborne"],"guides":[]},{"path":"/brand/coach","names":["coach"],"guides":[]},{"path":"/brand/salvatore-ferragamo","names":["salvatore ferragamo"],"guides":[]},{"path":"/brand/lacoste","names":["lacoste"],"guides":[]},{"path":"/brand/alexandre-j","names":["alexandre j"],"guides":[]},{"path":"/brand/penhaligons","names":["penhaligon's","penhaligon’s"],"guides":[]},{"path":"/brand/acqua-di-parma","names":["acqua di parma"],"guides":[]},{"path":"/brand/frederic-malle","names":["frederic malle"],"guides":[]},{"path":"/brand/roja-parfums","names":["roja parfums"],"guides":[]},{"path":"/brand/clive-christian","names":["clive christian"],"guides":[]},{"path":"/brand/nishane","names":["nishane"],"guides":[]},{"path":"/brand/ds-and-durga","names":["d.s. & durga"],"guides":[]},{"path":"/brand/oscar-de-la-renta","names":["oscar de la renta"],"guides":[]},{"path":"/brand/jacques-bogart","names":["jacques bogart"],"guides":[]},{"path":"/brand/maison-margiela","names":["maison margiela"],"guides":[]},{"path":"/brand/narciso-rodriguez","names":["narciso rodriguez"],"guides":[]},{"path":"/brand/donna-karan","names":["donna karan"],"guides":[]},{"path":"/brand/bharara-beauty","names":["bharara beauty"],"guides":[]},{"path":"/brand/clean","names":["clean"],"guides":[]},{"path":"/brand/azzaro","names":["azzaro"],"guides":[]},{"path":"/brand/ariana-grande","names":["ariana grande"],"guides":[]},{"path":"/brand/banana-republic","names":["banana republic"],"guides":[]},{"path":"/brand/franck-boclet","names":["franck boclet"],"guides":[]},{"path":"/brand/davidoff","names":["davidoff"],"guides":[]},{"path":"/brand/flavia","names":["flavia"],"guides":[]},{"path":"/brand/disney","names":["disney"],"guides":[]},{"path":"/brand/cacharel","names":["cacharel"],"guides":[]},{"path":"/brand/dana","names":["dana"],"guides":[]},{"path":"/brand/benetton","names":["benetton"],"guides":[]},{"path":"/brand/antonio-banderas","names":["antonio banderas"],"guides":[]},{"path":"/brand/elizabeth-taylor","names":["elizabeth taylor"],"guides":[]},{"path":"/brand/estee-lauder","names":["estee lauder"],"guides":[]},{"path":"/brand/elie-saab","names":["elie saab"],"guides":[]},{"path":"/brand/moschino","names":["moschino"],"guides":[]},{"path":"/brand/kenzo","names":["kenzo"],"guides":[]},{"path":"/brand/issey-miyake","names":["issey miyake"],"guides":[]},{"path":"/brand/rochas","names":["rochas"],"guides":[]},{"path":"/brand/lanvin","names":["lanvin"],"guides":[]},{"path":"/brand/chopard","names":["chopard"],"guides":[]},{"path":"/brand/lalique","names":["lalique"],"guides":[]},{"path":"/brand/john-varvatos","names":["john varvatos"],"guides":[]},{"path":"/brand/tommy-hilfiger","names":["tommy hilfiger"],"guides":[]},{"path":"/brand/kenneth-cole","names":["kenneth cole"],"guides":[]},{"path":"/brand/al-rehab","names":["al-rehab"],"guides":[]},{"path":"/brand/orientica","names":["orientica"],"guides":[]},{"path":"/brand/khadlaj","names":["khadlaj"],"guides":[]},{"path":"/brand/paris-corner","names":["paris corner"],"guides":[]},{"path":"/brand/reyane-tradition","names":["reyane tradition"],"guides":[]},{"path":"/brand/lomani","names":["lomani"],"guides":[]},{"path":"/brand/jeanne-arthes","names":["jeanne arthes"],"guides":[]},{"path":"/brand/franck-olivier","names":["franck olivier"],"guides":[]},{"path":"/brand/mercedes-benz","names":["mercedes benz"],"guides":[]},{"path":"/brand/azha","names":["azha"],"guides":[]},{"path":"/brand/michael-malul","names":["michael malul"],"guides":[]},{"path":"/brand/marc-jacobs","names":["marc jacobs"],"guides":[]},{"path":"/brand/yardley-london","names":["yardley london"],"guides":[]},{"path":"/brand/thierry-mugler","names":["thierry mugler"],"guides":[]},{"path":"/brand/paris-hilton","names":["paris hilton"],"guides":[]},{"path":"/brand/vince-camuto","names":["vince camuto"],"guides":[]},{"path":"/brand/etat-libre-dorange","names":["etat libre d'orange","etat libre d’orange"],"guides":[]},{"path":"/brand/valentino","names":["valentino"],"guides":[]},{"path":"/brand/parfums-de-coeur","names":["parfums de coeur"],"guides":[]},{"path":"/brand/sapil","names":["sapil"],"guides":[]},{"path":"/brand/juliette-has-a-gun","names":["juliette has a gun"],"guides":[]},{"path":"/brand/nusuk","names":["nusuk"],"guides":[]},{"path":"/brand/byredo","names":["byredo"],"guides":[]},{"path":"/brand/roberto-cavalli","names":["roberto cavalli"],"guides":[]},{"path":"/brand/joop","names":["joop!"],"guides":[]},{"path":"/brand/cristiano-ronaldo","names":["cristiano ronaldo"],"guides":[]},{"path":"/brand/mind-games","names":["mind games"],"guides":[]},{"path":"/brand/chloe","names":["chloe"],"guides":[]},{"path":"/brand/jean-patou","names":["jean patou"],"guides":[]},{"path":"/brand/memo","names":["memo"],"guides":[]},{"path":"/brand/jesus-del-pozo","names":["jesus del pozo"],"guides":[]},{"path":"/brand/v-canto","names":["v canto"],"guides":[]},{"path":"/brand/adidas","names":["adidas"],"guides":[]},{"path":"/brand/english-laundry","names":["english laundry"],"guides":[]}],"bySku":{"400012":[{"href":"/guides/is-givenchy-authentic-how-to-verify","label":"Is Givenchy Authentic? Evidence and Verification Limits"},{"href":"/guides/best-givenchy-gift","label":"Givenchy fragrance gifts: choose for the recipient"}],"400028":[{"href":"/guides/is-calvin-klein-authentic-how-to-verify","label":"Is Calvin Klein Perfume Authentic? Bottle and Seller Checks"},{"href":"/guides/best-calvin-klein-gift","label":"Calvin Klein Fragrance Gifts: How to Choose"}],"400037":[{"href":"/guides/top-10-office-safe-fragrances","label":"Workplace Fragrances: Shared Spaces and Personal Preferences"},{"href":"/guides/is-calvin-klein-authentic-how-to-verify","label":"Is Calvin Klein Perfume Authentic? Bottle and Seller Checks"},{"href":"/guides/best-calvin-klein-gift","label":"Calvin Klein Fragrance Gifts: How to Choose"}],"400050":[{"href":"/guides/best-first-perfume-for-teenagers","label":"First Perfume and Cologne: Beginner Bottles by Budget and Occasion"}],"400068":[{"href":"/guides/best-travel-size-fragrances","label":"Best Travel-Size Fragrances for Flying (TSA-Approved Under 3.4 oz)"},{"href":"/guides/niche-vs-designer-fragrances","label":"Niche vs Designer Fragrances: What's the Difference and Which Should You Buy?"}],"400105":[{"href":"/guides/yves-saint-laurent-perfume-questions-and-buying-guide","label":"Yves Saint Laurent Perfumes: Libre, Black Opium and Choosing a First Bottle"},{"href":"/guides/best-date-night-perfumes-for-women","label":"Date Night Perfumes for Women: Choosing for the Setting"},{"href":"/guides/best-winter-colognes-for-men","label":"Winter Colognes for Men: How to Choose Warm and Spicy Scents"},{"href":"/guides/top-10-celebrity-inspired-fragrances","label":"Celebrity Fragrances: Compare Before Choosing"},{"href":"/guides/fragrance-finder-which-perfume-suits-me","label":"Fragrance Finder: Which Perfume or Cologne Should I Buy? (2026 Guide)"},{"href":"/guides/best-oud-fragrances-under-100","label":"Best Oud Fragrances Under $100 (2026 Guide)"},{"href":"/guides/is-yves-saint-laurent-authentic-how-to-verify","label":"Is Yves Saint Laurent Authentic? Evidence and Verification Limits"},{"href":"/guides/best-yves-saint-laurent-gift","label":"Yves Saint Laurent fragrance gifts: choose for the recipient"}],"400148":[{"href":"/guides/is-givenchy-authentic-how-to-verify","label":"Is Givenchy Authentic? Evidence and Verification Limits"},{"href":"/guides/best-givenchy-gift","label":"Givenchy fragrance gifts: choose for the recipient"}],"400231":[{"href":"/guides/10-luxury-designer-cologne-clones","label":"Designer Cologne Alternatives: Compare Before Buying"},{"href":"/guides/best-niche-unisex-fragrances-2024","label":"Niche and Unisex Fragrances: A Style Guide"},{"href":"/guides/is-paco-rabanne-authentic-how-to-verify","label":"Is Paco Rabanne Authentic? Evidence and Verification Limits"},{"href":"/guides/best-paco-rabanne-gift","label":"Paco Rabanne fragrance gifts: choose for the recipient"}],"400500":[{"href":"/guides/calvin-klein-perfume-best-popular-beauty-guide","label":"Calvin Klein Perfume: Popular Classics, Best Choices and Beauty"}],"400595":[{"href":"/guides/givenchy-perfume-questions-and-buying-guide","label":"Givenchy Perfumes: L’Interdit, Gentleman and Modern Versions"}],"400700":[{"href":"/guides/is-dior-authentic-how-to-verify","label":"Is Dior Authentic? Evidence and Verification Limits"},{"href":"/guides/best-dior-gift","label":"Dior fragrance gifts: choose for the recipient"}],"400707":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"},{"href":"/guides/is-dior-authentic-how-to-verify","label":"Is Dior Authentic? Evidence and Verification Limits"},{"href":"/guides/best-dior-gift","label":"Dior fragrance gifts: choose for the recipient"}],"400725":[{"href":"/guides/ralph-lauren-perfume-questions-and-buying-guide","label":"Ralph Lauren Perfumes: Ralph’s Club, Polo and Replacement Questions"}],"401019":[{"href":"/guides/best-date-night-perfumes-for-women","label":"Date Night Perfumes for Women: Choosing for the Setting"},{"href":"/guides/fragrance-families-explained","label":"Fragrance Families Explained: Fresh, Floral, Woody, Oriental & More (2026 Guide)"},{"href":"/guides/is-versace-authentic-how-to-verify","label":"Is Versace Authentic? Evidence and Verification Limits"},{"href":"/guides/best-versace-gift","label":"Versace fragrance gifts: choose for the recipient"}],"401043":[{"href":"/guides/is-yves-saint-laurent-authentic-how-to-verify","label":"Is Yves Saint Laurent Authentic? Evidence and Verification Limits"},{"href":"/guides/best-yves-saint-laurent-gift","label":"Yves Saint Laurent fragrance gifts: choose for the recipient"}],"401098":[{"href":"/guides/ralph-lauren-perfume-questions-and-buying-guide","label":"Ralph Lauren Perfumes: Ralph’s Club, Polo and Replacement Questions"}],"402086":[{"href":"/guides/best-beginner-fragrances-for-men","label":"Best Cologne for Beginners: 5 Entry Level Picks"}],"402113":[{"href":"/guides/lancome-perfume-questions-and-buying-guide","label":"Lancôme Perfumes: La Vie Est Belle, Idôle and Refill Checks"}],"402420":[{"href":"/guides/is-burberry-authentic-how-to-verify","label":"Is Burberry Authentic? Evidence and Verification Limits"},{"href":"/guides/best-burberry-gift","label":"Burberry fragrance gifts: choose for the recipient"}],"402424":[{"href":"/guides/build-a-5-fragrance-wardrobe","label":"Build a 5-Fragrance Wardrobe: The Only Scents You Need"},{"href":"/guides/top-10-long-lasting-summer-colognes-men","label":"Summer Colognes for Men: Styles and Wear Expectations"},{"href":"/guides/top-10-office-safe-fragrances","label":"Workplace Fragrances: Shared Spaces and Personal Preferences"},{"href":"/guides/best-beginner-fragrances-for-men","label":"Best Cologne for Beginners: 5 Entry Level Picks"},{"href":"/guides/fragrance-finder-which-perfume-suits-me","label":"Fragrance Finder: Which Perfume or Cologne Should I Buy? (2026 Guide)"},{"href":"/guides/fragrance-families-explained","label":"Fragrance Families Explained: Fresh, Floral, Woody, Oriental & More (2026 Guide)"},{"href":"/guides/why-perfume-smells-different-on-everyone","label":"Why Does Perfume Smell Different on Me? (Skin Chemistry Explained)"},{"href":"/guides/best-first-perfume-for-teenagers","label":"First Perfume and Cologne: Beginner Bottles by Budget and Occasion"},{"href":"/guides/how-to-layer-fragrances","label":"Layering fragrances: compare combinations without fixed rules"},{"href":"/guides/bleu-de-chanel-edp-vs-parfum","label":"Bleu de Chanel EDP vs Parfum: Which Should You Buy? (2026)"},{"href":"/guides/is-burberry-authentic-how-to-verify","label":"Is Burberry Authentic? Evidence and Verification Limits"},{"href":"/guides/best-burberry-gift","label":"Burberry fragrance gifts: choose for the recipient"},{"href":"/guides/is-montblanc-authentic-how-to-verify","label":"Is Montblanc Authentic? Evidence and Verification Limits"},{"href":"/guides/best-montblanc-gift","label":"Montblanc fragrance gifts: choose for the recipient"}],"402820":[{"href":"/guides/ralph-lauren-perfume-questions-and-buying-guide","label":"Ralph Lauren Perfumes: Ralph’s Club, Polo and Replacement Questions"}],"403207":[{"href":"/guides/is-hugo-boss-authentic-how-to-verify","label":"Is Hugo Boss Authentic? Evidence and Verification Limits"},{"href":"/guides/best-hugo-boss-gift","label":"Hugo Boss fragrance gifts: choose for the recipient"}],"403606":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"405020":[{"href":"/guides/is-dior-authentic-how-to-verify","label":"Is Dior Authentic? Evidence and Verification Limits"},{"href":"/guides/best-dior-gift","label":"Dior fragrance gifts: choose for the recipient"}],"405021":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"411205":[{"href":"/guides/build-a-5-fragrance-wardrobe","label":"Build a 5-Fragrance Wardrobe: The Only Scents You Need"},{"href":"/guides/how-to-choose-your-signature-scent","label":"How to Choose Your Signature Scent — Complete Fragrance Buying Guide"},{"href":"/guides/fragrance-finder-which-perfume-suits-me","label":"Fragrance Finder: Which Perfume or Cologne Should I Buy? (2026 Guide)"},{"href":"/guides/fragrance-families-explained","label":"Fragrance Families Explained: Fresh, Floral, Woody, Oriental & More (2026 Guide)"},{"href":"/guides/why-perfume-smells-different-on-everyone","label":"Why Does Perfume Smell Different on Me? (Skin Chemistry Explained)"},{"href":"/guides/how-to-layer-fragrances","label":"Layering fragrances: compare combinations without fixed rules"},{"href":"/guides/sauvage-edp-vs-sauvage-elixir","label":"Dior Sauvage EDP vs Elixir: Which Is Worth It in 2026?"},{"href":"/guides/is-dolce-gabbana-authentic-how-to-verify","label":"Is Dolce & Gabbana Authentic? Evidence and Verification Limits"},{"href":"/guides/best-dolce-gabbana-gift","label":"Dolce & Gabbana fragrance gifts: choose for the recipient"},{"href":"/guides/is-montblanc-authentic-how-to-verify","label":"Is Montblanc Authentic? Evidence and Verification Limits"},{"href":"/guides/best-montblanc-gift","label":"Montblanc fragrance gifts: choose for the recipient"}],"412776":[{"href":"/guides/build-a-5-fragrance-wardrobe","label":"Build a 5-Fragrance Wardrobe: The Only Scents You Need"},{"href":"/guides/top-10-long-lasting-summer-colognes-men","label":"Summer Colognes for Men: Styles and Wear Expectations"},{"href":"/guides/10-luxury-designer-cologne-clones","label":"Designer Cologne Alternatives: Compare Before Buying"},{"href":"/guides/best-niche-unisex-fragrances-2024","label":"Niche and Unisex Fragrances: A Style Guide"},{"href":"/guides/is-giorgio-armani-authentic-how-to-verify","label":"Is Giorgio Armani Authentic? Evidence and Verification Limits"},{"href":"/guides/best-giorgio-armani-gift","label":"Giorgio Armani fragrance gifts: choose for the recipient"}],"412777":[{"href":"/guides/is-giorgio-armani-authentic-how-to-verify","label":"Is Giorgio Armani Authentic? Evidence and Verification Limits"},{"href":"/guides/best-giorgio-armani-gift","label":"Giorgio Armani fragrance gifts: choose for the recipient"}],"413158":[{"href":"/guides/is-carolina-herrera-authentic-how-to-verify","label":"Is Carolina Herrera Authentic? Evidence and Verification Limits"},{"href":"/guides/best-carolina-herrera-gift","label":"Carolina Herrera fragrance gifts: choose for the recipient"}],"413209":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"413785":[{"href":"/guides/top-10-office-safe-fragrances","label":"Workplace Fragrances: Shared Spaces and Personal Preferences"},{"href":"/guides/is-gucci-authentic-how-to-verify","label":"Is Gucci Authentic? Evidence and Verification Limits"},{"href":"/guides/best-gucci-gift","label":"Gucci fragrance gifts: choose for the recipient"}],"414057":[{"href":"/guides/hugo-boss-perfume-questions-and-buying-guide","label":"Hugo Boss Perfumes: Boss Bottled, HUGO and First-Bottle Questions"}],"414254":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"414270":[{"href":"/guides/boucheron-perfume-questions-and-buying-guide","label":"Boucheron Perfumes: Quatre, Classic Names and Jewelry-Inspired Design"}],"414604":[{"href":"/guides/carolina-herrera-perfume-questions-and-buying-guide","label":"Carolina Herrera Perfumes: Good Girl Editions, Bottles and Gifting"}],"416381":[{"href":"/guides/is-bvlgari-authentic-how-to-verify","label":"Is Bvlgari Authentic? Evidence and Verification Limits"},{"href":"/guides/best-bvlgari-gift","label":"Bvlgari fragrance gifts: choose for the recipient"}],"416537":[{"href":"/guides/best-fragrances-under-100","label":"10 Best Designer Fragrances Under $100 (2026 Outlet Guide)"}],"416544":[{"href":"/guides/giorgio-armani-perfume-questions-and-buying-guide","label":"Giorgio Armani Perfumes: Acqua di Giò Versions and Collection Decisions"}],"417593":[{"href":"/guides/boucheron-perfume-questions-and-buying-guide","label":"Boucheron Perfumes: Quatre, Classic Names and Jewelry-Inspired Design"}],"418742":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"419388":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"420446":[{"href":"/guides/versace-perfume-questions-and-buying-guide","label":"Versace Perfumes: Crystal Editions, Seasons and Bottle Checks"}],"420986":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"},{"href":"/guides/best-woody-fragrances","label":"10 Best Woody Fragrances for Men & Women (2026 Guide)"}],"421614":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"},{"href":"/guides/is-creed-authentic-how-to-verify","label":"Is Creed Authentic? Evidence and Verification Limits"},{"href":"/guides/best-creed-gift","label":"Creed fragrance gifts: choose for the recipient"}],"422976":[{"href":"/guides/best-aquatic-fragrances","label":"10 Best Aquatic Fragrances (Ocean-Fresh Scents)"}],"422977":[{"href":"/guides/is-creed-authentic-how-to-verify","label":"Is Creed Authentic? Evidence and Verification Limits"},{"href":"/guides/best-creed-gift","label":"Creed fragrance gifts: choose for the recipient"}],"423278":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"424727":[{"href":"/guides/burberry-perfume-questions-and-buying-guide","label":"Burberry Perfumes: Goddess Formats, Her and Everyday Expectations"}],"424728":[{"href":"/guides/affordable-winter-perfumes-women","label":"Top Cozy Winter Perfumes for Women Under $50"}],"425072":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"425075":[{"href":"/guides/nautica-perfume-questions-and-buying-guide","label":"Nautica Perfumes: Voyage, Freshness and Budget Expectations"},{"href":"/guides/best-beginner-fragrances-for-men","label":"Best Cologne for Beginners: 5 Entry Level Picks"},{"href":"/guides/best-affordable-fragrances-under-50","label":"Best Designer Fragrances Under $50 (2026 Outlet Buyer's Guide)"},{"href":"/guides/best-first-perfume-for-teenagers","label":"First Perfume and Cologne: Beginner Bottles by Budget and Occasion"}],"427251":[{"href":"/guides/versace-perfume-questions-and-buying-guide","label":"Versace Perfumes: Crystal Editions, Seasons and Bottle Checks"}],"428965":[{"href":"/guides/is-bvlgari-authentic-how-to-verify","label":"Is Bvlgari Authentic? Evidence and Verification Limits"},{"href":"/guides/best-bvlgari-gift","label":"Bvlgari fragrance gifts: choose for the recipient"}],"429247":[{"href":"/guides/best-beginner-fragrances-for-men","label":"Best Cologne for Beginners: 5 Entry Level Picks"}],"429836":[{"href":"/guides/how-to-make-perfume-last-longer","label":"The Science of Application: How to Properly Apply Perfume to Make It Last All Day"},{"href":"/guides/how-to-store-cologne","label":"How to Safely Store Your Luxury Cologne Collection to Prevent Spoilage"},{"href":"/guides/best-oud-fragrances-under-100","label":"Best Oud Fragrances Under $100 (2026 Guide)"},{"href":"/guides/is-paco-rabanne-authentic-how-to-verify","label":"Is Paco Rabanne Authentic? Evidence and Verification Limits"},{"href":"/guides/best-paco-rabanne-gift","label":"Paco Rabanne fragrance gifts: choose for the recipient"}],"429839":[{"href":"/guides/viktor-rolf-perfume-questions-and-buying-guide","label":"Viktor & Rolf Perfumes: Flowerbomb, Spicebomb and Version Checks"}],"434478":[{"href":"/guides/best-fragrances-under-100","label":"10 Best Designer Fragrances Under $100 (2026 Outlet Guide)"}],"434507":[{"href":"/guides/best-unisex-fragrances-2026","label":"Best Unisex Fragrances of 2026 (Tested Picks Under $100)"}],"436525":[{"href":"/guides/is-gucci-authentic-how-to-verify","label":"Is Gucci Authentic? Evidence and Verification Limits"},{"href":"/guides/best-gucci-gift","label":"Gucci fragrance gifts: choose for the recipient"}],"439640":[{"href":"/guides/versace-perfume-questions-and-buying-guide","label":"Versace Perfumes: Crystal Editions, Seasons and Bottle Checks"}],"439949":[{"href":"/guides/best-winter-colognes-for-men","label":"Winter Colognes for Men: How to Choose Warm and Spicy Scents"},{"href":"/guides/is-hugo-boss-authentic-how-to-verify","label":"Is Hugo Boss Authentic? Evidence and Verification Limits"},{"href":"/guides/best-hugo-boss-gift","label":"Hugo Boss fragrance gifts: choose for the recipient"}],"440210":[{"href":"/guides/hugo-boss-perfume-questions-and-buying-guide","label":"Hugo Boss Perfumes: Boss Bottled, HUGO and First-Bottle Questions"}],"444015":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"445526":[{"href":"/guides/nautica-perfume-questions-and-buying-guide","label":"Nautica Perfumes: Voyage, Freshness and Budget Expectations"}],"445907":[{"href":"/guides/is-burberry-authentic-how-to-verify","label":"Is Burberry Authentic? Evidence and Verification Limits"},{"href":"/guides/best-burberry-gift","label":"Burberry fragrance gifts: choose for the recipient"}],"445931":[{"href":"/guides/is-paco-rabanne-authentic-how-to-verify","label":"Is Paco Rabanne Authentic? Evidence and Verification Limits"},{"href":"/guides/best-paco-rabanne-gift","label":"Paco Rabanne fragrance gifts: choose for the recipient"}],"445989":[{"href":"/guides/is-dolce-gabbana-authentic-how-to-verify","label":"Is Dolce & Gabbana Authentic? Evidence and Verification Limits"},{"href":"/guides/best-dolce-gabbana-gift","label":"Dolce & Gabbana fragrance gifts: choose for the recipient"}],"446012":[{"href":"/guides/is-givenchy-authentic-how-to-verify","label":"Is Givenchy Authentic? Evidence and Verification Limits"},{"href":"/guides/best-givenchy-gift","label":"Givenchy fragrance gifts: choose for the recipient"}],"446380":[{"href":"/guides/is-bvlgari-authentic-how-to-verify","label":"Is Bvlgari Authentic? Evidence and Verification Limits"},{"href":"/guides/best-bvlgari-gift","label":"Bvlgari fragrance gifts: choose for the recipient"}],"446694":[{"href":"/guides/is-versace-authentic-how-to-verify","label":"Is Versace Authentic? Evidence and Verification Limits"},{"href":"/guides/best-versace-gift","label":"Versace fragrance gifts: choose for the recipient"}],"450140":[{"href":"/guides/is-hugo-boss-authentic-how-to-verify","label":"Is Hugo Boss Authentic? Evidence and Verification Limits"},{"href":"/guides/best-hugo-boss-gift","label":"Hugo Boss fragrance gifts: choose for the recipient"}],"450237":[{"href":"/guides/tom-ford-perfume-scents-value-and-buying-guide","label":"Tom Ford Perfumes: Scent Choices, Value, Wear and Compliment Questions"}],"453483":[{"href":"/guides/is-versace-authentic-how-to-verify","label":"Is Versace Authentic? Evidence and Verification Limits"},{"href":"/guides/best-versace-gift","label":"Versace fragrance gifts: choose for the recipient"}],"454661":[{"href":"/guides/juicy-couture-perfume-questions-and-buying-guide","label":"Juicy Couture Perfumes: Viva La Juicy Flankers, Sweetness and Gifting"}],"456675":[{"href":"/guides/how-to-make-perfume-last-longer","label":"The Science of Application: How to Properly Apply Perfume to Make It Last All Day"},{"href":"/guides/how-to-store-cologne","label":"How to Safely Store Your Luxury Cologne Collection to Prevent Spoilage"},{"href":"/guides/best-fragrance-discounters-2026","label":"Best Fragrance Discounters 2026: Who to Trust for Authentic Designer Perfume"},{"href":"/guides/best-summer-perfumes-women-2026","label":"Best Summer Perfumes for Women 2026: Fresh, Light & Heat-Proof Picks"},{"href":"/guides/how-to-buy-perfume-online-safely","label":"How to Buy Perfume Online Safely in 2026: A Shopper's Trust Checklist"}],"457587":[{"href":"/guides/is-carolina-herrera-authentic-how-to-verify","label":"Is Carolina Herrera Authentic? Evidence and Verification Limits"},{"href":"/guides/best-carolina-herrera-gift","label":"Carolina Herrera fragrance gifts: choose for the recipient"}],"458682":[{"href":"/guides/is-prada-authentic-how-to-verify","label":"Is Prada Authentic? Evidence and Verification Limits"},{"href":"/guides/best-prada-gift","label":"Prada fragrance gifts: choose for the recipient"}],"460226":[{"href":"/guides/nautica-perfume-questions-and-buying-guide","label":"Nautica Perfumes: Voyage, Freshness and Budget Expectations"}],"462271":[{"href":"/guides/dolce-gabbana-perfume-questions-and-buying-guide","label":"Dolce & Gabbana Perfumes: Light Blue Editions, The One and Seasonal Choices"}],"463402":[{"href":"/guides/best-spicy-oriental-fragrances","label":"10 Best Spicy Oriental Fragrances (Bold & Warm)"},{"href":"/guides/10-luxury-designer-cologne-clones","label":"Designer Cologne Alternatives: Compare Before Buying"},{"href":"/guides/best-niche-unisex-fragrances-2024","label":"Niche and Unisex Fragrances: A Style Guide"},{"href":"/guides/how-to-choose-your-signature-scent","label":"How to Choose Your Signature Scent — Complete Fragrance Buying Guide"},{"href":"/guides/top-10-celebrity-inspired-fragrances","label":"Celebrity Fragrances: Compare Before Choosing"},{"href":"/guides/how-to-make-perfume-last-longer","label":"The Science of Application: How to Properly Apply Perfume to Make It Last All Day"},{"href":"/guides/how-to-store-cologne","label":"How to Safely Store Your Luxury Cologne Collection to Prevent Spoilage"},{"href":"/guides/best-oud-fragrances-under-100","label":"Best Oud Fragrances Under $100 (2026 Guide)"},{"href":"/guides/is-tom-ford-authentic-how-to-verify","label":"Is Tom Ford Authentic? Evidence and Verification Limits"},{"href":"/guides/best-tom-ford-gift","label":"Tom Ford fragrance gifts: choose for the recipient"},{"href":"/guides/best-fragrance-discounters-2026","label":"Best Fragrance Discounters 2026: Who to Trust for Authentic Designer Perfume"},{"href":"/guides/best-summer-perfumes-women-2026","label":"Best Summer Perfumes for Women 2026: Fresh, Light & Heat-Proof Picks"},{"href":"/guides/how-to-buy-perfume-online-safely","label":"How to Buy Perfume Online Safely in 2026: A Shopper's Trust Checklist"}],"464383":[{"href":"/guides/top-10-long-lasting-summer-colognes-men","label":"Summer Colognes for Men: Styles and Wear Expectations"}],"465186":[{"href":"/guides/calvin-klein-perfume-best-popular-beauty-guide","label":"Calvin Klein Perfume: Popular Classics, Best Choices and Beauty"}],"467077":[{"href":"/guides/paco-rabanne-perfume-questions-and-buying-guide","label":"Paco Rabanne Perfumes: 1 Million, Rabanne Names and Sweetness Questions"}],"467432":[{"href":"/guides/is-yves-saint-laurent-authentic-how-to-verify","label":"Is Yves Saint Laurent Authentic? Evidence and Verification Limits"},{"href":"/guides/best-yves-saint-laurent-gift","label":"Yves Saint Laurent fragrance gifts: choose for the recipient"}],"476602":[{"href":"/guides/calvin-klein-perfume-best-popular-beauty-guide","label":"Calvin Klein Perfume: Popular Classics, Best Choices and Beauty"}],"482466":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"489386":[{"href":"/guides/paco-rabanne-perfume-questions-and-buying-guide","label":"Paco Rabanne Perfumes: 1 Million, Rabanne Names and Sweetness Questions"}],"491718":[{"href":"/guides/is-prada-authentic-how-to-verify","label":"Is Prada Authentic? Evidence and Verification Limits"},{"href":"/guides/best-prada-gift","label":"Prada fragrance gifts: choose for the recipient"}],"492296":[{"href":"/guides/prada-perfume-questions-and-buying-guide","label":"Prada Perfumes: Paradoxe Refills, Versions and Daily Use"},{"href":"/guides/is-prada-authentic-how-to-verify","label":"Is Prada Authentic? Evidence and Verification Limits"},{"href":"/guides/best-prada-gift","label":"Prada fragrance gifts: choose for the recipient"}],"497589":[{"href":"/guides/montblanc-perfume-questions-and-buying-guide","label":"Montblanc Perfumes: Explorer, Legend and Accessible Buying Choices"}],"497824":[{"href":"/guides/lancome-perfume-questions-and-buying-guide","label":"Lancôme Perfumes: La Vie Est Belle, Idôle and Refill Checks"},{"href":"/guides/best-gourmand-fragrances","label":"10 Best Gourmand Fragrances (Sweet, Warm & Addictive)"}],"497875":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"},{"href":"/guides/club-de-nuit-intense-man-vs-aventus","label":"Club de Nuit Intense Man vs Aventus: Compare Exact Editions"},{"href":"/guides/how-to-spot-fake-perfume","label":"How to Spot Fake Perfume: Checks, Limits and Safer Buying"}],"498150":[{"href":"/guides/versace-eros-edt-vs-edp-vs-parfum","label":"Versace Eros EDT vs EDP vs Parfum: Which Version Fits You?"}],"498578":[{"href":"/guides/how-to-read-batch-codes","label":"Perfume batch codes: what to check and what they cannot prove"},{"href":"/guides/sauvage-vs-bleu-de-chanel","label":"Dior Sauvage vs Bleu de Chanel: Which Should You Buy in 2026?"},{"href":"/guides/niche-vs-designer-fragrances","label":"Niche vs Designer Fragrances: What's the Difference and Which Should You Buy?"},{"href":"/guides/best-perfume-for-gym-and-workout","label":"Best Perfume for the Gym or Workout (Fresh, Gym-Safe Picks)"},{"href":"/guides/what-is-sillage-and-projection","label":"What Is Sillage? Perfume Projection Explained (And How to Control It)"},{"href":"/guides/best-perfume-for-first-date","label":"Best Perfume for a First Date (2026 Picks That Won't Overwhelm)"},{"href":"/guides/how-to-make-cologne-project-longer","label":"How to Make Cologne Last All Day and Project More (2026 Tips)"},{"href":"/guides/lattafa-khamrah-vs-qahwa","label":"Lattafa Khamrah vs Qahwa: Which Clone Should You Buy? (2026)"},{"href":"/guides/ysl-libre-vs-mon-paris","label":"YSL Libre vs YSL Mon Paris: Which Should You Buy? (2026)"},{"href":"/guides/creed-aventus-vs-aventus-cologne","label":"Creed Aventus vs Aventus Cologne: What's the Difference? (2026)"},{"href":"/guides/best-tom-ford-for-the-office","label":"Tom Ford fragrances for work: what to check before choosing"},{"href":"/guides/tom-ford-vs-creed","label":"Tom Ford vs Creed: compare exact fragrances, not whole brands"},{"href":"/guides/best-tom-ford-fragrances-under-50","label":"Tom Ford on a $50 budget: compare the exact listing"},{"href":"/guides/best-versace-for-the-office","label":"Versace fragrances for work: what to check before choosing"},{"href":"/guides/versace-vs-dior","label":"Versace vs Dior: compare exact fragrances, not whole brands"},{"href":"/guides/best-versace-fragrances-under-50","label":"Versace on a $50 budget: compare the exact listing"},{"href":"/guides/best-chanel-for-the-office","label":"Chanel fragrances for work: what to check before choosing"},{"href":"/guides/chanel-vs-dior","label":"Chanel vs Dior: compare exact fragrances, not whole brands"},{"href":"/guides/best-chanel-fragrances-under-50","label":"Chanel on a $50 budget: compare the exact listing"},{"href":"/guides/best-dior-for-the-office","label":"Dior fragrances for work: what to check before choosing"},{"href":"/guides/dior-vs-chanel","label":"Dior vs Chanel: compare exact fragrances, not whole brands"},{"href":"/guides/best-dior-fragrances-under-50","label":"Dior on a $50 budget: compare the exact listing"},{"href":"/guides/best-creed-for-the-office","label":"Creed fragrances for work: what to check before choosing"},{"href":"/guides/creed-vs-tom-ford","label":"Creed vs Tom Ford: compare exact fragrances, not whole brands"},{"href":"/guides/best-creed-fragrances-under-50","label":"Creed on a $50 budget: compare the exact listing"},{"href":"/guides/best-yves-saint-laurent-for-the-office","label":"Yves Saint Laurent fragrances for work: what to check before choosing"},{"href":"/guides/yves-saint-laurent-vs-dior","label":"Yves Saint Laurent vs Dior: compare exact fragrances, not whole brands"},{"href":"/guides/best-yves-saint-laurent-fragrances-under-50","label":"Yves Saint Laurent on a $50 budget: compare the exact listing"},{"href":"/guides/best-armaf-for-the-office","label":"Armaf fragrances for work: what to check before choosing"},{"href":"/guides/armaf-vs-creed","label":"Armaf vs Creed: compare exact fragrances, not whole brands"},{"href":"/guides/best-armaf-fragrances-under-50","label":"Armaf on a $50 budget: compare the exact listing"},{"href":"/guides/best-calvin-klein-for-the-office","label":"Calvin Klein fragrances for work: what to check before choosing"},{"href":"/guides/calvin-klein-vs-hugo-boss","label":"Calvin Klein vs Hugo Boss: compare exact fragrances, not whole brands"},{"href":"/guides/best-calvin-klein-fragrances-under-50","label":"Calvin Klein on a $50 budget: compare the exact listing"},{"href":"/guides/best-hugo-boss-for-the-office","label":"Hugo Boss fragrances for work: what to check before choosing"},{"href":"/guides/hugo-boss-vs-calvin-klein","label":"Hugo Boss vs Calvin Klein: compare exact fragrances, not whole brands"},{"href":"/guides/best-hugo-boss-fragrances-under-50","label":"Hugo Boss on a $50 budget: compare the exact listing"},{"href":"/guides/best-burberry-for-the-office","label":"Burberry fragrances for work: what to check before choosing"},{"href":"/guides/burberry-vs-giorgio-armani","label":"Burberry vs Giorgio Armani: compare exact fragrances, not whole brands"},{"href":"/guides/best-burberry-fragrances-under-50","label":"Burberry on a $50 budget: compare the exact listing"},{"href":"/guides/best-gucci-for-the-office","label":"Gucci fragrances for work: what to check before choosing"},{"href":"/guides/gucci-vs-burberry","label":"Gucci vs Burberry: compare exact fragrances, not whole brands"},{"href":"/guides/best-gucci-fragrances-under-50","label":"Gucci on a $50 budget: compare the exact listing"},{"href":"/guides/best-giorgio-armani-for-the-office","label":"Giorgio Armani fragrances for work: what to check before choosing"},{"href":"/guides/giorgio-armani-vs-burberry","label":"Giorgio Armani vs Burberry: compare exact fragrances, not whole brands"},{"href":"/guides/best-giorgio-armani-fragrances-under-50","label":"Giorgio Armani on a $50 budget: compare the exact listing"},{"href":"/guides/best-paco-rabanne-for-the-office","label":"Paco Rabanne fragrances for work: what to check before choosing"},{"href":"/guides/paco-rabanne-vs-yves-saint-laurent","label":"Paco Rabanne vs Yves Saint Laurent: compare exact fragrances, not whole brands"},{"href":"/guides/best-paco-rabanne-fragrances-under-50","label":"Paco Rabanne on a $50 budget: compare the exact listing"},{"href":"/guides/best-dolce-gabbana-for-the-office","label":"Dolce & Gabbana fragrances for work: what to check before choosing"},{"href":"/guides/dolce-gabbana-vs-versace","label":"Dolce & Gabbana vs Versace: compare exact fragrances, not whole brands"},{"href":"/guides/best-dolce-gabbana-fragrances-under-50","label":"Dolce & Gabbana on a $50 budget: compare the exact listing"},{"href":"/guides/best-prada-for-the-office","label":"Prada fragrances for work: what to check before choosing"},{"href":"/guides/prada-vs-dior","label":"Prada vs Dior: compare exact fragrances, not whole brands"},{"href":"/guides/best-prada-fragrances-under-50","label":"Prada on a $50 budget: compare the exact listing"},{"href":"/guides/best-bvlgari-for-the-office","label":"Bvlgari fragrances for work: what to check before choosing"},{"href":"/guides/bvlgari-vs-hugo-boss","label":"Bvlgari vs Hugo Boss: compare exact fragrances, not whole brands"},{"href":"/guides/best-bvlgari-fragrances-under-50","label":"Bvlgari on a $50 budget: compare the exact listing"},{"href":"/guides/best-montblanc-for-the-office","label":"Montblanc fragrances for work: what to check before choosing"},{"href":"/guides/montblanc-vs-armaf","label":"Montblanc vs Armaf: compare exact fragrances, not whole brands"},{"href":"/guides/best-montblanc-fragrances-under-50","label":"Montblanc on a $50 budget: compare the exact listing"},{"href":"/guides/best-afnan-for-the-office","label":"Afnan fragrances for work: what to check before choosing"},{"href":"/guides/afnan-vs-yves-saint-laurent","label":"Afnan vs Yves Saint Laurent: compare exact fragrances, not whole brands"},{"href":"/guides/best-afnan-fragrances-under-50","label":"Afnan on a $50 budget: compare the exact listing"},{"href":"/guides/best-lattafa-for-the-office","label":"Lattafa fragrances for work: what to check before choosing"},{"href":"/guides/lattafa-vs-armaf","label":"Lattafa vs Armaf: compare exact fragrances, not whole brands"},{"href":"/guides/best-lattafa-fragrances-under-50","label":"Lattafa on a $50 budget: compare the exact listing"},{"href":"/guides/best-mancera-for-the-office","label":"Mancera fragrances for work: what to check before choosing"},{"href":"/guides/mancera-vs-creed","label":"Mancera vs Creed: compare exact fragrances, not whole brands"},{"href":"/guides/best-mancera-fragrances-under-50","label":"Mancera on a $50 budget: compare the exact listing"},{"href":"/guides/best-montale-for-the-office","label":"Montale fragrances for work: what to check before choosing"},{"href":"/guides/montale-vs-lattafa","label":"Montale vs Lattafa: compare exact fragrances, not whole brands"},{"href":"/guides/best-montale-fragrances-under-50","label":"Montale on a $50 budget: compare the exact listing"},{"href":"/guides/best-givenchy-for-the-office","label":"Givenchy fragrances for work: what to check before choosing"},{"href":"/guides/givenchy-vs-dior","label":"Givenchy vs Dior: compare exact fragrances, not whole brands"},{"href":"/guides/best-givenchy-fragrances-under-50","label":"Givenchy on a $50 budget: compare the exact listing"},{"href":"/guides/best-mfk-for-the-office","label":"Maison Francis Kurkdjian fragrances for work: what to check before choosing"},{"href":"/guides/mfk-vs-creed","label":"Maison Francis Kurkdjian vs Creed: compare exact fragrances, not whole brands"},{"href":"/guides/best-mfk-fragrances-under-50","label":"Maison Francis Kurkdjian on a $50 budget: compare the exact listing"},{"href":"/guides/best-carolina-herrera-for-the-office","label":"Carolina Herrera fragrances for work: what to check before choosing"},{"href":"/guides/carolina-herrera-vs-yves-saint-laurent","label":"Carolina Herrera vs Yves Saint Laurent: compare exact fragrances, not whole brands"},{"href":"/guides/best-carolina-herrera-fragrances-under-50","label":"Carolina Herrera on a $50 budget: compare the exact listing"}],"501446":[{"href":"/guides/how-many-sprays-of-perfume","label":"How much perfume to apply: product directions and shared spaces"}],"503519":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"513451":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"513459":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"513583":[{"href":"/guides/how-to-spot-fake-perfume","label":"How to Spot Fake Perfume: Checks, Limits and Safer Buying"}],"515387":[{"href":"/guides/best-perfume-for-gym-and-workout","label":"Best Perfume for the Gym or Workout (Fresh, Gym-Safe Picks)"}],"515828":[{"href":"/guides/burberry-perfume-questions-and-buying-guide","label":"Burberry Perfumes: Goddess Formats, Her and Everyday Expectations"}],"517436":[{"href":"/guides/yves-saint-laurent-perfume-questions-and-buying-guide","label":"Yves Saint Laurent Perfumes: Libre, Black Opium and Choosing a First Bottle"}],"518147":[{"href":"/guides/is-montale-authentic-how-to-verify","label":"Is Montale Authentic? Evidence and Verification Limits"},{"href":"/guides/best-montale-gift","label":"Montale fragrance gifts: choose for the recipient"}],"518227":[{"href":"/guides/is-montale-authentic-how-to-verify","label":"Is Montale Authentic? Evidence and Verification Limits"},{"href":"/guides/best-montale-gift","label":"Montale fragrance gifts: choose for the recipient"}],"518299":[{"href":"/guides/is-dolce-gabbana-authentic-how-to-verify","label":"Is Dolce & Gabbana Authentic? Evidence and Verification Limits"},{"href":"/guides/best-dolce-gabbana-gift","label":"Dolce & Gabbana fragrance gifts: choose for the recipient"}],"518671":[{"href":"/guides/boucheron-perfume-questions-and-buying-guide","label":"Boucheron Perfumes: Quatre, Classic Names and Jewelry-Inspired Design"}],"526215":[{"href":"/guides/tom-ford-perfume-scents-value-and-buying-guide","label":"Tom Ford Perfumes: Scent Choices, Value, Wear and Compliment Questions"}],"526216":[{"href":"/guides/tom-ford-perfume-scents-value-and-buying-guide","label":"Tom Ford Perfumes: Scent Choices, Value, Wear and Compliment Questions"}],"526690":[{"href":"/guides/mancera-perfume-questions-and-buying-guide","label":"Mancera Perfumes: Cedrat Boisé, Gourmands and Performance Claims"},{"href":"/guides/is-mancera-authentic-how-to-verify","label":"Is Mancera Authentic? Evidence and Verification Limits"},{"href":"/guides/best-mancera-gift","label":"Mancera fragrance gifts: choose for the recipient"}],"528953":[{"href":"/guides/tom-ford-perfume-scents-value-and-buying-guide","label":"Tom Ford Perfumes: Scent Choices, Value, Wear and Compliment Questions"}],"530747":[{"href":"/guides/bvlgari-perfume-questions-and-buying-guide","label":"Bvlgari Perfumes: Omnia, Man and Luxury Comparisons"}],"530757":[{"href":"/guides/is-mancera-authentic-how-to-verify","label":"Is Mancera Authentic? Evidence and Verification Limits"},{"href":"/guides/best-mancera-gift","label":"Mancera fragrance gifts: choose for the recipient"}],"531783":[{"href":"/guides/is-calvin-klein-authentic-how-to-verify","label":"Is Calvin Klein Perfume Authentic? Bottle and Seller Checks"},{"href":"/guides/best-calvin-klein-gift","label":"Calvin Klein Fragrance Gifts: How to Choose"}],"531952":[{"href":"/guides/dolce-gabbana-perfume-questions-and-buying-guide","label":"Dolce & Gabbana Perfumes: Light Blue Editions, The One and Seasonal Choices"}],"532708":[{"href":"/guides/chanel-perfume-questions-and-buying-guide","label":"Chanel Perfumes: N°5, Coco Mademoiselle and Format Questions"},{"href":"/guides/best-woody-fragrances","label":"10 Best Woody Fragrances for Men & Women (2026 Guide)"},{"href":"/guides/best-fresh-citrus-colognes","label":"10 Best Fresh Citrus Colognes for Men (2026 Guide)"},{"href":"/guides/best-floral-perfumes-for-women","label":"10 Best Floral Perfumes for Women (2026 Guide)"},{"href":"/guides/best-date-night-perfumes-for-women","label":"Date Night Perfumes for Women: Choosing for the Setting"},{"href":"/guides/how-to-choose-your-signature-scent","label":"How to Choose Your Signature Scent — Complete Fragrance Buying Guide"},{"href":"/guides/top-10-celebrity-inspired-fragrances","label":"Celebrity Fragrances: Compare Before Choosing"},{"href":"/guides/bleu-de-chanel-vs-dior-sauvage","label":"Bleu de Chanel vs Dior Sauvage: The Ultimate King of Blue Fragrances Showdown"},{"href":"/guides/best-fragrances-for-job-interviews","label":"Best Fragrances for Job Interviews (2026 First-Impression Guide)"},{"href":"/guides/is-chanel-authentic-how-to-verify","label":"Is Chanel Authentic? Evidence and Verification Limits"},{"href":"/guides/best-chanel-gift","label":"Chanel fragrance gifts: choose for the recipient"}],"533218":[{"href":"/guides/best-clubbing-fragrances","label":"Best Clubbing Fragrances: Night Out Styles and Buying Tips"}],"533327":[{"href":"/guides/montblanc-perfume-questions-and-buying-guide","label":"Montblanc Perfumes: Explorer, Legend and Accessible Buying Choices"},{"href":"/guides/best-beginner-fragrances-for-men","label":"Best Cologne for Beginners: 5 Entry Level Picks"}],"533525":[{"href":"/guides/viktor-rolf-perfume-questions-and-buying-guide","label":"Viktor & Rolf Perfumes: Flowerbomb, Spicebomb and Version Checks"}],"533568":[{"href":"/guides/tom-ford-perfume-scents-value-and-buying-guide","label":"Tom Ford Perfumes: Scent Choices, Value, Wear and Compliment Questions"}],"534785":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"}],"535615":[{"href":"/guides/is-mancera-authentic-how-to-verify","label":"Is Mancera Authentic? Evidence and Verification Limits"},{"href":"/guides/best-mancera-gift","label":"Mancera fragrance gifts: choose for the recipient"}],"535801":[{"href":"/guides/montale-perfume-questions-and-buying-guide","label":"Montale Perfumes: Intense Café, Aluminum Bottles and Wear Questions"}],"535823":[{"href":"/guides/prada-perfume-questions-and-buying-guide","label":"Prada Perfumes: Paradoxe Refills, Versions and Daily Use"},{"href":"/guides/long-lasting-office-fragrances","label":"Office Fragrance Longevity: Compare Without Hour Guarantees"},{"href":"/guides/best-fragrances-for-job-interviews","label":"Best Fragrances for Job Interviews (2026 First-Impression Guide)"}],"535900":[{"href":"/guides/armaf-perfume-questions-and-buying-guide","label":"Armaf Perfumes: Club de Nuit Versions, Comparisons and Value"},{"href":"/guides/longest-lasting-fragrances-2026","label":"12 Longest-Lasting Fragrances of 2026 (8+ Hour Wear)"},{"href":"/guides/club-de-nuit-intense-man-vs-aventus","label":"Club de Nuit Intense Man vs Aventus: Compare Exact Editions"},{"href":"/guides/best-affordable-fragrances-under-50","label":"Best Designer Fragrances Under $50 (2026 Outlet Buyer's Guide)"},{"href":"/guides/best-creed-aventus-alternatives-under-50","label":"Best Creed Aventus Alternatives Under $50 (2026 Honest Guide)"},{"href":"/guides/is-armaf-authentic-how-to-verify","label":"Is Armaf Authentic? How to Check a Bottle and Seller"},{"href":"/guides/best-armaf-gift","label":"Armaf fragrance gifts: choose for the recipient"}],"536038":[{"href":"/guides/montale-perfume-questions-and-buying-guide","label":"Montale Perfumes: Intense Café, Aluminum Bottles and Wear Questions"}],"536468":[{"href":"/guides/mancera-perfume-questions-and-buying-guide","label":"Mancera Perfumes: Cedrat Boisé, Gourmands and Performance Claims"}],"537553":[{"href":"/guides/parfums-de-marly-perfume-questions-and-buying-guide","label":"Parfums de Marly Perfumes: Delina, Althaïr and Niche Buying Questions"}],"537623":[{"href":"/guides/carolina-herrera-perfume-questions-and-buying-guide","label":"Carolina Herrera Perfumes: Good Girl Editions, Bottles and Gifting"}],"538035":[{"href":"/guides/dolce-gabbana-perfume-questions-and-buying-guide","label":"Dolce & Gabbana Perfumes: Light Blue Editions, The One and Seasonal Choices"}],"538488":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"538638":[{"href":"/guides/burberry-perfume-questions-and-buying-guide","label":"Burberry Perfumes: Goddess Formats, Her and Everyday Expectations"}],"538869":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"539142":[{"href":"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide","label":"Maison Francis Kurkdjian Perfumes: Baccarat Rouge Versions, Price and Sampling"}],"539149":[{"href":"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide","label":"Maison Francis Kurkdjian Perfumes: Baccarat Rouge Versions, Price and Sampling"}],"540333":[{"href":"/guides/parfums-de-marly-perfume-questions-and-buying-guide","label":"Parfums de Marly Perfumes: Delina, Althaïr and Niche Buying Questions"}],"540440":[{"href":"/guides/how-to-make-cologne-project-longer","label":"How to Make Cologne Last All Day and Project More (2026 Tips)"}],"540672":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"541535":[{"href":"/guides/best-clubbing-fragrances","label":"Best Clubbing Fragrances: Night Out Styles and Buying Tips"}],"541673":[{"href":"/guides/mancera-perfume-questions-and-buying-guide","label":"Mancera Perfumes: Cedrat Boisé, Gourmands and Performance Claims"},{"href":"/guides/longest-lasting-fragrances-2026","label":"12 Longest-Lasting Fragrances of 2026 (8+ Hour Wear)"}],"542014":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"542130":[{"href":"/guides/tom-ford-perfume-scents-value-and-buying-guide","label":"Tom Ford Perfumes: Scent Choices, Value, Wear and Compliment Questions"}],"542157":[{"href":"/guides/parfums-de-marly-perfume-questions-and-buying-guide","label":"Parfums de Marly Perfumes: Delina, Althaïr and Niche Buying Questions"}],"542796":[{"href":"/guides/best-aquatic-fragrances","label":"10 Best Aquatic Fragrances (Ocean-Fresh Scents)"},{"href":"/guides/best-fresh-citrus-colognes","label":"10 Best Fresh Citrus Colognes for Men (2026 Guide)"}],"543321":[{"href":"/guides/dolce-gabbana-perfume-questions-and-buying-guide","label":"Dolce & Gabbana Perfumes: Light Blue Editions, The One and Seasonal Choices"}],"543569":[{"href":"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide","label":"Maison Francis Kurkdjian Perfumes: Baccarat Rouge Versions, Price and Sampling"}],"543798":[{"href":"/guides/gucci-perfume-questions-and-buying-guide","label":"Gucci Perfumes: Bloom, Flora, Guilty and Collection Choices"}],"545552":[{"href":"/guides/best-perfumes-for-weddings","label":"Best Perfumes for Weddings: What to Wear as a Guest, Bride, or Groom"}],"545976":[{"href":"/guides/montblanc-perfume-questions-and-buying-guide","label":"Montblanc Perfumes: Explorer, Legend and Accessible Buying Choices"}],"546045":[{"href":"/guides/yves-saint-laurent-perfume-questions-and-buying-guide","label":"Yves Saint Laurent Perfumes: Libre, Black Opium and Choosing a First Bottle"}],"546493":[{"href":"/guides/givenchy-perfume-questions-and-buying-guide","label":"Givenchy Perfumes: L’Interdit, Gentleman and Modern Versions"}],"546573":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"}],"546767":[{"href":"/guides/ysl-y-vs-ysl-libre","label":"YSL Y EDP vs YSL Libre: Which Yves Saint Laurent Fragrance Should You Buy?"}],"547513":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"}],"547531":[{"href":"/guides/yves-saint-laurent-perfume-questions-and-buying-guide","label":"Yves Saint Laurent Perfumes: Libre, Black Opium and Choosing a First Bottle"}],"547890":[{"href":"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide","label":"Maison Francis Kurkdjian Perfumes: Baccarat Rouge Versions, Price and Sampling"}],"548459":[{"href":"/guides/best-floral-perfumes-for-women","label":"10 Best Floral Perfumes for Women (2026 Guide)"},{"href":"/guides/ysl-y-vs-ysl-libre","label":"YSL Y EDP vs YSL Libre: Which Yves Saint Laurent Fragrance Should You Buy?"}],"549940":[{"href":"/guides/best-clubbing-fragrances","label":"Best Clubbing Fragrances: Night Out Styles and Buying Tips"}],"550225":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"},{"href":"/guides/is-creed-authentic-how-to-verify","label":"Is Creed Authentic? Evidence and Verification Limits"},{"href":"/guides/best-creed-gift","label":"Creed fragrance gifts: choose for the recipient"}],"550661":[{"href":"/guides/giorgio-armani-perfume-questions-and-buying-guide","label":"Giorgio Armani Perfumes: Acqua di Giò Versions and Collection Decisions"}],"550811":[{"href":"/guides/mancera-perfume-questions-and-buying-guide","label":"Mancera Perfumes: Cedrat Boisé, Gourmands and Performance Claims"}],"551003":[{"href":"/guides/montale-perfume-questions-and-buying-guide","label":"Montale Perfumes: Intense Café, Aluminum Bottles and Wear Questions"}],"551142":[{"href":"/guides/juicy-couture-perfume-questions-and-buying-guide","label":"Juicy Couture Perfumes: Viva La Juicy Flankers, Sweetness and Gifting"}],"551416":[{"href":"/guides/armaf-perfume-questions-and-buying-guide","label":"Armaf Perfumes: Club de Nuit Versions, Comparisons and Value"},{"href":"/guides/is-armaf-authentic-how-to-verify","label":"Is Armaf Authentic? How to Check a Bottle and Seller"},{"href":"/guides/best-armaf-gift","label":"Armaf fragrance gifts: choose for the recipient"}],"551755":[{"href":"/guides/is-afnan-authentic-how-to-verify","label":"Is Afnan Authentic? Evidence and Verification Limits"},{"href":"/guides/best-afnan-gift","label":"Afnan fragrance gifts: choose for the recipient"}],"552861":[{"href":"/guides/best-aquatic-fragrances","label":"10 Best Aquatic Fragrances (Ocean-Fresh Scents)"}],"552912":[{"href":"/guides/long-lasting-office-fragrances","label":"Office Fragrance Longevity: Compare Without Hour Guarantees"}],"554046":[{"href":"/guides/juicy-couture-perfume-questions-and-buying-guide","label":"Juicy Couture Perfumes: Viva La Juicy Flankers, Sweetness and Gifting"}],"554295":[{"href":"/guides/versace-eros-edt-vs-edp-vs-parfum","label":"Versace Eros EDT vs EDP vs Parfum: Which Version Fits You?"}],"555026":[{"href":"/guides/is-tom-ford-authentic-how-to-verify","label":"Is Tom Ford Authentic? Evidence and Verification Limits"},{"href":"/guides/best-tom-ford-gift","label":"Tom Ford fragrance gifts: choose for the recipient"}],"555499":[{"href":"/guides/paco-rabanne-perfume-questions-and-buying-guide","label":"Paco Rabanne Perfumes: 1 Million, Rabanne Names and Sweetness Questions"}],"555578":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"556129":[{"href":"/guides/best-unisex-fragrances-2026","label":"Best Unisex Fragrances of 2026 (Tested Picks Under $100)"},{"href":"/guides/best-perfume-for-first-date","label":"Best Perfume for a First Date (2026 Picks That Won't Overwhelm)"}],"556237":[{"href":"/guides/best-oud-fragrances","label":"10 Best Oud Fragrances for Men & Women (2026 Guide)"}],"556985":[{"href":"/guides/is-montale-authentic-how-to-verify","label":"Is Montale Authentic? Evidence and Verification Limits"},{"href":"/guides/best-montale-gift","label":"Montale fragrance gifts: choose for the recipient"}],"557317":[{"href":"/guides/jo-malone-perfume-questions-and-buying-guide","label":"Jo Malone Perfumes: Cologne Labels, Pairing and Value"}],"558298":[{"href":"/guides/ralph-lauren-perfume-questions-and-buying-guide","label":"Ralph Lauren Perfumes: Ralph’s Club, Polo and Replacement Questions"}],"558702":[{"href":"/guides/carolina-herrera-perfume-questions-and-buying-guide","label":"Carolina Herrera Perfumes: Good Girl Editions, Bottles and Gifting"}],"558956":[{"href":"/guides/is-lattafa-authentic-how-to-verify","label":"Is Lattafa Authentic? Evidence and Verification Limits"},{"href":"/guides/best-lattafa-gift","label":"Lattafa fragrance gifts: choose for the recipient"}],"559616":[{"href":"/guides/best-gourmand-fragrances","label":"10 Best Gourmand Fragrances (Sweet, Warm & Addictive)"}],"560304":[{"href":"/guides/afnan-perfume-questions-and-buying-guide","label":"Afnan Perfumes: 9PM, Supremacy and Resemblance Questions"}],"560307":[{"href":"/guides/afnan-perfume-questions-and-buying-guide","label":"Afnan Perfumes: 9PM, Supremacy and Resemblance Questions"}],"561338":[{"href":"/guides/is-lattafa-authentic-how-to-verify","label":"Is Lattafa Authentic? Evidence and Verification Limits"},{"href":"/guides/best-lattafa-gift","label":"Lattafa fragrance gifts: choose for the recipient"}],"561339":[{"href":"/guides/is-lattafa-authentic-how-to-verify","label":"Is Lattafa Authentic? Evidence and Verification Limits"},{"href":"/guides/best-lattafa-gift","label":"Lattafa fragrance gifts: choose for the recipient"}],"561562":[{"href":"/guides/prada-perfume-questions-and-buying-guide","label":"Prada Perfumes: Paradoxe Refills, Versions and Daily Use"}],"563106":[{"href":"/guides/boucheron-perfume-questions-and-buying-guide","label":"Boucheron Perfumes: Quatre, Classic Names and Jewelry-Inspired Design"}],"563393":[{"href":"/guides/gucci-perfume-questions-and-buying-guide","label":"Gucci Perfumes: Bloom, Flora, Guilty and Collection Choices"}],"563816":[{"href":"/guides/affordable-winter-perfumes-women","label":"Top Cozy Winter Perfumes for Women Under $50"}],"564390":[{"href":"/guides/best-date-night-colognes-men","label":"Date Night Colognes for Men"}],"565033":[{"href":"/guides/hugo-boss-perfume-questions-and-buying-guide","label":"Hugo Boss Perfumes: Boss Bottled, HUGO and First-Bottle Questions"}],"565227":[{"href":"/guides/lattafa-ajayeb-dubai-scent-price-guide","label":"Lattafa Ajayeb Dubai: Scent, Dupe Questions and Price"}],"565870":[{"href":"/guides/club-de-nuit-intense-man-vs-aventus","label":"Club de Nuit Intense Man vs Aventus: Compare Exact Editions"}],"565963":[{"href":"/guides/lattafa-ajayeb-dubai-scent-price-guide","label":"Lattafa Ajayeb Dubai: Scent, Dupe Questions and Price"}],"565966":[{"href":"/guides/is-giorgio-armani-authentic-how-to-verify","label":"Is Giorgio Armani Authentic? Evidence and Verification Limits"},{"href":"/guides/best-giorgio-armani-gift","label":"Giorgio Armani fragrance gifts: choose for the recipient"}],"566408":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"566681":[{"href":"/guides/longest-lasting-fragrances-2026","label":"12 Longest-Lasting Fragrances of 2026 (8+ Hour Wear)"},{"href":"/guides/best-spicy-oriental-fragrances","label":"10 Best Spicy Oriental Fragrances (Bold & Warm)"},{"href":"/guides/best-date-night-colognes-men","label":"Date Night Colognes for Men"}],"566705":[{"href":"/guides/is-mfk-authentic-how-to-verify","label":"Is Maison Francis Kurkdjian Authentic? Evidence and Verification Limits"},{"href":"/guides/best-mfk-gift","label":"Maison Francis Kurkdjian fragrance gifts: choose for the recipient"}],"566784":[{"href":"/guides/giorgio-armani-perfume-questions-and-buying-guide","label":"Giorgio Armani Perfumes: Acqua di Giò Versions and Collection Decisions"}],"566889":[{"href":"/guides/jo-malone-perfume-questions-and-buying-guide","label":"Jo Malone Perfumes: Cologne Labels, Pairing and Value"}],"567334":[{"href":"/guides/versace-eros-edt-vs-edp-vs-parfum","label":"Versace Eros EDT vs EDP vs Parfum: Which Version Fits You?"}],"567706":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"567795":[{"href":"/guides/is-armaf-authentic-how-to-verify","label":"Is Armaf Authentic? How to Check a Bottle and Seller"},{"href":"/guides/best-armaf-gift","label":"Armaf fragrance gifts: choose for the recipient"}],"567962":[{"href":"/guides/givenchy-perfume-questions-and-buying-guide","label":"Givenchy Perfumes: L’Interdit, Gentleman and Modern Versions"}],"568063":[{"href":"/guides/best-affordable-fragrances-under-50","label":"Best Designer Fragrances Under $50 (2026 Outlet Buyer's Guide)"}],"568442":[{"href":"/guides/lattafa-ajayeb-dubai-scent-price-guide","label":"Lattafa Ajayeb Dubai: Scent, Dupe Questions and Price"}],"569690":[{"href":"/guides/best-spicy-oriental-fragrances","label":"10 Best Spicy Oriental Fragrances (Bold & Warm)"},{"href":"/guides/best-gourmand-fragrances","label":"10 Best Gourmand Fragrances (Sweet, Warm & Addictive)"}],"569808":[{"href":"/guides/armaf-perfume-questions-and-buying-guide","label":"Armaf Perfumes: Club de Nuit Versions, Comparisons and Value"}],"571177":[{"href":"/guides/perfume-vs-cologne","label":"Perfume vs Cologne: Concentration Labels Without the Myths"},{"href":"/guides/difference-between-edt-edp-parfum","label":"Fragrance Concentrations Demystified: EDT vs EDP vs Parfum"},{"href":"/guides/edt-vs-edp-vs-parfum","label":"EDT vs EDP vs Parfum: What's the Difference and Which Should You Buy?"}],"571208":[{"href":"/guides/gucci-perfume-questions-and-buying-guide","label":"Gucci Perfumes: Bloom, Flora, Guilty and Collection Choices"},{"href":"/guides/is-gucci-authentic-how-to-verify","label":"Is Gucci Authentic? Evidence and Verification Limits"},{"href":"/guides/best-gucci-gift","label":"Gucci fragrance gifts: choose for the recipient"}],"571766":[{"href":"/guides/perfume-vs-cologne","label":"Perfume vs Cologne: Concentration Labels Without the Myths"},{"href":"/guides/difference-between-edt-edp-parfum","label":"Fragrance Concentrations Demystified: EDT vs EDP vs Parfum"},{"href":"/guides/edt-vs-edp-vs-parfum","label":"EDT vs EDP vs Parfum: What's the Difference and Which Should You Buy?"}],"572425":[{"href":"/guides/affordable-winter-perfumes-women","label":"Top Cozy Winter Perfumes for Women Under $50"}],"572429":[{"href":"/guides/jo-malone-perfume-questions-and-buying-guide","label":"Jo Malone Perfumes: Cologne Labels, Pairing and Value"}],"572889":[{"href":"/guides/lancome-perfume-questions-and-buying-guide","label":"Lancôme Perfumes: La Vie Est Belle, Idôle and Refill Checks"}],"573483":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"573485":[{"href":"/guides/viktor-rolf-perfume-questions-and-buying-guide","label":"Viktor & Rolf Perfumes: Flowerbomb, Spicebomb and Version Checks"}],"573719":[{"href":"/guides/is-mfk-authentic-how-to-verify","label":"Is Maison Francis Kurkdjian Authentic? Evidence and Verification Limits"},{"href":"/guides/best-mfk-gift","label":"Maison Francis Kurkdjian fragrance gifts: choose for the recipient"}],"573723":[{"href":"/guides/best-oud-fragrances","label":"10 Best Oud Fragrances for Men & Women (2026 Guide)"},{"href":"/guides/is-mfk-authentic-how-to-verify","label":"Is Maison Francis Kurkdjian Authentic? Evidence and Verification Limits"},{"href":"/guides/best-mfk-gift","label":"Maison Francis Kurkdjian fragrance gifts: choose for the recipient"}],"573843":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"573898":[{"href":"/guides/best-date-night-colognes-men","label":"Date Night Colognes for Men"}],"574404":[{"href":"/guides/is-tom-ford-authentic-how-to-verify","label":"Is Tom Ford Authentic? Evidence and Verification Limits"},{"href":"/guides/best-tom-ford-gift","label":"Tom Ford fragrance gifts: choose for the recipient"}]},"routes":{"/":"/es","/shop":"/es/tienda","/shop/mens-cologne":"/es/tienda/colonias-para-hombre","/shop/womens-perfume":"/es/tienda/perfumes-para-mujer","/shop/unisex-fragrances":"/es/tienda/fragancias-unisex","/shop/gift-sets":"/es/tienda/sets-de-regalo","/guides":"/es/guias","/guides/how-to-buy-perfume-online-safely":"/es/guias/como-comprar-perfume-online-de-forma-segura","/guides/best-summer-perfumes-women-2026":"/es/guias/mejores-perfumes-de-verano-para-mujer-2026","/guides/best-fragrance-discounters-2026":"/es/guias/mejores-descuentos-de-fragancias-2026","/about-us":"/es/sobre-nosotros","/faq":"/es/preguntas-frecuentes","/privacy":"/es/privacidad","/terms":"/es/terminos","/shipping-and-returns":"/es/envios-y-devoluciones","/track-order":"/es/seguimiento-de-pedido","/wishlist":"/es/favoritos","/guides/best-office-colognes-for-men":"/es/guias/mejores-colonias-para-oficina-para-hombre","/guides/top-10-long-lasting-summer-colognes-men":"/es/guias/10-colonias-duraderas-de-verano-para-hombre","/guides/10-luxury-designer-cologne-clones":"/es/guias/10-alternativas-a-colonias-de-lujo","/guides/best-date-night-perfumes-for-women":"/es/guias/mejores-perfumes-para-citas-para-mujer","/guides/best-winter-colognes-for-men":"/es/guias/mejores-colonias-de-invierno-para-hombre","/guides/top-10-office-safe-fragrances":"/es/guias/10-fragancias-adecuadas-para-la-oficina","/guides/best-gift-set-fragrances-under-75":"/es/guias/mejores-sets-de-fragancias-por-menos-de-75-dolares","/guides/best-niche-unisex-fragrances-2024":"/es/guias/mejores-fragancias-de-nicho-unisex-2024","/guides/best-beginner-fragrances-for-men":"/es/guias/mejores-fragancias-para-principiantes-hombre","/guides/how-to-choose-your-signature-scent":"/es/guias/como-elegir-tu-aroma-personal","/guides/top-10-celebrity-inspired-fragrances":"/es/guias/10-fragancias-inspiradas-en-famosos","/guides/versace-eros-edt-vs-edp-vs-parfum":"/es/guias/versace-eros-edt-frente-a-edp-vs-parfum","/guides/club-de-nuit-intense-man-vs-aventus":"/es/guias/club-de-nuit-intense-man-frente-a-aventus","/guides/bleu-de-chanel-vs-dior-sauvage":"/es/guias/bleu-de-chanel-frente-a-dior-sauvage","/guides/best-date-night-colognes-men":"/es/guias/mejores-colonias-para-citas-para-hombre","/guides/long-lasting-office-fragrances":"/es/guias/fragancias-duraderas-para-oficina","/guides/affordable-winter-perfumes-women":"/es/guias/perfumes-de-invierno-economicos-para-mujer","/guides/best-clubbing-fragrances":"/es/guias/mejores-fragancias-para-salir-de-fiesta","/guides/difference-between-edt-edp-parfum":"/es/guias/diferencias-entre-edt-edp-y-parfum","/guides/how-to-make-perfume-last-longer":"/es/guias/como-hacer-que-el-perfume-dure-mas","/guides/how-to-store-cologne":"/es/guias/como-guardar-colonias","/guides/longest-lasting-summer-perfumes":"/es/guias/perfumes-de-verano-mas-duraderos","/guides/top-winter-fragrances-for-women":"/es/guias/mejores-fragancias-de-invierno-para-mujer","/guides/edt-vs-edp-vs-parfum":"/es/guias/edt-frente-a-edp-vs-parfum","/guides/best-perfumes-for-weddings":"/es/guias/mejores-perfumes-para-bodas","/guides/best-affordable-fragrances-under-50":"/es/guias/fragancias-de-affordable-por-menos-de-50-dolares","/guides/ysl-y-vs-ysl-libre":"/es/guias/ysl-y-frente-a-ysl-libre","/guides/fragrance-finder-which-perfume-suits-me":"/es/guias/buscador-de-fragancias-que-perfume-te-queda","/guides/fragrance-families-explained":"/es/guias/familias-de-fragancias-explicadas","/guides/how-to-choose-a-perfume-gift":"/es/guias/como-elegir-un-perfume-de-regalo","/guides/sauvage-vs-bleu-de-chanel":"/es/guias/sauvage-frente-a-bleu-de-chanel","/guides/best-oud-fragrances-under-100":"/es/guias/mejores-fragancias-de-oud-por-menos-de-100","/guides/best-creed-aventus-alternatives-under-50":"/es/guias/mejores-alternativas-a-creed-aventus-por-menos-de-50","/guides/why-perfume-smells-different-on-everyone":"/es/guias/por-que-el-perfume-huele-diferente-en-cada-persona","/guides/best-first-perfume-for-teenagers":"/es/guias/mejor-primer-perfume-para-adolescentes","/guides/niche-vs-designer-fragrances":"/es/guias/fragancias-de-nicho-vs-de-marca","/guides/are-tester-bottles-worth-it":"/es/guias/merecen-los-frascos-tester","/guides/best-unisex-fragrances-2026":"/es/guias/mejores-fragancias-unisex-2026","/guides/how-to-layer-fragrances":"/es/guias/como-combinar-fragancias","/guides/best-perfume-for-gym-and-workout":"/es/guias/mejor-perfume-para-el-gimnasio","/guides/what-is-sillage-and-projection":"/es/guias/que-es-el-sillage-y-la-proyeccion","/guides/best-perfume-for-first-date":"/es/guias/mejor-perfume-para-una-primera-cita","/guides/how-to-make-cologne-project-longer":"/es/guias/como-hacer-que-la-colonia-dure-mas","/guides/sauvage-edp-vs-sauvage-elixir":"/es/guias/sauvage-edp-vs-elixir","/guides/lattafa-khamrah-vs-qahwa":"/es/guias/lattafa-khamrah-frente-a-qahwa","/guides/ysl-libre-vs-mon-paris":"/es/guias/ysl-libre-frente-a-mon-paris","/guides/creed-aventus-vs-aventus-cologne":"/es/guias/creed-aventus-frente-a-aventus-cologne","/guides/bleu-de-chanel-edp-vs-parfum":"/es/guias/bleu-de-chanel-edp-frente-a-parfum","/guides/best-tom-ford-for-the-office":"/es/guias/mejores-fragancias-de-tom-ford-para-la-oficina","/guides/tom-ford-vs-creed":"/es/guias/tom-ford-frente-a-creed","/guides/best-tom-ford-fragrances-under-50":"/es/guias/fragancias-de-tom-ford-por-menos-de-50-dolares","/guides/is-tom-ford-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-tom-ford","/guides/best-tom-ford-gift":"/es/guias/regalos-de-fragancias-tom-ford","/guides/best-versace-for-the-office":"/es/guias/mejores-fragancias-de-versace-para-la-oficina","/guides/versace-vs-dior":"/es/guias/versace-frente-a-dior","/guides/best-versace-fragrances-under-50":"/es/guias/fragancias-de-versace-por-menos-de-50-dolares","/guides/is-versace-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-versace","/guides/best-versace-gift":"/es/guias/regalos-de-fragancias-versace","/guides/best-chanel-for-the-office":"/es/guias/mejores-fragancias-de-chanel-para-la-oficina","/guides/chanel-vs-dior":"/es/guias/chanel-frente-a-dior","/guides/best-chanel-fragrances-under-50":"/es/guias/fragancias-de-chanel-por-menos-de-50-dolares","/guides/is-chanel-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-chanel","/guides/best-chanel-gift":"/es/guias/regalos-de-fragancias-chanel","/guides/best-dior-for-the-office":"/es/guias/mejores-fragancias-de-dior-para-la-oficina","/guides/dior-vs-chanel":"/es/guias/dior-frente-a-chanel","/guides/best-dior-fragrances-under-50":"/es/guias/fragancias-de-dior-por-menos-de-50-dolares","/guides/is-dior-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-dior","/guides/best-dior-gift":"/es/guias/regalos-de-fragancias-dior","/guides/best-creed-for-the-office":"/es/guias/mejores-fragancias-de-creed-para-la-oficina","/guides/creed-vs-tom-ford":"/es/guias/creed-frente-a-tom-ford","/guides/best-creed-fragrances-under-50":"/es/guias/fragancias-de-creed-por-menos-de-50-dolares","/guides/is-creed-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-creed","/guides/best-creed-gift":"/es/guias/regalos-de-fragancias-creed","/guides/best-yves-saint-laurent-for-the-office":"/es/guias/mejores-fragancias-de-yves-saint-laurent-para-la-oficina","/guides/yves-saint-laurent-vs-dior":"/es/guias/yves-saint-laurent-frente-a-dior","/guides/best-yves-saint-laurent-fragrances-under-50":"/es/guias/fragancias-de-yves-saint-laurent-por-menos-de-50-dolares","/guides/is-yves-saint-laurent-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-yves-saint-laurent","/guides/best-yves-saint-laurent-gift":"/es/guias/regalos-de-fragancias-yves-saint-laurent","/guides/best-armaf-for-the-office":"/es/guias/mejores-fragancias-de-armaf-para-la-oficina","/guides/armaf-vs-creed":"/es/guias/armaf-frente-a-creed","/guides/best-armaf-fragrances-under-50":"/es/guias/fragancias-de-armaf-por-menos-de-50-dolares","/guides/is-armaf-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-armaf","/guides/best-armaf-gift":"/es/guias/regalos-de-fragancias-armaf","/guides/best-calvin-klein-for-the-office":"/es/guias/mejores-fragancias-de-calvin-klein-para-la-oficina","/guides/calvin-klein-vs-hugo-boss":"/es/guias/calvin-klein-frente-a-hugo-boss","/guides/best-calvin-klein-fragrances-under-50":"/es/guias/fragancias-de-calvin-klein-por-menos-de-50-dolares","/guides/is-calvin-klein-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-calvin-klein","/guides/best-calvin-klein-gift":"/es/guias/regalos-de-fragancias-calvin-klein","/guides/best-hugo-boss-for-the-office":"/es/guias/mejores-fragancias-de-hugo-boss-para-la-oficina","/guides/hugo-boss-vs-calvin-klein":"/es/guias/hugo-boss-frente-a-calvin-klein","/guides/best-hugo-boss-fragrances-under-50":"/es/guias/fragancias-de-hugo-boss-por-menos-de-50-dolares","/guides/is-hugo-boss-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-hugo-boss","/guides/best-hugo-boss-gift":"/es/guias/regalos-de-fragancias-hugo-boss","/guides/best-burberry-for-the-office":"/es/guias/mejores-fragancias-de-burberry-para-la-oficina","/guides/burberry-vs-giorgio-armani":"/es/guias/burberry-frente-a-giorgio-armani","/guides/best-burberry-fragrances-under-50":"/es/guias/fragancias-de-burberry-por-menos-de-50-dolares","/guides/is-burberry-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-burberry","/guides/best-burberry-gift":"/es/guias/regalos-de-fragancias-burberry","/guides/best-gucci-for-the-office":"/es/guias/mejores-fragancias-de-gucci-para-la-oficina","/guides/gucci-vs-burberry":"/es/guias/gucci-frente-a-burberry","/guides/best-gucci-fragrances-under-50":"/es/guias/fragancias-de-gucci-por-menos-de-50-dolares","/guides/is-gucci-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-gucci","/guides/best-gucci-gift":"/es/guias/regalos-de-fragancias-gucci","/guides/best-giorgio-armani-for-the-office":"/es/guias/mejores-fragancias-de-giorgio-armani-para-la-oficina","/guides/giorgio-armani-vs-burberry":"/es/guias/giorgio-armani-frente-a-burberry","/guides/best-giorgio-armani-fragrances-under-50":"/es/guias/fragancias-de-giorgio-armani-por-menos-de-50-dolares","/guides/is-giorgio-armani-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-giorgio-armani","/guides/best-giorgio-armani-gift":"/es/guias/regalos-de-fragancias-giorgio-armani","/guides/best-paco-rabanne-for-the-office":"/es/guias/mejores-fragancias-de-paco-rabanne-para-la-oficina","/guides/paco-rabanne-vs-yves-saint-laurent":"/es/guias/paco-rabanne-frente-a-yves-saint-laurent","/guides/best-paco-rabanne-fragrances-under-50":"/es/guias/fragancias-de-paco-rabanne-por-menos-de-50-dolares","/guides/is-paco-rabanne-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-paco-rabanne","/guides/best-paco-rabanne-gift":"/es/guias/regalos-de-fragancias-paco-rabanne","/guides/best-dolce-gabbana-for-the-office":"/es/guias/mejores-fragancias-de-dolce-gabbana-para-la-oficina","/guides/dolce-gabbana-vs-versace":"/es/guias/dolce-gabbana-frente-a-versace","/guides/best-dolce-gabbana-fragrances-under-50":"/es/guias/fragancias-de-dolce-gabbana-por-menos-de-50-dolares","/guides/is-dolce-gabbana-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-dolce-gabbana","/guides/best-dolce-gabbana-gift":"/es/guias/regalos-de-fragancias-dolce-gabbana","/guides/best-prada-for-the-office":"/es/guias/mejores-fragancias-de-prada-para-la-oficina","/guides/prada-vs-dior":"/es/guias/prada-frente-a-dior","/guides/best-prada-fragrances-under-50":"/es/guias/fragancias-de-prada-por-menos-de-50-dolares","/guides/is-prada-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-prada","/guides/best-prada-gift":"/es/guias/regalos-de-fragancias-prada","/guides/best-bvlgari-for-the-office":"/es/guias/mejores-fragancias-de-bvlgari-para-la-oficina","/guides/bvlgari-vs-hugo-boss":"/es/guias/bvlgari-frente-a-hugo-boss","/guides/best-bvlgari-fragrances-under-50":"/es/guias/fragancias-de-bvlgari-por-menos-de-50-dolares","/guides/is-bvlgari-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-bvlgari","/guides/best-bvlgari-gift":"/es/guias/regalos-de-fragancias-bvlgari","/guides/best-montblanc-for-the-office":"/es/guias/mejores-fragancias-de-montblanc-para-la-oficina","/guides/montblanc-vs-armaf":"/es/guias/montblanc-frente-a-armaf","/guides/best-montblanc-fragrances-under-50":"/es/guias/fragancias-de-montblanc-por-menos-de-50-dolares","/guides/is-montblanc-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-montblanc","/guides/best-montblanc-gift":"/es/guias/regalos-de-fragancias-montblanc","/guides/best-afnan-for-the-office":"/es/guias/mejores-fragancias-de-afnan-para-la-oficina","/guides/afnan-vs-yves-saint-laurent":"/es/guias/afnan-frente-a-yves-saint-laurent","/guides/best-afnan-fragrances-under-50":"/es/guias/fragancias-de-afnan-por-menos-de-50-dolares","/guides/is-afnan-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-afnan","/guides/best-afnan-gift":"/es/guias/regalos-de-fragancias-afnan","/guides/best-lattafa-for-the-office":"/es/guias/mejores-fragancias-de-lattafa-para-la-oficina","/guides/lattafa-vs-armaf":"/es/guias/lattafa-frente-a-armaf","/guides/best-lattafa-fragrances-under-50":"/es/guias/fragancias-de-lattafa-por-menos-de-50-dolares","/guides/is-lattafa-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-lattafa","/guides/best-lattafa-gift":"/es/guias/regalos-de-fragancias-lattafa","/guides/best-mancera-for-the-office":"/es/guias/mejores-fragancias-de-mancera-para-la-oficina","/guides/mancera-vs-creed":"/es/guias/mancera-frente-a-creed","/guides/best-mancera-fragrances-under-50":"/es/guias/fragancias-de-mancera-por-menos-de-50-dolares","/guides/is-mancera-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-mancera","/guides/best-mancera-gift":"/es/guias/regalos-de-fragancias-mancera","/guides/best-montale-for-the-office":"/es/guias/mejores-fragancias-de-montale-para-la-oficina","/guides/montale-vs-lattafa":"/es/guias/montale-frente-a-lattafa","/guides/best-montale-fragrances-under-50":"/es/guias/fragancias-de-montale-por-menos-de-50-dolares","/guides/is-montale-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-montale","/guides/best-montale-gift":"/es/guias/regalos-de-fragancias-montale","/guides/best-givenchy-for-the-office":"/es/guias/mejores-fragancias-de-givenchy-para-la-oficina","/guides/givenchy-vs-dior":"/es/guias/givenchy-frente-a-dior","/guides/best-givenchy-fragrances-under-50":"/es/guias/fragancias-de-givenchy-por-menos-de-50-dolares","/guides/is-givenchy-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-givenchy","/guides/best-givenchy-gift":"/es/guias/regalos-de-fragancias-givenchy","/guides/best-mfk-for-the-office":"/es/guias/mejores-fragancias-de-mfk-para-la-oficina","/guides/mfk-vs-creed":"/es/guias/mfk-frente-a-creed","/guides/best-mfk-fragrances-under-50":"/es/guias/fragancias-de-mfk-por-menos-de-50-dolares","/guides/is-mfk-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-mfk","/guides/best-mfk-gift":"/es/guias/regalos-de-fragancias-mfk","/guides/best-carolina-herrera-for-the-office":"/es/guias/mejores-fragancias-de-carolina-herrera-para-la-oficina","/guides/carolina-herrera-vs-yves-saint-laurent":"/es/guias/carolina-herrera-frente-a-yves-saint-laurent","/guides/best-carolina-herrera-fragrances-under-50":"/es/guias/fragancias-de-carolina-herrera-por-menos-de-50-dolares","/guides/is-carolina-herrera-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-carolina-herrera","/guides/best-carolina-herrera-gift":"/es/guias/regalos-de-fragancias-carolina-herrera","/guides/best-fragrances-under-100":"/es/guias/mejores-fragancias-por-menos-de-100","/guides/how-to-spot-fake-perfume":"/es/guias/como-detectar-perfumes-falsos","/guides/how-to-read-batch-codes":"/es/guias/como-leer-el-codigo-de-lote-de-un-perfume","/guides/perfume-vs-cologne":"/es/guias/perfume-vs-cologne-vs-eau-de-toilette","/guides/best-oud-fragrances":"/es/guias/mejores-fragancias-de-oud","/guides/best-fragrances-for-job-interviews":"/es/guias/mejores-fragancias-para-entrevistas-de-trabajo","/guides/how-many-sprays-of-perfume":"/es/guias/cuantos-sprays-de-perfume","/guides/best-gourmand-fragrances":"/es/guias/mejores-fragancias-gourmand","/guides/best-fresh-citrus-colognes":"/es/guias/mejores-colognes-frescos-citricos","/guides/best-floral-perfumes-for-women":"/es/guias/mejores-perfumes-florales-para-mujer","/guides/best-woody-fragrances":"/es/guias/mejores-fragancias-amaderadas","/guides/best-aquatic-fragrances":"/es/guias/mejores-fragancias-acuaticas","/guides/best-spicy-oriental-fragrances":"/es/guias/mejores-fragancias-orientales-especiadas","/guides/longest-lasting-fragrances-2026":"/es/guias/fragancias-mas-duraderas-2026","/guides/build-a-5-fragrance-wardrobe":"/es/guias/crea-un-armario-de-5-fragancias","/guides/best-travel-size-fragrances":"/es/guias/mejores-fragancias-de-viaje","/guides/lattafa-ajayeb-dubai-scent-price-guide":"/es/guias/lattafa-ajayeb-dubai-aroma-y-precio","/guides/calvin-klein-perfume-best-popular-beauty-guide":"/es/guias/perfumes-calvin-klein-como-elegir-y-beauty","/guides/creed-aventus-scent-price-and-buying-guide":"/es/guias/perfumes-creed-aventus-aroma-precio-y-como-elegir","/guides/hermes-perfume-terre-h24-barenia-buying-guide":"/es/guias/perfumes-hermes-terre-h24-barenia-como-elegir","/guides/cartier-perfume-la-panthere-declaration-buying-guide":"/es/guias/perfumes-cartier-la-panthere-declaration-como-elegir","/guides/dior-perfume-miss-dior-versions-and-buying-guide":"/es/guias/perfumes-dior-miss-dior-versiones-y-como-elegir","/guides/tom-ford-perfume-scents-value-and-buying-guide":"/es/guias/perfumes-tom-ford-aromas-precio-y-como-elegir","/guides/versace-perfume-questions-and-buying-guide":"/es/guias/perfumes-versace-preguntas-y-como-elegir","/guides/yves-saint-laurent-perfume-questions-and-buying-guide":"/es/guias/perfumes-yves-saint-laurent-preguntas-y-como-elegir","/guides/chanel-perfume-questions-and-buying-guide":"/es/guias/perfumes-chanel-preguntas-y-como-elegir","/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide":"/es/guias/perfumes-maison-francis-kurkdjian-preguntas-y-como-elegir","/guides/parfums-de-marly-perfume-questions-and-buying-guide":"/es/guias/perfumes-parfums-de-marly-preguntas-y-como-elegir","/guides/armaf-perfume-questions-and-buying-guide":"/es/guias/perfumes-armaf-preguntas-y-como-elegir","/guides/dolce-gabbana-perfume-questions-and-buying-guide":"/es/guias/perfumes-dolce-gabbana-preguntas-y-como-elegir","/guides/burberry-perfume-questions-and-buying-guide":"/es/guias/perfumes-burberry-preguntas-y-como-elegir","/guides/gucci-perfume-questions-and-buying-guide":"/es/guias/perfumes-gucci-preguntas-y-como-elegir","/guides/prada-perfume-questions-and-buying-guide":"/es/guias/perfumes-prada-preguntas-y-como-elegir","/guides/giorgio-armani-perfume-questions-and-buying-guide":"/es/guias/perfumes-giorgio-armani-preguntas-y-como-elegir","/guides/paco-rabanne-perfume-questions-and-buying-guide":"/es/guias/perfumes-paco-rabanne-preguntas-y-como-elegir","/guides/viktor-rolf-perfume-questions-and-buying-guide":"/es/guias/perfumes-viktor-rolf-preguntas-y-como-elegir","/guides/bvlgari-perfume-questions-and-buying-guide":"/es/guias/perfumes-bvlgari-preguntas-y-como-elegir","/guides/carolina-herrera-perfume-questions-and-buying-guide":"/es/guias/perfumes-carolina-herrera-preguntas-y-como-elegir","/guides/givenchy-perfume-questions-and-buying-guide":"/es/guias/perfumes-givenchy-preguntas-y-como-elegir","/guides/jo-malone-perfume-questions-and-buying-guide":"/es/guias/perfumes-jo-malone-preguntas-y-como-elegir","/guides/juicy-couture-perfume-questions-and-buying-guide":"/es/guias/perfumes-juicy-couture-preguntas-y-como-elegir","/guides/lancome-perfume-questions-and-buying-guide":"/es/guias/perfumes-lancome-preguntas-y-como-elegir","/guides/montblanc-perfume-questions-and-buying-guide":"/es/guias/perfumes-montblanc-preguntas-y-como-elegir","/guides/nautica-perfume-questions-and-buying-guide":"/es/guias/perfumes-nautica-preguntas-y-como-elegir","/guides/ralph-lauren-perfume-questions-and-buying-guide":"/es/guias/perfumes-ralph-lauren-preguntas-y-como-elegir","/guides/boucheron-perfume-questions-and-buying-guide":"/es/guias/perfumes-boucheron-preguntas-y-como-elegir","/guides/hugo-boss-perfume-questions-and-buying-guide":"/es/guias/perfumes-hugo-boss-preguntas-y-como-elegir","/guides/afnan-perfume-questions-and-buying-guide":"/es/guias/perfumes-afnan-preguntas-y-como-elegir","/guides/mancera-perfume-questions-and-buying-guide":"/es/guias/perfumes-mancera-preguntas-y-como-elegir","/guides/montale-perfume-questions-and-buying-guide":"/es/guias/perfumes-montale-preguntas-y-como-elegir","/brand/cartier":"/es/marca/cartier","/brand/demeter":"/es/marca/demeter","/brand/al-haramain":"/es/marca/al-haramain","/brand/fragluxe":"/es/marca/fragluxe","/brand/maison-alhambra":"/es/marca/maison-alhambra","/brand/rasasi":"/es/marca/rasasi","/brand/hermes":"/es/marca/hermes","/brand/guess":"/es/marca/guess","/guides/choose-tea-perfume-without-dessert-sweetness":"/es/guias/elegir-perfume-de-te-sin-dulzor-de-postre","/guides/perfume-sample-smells-different-from-full-bottle-checklist":"/es/guias/muestra-de-perfume-huele-distinto-al-frasco-comprobaciones","/guides/choose-skin-scent-without-expecting-unscented":"/es/guias/elegir-perfume-intimo-sin-esperar-ausencia-de-aroma","/guides/compare-milky-creamy-perfume-descriptions":"/es/guias/comparar-descripciones-perfumes-lacteos-cremosos","/guides/choose-discovery-set-for-your-preferences":"/es/guias/elegir-estuche-descubrimiento-segun-tus-gustos","/guides/perfume-sample-budget-including-delivery":"/es/guias/presupuesto-muestras-perfume-incluyendo-envio","/guides/turn-fragrance-wishlist-into-purchase-plan":"/es/guias/convertir-lista-deseos-perfumes-en-plan-compra","/guides/audit-similar-perfumes-before-buying-another":"/es/guias/revisar-perfumes-parecidos-antes-de-comprar-otro","/guides/gourmand-perfume-when-you-dislike-sugary-vanilla":"/es/guias/perfume-gourmand-si-no-te-gusta-vainilla-azucarada","/guides/fragrance-buying-pause-without-more-sample-orders":"/es/guias/pausa-compras-perfumes-sin-mas-pedidos-muestras","/guides/travel-spray-or-full-bottle-real-use":"/es/guias/formato-viaje-o-frasco-segun-uso-real","/guides/perfume-sample-journal-that-prevents-wrong-purchases":"/es/guias/diario-muestras-perfume-para-evitar-compras-equivocadas","/guides/compare-conflicting-perfume-reviews":"/es/guias/comparar-opiniones-contradictorias-perfumes","/guides/admire-perfume-without-wanting-to-wear-it":"/es/guias/admirar-perfume-sin-querer-usarlo","/guides/revisit-classic-perfume-without-age-stereotypes":"/es/guias/probar-perfume-clasico-sin-prejuicios-edad","/guides/does-new-perfume-flanker-add-to-collection":"/es/guias/nueva-version-perfume-aporta-a-tu-coleccion","/guides/backup-perfume-bottle-without-urgency-pressure":"/es/guias/frasco-reserva-perfume-sin-presion-urgencia","/guides/real-cost-of-several-inexpensive-perfumes":"/es/guias/coste-real-varias-compras-perfumes-economicos","/guides/useful-perfume-store-visit-without-pressure-to-buy":"/es/guias/visita-perfumeria-util-sin-presion-comprar","/guides/write-personal-scent-brief-before-recommendations":"/es/guias/definir-preferencias-perfume-antes-pedir-recomendaciones","/guides/rice-perfume-steamed-grain-or-sweet-pudding":"/es/guias/perfume-arroz-grano-vapor-o-postre-dulce","/guides/savory-perfume-without-smelling-like-dinner":"/es/guias/perfume-salado-sin-oler-a-comida-preparada","/guides/tomato-leaf-perfume-garden-not-sauce":"/es/guias/perfume-hoja-tomate-jardin-no-salsa","/guides/mint-perfume-leaf-cocktail-or-toothpaste":"/es/guias/perfume-menta-hoja-bebida-o-dentifrico","/guides/fig-perfume-green-leaf-or-ripe-fruit":"/es/guias/perfume-higo-hoja-verde-o-fruto-maduro","/guides/greenhouse-perfume-leaves-humidity-or-flowers":"/es/guias/perfume-invernadero-hojas-humedad-o-flores","/guides/rain-perfume-wet-earth-pavement-or-air":"/es/guias/perfume-lluvia-tierra-pavimento-o-aire","/guides/aquatic-perfume-freshwater-or-salty-sea":"/es/guias/perfume-acuatico-agua-dulce-o-mar-salado","/guides/coconut-perfume-water-flesh-or-sunscreen":"/es/guias/perfume-coco-agua-pulpa-o-protector-solar","/guides/iris-perfume-lipstick-powder-or-root":"/es/guias/perfume-iris-labial-polvo-o-raiz","/guides/violet-perfume-petals-candy-or-green-leaf":"/es/guias/perfume-violeta-petalos-caramelo-u-hoja-verde","/guides/rose-perfume-green-stems-or-jammy-petals":"/es/guias/perfume-rosa-tallos-verdes-o-petalos-dulces","/guides/orange-blossom-perfume-flower-cologne-or-soap":"/es/guias/perfume-azahar-flor-colonia-o-jabon","/guides/lavender-perfume-herbal-barbershop-or-sweet":"/es/guias/perfume-lavanda-herbal-barberia-o-dulce","/guides/vetiver-perfume-clean-citrus-or-earthy-roots":"/es/guias/perfume-vetiver-citrico-limpio-o-raices-terrosas","/guides/patchouli-perfume-earthy-herbal-or-chocolate":"/es/guias/perfume-pachuli-tierra-hierbas-o-chocolate","/guides/sandalwood-perfume-creamy-dry-or-savory":"/es/guias/perfume-sandalo-cremoso-seco-o-salado","/guides/incense-perfume-resin-church-or-campfire":"/es/guias/perfume-incienso-resina-iglesia-o-hoguera","/guides/leather-perfume-soft-suede-or-smoky-jacket":"/es/guias/perfume-cuero-ante-suave-o-chaqueta-ahumada","/guides/coffee-perfume-roasted-beans-or-sweet-latte":"/es/guias/perfume-cafe-granos-tostados-o-latte-dulce","/brand/kilian":"/es/marca/kilian","/brand/risala":"/es/marca/risala","/discover/concentration-edp":"/es/descubrir/concentration-edp","/discover/concentration-edt":"/es/descubrir/concentration-edt","/discover/concentration-edc":"/es/descubrir/concentration-edc","/discover/concentration-extrait":"/es/descubrir/concentration-extrait","/discover/price-under-25":"/es/descubrir/price-under-25","/discover/price-25-50":"/es/descubrir/price-25-50","/discover/price-50-100":"/es/descubrir/price-50-100","/discover/price-100-plus":"/es/descubrir/price-100-plus","/guides/compare-fragrance-formats-prices-policies":"/es/guias/comparar-presentaciones-precios-politicas","/guides/bottle-size-tester-gift-set-buying-checklist":"/es/guias/tamanos-testers-sets-lista-compra","/guides/blind-buying-reviews-shipping-returns-checklist":"/es/guias/compra-sin-probar-resenas-envios-devoluciones","/brand/xerjoff":"/es/brand/xerjoff","/brand/perry-ellis":"/es/brand/perry-ellis","/brand/arabiyat-prestige":"/es/brand/arabiyat-prestige","/brand/jimmy-choo":"/es/brand/jimmy-choo","/brand/swiss-arabian":"/es/brand/swiss-arabian","/brand/fragrance-world":"/es/brand/fragrance-world","/brand/dumont-paris":"/es/brand/dumont-paris","/brand/police-colognes":"/es/brand/police-colognes","/brand/khalis":"/es/brand/khalis","/brand/victorias-secret":"/es/brand/victorias-secret","/brand/jo-milano":"/es/brand/jo-milano","/brand/guerlain":"/es/brand/guerlain","/brand/elizabeth-arden":"/es/brand/elizabeth-arden","/brand/french-avenue":"/es/brand/french-avenue","/brand/hamidi":"/es/brand/hamidi","/brand/anfar":"/es/brand/anfar","/brand/jean-paul-gaultier":"/es/brand/jean-paul-gaultier","/brand/al-zaafaran":"/es/brand/al-zaafaran","/brand/riiffs":"/es/brand/riiffs","/brand/tiziana-terenzi":"/es/brand/tiziana-terenzi","/brand/ajmal":"/es/brand/ajmal","/brand/liz-claiborne":"/es/brand/liz-claiborne","/brand/coach":"/es/brand/coach","/brand/salvatore-ferragamo":"/es/brand/salvatore-ferragamo","/brand/lacoste":"/es/brand/lacoste","/brand/alexandre-j":"/es/brand/alexandre-j","/brand/penhaligons":"/es/brand/penhaligons","/brand/acqua-di-parma":"/es/brand/acqua-di-parma","/brand/frederic-malle":"/es/brand/frederic-malle","/brand/roja-parfums":"/es/brand/roja-parfums","/brand/clive-christian":"/es/brand/clive-christian","/brand/nishane":"/es/brand/nishane","/brand/ds-and-durga":"/es/brand/ds-and-durga","/brand/oscar-de-la-renta":"/es/brand/oscar-de-la-renta","/brand/jacques-bogart":"/es/brand/jacques-bogart","/brand/maison-margiela":"/es/brand/maison-margiela","/brand/narciso-rodriguez":"/es/brand/narciso-rodriguez","/brand/donna-karan":"/es/brand/donna-karan","/brand/bharara-beauty":"/es/brand/bharara-beauty","/brand/4711":"/es/brand/4711","/brand/clean":"/es/brand/clean","/brand/azzaro":"/es/brand/azzaro","/brand/ariana-grande":"/es/brand/ariana-grande","/brand/banana-republic":"/es/brand/banana-republic","/brand/franck-boclet":"/es/brand/franck-boclet","/brand/davidoff":"/es/brand/davidoff","/brand/flavia":"/es/brand/flavia","/brand/disney":"/es/brand/disney","/brand/cacharel":"/es/brand/cacharel","/brand/dana":"/es/brand/dana","/brand/benetton":"/es/brand/benetton","/brand/antonio-banderas":"/es/brand/antonio-banderas","/brand/elizabeth-taylor":"/es/brand/elizabeth-taylor","/brand/estee-lauder":"/es/brand/estee-lauder","/brand/elie-saab":"/es/brand/elie-saab","/brand/moschino":"/es/brand/moschino","/brand/kenzo":"/es/brand/kenzo","/brand/issey-miyake":"/es/brand/issey-miyake","/brand/rochas":"/es/brand/rochas","/brand/lanvin":"/es/brand/lanvin","/brand/chopard":"/es/brand/chopard","/brand/lalique":"/es/brand/lalique","/brand/john-varvatos":"/es/brand/john-varvatos","/brand/tommy-hilfiger":"/es/brand/tommy-hilfiger","/brand/kenneth-cole":"/es/brand/kenneth-cole","/brand/al-rehab":"/es/brand/al-rehab","/brand/orientica":"/es/brand/orientica","/brand/khadlaj":"/es/brand/khadlaj","/brand/paris-corner":"/es/brand/paris-corner","/brand/reyane-tradition":"/es/brand/reyane-tradition","/brand/lomani":"/es/brand/lomani","/brand/jeanne-arthes":"/es/brand/jeanne-arthes","/brand/franck-olivier":"/es/brand/franck-olivier","/brand/mercedes-benz":"/es/brand/mercedes-benz","/brand/azha":"/es/brand/azha","/brand/michael-malul":"/es/brand/michael-malul","/brand/marc-jacobs":"/es/brand/marc-jacobs","/brand/yardley-london":"/es/brand/yardley-london","/brand/thierry-mugler":"/es/brand/thierry-mugler","/brand/paris-hilton":"/es/brand/paris-hilton","/brand/vince-camuto":"/es/brand/vince-camuto","/brand/etat-libre-dorange":"/es/brand/etat-libre-dorange","/brand/valentino":"/es/brand/valentino","/brand/parfums-de-coeur":"/es/brand/parfums-de-coeur","/brand/sapil":"/es/brand/sapil","/brand/juliette-has-a-gun":"/es/brand/juliette-has-a-gun","/brand/nusuk":"/es/brand/nusuk","/brand/byredo":"/es/brand/byredo","/brand/roberto-cavalli":"/es/brand/roberto-cavalli","/brand/joop":"/es/brand/joop","/brand/cristiano-ronaldo":"/es/brand/cristiano-ronaldo","/brand/mind-games":"/es/brand/mind-games","/brand/chloe":"/es/brand/chloe","/brand/jean-patou":"/es/brand/jean-patou","/brand/memo":"/es/brand/memo","/brand/jesus-del-pozo":"/es/brand/jesus-del-pozo","/brand/v-canto":"/es/brand/v-canto","/brand/adidas":"/es/brand/adidas","/brand/english-laundry":"/es/brand/english-laundry","/brand/viktor-and-rolf":"/es/marca/viktor-and-rolf","/brand/boucheron":"/es/marca/boucheron","/brand/jo-malone":"/es/marca/jo-malone","/brand/juicy-couture":"/es/marca/juicy-couture","/brand/lancome":"/es/marca/lancome","/brand/parfums-de-marly":"/es/marca/parfums-de-marly","/brand/ralph-lauren":"/es/marca/ralph-lauren","/brand/nautica":"/es/marca/nautica","/brand/tom-ford":"/es/marca/tom-ford","/brand/versace":"/es/marca/versace","/brand/chanel":"/es/marca/chanel","/brand/dior":"/es/marca/dior","/brand/creed":"/es/marca/creed","/brand/yves-saint-laurent":"/es/marca/yves-saint-laurent","/brand/armaf":"/es/marca/armaf","/brand/calvin-klein":"/es/marca/calvin-klein","/brand/hugo-boss":"/es/marca/hugo-boss","/brand/burberry":"/es/marca/burberry","/brand/gucci":"/es/marca/gucci","/brand/giorgio-armani":"/es/marca/giorgio-armani","/brand/paco-rabanne":"/es/marca/paco-rabanne","/brand/dolce-and-gabbana":"/es/marca/dolce-gabbana","/brand/prada":"/es/marca/prada","/brand/bvlgari":"/es/marca/bvlgari","/brand/mont-blanc":"/es/marca/montblanc","/brand/afnan":"/es/marca/afnan","/brand/lattafa":"/es/marca/lattafa","/brand/mancera":"/es/marca/mancera","/brand/montale":"/es/marca/montale","/brand/givenchy":"/es/marca/givenchy","/brand/maison-francis-kurkdjian":"/es/marca/maison-francis-kurkdjian","/brand/carolina-herrera":"/es/marca/carolina-herrera"},"spanishTitles":{"/guides/best-office-colognes-for-men":"Colonias para la oficina: cómo elegir según el entorno","/guides/longest-lasting-summer-perfumes":"Perfumes de verano: frescura y expectativas de duración","/guides/top-winter-fragrances-for-women":"Perfumes de invierno para mujer: dulzor cálido y especias","/guides/montale-perfume-questions-and-buying-guide":"Perfumes Montale: Intense Café, frascos de aluminio y duración","/guides/mancera-perfume-questions-and-buying-guide":"Perfumes Mancera: Cedrat Boisé, gourmands y afirmaciones de duración","/guides/afnan-perfume-questions-and-buying-guide":"Perfumes Afnan: 9PM, Supremacy y preguntas de semejanza","/guides/hugo-boss-perfume-questions-and-buying-guide":"Perfumes Hugo Boss: Boss Bottled, HUGO y preguntas del primer frasco","/guides/boucheron-perfume-questions-and-buying-guide":"Perfumes Boucheron: Quatre, nombres clásicos y diseño joyero","/guides/ralph-lauren-perfume-questions-and-buying-guide":"Perfumes Ralph Lauren: Ralph’s Club, Polo y reposición de favoritos","/guides/nautica-perfume-questions-and-buying-guide":"Perfumes Nautica: Voyage, frescura y expectativas de presupuesto","/guides/montblanc-perfume-questions-and-buying-guide":"Perfumes Montblanc: Explorer, Legend y elecciones accesibles","/guides/lancome-perfume-questions-and-buying-guide":"Perfumes Lancôme: La Vie Est Belle, Idôle y recargas","/guides/juicy-couture-perfume-questions-and-buying-guide":"Perfumes Juicy Couture: variantes Viva La Juicy, dulzor y regalos","/guides/jo-malone-perfume-questions-and-buying-guide":"Perfumes Jo Malone: etiquetas Cologne, combinaciones y valor","/guides/givenchy-perfume-questions-and-buying-guide":"Perfumes Givenchy: L’Interdit, Gentleman y versiones modernas","/guides/carolina-herrera-perfume-questions-and-buying-guide":"Perfumes Carolina Herrera: ediciones Good Girl, frascos y regalos","/guides/bvlgari-perfume-questions-and-buying-guide":"Perfumes Bvlgari: Omnia, Man y comparaciones de lujo","/guides/viktor-rolf-perfume-questions-and-buying-guide":"Perfumes Viktor & Rolf: Flowerbomb, Spicebomb y comprobación de versiones","/guides/paco-rabanne-perfume-questions-and-buying-guide":"Perfumes Paco Rabanne: 1 Million, nombres Rabanne y preguntas sobre dulzor","/guides/giorgio-armani-perfume-questions-and-buying-guide":"Perfumes Giorgio Armani: versiones Acqua di Giò y decisiones de colección","/guides/prada-perfume-questions-and-buying-guide":"Perfumes Prada: recargas Paradoxe, versiones y uso diario","/guides/gucci-perfume-questions-and-buying-guide":"Perfumes Gucci: Bloom, Flora, Guilty y elección de colección","/guides/burberry-perfume-questions-and-buying-guide":"Perfumes Burberry: formatos Goddess, Her y expectativas diarias","/guides/dolce-gabbana-perfume-questions-and-buying-guide":"Perfumes Dolce & Gabbana: ediciones Light Blue, The One y elecciones estacionales","/guides/armaf-perfume-questions-and-buying-guide":"Perfumes Armaf: versiones Club de Nuit, comparaciones y valor","/guides/parfums-de-marly-perfume-questions-and-buying-guide":"Perfumes Parfums de Marly: Delina, Althaïr y preguntas de compra niche","/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide":"Perfumes Maison Francis Kurkdjian: versiones Baccarat Rouge, precio y pruebas","/guides/chanel-perfume-questions-and-buying-guide":"Perfumes Chanel: N°5, Coco Mademoiselle y preguntas sobre formatos","/guides/yves-saint-laurent-perfume-questions-and-buying-guide":"Perfumes Yves Saint Laurent: Libre, Black Opium y elección del primer frasco","/guides/versace-perfume-questions-and-buying-guide":"Perfumes Versace: ediciones Crystal, estaciones y comprobaciones del frasco","/guides/tom-ford-perfume-scents-value-and-buying-guide":"Perfumes Tom Ford: aromas, valor, duración y preguntas sobre cumplidos","/guides/dior-perfume-miss-dior-versions-and-buying-guide":"Perfumes Dior: versiones de Miss Dior, flores, duración y regalos","/guides/cartier-perfume-la-panthere-declaration-buying-guide":"Perfumes Cartier: La Panthère, Déclaration, valor y opciones para el calor","/guides/hermes-perfume-terre-h24-barenia-buying-guide":"Perfumes Hermès: Terre, H24, Barénia y preguntas antes de comprar","/guides/creed-aventus-scent-price-and-buying-guide":"Perfumes Creed: aroma de Aventus, precio, duración y cómo elegir","/guides/calvin-klein-perfume-best-popular-beauty-guide":"Perfumes Calvin Klein: clásicos, cómo elegir y Beauty","/guides/lattafa-ajayeb-dubai-scent-price-guide":"Lattafa Ajayeb Dubai: aroma, comparaciones y precio","/guides/longest-lasting-fragrances-2026":"Duración de las fragancias: cómo interpretar las comparaciones","/guides/build-a-5-fragrance-wardrobe":"Cómo organizar una colección de cinco perfumes según tus gustos","/guides/best-travel-size-fragrances":"Perfumes de viaje: formatos y restricciones que conviene revisar","/guides/best-woody-fragrances":"Fragancias amaderadas: cómo comparar texturas y estilos","/guides/best-aquatic-fragrances":"Fragancias acuáticas: cómo comparar estilos frescos y marinos","/guides/best-spicy-oriental-fragrances":"Fragancias cálidas y especiadas: cómo comparar estilos","/guides/best-gourmand-fragrances":"Fragancias gourmand: aromas dulces, cálidos y comestibles","/guides/best-fresh-citrus-colognes":"Colonias cítricas frescas para hombre: cómo elegir","/guides/best-floral-perfumes-for-women":"Diez perfumes florales para mujer (guía de 2026)","/guides/top-10-long-lasting-summer-colognes-men":"Colonias de verano para hombre: estilos y expectativas de duración","/guides/10-luxury-designer-cologne-clones":"Alternativas a colonias de diseñador: cómo comparar antes de comprar","/guides/best-date-night-perfumes-for-women":"Perfumes de noche para mujer: cómo elegir según el lugar","/guides/best-winter-colognes-for-men":"Colonias de invierno para hombre: cómo elegir aromas cálidos y especiados","/guides/top-10-office-safe-fragrances":"Fragancias para el trabajo: qué valorar antes de usarlas","/guides/best-gift-set-fragrances-under-75":"Sets de fragancias con un presupuesto de 75 dólares: qué comparar","/guides/best-niche-unisex-fragrances-2024":"Fragancias de nicho unisex: cómo explorar estilos y preferencias","/guides/best-beginner-fragrances-for-men":"Colonias para principiantes: cinco opciones para empezar","/guides/how-to-choose-your-signature-scent":"Cómo elegir tu fragancia distintiva: guía completa de compra","/guides/top-10-celebrity-inspired-fragrances":"Fragancias de celebridades: cómo comparar antes de elegir","/guides/versace-eros-edt-vs-edp-vs-parfum":"Versace Eros EDT, EDP o Parfum: diferencias y cómo elegir","/guides/club-de-nuit-intense-man-vs-aventus":"Club de Nuit Intense Man y Aventus: compara versiones exactas","/guides/bleu-de-chanel-vs-dior-sauvage":"Bleu de Chanel vs Dior Sauvage: comparativa de fragancias azules","/guides/best-date-night-colognes-men":"Colonias para una cita nocturna para hombre","/guides/long-lasting-office-fragrances":"Fragancias para la oficina: preferencias, duración y normas del entorno","/guides/affordable-winter-perfumes-women":"Los mejores perfumes cálidos de invierno para mujer por menos de $50","/guides/best-fragrances-under-100":"Fragancias de diseñador por menos de 100 dólares: qué comparar","/guides/how-to-spot-fake-perfume":"Cómo detectar un perfume falso: comprobaciones y límites","/guides/how-to-read-batch-codes":"Códigos de lote de perfumes: qué comprobar y qué no demuestran","/guides/perfume-vs-cologne":"Perfume y colonia: etiquetas de concentración sin mitos","/guides/best-oud-fragrances":"Perfumes de oud: cómo comparar interpretaciones","/guides/best-fragrances-for-job-interviews":"Perfume para una entrevista de trabajo: contexto y discreción","/guides/how-many-sprays-of-perfume":"Cuánto perfume aplicar: indicaciones y espacios compartidos","/guides/best-clubbing-fragrances":"Perfumes para salir de fiesta: estilos y consejos de compra","/guides/difference-between-edt-edp-parfum":"Concentraciones de perfume: cómo comparar EDT, EDP y Parfum","/guides/how-to-make-perfume-last-longer":"Duración del perfume: aplicación, preferencias y límites","/guides/how-to-store-cologne":"Cómo guardar tus perfumes y revisar sus condiciones de conservación","/guides/edt-vs-edp-vs-parfum":"EDT, EDP y Parfum: diferencias y preguntas antes de elegir","/guides/best-perfumes-for-weddings":"Perfumes para bodas: cómo elegir para la celebración","/guides/best-affordable-fragrances-under-50":"","/guides/ysl-y-vs-ysl-libre":"","/guides/fragrance-finder-which-perfume-suits-me":"Qué perfume elegir: define tus preferencias antes de comprar","/guides/fragrance-families-explained":"Familias olfativas: aromas frescos, florales, amaderados y más","/guides/how-to-choose-a-perfume-gift":"Cómo elegir un perfume para regalar según los gustos de la persona","/guides/sauvage-vs-bleu-de-chanel":"","/guides/best-oud-fragrances-under-100":"Perfumes de oud por menos de 100 dólares: qué comprobar","/guides/best-creed-aventus-alternatives-under-50":"Alternativas a Creed Aventus por menos de 50 dólares: guía de 2026","/guides/why-perfume-smells-different-on-everyone":"Por qué puedes percibir un perfume de forma distinta","/guides/best-first-perfume-for-teenagers":"Primer perfume o colonia: opciones por presupuesto y ocasión","/guides/niche-vs-designer-fragrances":"Perfumes de nicho y de diseñador: diferencias y cómo comparar","/guides/are-tester-bottles-worth-it":"¿Merecen la pena los frascos tester? Diferencias con el perfume de venta al público (2026)","/guides/best-unisex-fragrances-2026":"Fragancias unisex: cómo elegir sin etiquetas de género","/guides/how-to-layer-fragrances":"Combinar perfumes: cómo probar sin reglas universales","/guides/best-perfume-for-gym-and-workout":"Perfume en el gimnasio: normas, contexto y preferencias","/guides/what-is-sillage-and-projection":"Estela y proyección: qué describen y cómo compararlas","/guides/best-perfume-for-first-date":"Perfume para una primera cita: cómo elegir según el contexto","/guides/how-to-make-cologne-project-longer":"Proyección y duración de una colonia: expectativas y límites","/guides/sauvage-edp-vs-sauvage-elixir":"","/guides/lattafa-khamrah-vs-qahwa":"Lattafa Khamrah y Qahwa: qué comparar entre las versiones","/guides/ysl-libre-vs-mon-paris":"","/guides/creed-aventus-vs-aventus-cologne":"Creed Aventus y Aventus Cologne: cómo distinguir las versiones","/guides/bleu-de-chanel-edp-vs-parfum":"","/guides/best-tom-ford-for-the-office":"Fragancias Tom Ford para el trabajo: qué comprobar antes de elegir","/guides/tom-ford-vs-creed":"Tom Ford frente a Creed: compara perfumes concretos, no marcas enteras","/guides/best-tom-ford-fragrances-under-50":"Tom Ford con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-tom-ford-authentic-how-to-verify":"Tom Ford: comprobaciones de autenticidad y sus límites","/guides/best-tom-ford-gift":"Perfumes Tom Ford para regalar: elige según la persona","/guides/best-versace-for-the-office":"Fragancias Versace para el trabajo: qué comprobar antes de elegir","/guides/versace-vs-dior":"Versace frente a Dior: compara perfumes concretos, no marcas enteras","/guides/best-versace-fragrances-under-50":"Versace con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-versace-authentic-how-to-verify":"Versace: comprobaciones de autenticidad y sus límites","/guides/best-versace-gift":"Perfumes Versace para regalar: elige según la persona","/guides/best-chanel-for-the-office":"Fragancias Chanel para el trabajo: qué comprobar antes de elegir","/guides/chanel-vs-dior":"Chanel frente a Dior: compara perfumes concretos, no marcas enteras","/guides/best-chanel-fragrances-under-50":"Chanel con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-chanel-authentic-how-to-verify":"Chanel: comprobaciones de autenticidad y sus límites","/guides/best-chanel-gift":"Perfumes Chanel para regalar: elige según la persona","/guides/best-dior-for-the-office":"Fragancias Dior para el trabajo: qué comprobar antes de elegir","/guides/dior-vs-chanel":"Dior frente a Chanel: compara perfumes concretos, no marcas enteras","/guides/best-dior-fragrances-under-50":"Dior con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-dior-authentic-how-to-verify":"Dior: comprobaciones de autenticidad y sus límites","/guides/best-dior-gift":"Perfumes Dior para regalar: elige según la persona","/guides/best-creed-for-the-office":"Fragancias Creed para el trabajo: qué comprobar antes de elegir","/guides/creed-vs-tom-ford":"Creed frente a Tom Ford: compara perfumes concretos, no marcas enteras","/guides/best-creed-fragrances-under-50":"Creed con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-creed-authentic-how-to-verify":"Creed: comprobaciones de autenticidad y sus límites","/guides/best-creed-gift":"Perfumes Creed para regalar: elige según la persona","/guides/best-yves-saint-laurent-for-the-office":"Fragancias Yves Saint Laurent para el trabajo: qué comprobar antes de elegir","/guides/yves-saint-laurent-vs-dior":"Yves Saint Laurent frente a Dior: compara perfumes concretos, no marcas enteras","/guides/best-yves-saint-laurent-fragrances-under-50":"Yves Saint Laurent con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-yves-saint-laurent-authentic-how-to-verify":"Yves Saint Laurent: comprobaciones de autenticidad y sus límites","/guides/best-yves-saint-laurent-gift":"Perfumes Yves Saint Laurent para regalar: elige según la persona","/guides/best-armaf-for-the-office":"Fragancias Armaf para el trabajo: qué comprobar antes de elegir","/guides/armaf-vs-creed":"Armaf frente a Creed: compara perfumes concretos, no marcas enteras","/guides/best-armaf-fragrances-under-50":"Armaf con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-armaf-authentic-how-to-verify":"¿Es Armaf original? Cómo verificar una botella auténtica (Guía 2026)","/guides/best-armaf-gift":"Perfumes Armaf para regalar: elige según la persona","/guides/best-calvin-klein-for-the-office":"Fragancias Calvin Klein para el trabajo: qué comprobar antes de elegir","/guides/calvin-klein-vs-hugo-boss":"Calvin Klein frente a Hugo Boss: compara perfumes concretos, no marcas enteras","/guides/best-calvin-klein-fragrances-under-50":"Calvin Klein con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-calvin-klein-authentic-how-to-verify":"¿Es original tu perfume Calvin Klein? Qué comprobar antes de usarlo","/guides/best-calvin-klein-gift":"Regalos de fragancias Calvin Klein: cómo elegir","/guides/best-hugo-boss-for-the-office":"Fragancias Hugo Boss para el trabajo: qué comprobar antes de elegir","/guides/hugo-boss-vs-calvin-klein":"Hugo Boss frente a Calvin Klein: compara perfumes concretos, no marcas enteras","/guides/best-hugo-boss-fragrances-under-50":"Hugo Boss con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-hugo-boss-authentic-how-to-verify":"Hugo Boss: comprobaciones de autenticidad y sus límites","/guides/best-hugo-boss-gift":"Perfumes Hugo Boss para regalar: elige según la persona","/guides/best-burberry-for-the-office":"Fragancias Burberry para el trabajo: qué comprobar antes de elegir","/guides/burberry-vs-giorgio-armani":"Burberry frente a Giorgio Armani: compara perfumes concretos, no marcas enteras","/guides/best-burberry-fragrances-under-50":"Burberry con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-burberry-authentic-how-to-verify":"Burberry: comprobaciones de autenticidad y sus límites","/guides/best-burberry-gift":"Perfumes Burberry para regalar: elige según la persona","/guides/best-gucci-for-the-office":"Fragancias Gucci para el trabajo: qué comprobar antes de elegir","/guides/gucci-vs-burberry":"Gucci frente a Burberry: compara perfumes concretos, no marcas enteras","/guides/best-gucci-fragrances-under-50":"Gucci con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-gucci-authentic-how-to-verify":"Gucci: comprobaciones de autenticidad y sus límites","/guides/best-gucci-gift":"Perfumes Gucci para regalar: elige según la persona","/guides/best-giorgio-armani-for-the-office":"Fragancias Giorgio Armani para el trabajo: qué comprobar antes de elegir","/guides/giorgio-armani-vs-burberry":"Giorgio Armani frente a Burberry: compara perfumes concretos, no marcas enteras","/guides/best-giorgio-armani-fragrances-under-50":"Giorgio Armani con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-giorgio-armani-authentic-how-to-verify":"Giorgio Armani: comprobaciones de autenticidad y sus límites","/guides/best-giorgio-armani-gift":"Perfumes Giorgio Armani para regalar: elige según la persona","/guides/best-paco-rabanne-for-the-office":"Fragancias Paco Rabanne para el trabajo: qué comprobar antes de elegir","/guides/paco-rabanne-vs-yves-saint-laurent":"Paco Rabanne frente a Yves Saint Laurent: compara perfumes concretos, no marcas enteras","/guides/best-paco-rabanne-fragrances-under-50":"Paco Rabanne con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-paco-rabanne-authentic-how-to-verify":"Paco Rabanne: comprobaciones de autenticidad y sus límites","/guides/best-paco-rabanne-gift":"Perfumes Paco Rabanne para regalar: elige según la persona","/guides/best-dolce-gabbana-for-the-office":"Fragancias Dolce & Gabbana para el trabajo: qué comprobar antes de elegir","/guides/dolce-gabbana-vs-versace":"Dolce & Gabbana frente a Versace: compara perfumes concretos, no marcas enteras","/guides/best-dolce-gabbana-fragrances-under-50":"Dolce & Gabbana con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-dolce-gabbana-authentic-how-to-verify":"Dolce & Gabbana: comprobaciones de autenticidad y sus límites","/guides/best-dolce-gabbana-gift":"Perfumes Dolce & Gabbana para regalar: elige según la persona","/guides/best-prada-for-the-office":"Fragancias Prada para el trabajo: qué comprobar antes de elegir","/guides/prada-vs-dior":"Prada frente a Dior: compara perfumes concretos, no marcas enteras","/guides/best-prada-fragrances-under-50":"Prada con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-prada-authentic-how-to-verify":"Prada: comprobaciones de autenticidad y sus límites","/guides/best-prada-gift":"Perfumes Prada para regalar: elige según la persona","/guides/best-bvlgari-for-the-office":"Fragancias Bvlgari para el trabajo: qué comprobar antes de elegir","/guides/bvlgari-vs-hugo-boss":"Bvlgari frente a Hugo Boss: compara perfumes concretos, no marcas enteras","/guides/best-bvlgari-fragrances-under-50":"Bvlgari con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-bvlgari-authentic-how-to-verify":"Bvlgari: comprobaciones de autenticidad y sus límites","/guides/best-bvlgari-gift":"Perfumes Bvlgari para regalar: elige según la persona","/guides/best-montblanc-for-the-office":"Fragancias Montblanc para el trabajo: qué comprobar antes de elegir","/guides/montblanc-vs-armaf":"Montblanc frente a Armaf: compara perfumes concretos, no marcas enteras","/guides/best-montblanc-fragrances-under-50":"Montblanc con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-montblanc-authentic-how-to-verify":"Montblanc: comprobaciones de autenticidad y sus límites","/guides/best-montblanc-gift":"Perfumes Montblanc para regalar: elige según la persona","/guides/best-afnan-for-the-office":"Fragancias Afnan para el trabajo: qué comprobar antes de elegir","/guides/afnan-vs-yves-saint-laurent":"Afnan frente a Yves Saint Laurent: compara perfumes concretos, no marcas enteras","/guides/best-afnan-fragrances-under-50":"Afnan con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-afnan-authentic-how-to-verify":"Afnan: comprobaciones de autenticidad y sus límites","/guides/best-afnan-gift":"Perfumes Afnan para regalar: elige según la persona","/guides/best-lattafa-for-the-office":"Fragancias Lattafa para el trabajo: qué comprobar antes de elegir","/guides/lattafa-vs-armaf":"Lattafa frente a Armaf: compara perfumes concretos, no marcas enteras","/guides/best-lattafa-fragrances-under-50":"Lattafa con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-lattafa-authentic-how-to-verify":"Lattafa: comprobaciones de autenticidad y sus límites","/guides/best-lattafa-gift":"Perfumes Lattafa para regalar: elige según la persona","/guides/best-mancera-for-the-office":"Fragancias Mancera para el trabajo: qué comprobar antes de elegir","/guides/mancera-vs-creed":"Mancera frente a Creed: compara perfumes concretos, no marcas enteras","/guides/best-mancera-fragrances-under-50":"Mancera con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-mancera-authentic-how-to-verify":"Mancera: comprobaciones de autenticidad y sus límites","/guides/best-mancera-gift":"Perfumes Mancera para regalar: elige según la persona","/guides/best-montale-for-the-office":"Fragancias Montale para el trabajo: qué comprobar antes de elegir","/guides/montale-vs-lattafa":"Montale frente a Lattafa: compara perfumes concretos, no marcas enteras","/guides/best-montale-fragrances-under-50":"Montale con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-montale-authentic-how-to-verify":"Montale: comprobaciones de autenticidad y sus límites","/guides/best-montale-gift":"Perfumes Montale para regalar: elige según la persona","/guides/best-givenchy-for-the-office":"Fragancias Givenchy para el trabajo: qué comprobar antes de elegir","/guides/givenchy-vs-dior":"Givenchy frente a Dior: compara perfumes concretos, no marcas enteras","/guides/best-givenchy-fragrances-under-50":"Givenchy con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-givenchy-authentic-how-to-verify":"Givenchy: comprobaciones de autenticidad y sus límites","/guides/best-givenchy-gift":"Perfumes Givenchy para regalar: elige según la persona","/guides/best-mfk-for-the-office":"Fragancias Maison Francis Kurkdjian para el trabajo: qué comprobar antes de elegir","/guides/mfk-vs-creed":"Maison Francis Kurkdjian frente a Creed: compara perfumes concretos, no marcas enteras","/guides/best-mfk-fragrances-under-50":"Maison Francis Kurkdjian con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-mfk-authentic-how-to-verify":"Maison Francis Kurkdjian: comprobaciones de autenticidad y sus límites","/guides/best-mfk-gift":"Perfumes Maison Francis Kurkdjian para regalar: elige según la persona","/guides/best-carolina-herrera-for-the-office":"Fragancias Carolina Herrera para el trabajo: qué comprobar antes de elegir","/guides/carolina-herrera-vs-yves-saint-laurent":"Carolina Herrera frente a Yves Saint Laurent: compara perfumes concretos, no marcas enteras","/guides/best-carolina-herrera-fragrances-under-50":"Carolina Herrera con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-carolina-herrera-authentic-how-to-verify":"Carolina Herrera: comprobaciones de autenticidad y sus límites","/guides/best-carolina-herrera-gift":"Perfumes Carolina Herrera para regalar: elige según la persona","/guides/best-fragrance-discounters-2026":"Dónde comprar perfumes con descuento: qué comprobar del vendedor","/guides/best-summer-perfumes-women-2026":"Perfumes de verano para mujer: frescura, textura y preferencias","/guides/how-to-buy-perfume-online-safely":"Cómo comprar perfume por internet: comprobaciones antes de pedir","/guides/choose-tea-perfume-without-dessert-sweetness":"Cómo elegir un perfume de té sin dulzor de postre","/guides/perfume-sample-smells-different-from-full-bottle-checklist":"Por qué tu muestra de perfume huele distinta al frasco","/guides/choose-skin-scent-without-expecting-unscented":"Elegir un perfume íntimo sin esperar un producto sin aroma","/guides/compare-milky-creamy-perfume-descriptions":"Perfumes lácteos o cremosos: cómo comparar descripciones antes de comprar","/guides/choose-discovery-set-for-your-preferences":"¿Ese estuche de descubrimiento encaja con tus gustos reales?","/guides/perfume-sample-budget-including-delivery":"Prepara un presupuesto de muestras de perfume que incluya el envío","/guides/turn-fragrance-wishlist-into-purchase-plan":"Convierte tu lista de deseos de perfumes en un plan de compra realista","/guides/audit-similar-perfumes-before-buying-another":"Revisa tus perfumes parecidos antes de comprar otro frasco","/guides/gourmand-perfume-when-you-dislike-sugary-vanilla":"Explora perfumes gourmand si no te gusta la vainilla azucarada","/guides/fragrance-buying-pause-without-more-sample-orders":"Planea una pausa de compras de perfumes sin sustituir frascos por muestras","/guides/travel-spray-or-full-bottle-real-use":"Formato de viaje o frasco: elige por uso real y no solo por precio","/guides/perfume-sample-journal-that-prevents-wrong-purchases":"Crea un diario de muestras que ayude a descartar el frasco equivocado","/guides/compare-conflicting-perfume-reviews":"Cómo comparar opiniones contradictorias sobre perfumes sin buscar un ganador","/guides/admire-perfume-without-wanting-to-wear-it":"Puedes admirar un perfume sin querer usarlo","/guides/revisit-classic-perfume-without-age-stereotypes":"Vuelve a probar un perfume clásico sin prejuicios de edad","/guides/does-new-perfume-flanker-add-to-collection":"¿Una nueva versión de perfume aporta algo a tu colección?","/guides/backup-perfume-bottle-without-urgency-pressure":"¿Necesitas un frasco de reserva o una pausa frente a la urgencia?","/guides/real-cost-of-several-inexpensive-perfumes":"El coste real de comprar varios perfumes económicos","/guides/useful-perfume-store-visit-without-pressure-to-buy":"Aprovecha una visita a perfumería sin sentir obligación de comprar","/guides/write-personal-scent-brief-before-recommendations":"Define tus preferencias antes de pedir recomendaciones de perfumes","/guides/rice-perfume-steamed-grain-or-sweet-pudding":"Perfume de arroz: ¿buscas grano al vapor o un postre dulce?","/guides/savory-perfume-without-smelling-like-dinner":"Perfumes de inspiración salada sin querer oler a una cena","/guides/tomato-leaf-perfume-garden-not-sauce":"Perfume de hoja de tomate: buscar un jardín y no una salsa","/guides/mint-perfume-leaf-cocktail-or-toothpaste":"Perfume de menta: ¿hoja fresca, bebida dulce o dentífrico?","/guides/fig-perfume-green-leaf-or-ripe-fruit":"Perfume de higo: ¿hojas verdes, fruto maduro o madera cremosa?","/guides/greenhouse-perfume-leaves-humidity-or-flowers":"Perfume de invernadero: ¿hojas, humedad o una sala de flores?","/guides/rain-perfume-wet-earth-pavement-or-air":"Perfume de lluvia: ¿tierra mojada, pavimento o aire fresco?","/guides/aquatic-perfume-freshwater-or-salty-sea":"Perfume acuático: ¿agua dulce, mar salado o ducha limpia?","/guides/coconut-perfume-water-flesh-or-sunscreen":"Perfume de coco: ¿agua, pulpa, postre tostado o protector solar?","/guides/iris-perfume-lipstick-powder-or-root":"Perfume de iris: ¿labial, polvo suave o impresión de raíz?","/guides/violet-perfume-petals-candy-or-green-leaf":"Perfume de violeta: ¿pétalos, caramelo, polvo u hojas verdes?","/guides/rose-perfume-green-stems-or-jammy-petals":"Perfume de rosa: ¿tallos verdes, pétalos frescos o impresión de mermelada?","/guides/orange-blossom-perfume-flower-cologne-or-soap":"Perfume de azahar: ¿flores, colonia cítrica o jabón?","/guides/lavender-perfume-herbal-barbershop-or-sweet":"Perfume de lavanda: ¿tallos herbales, barbería o dulzor suave?","/guides/vetiver-perfume-clean-citrus-or-earthy-roots":"Perfume de vetiver: ¿cítrico limpio, raíces secas o tierra ahumada?","/guides/patchouli-perfume-earthy-herbal-or-chocolate":"Perfume de pachulí: ¿tierra, madera suave o profundidad de chocolate?","/guides/sandalwood-perfume-creamy-dry-or-savory":"Perfume de sándalo: ¿madera cremosa, textura seca o sorpresa salada?","/guides/incense-perfume-resin-church-or-campfire":"Perfume de incienso: ¿resina, iglesia tranquila o humo de hoguera?","/guides/leather-perfume-soft-suede-or-smoky-jacket":"Perfume de cuero: ¿ante suave, accesorios pulidos o chaqueta ahumada?","/guides/coffee-perfume-roasted-beans-or-sweet-latte":"Perfume de café: ¿granos tostados, café negro o latte dulce?","/guides/compare-fragrance-formats-prices-policies":"Comparar concentraciones y precios de fragancias","/guides/bottle-size-tester-gift-set-buying-checklist":"Tamaños, testers y sets: lista antes de comprar","/guides/blind-buying-reviews-shipping-returns-checklist":"Comprar sin probar: reseñas, envíos y devoluciones"}});
// generated-seo-presentation:end
const legacyGuideTargets={
      '/guides/top-office-fragrances':'/guides/best-beginner-fragrances-for-men',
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
const BRAND_HUBS = {
  "4711": {
    "name": "4711",
    "matchers": [
      "4711"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/4711",
    "color": "#293b35",
    "heading": "4711 Fragrances",
    "tagline": "Compare 4711 catalog sizes and formats",
    "metaTitle": "4711 Fragrances | Sizes & Formats",
    "metaDescription": "Compare 4711 listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The 4711 catalog contains 47 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo 4711 contiene 47 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The 4711 catalog contains 47 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "viktor-and-rolf": {
    "name": "Viktor & Rolf",
    "matchers": [
      "viktor & rolf"
    ],
    "tagline": "Compare Viktor & Rolf editions, sizes and packaging",
    "color": "#243344",
    "heading": "Viktor & Rolf Perfume & Cologne",
    "metaTitle": "Viktor & Rolf Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Viktor & Rolf fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Viktor &amp; Rolf fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Viktor &amp; Rolf fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Viktor &amp; Rolf website.</p><p><a href=\"/guides/viktor-rolf-perfume-questions-and-buying-guide\">Read the Viktor &amp; Rolf buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "boucheron": {
    "name": "Boucheron",
    "matchers": [
      "boucheron"
    ],
    "tagline": "Compare Boucheron editions, sizes and packaging",
    "color": "#243344",
    "heading": "Boucheron Perfume & Cologne",
    "metaTitle": "Boucheron Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Boucheron fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Boucheron fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Boucheron fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Boucheron website.</p><p><a href=\"/guides/boucheron-perfume-questions-and-buying-guide\">Read the Boucheron buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "jo-malone": {
    "name": "Jo Malone",
    "matchers": [
      "jo malone"
    ],
    "tagline": "Compare Jo Malone editions, sizes and packaging",
    "color": "#243344",
    "heading": "Jo Malone Perfume & Cologne",
    "metaTitle": "Jo Malone Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Jo Malone fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Jo Malone fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Jo Malone fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Jo Malone website.</p><p><a href=\"/guides/jo-malone-perfume-questions-and-buying-guide\">Read the Jo Malone buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "juicy-couture": {
    "name": "Juicy Couture",
    "matchers": [
      "juicy couture"
    ],
    "tagline": "Compare Juicy Couture editions, sizes and packaging",
    "color": "#243344",
    "heading": "Juicy Couture Perfume & Cologne",
    "metaTitle": "Juicy Couture Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Juicy Couture fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Juicy Couture fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Juicy Couture fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Juicy Couture website.</p><p><a href=\"/guides/juicy-couture-perfume-questions-and-buying-guide\">Read the Juicy Couture buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "lancome": {
    "name": "Lancome",
    "matchers": [
      "lancome"
    ],
    "tagline": "Compare Lancome editions, sizes and packaging",
    "color": "#243344",
    "heading": "Lancome Perfume & Cologne",
    "metaTitle": "Lancome Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Lancome fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Lancome fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Lancome fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Lancome website.</p><p><a href=\"/guides/lancome-perfume-questions-and-buying-guide\">Read the Lancome buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "parfums-de-marly": {
    "name": "Parfums de Marly",
    "matchers": [
      "parfums de marly"
    ],
    "tagline": "Compare Parfums de Marly editions, sizes and packaging",
    "color": "#243344",
    "heading": "Parfums de Marly Perfume & Cologne",
    "metaTitle": "Parfums de Marly Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Parfums de Marly fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Parfums de Marly fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Parfums de Marly fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Parfums de Marly website.</p><p><a href=\"/guides/parfums-de-marly-perfume-questions-and-buying-guide\">Read the Parfums de Marly buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "ralph-lauren": {
    "name": "Ralph Lauren",
    "matchers": [
      "ralph lauren"
    ],
    "tagline": "Compare Ralph Lauren editions, sizes and packaging",
    "color": "#243344",
    "heading": "Ralph Lauren Perfume & Cologne",
    "metaTitle": "Ralph Lauren Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Ralph Lauren fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Ralph Lauren fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Ralph Lauren fragrance</h2><p>Testers, unboxed bottles and gift sets may have separate listings. Compare the exact edition and quantity. PerfumeRegistry is an independent retailer, not the official Ralph Lauren website.</p><p><a href=\"/guides/ralph-lauren-perfume-questions-and-buying-guide\">Read the Ralph Lauren buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>",
    "catalogContext": "Looking for a list of all colognes Ralph Lauren has released? This table lists our current Ralph Lauren catalog records only. It is not a complete release history and does not claim discontinued editions are available.",
    "catalogContextEs": "¿Buscas todas las colonias lanzadas por Ralph Lauren? Esta tabla recoge solo nuestras fichas actuales. No es una historia completa de lanzamientos ni afirma que haya versiones descatalogadas."
  },
  "nautica": {
    "name": "Nautica",
    "matchers": [
      "nautica"
    ],
    "tagline": "Compare Nautica editions, bottle sizes and packaging conditions",
    "color": "#17334c",
    "heading": "Nautica Perfume & Cologne",
    "metaTitle": "Nautica Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Browse Nautica fragrances by exact edition, format, size and packaging condition. Compare current catalog listings before ordering.",
    "introHtml": "<p>Compare Nautica fragrances by full product name, format and bottle size. Check the selected listing for current price and packaging condition.</p><h2>Choosing a Nautica bottle</h2><p>A tester, unboxed bottle or gift set may be a separate listing. Similar names do not mean the products are interchangeable. PerfumeRegistry is an independent retailer, not the official Nautica website.</p><p><a href=\"/guides/nautica-perfume-questions-and-buying-guide\">Read the Nautica buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "cartier": {
    "name": "Cartier",
    "matchers": [
      "cartier"
    ],
    "tagline": "Compare Cartier collections, concentrations and bottle sizes",
    "color": "#701e27",
    "metaTitle": "Cartier Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Cartier perfume and cologne. Compare La Panthere, Baiser Vole, Declaration and Pasha by concentration, bottle size and condition before choosing.",
    "heading": "Cartier Perfume & Cologne",
    "introHtml": "<p>Looking for a Cartier perfume? Start with the collection name, then check the concentration and bottle size. La Panthere, Baiser Vole, Declaration and Pasha appear in our catalog in different versions. Compare the exact listing rather than choosing from the collection name alone.</p><h2>How to choose a Cartier fragrance</h2><p>Already know which fragrance you enjoy? Match the full label, including EDT, EDP or Parfum. Trying something new? Use our Cartier buying guide to explore the brand’s scent descriptions, then try the specific version where possible. A higher concentration label is not a promise of a fixed wear time, and a Sport or Noire edition is not interchangeable with the original.</p><h2>Compare the bottle, not just the price</h2><p>For a fair comparison, check the same fragrance, concentration, volume and packaging condition. A tester, unboxed bottle or gift set may be a separate listing. A larger bottle can cost less per ounce but still be the wrong first purchase if you are unsure of the scent. Check the product page and checkout for current price, availability and your order total.</p><h2>Shopping for Cartier fragrances outlet offers?</h2><p>Compare the actual item and total cost rather than assuming every listing has the same discount. PerfumeRegistry is a separate retailer, not Cartier’s official website or a Cartier operated outlet. Manufacturer boutique prices and policies are not our store terms. Read our shipping and returns policy before ordering, especially when choosing a tester or a gift.</p><p><a href=\"/guides/cartier-perfume-la-panthere-declaration-buying-guide\">Read the Cartier fragrance buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>",
    "catalogContext": "Use the Cartier index to compare the concentration and size attached to each La Panthere, Declaration or other listed edition. It is a current retailer selection, not a Cartier release archive.",
    "catalogContextEs": "Usa el índice Cartier para comparar concentración y tamaño de La Panthere, Declaration y otras versiones. Es la selección actual de una tienda, no un archivo de lanzamientos Cartier."
  },
  "tom-ford": {
    "name": "Tom Ford",
    "matchers": [
      "tom ford"
    ],
    "tagline": "Luxurious dark elegance for the modern icon",
    "color": "#1a1a1a",
    "heading": "Tom Ford Perfume & Cologne",
    "metaTitle": "Tom Ford Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Tom Ford perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Explore Tom Ford scent directions, collection labels, value, gender marketing, summer choices and compliment claims without guaranteed performance.</p><h2>Choosing your Tom Ford fragrance</h2><p>Check the full Tom Ford product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Tom Ford website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/tom-ford-perfume-scents-value-and-buying-guide\">Read the Tom Ford buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "versace": {
    "name": "Versace",
    "matchers": [
      "versace"
    ],
    "tagline": "Bold Italian glamour & Mediterranean passion",
    "color": "#C8A96A",
    "heading": "Versace Perfume & Cologne",
    "metaTitle": "Versace Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Versace perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Versace crystal editions, seasons and bottle checks. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Versace fragrance</h2><p>Check the full Versace product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Versace website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/versace-perfume-questions-and-buying-guide\">Read the Versace buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "chanel": {
    "name": "Chanel",
    "matchers": [
      "chanel"
    ],
    "tagline": "Timeless French elegance since 1909",
    "color": "#000000",
    "heading": "Chanel Perfume & Cologne",
    "metaTitle": "Chanel Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Chanel perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Chanel n°5, coco mademoiselle and format questions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Chanel fragrance</h2><p>Check the full Chanel product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Chanel website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/chanel-perfume-questions-and-buying-guide\">Read the Chanel buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "dior": {
    "name": "Dior",
    "matchers": [
      "dior",
      "christian dior"
    ],
    "tagline": "Modern luxury from the house of Dior",
    "color": "#1d1d1f",
    "heading": "Dior Perfume & Cologne",
    "metaTitle": "Dior Perfume & Cologne: Sauvage, Miss Dior & More | PerfumeRegistry",
    "metaDescription": "Shop listed Dior Sauvage, Miss Dior and other editions. Compare exact concentration, size, price and tester or retail packaging before choosing.",
    "introHtml": "<p>Compare Miss Dior editions, understand floral-source and ingredient claims, and choose an exact Dior bottle without wear-time or bestseller guarantees.</p><h2>Choosing your Dior fragrance</h2><p>Check the full Dior product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Dior website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/dior-perfume-miss-dior-versions-and-buying-guide\">Read the Dior buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "creed": {
    "name": "Creed",
    "matchers": [
      "creed"
    ],
    "tagline": "Niche masterpieces crafted since 1760",
    "color": "#2a3d2a",
    "heading": "Creed Perfume & Cologne",
    "metaTitle": "Creed Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Creed perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Eight practical Creed buying questions, answered from manufacturer descriptions and our catalog without wear-test or bestseller promises.</p><h2>Choosing your Creed fragrance</h2><p>Check the full Creed product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Creed website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/creed-aventus-scent-price-and-buying-guide\">Read the Creed buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "yves-saint-laurent": {
    "name": "Yves Saint Laurent",
    "matchers": [
      "yves saint laurent",
      "ysl"
    ],
    "tagline": "Daring, sensual, revolutionary scents",
    "color": "#4a0e0e",
    "heading": "Yves Saint Laurent Perfume & Cologne",
    "metaTitle": "Yves Saint Laurent Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Yves Saint Laurent perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Yves Saint Laurent libre, black opium and choosing a first bottle. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Yves Saint Laurent fragrance</h2><p>Check the full Yves Saint Laurent product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Yves Saint Laurent website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/yves-saint-laurent-perfume-questions-and-buying-guide\">Read the Yves Saint Laurent buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "armaf": {
    "name": "Armaf",
    "matchers": [
      "armaf"
    ],
    "tagline": "Luxury Oriental fragrance at unbeatable value",
    "color": "#6d4a1f",
    "heading": "Armaf Perfume & Cologne",
    "metaTitle": "Armaf Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Armaf perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Armaf club de nuit versions, comparisons and value. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Armaf fragrance</h2><p>Check the full Armaf product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Armaf website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/armaf-perfume-questions-and-buying-guide\">Read the Armaf buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "calvin-klein": {
    "name": "Calvin Klein",
    "matchers": [
      "calvin klein"
    ],
    "tagline": "Minimalist modern American classics",
    "color": "#1d1d1f",
    "heading": "Calvin Klein Perfume & Cologne",
    "metaTitle": "Calvin Klein Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Calvin Klein perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>A practical question-led guide to choosing, wearing and comparing Calvin Klein fragrances without bestseller or longevity promises.</p><h2>Choosing your Calvin Klein fragrance</h2><p>Check the full Calvin Klein product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Calvin Klein website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/calvin-klein-perfume-best-popular-beauty-guide\">Read the Calvin Klein buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "hugo-boss": {
    "name": "Hugo Boss",
    "matchers": [
      "hugo boss"
    ],
    "tagline": "Confident scents for the modern professional",
    "color": "#2b2b2b",
    "heading": "Hugo Boss Perfume & Cologne",
    "metaTitle": "Hugo Boss Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Hugo Boss perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Hugo Boss boss bottled, hugo and first-bottle questions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Hugo Boss fragrance</h2><p>Check the full Hugo Boss product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Hugo Boss website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/hugo-boss-perfume-questions-and-buying-guide\">Read the Hugo Boss buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "burberry": {
    "name": "Burberry",
    "matchers": [
      "burberry"
    ],
    "tagline": "Timeless British sophistication",
    "color": "#3b2f22",
    "heading": "Burberry Perfume & Cologne",
    "metaTitle": "Burberry Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Burberry perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Burberry goddess formats, her and everyday expectations. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Burberry fragrance</h2><p>Check the full Burberry product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Burberry website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/burberry-perfume-questions-and-buying-guide\">Read the Burberry buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>",
    "catalogContext": "Compare Burberry flankers by their complete names. Her and Goddess are different collections; an EDT, EDP or gift set is not automatically the same purchase.",
    "catalogContextEs": "Compara variantes Burberry por el nombre completo. Her y Goddess son colecciones diferentes; EDT, EDP y estuche no son automáticamente la misma compra."
  },
  "gucci": {
    "name": "Gucci",
    "matchers": [
      "gucci"
    ],
    "tagline": "Italian luxury with bold personality",
    "color": "#004225",
    "heading": "Gucci Perfume & Cologne",
    "metaTitle": "Gucci Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Gucci perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Gucci bloom, flora, guilty and collection choices. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Gucci fragrance</h2><p>Check the full Gucci product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Gucci website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/gucci-perfume-questions-and-buying-guide\">Read the Gucci buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "giorgio-armani": {
    "name": "Giorgio Armani",
    "matchers": [
      "giorgio armani",
      "armani"
    ],
    "tagline": "Elegant Italian craftsmanship",
    "color": "#1d1d1f",
    "heading": "Giorgio Armani Perfume & Cologne",
    "metaTitle": "Giorgio Armani Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Giorgio Armani perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Giorgio Armani acqua di giò versions and collection decisions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Giorgio Armani fragrance</h2><p>Check the full Giorgio Armani product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Giorgio Armani website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/giorgio-armani-perfume-questions-and-buying-guide\">Read the Giorgio Armani buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "paco-rabanne": {
    "name": "Paco Rabanne",
    "matchers": [
      "paco rabanne"
    ],
    "tagline": "Bold, metallic, unforgettable scents",
    "color": "#8c7853",
    "heading": "Paco Rabanne Perfume & Cologne",
    "metaTitle": "Paco Rabanne Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Paco Rabanne perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Paco Rabanne 1 million, rabanne names and sweetness questions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Paco Rabanne fragrance</h2><p>Check the full Paco Rabanne product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Paco Rabanne website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/paco-rabanne-perfume-questions-and-buying-guide\">Read the Paco Rabanne buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "dolce-gabbana": {
    "name": "Dolce & Gabbana",
    "matchers": [
      "dolce & gabbana",
      "dolce and gabbana",
      "dolce&gabbana",
      "d&g"
    ],
    "tagline": "Passionate Italian luxury and Mediterranean allure",
    "color": "#1a1a1a",
    "heading": "Dolce & Gabbana Perfume & Cologne",
    "metaTitle": "Dolce & Gabbana Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Dolce & Gabbana perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Dolce &amp; Gabbana light blue editions, the one and seasonal choices. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Dolce &amp; Gabbana fragrance</h2><p>Check the full Dolce &amp; Gabbana product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Dolce &amp; Gabbana website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/dolce-gabbana-perfume-questions-and-buying-guide\">Read the Dolce &amp; Gabbana buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "prada": {
    "name": "Prada",
    "matchers": [
      "prada"
    ],
    "tagline": "Avant-garde Italian elegance and sophisticated modern luxury",
    "color": "#000000",
    "heading": "Prada Perfume & Cologne",
    "metaTitle": "Prada Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Prada perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Prada paradoxe refills, versions and daily use. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Prada fragrance</h2><p>Check the full Prada product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Prada website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/prada-perfume-questions-and-buying-guide\">Read the Prada buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "bvlgari": {
    "name": "Bvlgari",
    "matchers": [
      "bvlgari",
      "bulgari"
    ],
    "tagline": "Opulent Roman jewelry craftsmanship captured in fragrance",
    "color": "#8c7853",
    "heading": "Bvlgari Perfume & Cologne",
    "metaTitle": "Bvlgari Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Bvlgari perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Bvlgari omnia, man and luxury comparisons. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Bvlgari fragrance</h2><p>Check the full Bvlgari product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Bvlgari website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/bvlgari-perfume-questions-and-buying-guide\">Read the Bvlgari buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "montblanc": {
    "name": "Montblanc",
    "matchers": [
      "montblanc",
      "mont blanc"
    ],
    "tagline": "Refined Swiss craftsmanship for the modern adventurer",
    "color": "#1d1d1f",
    "heading": "Montblanc Perfume & Cologne",
    "metaTitle": "Montblanc Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Montblanc perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Montblanc explorer, legend and accessible buying choices. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Montblanc fragrance</h2><p>Check the full Montblanc product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Montblanc website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/montblanc-perfume-questions-and-buying-guide\">Read the Montblanc buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "afnan": {
    "name": "Afnan",
    "matchers": [
      "afnan"
    ],
    "tagline": "Exquisite Middle Eastern craftsmanship and viral long-lasting scents",
    "color": "#6d4a1f",
    "heading": "Afnan Perfume & Cologne",
    "metaTitle": "Afnan Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Afnan perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Afnan 9pm, supremacy and resemblance questions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Afnan fragrance</h2><p>Check the full Afnan product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Afnan website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/afnan-perfume-questions-and-buying-guide\">Read the Afnan buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "lattafa": {
    "name": "Lattafa",
    "matchers": [
      "lattafa"
    ],
    "tagline": "Authentic Arabian luxury and beast-mode performance",
    "color": "#8b6b3f",
    "heading": "Lattafa Perfume & Cologne",
    "metaTitle": "Lattafa Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Lattafa perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Coffee and butterscotch or mango and citrus? Distinguish Ajayeb Dubai from Portrait before choosing.</p><h2>Choosing your Lattafa fragrance</h2><p>Check the full Lattafa product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Lattafa website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/lattafa-ajayeb-dubai-scent-price-guide\">Read the Lattafa buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "mancera": {
    "name": "Mancera",
    "matchers": [
      "mancera"
    ],
    "tagline": "Intense Parisian niche perfumery with oriental richness",
    "color": "#2b2b2b",
    "heading": "Mancera Perfume & Cologne",
    "metaTitle": "Mancera Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Mancera perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Mancera cedrat boisé, gourmands and performance claims. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Mancera fragrance</h2><p>Check the full Mancera product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Mancera website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/mancera-perfume-questions-and-buying-guide\">Read the Mancera buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "montale": {
    "name": "Montale",
    "matchers": [
      "montale"
    ],
    "tagline": "High-concentration Parisian Aoud and rare oriental essences",
    "color": "#1a1a1a",
    "heading": "Montale Perfume & Cologne",
    "metaTitle": "Montale Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Montale perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Montale intense café, aluminum bottles and wear questions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Montale fragrance</h2><p>Check the full Montale product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Montale website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/montale-perfume-questions-and-buying-guide\">Read the Montale buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>",
    "catalogContext": "To buy Montale at an outlet price, compare the same fragrance, concentration, size and condition. Discount wording does not establish a saving against an unverified manufacturer price.",
    "catalogContextEs": "Para comprar Montale a precio de outlet, compara el mismo perfume, concentración, tamaño y estado. Hablar de descuento no demuestra ahorro frente a una tarifa del fabricante sin verificar."
  },
  "givenchy": {
    "name": "Givenchy",
    "matchers": [
      "givenchy"
    ],
    "tagline": "Aristocratic French chic and rebellious haute couture scents",
    "color": "#000000",
    "heading": "Givenchy Perfume & Cologne",
    "metaTitle": "Givenchy Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Givenchy perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Givenchy l’interdit, gentleman and modern versions. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Givenchy fragrance</h2><p>Check the full Givenchy product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Givenchy website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/givenchy-perfume-questions-and-buying-guide\">Read the Givenchy buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "mfk": {
    "name": "Maison Francis Kurkdjian",
    "matchers": [
      "maison francis kurkdjian",
      "mfk",
      "kurkdjian",
      "baccarat rouge"
    ],
    "tagline": "Ultra-luxurious Parisian niche perfumery",
    "color": "#8c7853",
    "heading": "Maison Francis Kurkdjian Perfume & Cologne",
    "metaTitle": "Maison Francis Kurkdjian Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Maison Francis Kurkdjian perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Maison Francis Kurkdjian baccarat rouge versions, price and sampling. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Maison Francis Kurkdjian fragrance</h2><p>Check the full Maison Francis Kurkdjian product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Maison Francis Kurkdjian website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide\">Read the Maison Francis Kurkdjian buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "maison-francis-kurkdjian": {
    "name": "Maison Francis Kurkdjian",
    "matchers": [
      "maison francis kurkdjian",
      "mfk",
      "kurkdjian",
      "baccarat rouge"
    ],
    "tagline": "Ultra-luxurious Parisian niche perfumery",
    "color": "#8c7853",
    "heading": "Maison Francis Kurkdjian Perfume & Cologne",
    "metaTitle": "Maison Francis Kurkdjian Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Maison Francis Kurkdjian perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Maison Francis Kurkdjian baccarat rouge versions, price and sampling. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Maison Francis Kurkdjian fragrance</h2><p>Check the full Maison Francis Kurkdjian product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Maison Francis Kurkdjian website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide\">Read the Maison Francis Kurkdjian buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>",
    "catalogContext": "Compare Baccarat Rouge and other MFK listings by the exact concentration and bottle. An Extrait listing is not interchangeable with an EDP just because the collection name matches.",
    "catalogContextEs": "Compara Baccarat Rouge y otras fichas MFK por concentración y frasco exactos. Extrait y EDP no son intercambiables por compartir nombre de colección."
  },
  "carolina-herrera": {
    "name": "Carolina Herrera",
    "matchers": [
      "carolina herrera"
    ],
    "tagline": "Empowered Manhattan elegance and iconic modern allure",
    "color": "#2f1a24",
    "heading": "Carolina Herrera Perfume & Cologne",
    "metaTitle": "Carolina Herrera Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Compare Carolina Herrera perfume and cologne by edition, concentration, size and packaging. Browse product listings, buying guidance and brand FAQs.",
    "introHtml": "<p>Answers about Carolina Herrera good girl editions, bottles and gifting. Exact editions, manufacturer references and own catalog examples; no guaranteed wear times or sales rankings.</p><h2>Choosing your Carolina Herrera fragrance</h2><p>Check the full Carolina Herrera product name before choosing. Different editions, Eau de Toilette, Eau de Parfum and Parfum are not interchangeable. Compare the same size and packaging condition, and try the specific version where possible. A concentration label does not guarantee a fixed wear time.</p><h2>Compare the bottle and your order total</h2><p>Read each listing for tester, unboxed, refill or gift set details. Check current price and availability on the product page and confirm shipping and your total at checkout. PerfumeRegistry is a separate retailer, not the official Carolina Herrera website or a brand operated outlet. Our store policies apply to purchases here.</p><p><a href=\"/guides/carolina-herrera-perfume-questions-and-buying-guide\">Read the Carolina Herrera buying guide</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "demeter": {
    "name": "Demeter",
    "matchers": [
      "demeter"
    ],
    "tagline": "The Demeter catalog includes named scents such as Pomegranate, Vanilla Cake Batter and Cotton Candy. Start with the exact product title: a Cologne Spray listing and its tester condition tell you more about the purchase than a scent name alone.",
    "color": "#1d1d1f",
    "heading": "Demeter Perfume & Cologne",
    "metaTitle": "Demeter Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Demeter fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>The Demeter catalog includes named scents such as Pomegranate, Vanilla Cake Batter and Cotton Candy. Start with the exact product title: a Cologne Spray listing and its tester condition tell you more about the purchase than a scent name alone.</p><h2>Compare Demeter bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Demeter website.</p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "al-haramain": {
    "name": "Al Haramain",
    "matchers": [
      "al haramain"
    ],
    "tagline": "Al Haramain listings include L'aventure and several Amber Oud editions. Gold Edition and Tobacco Edition are separate named products; compare the complete label, concentration and size rather than buying from the words Amber Oud alone.",
    "color": "#1d1d1f",
    "heading": "Al Haramain Perfume & Cologne",
    "metaTitle": "Al Haramain Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Al Haramain fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>Al Haramain listings include L&#39;aventure and several Amber Oud editions. Gold Edition and Tobacco Edition are separate named products; compare the complete label, concentration and size rather than buying from the words Amber Oud alone.</p><h2>Compare Al Haramain bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Al Haramain website.</p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "fragluxe": {
    "name": "Fragluxe",
    "matchers": [
      "fragluxe"
    ],
    "tagline": "Fragluxe products here include CUBA Black, CUBA Brown and Lovely One listings. CUBA Black appears as an EDT, a miniature and a body spray, so check the format before comparing prices or replacing a bottle.",
    "color": "#1d1d1f",
    "heading": "Fragluxe Perfume & Cologne",
    "metaTitle": "Fragluxe Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Fragluxe fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>Fragluxe products here include CUBA Black, CUBA Brown and Lovely One listings. CUBA Black appears as an EDT, a miniature and a body spray, so check the format before comparing prices or replacing a bottle.</p><h2>Compare Fragluxe bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Fragluxe website.</p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "maison-alhambra": {
    "name": "Maison Alhambra",
    "matchers": [
      "maison alhambra"
    ],
    "tagline": "Compare Maison Alhambra by its full product name and edition. Our catalog includes Monocline 05 Eau De Essence and Coastal Pour Femme, with separate packaging conditions for some listings. Similar naming or bottle styling is not proof that two fragrances share a formula.",
    "color": "#1d1d1f",
    "heading": "Maison Alhambra Perfume & Cologne",
    "metaTitle": "Maison Alhambra Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Maison Alhambra fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>Compare Maison Alhambra by its full product name and edition. Our catalog includes Monocline 05 Eau De Essence and Coastal Pour Femme, with separate packaging conditions for some listings. Similar naming or bottle styling is not proof that two fragrances share a formula.</p><h2>Compare Maison Alhambra bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Maison Alhambra website.</p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "rasasi": {
    "name": "Rasasi",
    "matchers": [
      "rasasi"
    ],
    "tagline": "Rasasi shoppers can compare Entebaa, Hawas and Tobacco Blaze listings in this collection. Hawas Ice, Black, Fire and Elixir are distinct edition names, not interchangeable descriptions of one bottle. Check the exact edition and volume before ordering.",
    "color": "#1d1d1f",
    "heading": "Rasasi Perfume & Cologne",
    "metaTitle": "Rasasi Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Rasasi fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>Rasasi shoppers can compare Entebaa, Hawas and Tobacco Blaze listings in this collection. Hawas Ice, Black, Fire and Elixir are distinct edition names, not interchangeable descriptions of one bottle. Check the exact edition and volume before ordering.</p><h2>Compare Rasasi bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Rasasi website.</p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "hermes": {
    "name": "Hermes",
    "matchers": [
      "hermes",
      "hermès"
    ],
    "tagline": "Explore Hermès listings by the full collection name and format. Terre D’Hermes, H24 and Caleche entries should be compared as specific products, not one brand-wide scent. Use our detailed Hermès guide for sourced collection comparisons, then check the exact bottle page before ordering.",
    "color": "#1d1d1f",
    "heading": "Hermès Perfume & Cologne",
    "metaTitle": "Hermès Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Hermès fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>Explore Hermès listings by the full collection name and format. Terre D’Hermes, H24 and Caleche entries should be compared as specific products, not one brand-wide scent. Use our detailed Hermès guide for sourced collection comparisons, then check the exact bottle page before ordering.</p><h2>Compare Hermès bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Hermès website.</p><p><a href=\"/guides/hermes-perfume-terre-h24-barenia-buying-guide\">Read the Hermes fragrance buying guide</a></p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>",
    "catalogContext": "Terre D’Hermes, H24 and other Hermes collections must be compared as exact editions. This index keeps the supplier brand identity Hermes while displaying Hermès in editorial headings.",
    "catalogContextEs": "Terre D’Hermes, H24 y otras colecciones deben compararse por versión exacta. El índice conserva Hermes como identidad del proveedor y muestra Hermès en títulos editoriales."
  },
  "guess": {
    "name": "Guess",
    "matchers": [
      "guess"
    ],
    "tagline": "Guess listings include Seductive EDT, fragrance mist, deodorant and body spray formats, alongside named editions such as Homme Blue and Homme Noir. Choose the full name and format first so a familiar collection name does not lead you to a different product.",
    "color": "#1d1d1f",
    "heading": "Guess Perfume & Cologne",
    "metaTitle": "Guess Perfume & Cologne: Compare Fragrances | PerfumeRegistry",
    "metaDescription": "Shop Guess fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs.",
    "introHtml": "<p>Guess listings include Seductive EDT, fragrance mist, deodorant and body spray formats, alongside named editions such as Homme Blue and Homme Noir. Choose the full name and format first so a familiar collection name does not lead you to a different product.</p><h2>Compare Guess bottles before ordering</h2><p>Match the complete edition, concentration, volume and packaging condition. Check the current price and availability on the selected product page, then confirm shipping and your order total at checkout. PerfumeRegistry is a separate retailer, not the official Guess website.</p><p><a href=\"/shipping-and-returns\">Shipping and returns</a></p>"
  },
  "kilian": {
    "name": "By Kilian",
    "matchers": [
      "kilian"
    ],
    "color": "#293b35",
    "tagline": "Compare By Kilian editions and bottle sizes",
    "heading": "By Kilian Perfume & Cologne",
    "metaTitle": "By Kilian Fragrances: Current Catalog | PerfumeRegistry",
    "metaDescription": "Compare current By Kilian fragrances by exact format, bottle size and packaging. Check the listing price before choosing.",
    "introHtml": "<p>Browse the current Kilian supplier listings below. Displaying By Kilian does not change the catalog brand identity Kilian or prove that every historical release is stocked.</p><p><a href=\"/guides/perfume-vs-cologne\">Compare fragrance concentration labels</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>",
    "catalogContext": "Browse the current Kilian supplier listings below. Displaying By Kilian does not change the catalog brand identity Kilian or prove that every historical release is stocked.",
    "catalogContextEs": "Explora las fichas actuales del proveedor Kilian. Mostrar By Kilian no cambia la identidad Kilian del catálogo ni demuestra que haya todos los lanzamientos históricos."
  },
  "risala": {
    "name": "Risala",
    "matchers": [
      "risala"
    ],
    "color": "#293b35",
    "tagline": "Compare Risala editions and bottle sizes",
    "heading": "Risala Perfume & Cologne",
    "metaTitle": "Risala Fragrances: Current Catalog | PerfumeRegistry",
    "metaDescription": "Compare current Risala fragrances by exact format, bottle size and packaging. Check the listing price before choosing.",
    "introHtml": "<p>Compare Risala listings by their full names, format and bottle size. Similar naming or a low price is not proof that a Risala fragrance duplicates another brand, and no similarity percentage is certified here.</p><p><a href=\"/guides/perfume-vs-cologne\">Compare fragrance concentration labels</a> · <a href=\"/shipping-and-returns\">Shipping and returns</a></p>",
    "catalogContext": "Compare Risala listings by their full names, format and bottle size. Similar naming or a low price is not proof that a Risala fragrance duplicates another brand, and no similarity percentage is certified here.",
    "catalogContextEs": "Compara fichas Risala por nombre completo, formato y tamaño. Un nombre parecido o un precio bajo no prueba que duplique otra marca; aquí no se certifica ningún porcentaje de parecido."
  },
  "xerjoff": {
    "name": "Xerjoff",
    "matchers": [
      "xerjoff"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/xerjoff",
    "color": "#293b35",
    "heading": "Xerjoff Fragrances",
    "tagline": "Compare Xerjoff catalog sizes and formats",
    "metaTitle": "Xerjoff Fragrances | Sizes & Formats",
    "metaDescription": "Compare Xerjoff listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Xerjoff catalog contains 106 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Xerjoff contiene 106 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Xerjoff catalog contains 106 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "perry-ellis": {
    "name": "Perry Ellis",
    "matchers": [
      "perry ellis"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/perry-ellis",
    "color": "#293b35",
    "heading": "Perry Ellis Fragrances",
    "tagline": "Compare Perry Ellis catalog sizes and formats",
    "metaTitle": "Perry Ellis Fragrances | Sizes & Formats",
    "metaDescription": "Compare Perry Ellis listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Perry Ellis catalog contains 101 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Perry Ellis contiene 101 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Perry Ellis catalog contains 101 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "arabiyat-prestige": {
    "name": "Arabiyat Prestige",
    "matchers": [
      "arabiyat prestige"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/arabiyat-prestige",
    "color": "#293b35",
    "heading": "Arabiyat Prestige Fragrances",
    "tagline": "Compare Arabiyat Prestige catalog sizes and formats",
    "metaTitle": "Arabiyat Prestige Fragrances | Sizes & Formats",
    "metaDescription": "Compare Arabiyat Prestige listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Arabiyat Prestige catalog contains 91 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Arabiyat Prestige contiene 91 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Arabiyat Prestige catalog contains 91 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "jimmy-choo": {
    "name": "Jimmy Choo",
    "matchers": [
      "jimmy choo"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/jimmy-choo",
    "color": "#293b35",
    "heading": "Jimmy Choo Fragrances",
    "tagline": "Compare Jimmy Choo catalog sizes and formats",
    "metaTitle": "Jimmy Choo Fragrances | Sizes & Formats",
    "metaDescription": "Compare Jimmy Choo listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Jimmy Choo catalog contains 88 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Jimmy Choo contiene 88 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Jimmy Choo catalog contains 88 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "swiss-arabian": {
    "name": "Swiss Arabian",
    "matchers": [
      "swiss arabian"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/swiss-arabian",
    "color": "#293b35",
    "heading": "Swiss Arabian Fragrances",
    "tagline": "Compare Swiss Arabian catalog sizes and formats",
    "metaTitle": "Swiss Arabian Fragrances | Sizes & Formats",
    "metaDescription": "Compare Swiss Arabian listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Swiss Arabian catalog contains 85 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Swiss Arabian contiene 85 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Swiss Arabian catalog contains 85 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "fragrance-world": {
    "name": "Fragrance World",
    "matchers": [
      "fragrance world"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/fragrance-world",
    "color": "#293b35",
    "heading": "Fragrance World Fragrances",
    "tagline": "Compare Fragrance World catalog sizes and formats",
    "metaTitle": "Fragrance World Fragrances | Sizes & Formats",
    "metaDescription": "Compare Fragrance World listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Fragrance World catalog contains 83 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Fragrance World contiene 83 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Fragrance World catalog contains 83 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "dumont-paris": {
    "name": "Dumont Paris",
    "matchers": [
      "dumont paris"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/dumont-paris",
    "color": "#293b35",
    "heading": "Dumont Paris Fragrances",
    "tagline": "Compare Dumont Paris catalog sizes and formats",
    "metaTitle": "Dumont Paris Fragrances | Sizes & Formats",
    "metaDescription": "Compare Dumont Paris listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Dumont Paris catalog contains 80 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Dumont Paris contiene 80 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Dumont Paris catalog contains 80 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "police-colognes": {
    "name": "Police Colognes",
    "matchers": [
      "police colognes"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/police-colognes",
    "color": "#293b35",
    "heading": "Police Colognes Fragrances",
    "tagline": "Compare Police Colognes catalog sizes and formats",
    "metaTitle": "Police Colognes Fragrances | Sizes & Formats",
    "metaDescription": "Compare Police Colognes listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Police Colognes catalog contains 77 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Police Colognes contiene 77 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Police Colognes catalog contains 77 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "khalis": {
    "name": "Khalis",
    "matchers": [
      "khalis"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/khalis",
    "color": "#293b35",
    "heading": "Khalis Fragrances",
    "tagline": "Compare Khalis catalog sizes and formats",
    "metaTitle": "Khalis Fragrances | Sizes & Formats",
    "metaDescription": "Compare Khalis listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Khalis catalog contains 76 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Khalis contiene 76 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Khalis catalog contains 76 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "victorias-secret": {
    "name": "Victoria's Secret",
    "matchers": [
      "victoria's secret",
      "victoria’s secret"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/victorias-secret",
    "color": "#293b35",
    "heading": "Victoria's Secret Fragrances",
    "tagline": "Compare Victoria's Secret catalog sizes and formats",
    "metaTitle": "Victoria's Secret Fragrances | Sizes & Formats",
    "metaDescription": "Compare Victoria's Secret listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Victoria's Secret catalog contains 76 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Victoria's Secret contiene 76 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Victoria's Secret catalog contains 76 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "jo-milano": {
    "name": "Jo Milano",
    "matchers": [
      "jo milano"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/jo-milano",
    "color": "#293b35",
    "heading": "Jo Milano Fragrances",
    "tagline": "Compare Jo Milano catalog sizes and formats",
    "metaTitle": "Jo Milano Fragrances | Sizes & Formats",
    "metaDescription": "Compare Jo Milano listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Jo Milano catalog contains 75 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Jo Milano contiene 75 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Jo Milano catalog contains 75 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "guerlain": {
    "name": "Guerlain",
    "matchers": [
      "guerlain"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/guerlain",
    "color": "#293b35",
    "heading": "Guerlain Fragrances",
    "tagline": "Compare Guerlain catalog sizes and formats",
    "metaTitle": "Guerlain Fragrances | Sizes & Formats",
    "metaDescription": "Compare Guerlain listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Guerlain catalog contains 72 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Guerlain contiene 72 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Guerlain catalog contains 72 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "elizabeth-arden": {
    "name": "Elizabeth Arden",
    "matchers": [
      "elizabeth arden"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/elizabeth-arden",
    "color": "#293b35",
    "heading": "Elizabeth Arden Fragrances",
    "tagline": "Compare Elizabeth Arden catalog sizes and formats",
    "metaTitle": "Elizabeth Arden Fragrances | Sizes & Formats",
    "metaDescription": "Compare Elizabeth Arden listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Elizabeth Arden catalog contains 71 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Elizabeth Arden contiene 71 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Elizabeth Arden catalog contains 71 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "french-avenue": {
    "name": "French Avenue",
    "matchers": [
      "french avenue"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/french-avenue",
    "color": "#293b35",
    "heading": "French Avenue Fragrances",
    "tagline": "Compare French Avenue catalog sizes and formats",
    "metaTitle": "French Avenue Fragrances | Sizes & Formats",
    "metaDescription": "Compare French Avenue listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The French Avenue catalog contains 70 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo French Avenue contiene 70 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The French Avenue catalog contains 70 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "hamidi": {
    "name": "Hamidi",
    "matchers": [
      "hamidi"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/hamidi",
    "color": "#293b35",
    "heading": "Hamidi Fragrances",
    "tagline": "Compare Hamidi catalog sizes and formats",
    "metaTitle": "Hamidi Fragrances | Sizes & Formats",
    "metaDescription": "Compare Hamidi listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Hamidi catalog contains 70 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Hamidi contiene 70 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Hamidi catalog contains 70 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "anfar": {
    "name": "Anfar",
    "matchers": [
      "anfar"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/anfar",
    "color": "#293b35",
    "heading": "Anfar Fragrances",
    "tagline": "Compare Anfar catalog sizes and formats",
    "metaTitle": "Anfar Fragrances | Sizes & Formats",
    "metaDescription": "Compare Anfar listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Anfar catalog contains 69 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Anfar contiene 69 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Anfar catalog contains 69 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "jean-paul-gaultier": {
    "name": "Jean Paul Gaultier",
    "matchers": [
      "jean paul gaultier"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/jean-paul-gaultier",
    "color": "#293b35",
    "heading": "Jean Paul Gaultier Fragrances",
    "tagline": "Compare Jean Paul Gaultier catalog sizes and formats",
    "metaTitle": "Jean Paul Gaultier Fragrances | Sizes & Formats",
    "metaDescription": "Compare Jean Paul Gaultier listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Jean Paul Gaultier catalog contains 65 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Jean Paul Gaultier contiene 65 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Jean Paul Gaultier catalog contains 65 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "al-zaafaran": {
    "name": "Al Zaafaran",
    "matchers": [
      "al zaafaran"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/al-zaafaran",
    "color": "#293b35",
    "heading": "Al Zaafaran Fragrances",
    "tagline": "Compare Al Zaafaran catalog sizes and formats",
    "metaTitle": "Al Zaafaran Fragrances | Sizes & Formats",
    "metaDescription": "Compare Al Zaafaran listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Al Zaafaran catalog contains 63 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Al Zaafaran contiene 63 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Al Zaafaran catalog contains 63 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "riiffs": {
    "name": "Riiffs",
    "matchers": [
      "riiffs"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/riiffs",
    "color": "#293b35",
    "heading": "Riiffs Fragrances",
    "tagline": "Compare Riiffs catalog sizes and formats",
    "metaTitle": "Riiffs Fragrances | Sizes & Formats",
    "metaDescription": "Compare Riiffs listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Riiffs catalog contains 63 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Riiffs contiene 63 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Riiffs catalog contains 63 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "tiziana-terenzi": {
    "name": "Tiziana Terenzi",
    "matchers": [
      "tiziana terenzi"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/tiziana-terenzi",
    "color": "#293b35",
    "heading": "Tiziana Terenzi Fragrances",
    "tagline": "Compare Tiziana Terenzi catalog sizes and formats",
    "metaTitle": "Tiziana Terenzi Fragrances | Sizes & Formats",
    "metaDescription": "Compare Tiziana Terenzi listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Tiziana Terenzi catalog contains 62 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Tiziana Terenzi contiene 62 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Tiziana Terenzi catalog contains 62 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "ajmal": {
    "name": "Ajmal",
    "matchers": [
      "ajmal"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/ajmal",
    "color": "#293b35",
    "heading": "Ajmal Fragrances",
    "tagline": "Compare Ajmal catalog sizes and formats",
    "metaTitle": "Ajmal Fragrances | Sizes & Formats",
    "metaDescription": "Compare Ajmal listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Ajmal catalog contains 61 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Ajmal contiene 61 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Ajmal catalog contains 61 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "liz-claiborne": {
    "name": "Liz Claiborne",
    "matchers": [
      "liz claiborne"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/liz-claiborne",
    "color": "#293b35",
    "heading": "Liz Claiborne Fragrances",
    "tagline": "Compare Liz Claiborne catalog sizes and formats",
    "metaTitle": "Liz Claiborne Fragrances | Sizes & Formats",
    "metaDescription": "Compare Liz Claiborne listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Liz Claiborne catalog contains 61 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Liz Claiborne contiene 61 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Liz Claiborne catalog contains 61 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "coach": {
    "name": "Coach",
    "matchers": [
      "coach"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/coach",
    "color": "#293b35",
    "heading": "Coach Fragrances",
    "tagline": "Compare Coach catalog sizes and formats",
    "metaTitle": "Coach Fragrances | Sizes & Formats",
    "metaDescription": "Compare Coach listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Coach catalog contains 60 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Coach contiene 60 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Coach catalog contains 60 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "salvatore-ferragamo": {
    "name": "Salvatore Ferragamo",
    "matchers": [
      "salvatore ferragamo"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/salvatore-ferragamo",
    "color": "#293b35",
    "heading": "Salvatore Ferragamo Fragrances",
    "tagline": "Compare Salvatore Ferragamo catalog sizes and formats",
    "metaTitle": "Salvatore Ferragamo Fragrances | Sizes & Formats",
    "metaDescription": "Compare Salvatore Ferragamo listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Salvatore Ferragamo catalog contains 60 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Salvatore Ferragamo contiene 60 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Salvatore Ferragamo catalog contains 60 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "lacoste": {
    "name": "Lacoste",
    "matchers": [
      "lacoste"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/lacoste",
    "color": "#293b35",
    "heading": "Lacoste Fragrances",
    "tagline": "Compare Lacoste catalog sizes and formats",
    "metaTitle": "Lacoste Fragrances | Sizes & Formats",
    "metaDescription": "Compare Lacoste listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Lacoste catalog contains 58 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Lacoste contiene 58 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Lacoste catalog contains 58 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>"
  },
  "alexandre-j": {
    "name": "Alexandre. J",
    "matchers": [
      "alexandre j"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/alexandre-j",
    "color": "#293b35",
    "heading": "Alexandre. J Fragrances",
    "tagline": "Compare Alexandre. J catalog sizes and formats",
    "metaTitle": "Alexandre. J Fragrances | Sizes & Formats",
    "metaDescription": "Compare Alexandre. J listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Alexandre. J catalog contains 14 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Alexandre. J contiene 14 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Alexandre. J catalog contains 14 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "expansion49": true
  },
  "penhaligons": {
    "name": "Penhaligon's",
    "matchers": [
      "penhaligon's",
      "penhaligon’s"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/penhaligons",
    "color": "#293b35",
    "heading": "Penhaligon's Fragrances",
    "tagline": "Compare Penhaligon's catalog sizes and formats",
    "metaTitle": "Penhaligon's Fragrances | Sizes & Formats",
    "metaDescription": "Compare Penhaligon's listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Penhaligon's catalog contains 3 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Penhaligon's contiene 3 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Penhaligon's catalog contains 3 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "expansion49": true
  },
  "acqua-di-parma": {
    "name": "Acqua di Parma",
    "matchers": [
      "acqua di parma"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/acqua-di-parma",
    "color": "#293b35",
    "heading": "Acqua di Parma Fragrances",
    "tagline": "Compare Acqua di Parma catalog sizes and formats",
    "metaTitle": "Acqua di Parma Fragrances | Sizes & Formats",
    "metaDescription": "Compare Acqua di Parma listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Acqua di Parma catalog contains 14 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Acqua di Parma contiene 14 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Acqua di Parma catalog contains 14 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "expansion49": true
  },
  "frederic-malle": {
    "name": "Frédéric Malle",
    "matchers": [
      "frederic malle"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/frederic-malle",
    "color": "#293b35",
    "heading": "Frédéric Malle Fragrances",
    "tagline": "Compare Frédéric Malle catalog sizes and formats",
    "metaTitle": "Frédéric Malle Fragrances | Sizes & Formats",
    "metaDescription": "Compare Frédéric Malle listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Frédéric Malle catalog contains 11 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Frédéric Malle contiene 11 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Frédéric Malle catalog contains 11 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "expansion49": true
  },
  "roja-parfums": {
    "name": "Roja Parfums",
    "matchers": [
      "roja parfums"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/roja-parfums",
    "color": "#293b35",
    "heading": "Roja Parfums Fragrances",
    "tagline": "Compare Roja Parfums catalog sizes and formats",
    "metaTitle": "Roja Parfums Fragrances | Sizes & Formats",
    "metaDescription": "Compare Roja Parfums listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Roja Parfums catalog contains 28 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Roja Parfums contiene 28 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Roja Parfums catalog contains 28 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "expansion49": true
  },
  "clive-christian": {
    "name": "Clive Christian",
    "matchers": [
      "clive christian"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/clive-christian",
    "color": "#293b35",
    "heading": "Clive Christian Fragrances",
    "tagline": "Compare Clive Christian catalog sizes and formats",
    "metaTitle": "Clive Christian Fragrances | Sizes & Formats",
    "metaDescription": "Compare Clive Christian listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Clive Christian catalog contains 9 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Clive Christian contiene 9 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Clive Christian catalog contains 9 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "expansion49": true
  },
  "nishane": {
    "name": "Nishane",
    "matchers": [
      "nishane"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/nishane",
    "color": "#293b35",
    "heading": "Nishane Fragrances",
    "tagline": "Compare Nishane catalog sizes and formats",
    "metaTitle": "Nishane Fragrances | Sizes & Formats",
    "metaDescription": "Compare Nishane listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Nishane catalog contains 24 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Nishane contiene 24 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Nishane catalog contains 24 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "expansion49": true
  },
  "ds-and-durga": {
    "name": "DS & Durga",
    "matchers": [
      "d.s. & durga"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/ds-and-durga",
    "color": "#293b35",
    "heading": "DS & Durga Fragrances",
    "tagline": "Compare DS & Durga catalog sizes and formats",
    "metaTitle": "DS & Durga Fragrances | Sizes & Formats",
    "metaDescription": "Compare DS & Durga listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The DS & Durga catalog contains 6 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo DS & Durga contiene 6 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The DS & Durga catalog contains 6 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "expansion49": true
  },
  "oscar-de-la-renta": {
    "name": "Oscar de la Renta",
    "matchers": [
      "oscar de la renta"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/oscar-de-la-renta",
    "color": "#293b35",
    "heading": "Oscar de la Renta Fragrances",
    "tagline": "Compare Oscar de la Renta catalog sizes and formats",
    "metaTitle": "Oscar de la Renta Fragrances | Sizes & Formats",
    "metaDescription": "Compare Oscar de la Renta listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Oscar de la Renta catalog contains 36 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Oscar de la Renta contiene 36 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Oscar de la Renta catalog contains 36 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "expansion49": true
  },
  "jacques-bogart": {
    "name": "Jacques Bogart",
    "matchers": [
      "jacques bogart"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/jacques-bogart",
    "color": "#293b35",
    "heading": "Jacques Bogart Fragrances",
    "tagline": "Compare Jacques Bogart catalog sizes and formats",
    "metaTitle": "Jacques Bogart Fragrances | Sizes & Formats",
    "metaDescription": "Compare Jacques Bogart listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Jacques Bogart catalog contains 10 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Jacques Bogart contiene 10 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Jacques Bogart catalog contains 10 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "expansion49": true
  },
  "maison-margiela": {
    "name": "Maison Margiela",
    "matchers": [
      "maison margiela"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/maison-margiela",
    "color": "#293b35",
    "heading": "Maison Margiela Fragrances",
    "tagline": "Compare Maison Margiela catalog sizes and formats",
    "metaTitle": "Maison Margiela Fragrances | Sizes & Formats",
    "metaDescription": "Compare Maison Margiela listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Maison Margiela catalog contains 39 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Maison Margiela contiene 39 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Maison Margiela catalog contains 39 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "expansion49": true
  },
  "narciso-rodriguez": {
    "name": "Narciso Rodriguez",
    "matchers": [
      "narciso rodriguez"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/narciso-rodriguez",
    "color": "#293b35",
    "heading": "Narciso Rodriguez Fragrances",
    "tagline": "Compare Narciso Rodriguez catalog sizes and formats",
    "metaTitle": "Narciso Rodriguez Fragrances | Sizes & Formats",
    "metaDescription": "Compare Narciso Rodriguez listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Narciso Rodriguez catalog contains 37 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Narciso Rodriguez contiene 37 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Narciso Rodriguez catalog contains 37 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "expansion49": true
  },
  "donna-karan": {
    "name": "Donna Karan",
    "matchers": [
      "donna karan"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/donna-karan",
    "color": "#293b35",
    "heading": "Donna Karan Fragrances",
    "tagline": "Compare Donna Karan catalog sizes and formats",
    "metaTitle": "Donna Karan Fragrances | Sizes & Formats",
    "metaDescription": "Compare Donna Karan listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Donna Karan catalog contains 52 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Donna Karan contiene 52 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Donna Karan catalog contains 52 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "bharara-beauty": {
    "name": "Bharara Beauty",
    "matchers": [
      "bharara beauty"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/bharara-beauty",
    "color": "#293b35",
    "heading": "Bharara Beauty Fragrances",
    "tagline": "Compare Bharara Beauty catalog sizes and formats",
    "metaTitle": "Bharara Beauty Fragrances | Sizes & Formats",
    "metaDescription": "Compare Bharara Beauty listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Bharara Beauty catalog contains 50 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Bharara Beauty contiene 50 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Bharara Beauty catalog contains 50 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "clean": {
    "name": "Clean",
    "matchers": [
      "clean"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/clean",
    "color": "#293b35",
    "heading": "Clean Fragrances",
    "tagline": "Compare Clean catalog sizes and formats",
    "metaTitle": "Clean Fragrances | Sizes & Formats",
    "metaDescription": "Compare Clean listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Clean catalog contains 47 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Clean contiene 47 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Clean catalog contains 47 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "azzaro": {
    "name": "Azzaro",
    "matchers": [
      "azzaro"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/azzaro",
    "color": "#293b35",
    "heading": "Azzaro Fragrances",
    "tagline": "Compare Azzaro catalog sizes and formats",
    "metaTitle": "Azzaro Fragrances | Sizes & Formats",
    "metaDescription": "Compare Azzaro listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Azzaro catalog contains 44 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Azzaro contiene 44 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Azzaro catalog contains 44 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "ariana-grande": {
    "name": "Ariana Grande",
    "matchers": [
      "ariana grande"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/ariana-grande",
    "color": "#293b35",
    "heading": "Ariana Grande Fragrances",
    "tagline": "Compare Ariana Grande catalog sizes and formats",
    "metaTitle": "Ariana Grande Fragrances | Sizes & Formats",
    "metaDescription": "Compare Ariana Grande listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Ariana Grande catalog contains 40 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Ariana Grande contiene 40 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Ariana Grande catalog contains 40 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "banana-republic": {
    "name": "Banana Republic",
    "matchers": [
      "banana republic"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/banana-republic",
    "color": "#293b35",
    "heading": "Banana Republic Fragrances",
    "tagline": "Compare Banana Republic catalog sizes and formats",
    "metaTitle": "Banana Republic Fragrances | Sizes & Formats",
    "metaDescription": "Compare Banana Republic listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Banana Republic catalog contains 40 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Banana Republic contiene 40 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Banana Republic catalog contains 40 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "franck-boclet": {
    "name": "Franck Boclet",
    "matchers": [
      "franck boclet"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/franck-boclet",
    "color": "#293b35",
    "heading": "Franck Boclet Fragrances",
    "tagline": "Compare Franck Boclet catalog sizes and formats",
    "metaTitle": "Franck Boclet Fragrances | Sizes & Formats",
    "metaDescription": "Compare Franck Boclet listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Franck Boclet catalog contains 38 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Franck Boclet contiene 38 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Franck Boclet catalog contains 38 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "davidoff": {
    "name": "Davidoff",
    "matchers": [
      "davidoff"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/davidoff",
    "color": "#293b35",
    "heading": "Davidoff Fragrances",
    "tagline": "Compare Davidoff catalog sizes and formats",
    "metaTitle": "Davidoff Fragrances | Sizes & Formats",
    "metaDescription": "Compare Davidoff listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Davidoff catalog contains 37 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Davidoff contiene 37 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Davidoff catalog contains 37 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "flavia": {
    "name": "Flavia",
    "matchers": [
      "flavia"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/flavia",
    "color": "#293b35",
    "heading": "Flavia Fragrances",
    "tagline": "Compare Flavia catalog sizes and formats",
    "metaTitle": "Flavia Fragrances | Sizes & Formats",
    "metaDescription": "Compare Flavia listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Flavia catalog contains 37 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Flavia contiene 37 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Flavia catalog contains 37 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "disney": {
    "name": "Disney",
    "matchers": [
      "disney"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/disney",
    "color": "#293b35",
    "heading": "Disney Fragrances",
    "tagline": "Compare Disney catalog sizes and formats",
    "metaTitle": "Disney Fragrances | Sizes & Formats",
    "metaDescription": "Compare Disney listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Disney catalog contains 35 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Disney contiene 35 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Disney catalog contains 35 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "cacharel": {
    "name": "Cacharel",
    "matchers": [
      "cacharel"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/cacharel",
    "color": "#293b35",
    "heading": "Cacharel Fragrances",
    "tagline": "Compare Cacharel catalog sizes and formats",
    "metaTitle": "Cacharel Fragrances | Sizes & Formats",
    "metaDescription": "Compare Cacharel listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Cacharel catalog contains 32 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Cacharel contiene 32 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Cacharel catalog contains 32 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "dana": {
    "name": "Dana",
    "matchers": [
      "dana"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/dana",
    "color": "#293b35",
    "heading": "Dana Fragrances",
    "tagline": "Compare Dana catalog sizes and formats",
    "metaTitle": "Dana Fragrances | Sizes & Formats",
    "metaDescription": "Compare Dana listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Dana catalog contains 29 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Dana contiene 29 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Dana catalog contains 29 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "benetton": {
    "name": "Benetton",
    "matchers": [
      "benetton"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/benetton",
    "color": "#293b35",
    "heading": "Benetton Fragrances",
    "tagline": "Compare Benetton catalog sizes and formats",
    "metaTitle": "Benetton Fragrances | Sizes & Formats",
    "metaDescription": "Compare Benetton listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Benetton catalog contains 29 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Benetton contiene 29 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Benetton catalog contains 29 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "antonio-banderas": {
    "name": "Antonio Banderas",
    "matchers": [
      "antonio banderas"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/antonio-banderas",
    "color": "#293b35",
    "heading": "Antonio Banderas Fragrances",
    "tagline": "Compare Antonio Banderas catalog sizes and formats",
    "metaTitle": "Antonio Banderas Fragrances | Sizes & Formats",
    "metaDescription": "Compare Antonio Banderas listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Antonio Banderas catalog contains 28 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Antonio Banderas contiene 28 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Antonio Banderas catalog contains 28 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "elizabeth-taylor": {
    "name": "Elizabeth Taylor",
    "matchers": [
      "elizabeth taylor"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/elizabeth-taylor",
    "color": "#293b35",
    "heading": "Elizabeth Taylor Fragrances",
    "tagline": "Compare Elizabeth Taylor catalog sizes and formats",
    "metaTitle": "Elizabeth Taylor Fragrances | Sizes & Formats",
    "metaDescription": "Compare Elizabeth Taylor listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Elizabeth Taylor catalog contains 28 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Elizabeth Taylor contiene 28 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Elizabeth Taylor catalog contains 28 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "estee-lauder": {
    "name": "Estee Lauder",
    "matchers": [
      "estee lauder"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/estee-lauder",
    "color": "#293b35",
    "heading": "Estee Lauder Fragrances",
    "tagline": "Compare Estee Lauder catalog sizes and formats",
    "metaTitle": "Estee Lauder Fragrances | Sizes & Formats",
    "metaDescription": "Compare Estee Lauder listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Estee Lauder catalog contains 28 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Estee Lauder contiene 28 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Estee Lauder catalog contains 28 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "elie-saab": {
    "name": "Elie Saab",
    "matchers": [
      "elie saab"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/elie-saab",
    "color": "#293b35",
    "heading": "Elie Saab Fragrances",
    "tagline": "Compare Elie Saab catalog sizes and formats",
    "metaTitle": "Elie Saab Fragrances | Sizes & Formats",
    "metaDescription": "Compare Elie Saab listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Elie Saab catalog contains 27 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Elie Saab contiene 27 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Elie Saab catalog contains 27 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "moschino": {
    "name": "Moschino",
    "matchers": [
      "moschino"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/moschino",
    "color": "#293b35",
    "heading": "Moschino Fragrances",
    "tagline": "Compare Moschino catalog sizes and formats",
    "metaTitle": "Moschino Fragrances | Sizes & Formats",
    "metaDescription": "Compare Moschino listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Moschino catalog contains 44 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Moschino contiene 44 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Moschino catalog contains 44 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "kenzo": {
    "name": "Kenzo",
    "matchers": [
      "kenzo"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/kenzo",
    "color": "#293b35",
    "heading": "Kenzo Fragrances",
    "tagline": "Compare Kenzo catalog sizes and formats",
    "metaTitle": "Kenzo Fragrances | Sizes & Formats",
    "metaDescription": "Compare Kenzo listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Kenzo catalog contains 35 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Kenzo contiene 35 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Kenzo catalog contains 35 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "issey-miyake": {
    "name": "Issey Miyake",
    "matchers": [
      "issey miyake"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/issey-miyake",
    "color": "#293b35",
    "heading": "Issey Miyake Fragrances",
    "tagline": "Compare Issey Miyake catalog sizes and formats",
    "metaTitle": "Issey Miyake Fragrances | Sizes & Formats",
    "metaDescription": "Compare Issey Miyake listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Issey Miyake catalog contains 54 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Issey Miyake contiene 54 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Issey Miyake catalog contains 54 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "rochas": {
    "name": "Rochas",
    "matchers": [
      "rochas"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/rochas",
    "color": "#293b35",
    "heading": "Rochas Fragrances",
    "tagline": "Compare Rochas catalog sizes and formats",
    "metaTitle": "Rochas Fragrances | Sizes & Formats",
    "metaDescription": "Compare Rochas listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Rochas catalog contains 27 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Rochas contiene 27 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Rochas catalog contains 27 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "lanvin": {
    "name": "Lanvin",
    "matchers": [
      "lanvin"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/lanvin",
    "color": "#293b35",
    "heading": "Lanvin Fragrances",
    "tagline": "Compare Lanvin catalog sizes and formats",
    "metaTitle": "Lanvin Fragrances | Sizes & Formats",
    "metaDescription": "Compare Lanvin listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Lanvin catalog contains 24 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Lanvin contiene 24 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Lanvin catalog contains 24 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "chopard": {
    "name": "Chopard",
    "matchers": [
      "chopard"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/chopard",
    "color": "#293b35",
    "heading": "Chopard Fragrances",
    "tagline": "Compare Chopard catalog sizes and formats",
    "metaTitle": "Chopard Fragrances | Sizes & Formats",
    "metaDescription": "Compare Chopard listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Chopard catalog contains 13 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Chopard contiene 13 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Chopard catalog contains 13 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "lalique": {
    "name": "Lalique",
    "matchers": [
      "lalique"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/lalique",
    "color": "#293b35",
    "heading": "Lalique Fragrances",
    "tagline": "Compare Lalique catalog sizes and formats",
    "metaTitle": "Lalique Fragrances | Sizes & Formats",
    "metaDescription": "Compare Lalique listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Lalique catalog contains 38 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Lalique contiene 38 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Lalique catalog contains 38 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "john-varvatos": {
    "name": "John Varvatos",
    "matchers": [
      "john varvatos"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/john-varvatos",
    "color": "#293b35",
    "heading": "John Varvatos Fragrances",
    "tagline": "Compare John Varvatos catalog sizes and formats",
    "metaTitle": "John Varvatos Fragrances | Sizes & Formats",
    "metaDescription": "Compare John Varvatos listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The John Varvatos catalog contains 19 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo John Varvatos contiene 19 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The John Varvatos catalog contains 19 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "tommy-hilfiger": {
    "name": "Tommy Hilfiger",
    "matchers": [
      "tommy hilfiger"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/tommy-hilfiger",
    "color": "#293b35",
    "heading": "Tommy Hilfiger Fragrances",
    "tagline": "Compare Tommy Hilfiger catalog sizes and formats",
    "metaTitle": "Tommy Hilfiger Fragrances | Sizes & Formats",
    "metaDescription": "Compare Tommy Hilfiger listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Tommy Hilfiger catalog contains 22 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Tommy Hilfiger contiene 22 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Tommy Hilfiger catalog contains 22 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "kenneth-cole": {
    "name": "Kenneth Cole",
    "matchers": [
      "kenneth cole"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/kenneth-cole",
    "color": "#293b35",
    "heading": "Kenneth Cole Fragrances",
    "tagline": "Compare Kenneth Cole catalog sizes and formats",
    "metaTitle": "Kenneth Cole Fragrances | Sizes & Formats",
    "metaDescription": "Compare Kenneth Cole listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Kenneth Cole catalog contains 45 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Kenneth Cole contiene 45 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Kenneth Cole catalog contains 45 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "al-rehab": {
    "name": "Al Rehab",
    "matchers": [
      "al-rehab"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/al-rehab",
    "color": "#293b35",
    "heading": "Al Rehab Fragrances",
    "tagline": "Compare Al Rehab catalog sizes and formats",
    "metaTitle": "Al Rehab Fragrances | Sizes & Formats",
    "metaDescription": "Compare Al Rehab listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Al Rehab catalog contains 1 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Al Rehab contiene 1 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Al Rehab catalog contains 1 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "orientica": {
    "name": "Orientica",
    "matchers": [
      "orientica"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/orientica",
    "color": "#293b35",
    "heading": "Orientica Fragrances",
    "tagline": "Compare Orientica catalog sizes and formats",
    "metaTitle": "Orientica Fragrances | Sizes & Formats",
    "metaDescription": "Compare Orientica listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Orientica catalog contains 19 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Orientica contiene 19 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Orientica catalog contains 19 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "khadlaj": {
    "name": "Khadlaj",
    "matchers": [
      "khadlaj"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/khadlaj",
    "color": "#293b35",
    "heading": "Khadlaj Fragrances",
    "tagline": "Compare Khadlaj catalog sizes and formats",
    "metaTitle": "Khadlaj Fragrances | Sizes & Formats",
    "metaDescription": "Compare Khadlaj listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Khadlaj catalog contains 42 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Khadlaj contiene 42 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Khadlaj catalog contains 42 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "paris-corner": {
    "name": "Paris Corner",
    "matchers": [
      "paris corner"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/paris-corner",
    "color": "#293b35",
    "heading": "Paris Corner Fragrances",
    "tagline": "Compare Paris Corner catalog sizes and formats",
    "metaTitle": "Paris Corner Fragrances | Sizes & Formats",
    "metaDescription": "Compare Paris Corner listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Paris Corner catalog contains 50 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Paris Corner contiene 50 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Paris Corner catalog contains 50 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "reyane-tradition": {
    "name": "Reyane Tradition",
    "matchers": [
      "reyane tradition"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/reyane-tradition",
    "color": "#293b35",
    "heading": "Reyane Tradition Fragrances",
    "tagline": "Compare Reyane Tradition catalog sizes and formats",
    "metaTitle": "Reyane Tradition Fragrances | Sizes & Formats",
    "metaDescription": "Compare Reyane Tradition listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Reyane Tradition catalog contains 9 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Reyane Tradition contiene 9 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Reyane Tradition catalog contains 9 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "lomani": {
    "name": "Lomani",
    "matchers": [
      "lomani"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/lomani",
    "color": "#293b35",
    "heading": "Lomani Fragrances",
    "tagline": "Compare Lomani catalog sizes and formats",
    "metaTitle": "Lomani Fragrances | Sizes & Formats",
    "metaDescription": "Compare Lomani listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Lomani catalog contains 53 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Lomani contiene 53 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Lomani catalog contains 53 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "jeanne-arthes": {
    "name": "Jeanne Arthes",
    "matchers": [
      "jeanne arthes"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/jeanne-arthes",
    "color": "#293b35",
    "heading": "Jeanne Arthes Fragrances",
    "tagline": "Compare Jeanne Arthes catalog sizes and formats",
    "metaTitle": "Jeanne Arthes Fragrances | Sizes & Formats",
    "metaDescription": "Compare Jeanne Arthes listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Jeanne Arthes catalog contains 2 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Jeanne Arthes contiene 2 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Jeanne Arthes catalog contains 2 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "franck-olivier": {
    "name": "Franck Olivier",
    "matchers": [
      "franck olivier"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/franck-olivier",
    "color": "#293b35",
    "heading": "Franck Olivier Fragrances",
    "tagline": "Compare Franck Olivier catalog sizes and formats",
    "metaTitle": "Franck Olivier Fragrances | Sizes & Formats",
    "metaDescription": "Compare Franck Olivier listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Franck Olivier catalog contains 25 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Franck Olivier contiene 25 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Franck Olivier catalog contains 25 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "mercedes-benz": {
    "name": "Mercedes-Benz",
    "matchers": [
      "mercedes benz"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/mercedes-benz",
    "color": "#293b35",
    "heading": "Mercedes-Benz Fragrances",
    "tagline": "Compare Mercedes-Benz catalog sizes and formats",
    "metaTitle": "Mercedes-Benz Fragrances | Sizes & Formats",
    "metaDescription": "Compare Mercedes-Benz listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Mercedes-Benz catalog contains 34 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Mercedes-Benz contiene 34 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Mercedes-Benz catalog contains 34 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "azha": {
    "name": "Azha",
    "matchers": [
      "azha"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/azha",
    "color": "#293b35",
    "heading": "Azha Fragrances",
    "tagline": "Compare Azha catalog sizes and formats",
    "metaTitle": "Azha Fragrances | Sizes & Formats",
    "metaDescription": "Compare Azha listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Azha catalog contains 57 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Azha contiene 57 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Azha catalog contains 57 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "michael-malul": {
    "name": "Michael Malul",
    "matchers": [
      "michael malul"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/michael-malul",
    "color": "#293b35",
    "heading": "Michael Malul Fragrances",
    "tagline": "Compare Michael Malul catalog sizes and formats",
    "metaTitle": "Michael Malul Fragrances | Sizes & Formats",
    "metaDescription": "Compare Michael Malul listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Michael Malul catalog contains 51 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Michael Malul contiene 51 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Michael Malul catalog contains 51 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "marc-jacobs": {
    "name": "Marc Jacobs",
    "matchers": [
      "marc jacobs"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/marc-jacobs",
    "color": "#293b35",
    "heading": "Marc Jacobs Fragrances",
    "tagline": "Compare Marc Jacobs catalog sizes and formats",
    "metaTitle": "Marc Jacobs Fragrances | Sizes & Formats",
    "metaDescription": "Compare Marc Jacobs listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Marc Jacobs catalog contains 46 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Marc Jacobs contiene 46 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Marc Jacobs catalog contains 46 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "yardley-london": {
    "name": "Yardley London",
    "matchers": [
      "yardley london"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/yardley-london",
    "color": "#293b35",
    "heading": "Yardley London Fragrances",
    "tagline": "Compare Yardley London catalog sizes and formats",
    "metaTitle": "Yardley London Fragrances | Sizes & Formats",
    "metaDescription": "Compare Yardley London listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Yardley London catalog contains 46 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Yardley London contiene 46 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Yardley London catalog contains 46 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "thierry-mugler": {
    "name": "Thierry Mugler",
    "matchers": [
      "thierry mugler"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/thierry-mugler",
    "color": "#293b35",
    "heading": "Thierry Mugler Fragrances",
    "tagline": "Compare Thierry Mugler catalog sizes and formats",
    "metaTitle": "Thierry Mugler Fragrances | Sizes & Formats",
    "metaDescription": "Compare Thierry Mugler listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Thierry Mugler catalog contains 43 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Thierry Mugler contiene 43 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Thierry Mugler catalog contains 43 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "paris-hilton": {
    "name": "Paris Hilton",
    "matchers": [
      "paris hilton"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/paris-hilton",
    "color": "#293b35",
    "heading": "Paris Hilton Fragrances",
    "tagline": "Compare Paris Hilton catalog sizes and formats",
    "metaTitle": "Paris Hilton Fragrances | Sizes & Formats",
    "metaDescription": "Compare Paris Hilton listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Paris Hilton catalog contains 41 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Paris Hilton contiene 41 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Paris Hilton catalog contains 41 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "vince-camuto": {
    "name": "Vince Camuto",
    "matchers": [
      "vince camuto"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/vince-camuto",
    "color": "#293b35",
    "heading": "Vince Camuto Fragrances",
    "tagline": "Compare Vince Camuto catalog sizes and formats",
    "metaTitle": "Vince Camuto Fragrances | Sizes & Formats",
    "metaDescription": "Compare Vince Camuto listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Vince Camuto catalog contains 41 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Vince Camuto contiene 41 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Vince Camuto catalog contains 41 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "etat-libre-dorange": {
    "name": "Etat Libre D'Orange",
    "matchers": [
      "etat libre d'orange",
      "etat libre d’orange"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/etat-libre-dorange",
    "color": "#293b35",
    "heading": "Etat Libre D'Orange Fragrances",
    "tagline": "Compare Etat Libre D'Orange catalog sizes and formats",
    "metaTitle": "Etat Libre D'Orange Fragrances | Sizes & Formats",
    "metaDescription": "Compare Etat Libre D'Orange listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Etat Libre D'Orange catalog contains 40 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Etat Libre D'Orange contiene 40 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Etat Libre D'Orange catalog contains 40 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "valentino": {
    "name": "Valentino",
    "matchers": [
      "valentino"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/valentino",
    "color": "#293b35",
    "heading": "Valentino Fragrances",
    "tagline": "Compare Valentino catalog sizes and formats",
    "metaTitle": "Valentino Fragrances | Sizes & Formats",
    "metaDescription": "Compare Valentino listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Valentino catalog contains 38 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Valentino contiene 38 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Valentino catalog contains 38 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "parfums-de-coeur": {
    "name": "Parfums De Coeur",
    "matchers": [
      "parfums de coeur"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/parfums-de-coeur",
    "color": "#293b35",
    "heading": "Parfums De Coeur Fragrances",
    "tagline": "Compare Parfums De Coeur catalog sizes and formats",
    "metaTitle": "Parfums De Coeur Fragrances | Sizes & Formats",
    "metaDescription": "Compare Parfums De Coeur listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Parfums De Coeur catalog contains 37 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Parfums De Coeur contiene 37 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Parfums De Coeur catalog contains 37 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "sapil": {
    "name": "Sapil",
    "matchers": [
      "sapil"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/sapil",
    "color": "#293b35",
    "heading": "Sapil Fragrances",
    "tagline": "Compare Sapil catalog sizes and formats",
    "metaTitle": "Sapil Fragrances | Sizes & Formats",
    "metaDescription": "Compare Sapil listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Sapil catalog contains 35 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Sapil contiene 35 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Sapil catalog contains 35 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "juliette-has-a-gun": {
    "name": "Juliette Has a Gun",
    "matchers": [
      "juliette has a gun"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/juliette-has-a-gun",
    "color": "#293b35",
    "heading": "Juliette Has a Gun Fragrances",
    "tagline": "Compare Juliette Has a Gun catalog sizes and formats",
    "metaTitle": "Juliette Has a Gun Fragrances | Sizes & Formats",
    "metaDescription": "Compare Juliette Has a Gun listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Juliette Has a Gun catalog contains 34 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Juliette Has a Gun contiene 34 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Juliette Has a Gun catalog contains 34 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "nusuk": {
    "name": "Nusuk",
    "matchers": [
      "nusuk"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/nusuk",
    "color": "#293b35",
    "heading": "Nusuk Fragrances",
    "tagline": "Compare Nusuk catalog sizes and formats",
    "metaTitle": "Nusuk Fragrances | Sizes & Formats",
    "metaDescription": "Compare Nusuk listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Nusuk catalog contains 34 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Nusuk contiene 34 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Nusuk catalog contains 34 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "byredo": {
    "name": "Byredo",
    "matchers": [
      "byredo"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/byredo",
    "color": "#293b35",
    "heading": "Byredo Fragrances",
    "tagline": "Compare Byredo catalog sizes and formats",
    "metaTitle": "Byredo Fragrances | Sizes & Formats",
    "metaDescription": "Compare Byredo listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Byredo catalog contains 31 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Byredo contiene 31 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Byredo catalog contains 31 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "roberto-cavalli": {
    "name": "Roberto Cavalli",
    "matchers": [
      "roberto cavalli"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/roberto-cavalli",
    "color": "#293b35",
    "heading": "Roberto Cavalli Fragrances",
    "tagline": "Compare Roberto Cavalli catalog sizes and formats",
    "metaTitle": "Roberto Cavalli Fragrances | Sizes & Formats",
    "metaDescription": "Compare Roberto Cavalli listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Roberto Cavalli catalog contains 30 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Roberto Cavalli contiene 30 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Roberto Cavalli catalog contains 30 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "joop": {
    "name": "Joop!",
    "matchers": [
      "joop!"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/joop",
    "color": "#293b35",
    "heading": "Joop! Fragrances",
    "tagline": "Compare Joop! catalog sizes and formats",
    "metaTitle": "Joop! Fragrances | Sizes & Formats",
    "metaDescription": "Compare Joop! listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Joop! catalog contains 28 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Joop! contiene 28 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Joop! catalog contains 28 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "cristiano-ronaldo": {
    "name": "Cristiano Ronaldo",
    "matchers": [
      "cristiano ronaldo"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/cristiano-ronaldo",
    "color": "#293b35",
    "heading": "Cristiano Ronaldo Fragrances",
    "tagline": "Compare Cristiano Ronaldo catalog sizes and formats",
    "metaTitle": "Cristiano Ronaldo Fragrances | Sizes & Formats",
    "metaDescription": "Compare Cristiano Ronaldo listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Cristiano Ronaldo catalog contains 27 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Cristiano Ronaldo contiene 27 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Cristiano Ronaldo catalog contains 27 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "mind-games": {
    "name": "Mind Games",
    "matchers": [
      "mind games"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/mind-games",
    "color": "#293b35",
    "heading": "Mind Games Fragrances",
    "tagline": "Compare Mind Games catalog sizes and formats",
    "metaTitle": "Mind Games Fragrances | Sizes & Formats",
    "metaDescription": "Compare Mind Games listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Mind Games catalog contains 27 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Mind Games contiene 27 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Mind Games catalog contains 27 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "chloe": {
    "name": "Chloé",
    "matchers": [
      "chloe"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/chloe",
    "color": "#293b35",
    "heading": "Chloé Fragrances",
    "tagline": "Compare Chloé catalog sizes and formats",
    "metaTitle": "Chloé Fragrances | Sizes & Formats",
    "metaDescription": "Compare Chloé listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Chloé catalog contains 26 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Chloé contiene 26 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Chloé catalog contains 26 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "jean-patou": {
    "name": "Jean Patou",
    "matchers": [
      "jean patou"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/jean-patou",
    "color": "#293b35",
    "heading": "Jean Patou Fragrances",
    "tagline": "Compare Jean Patou catalog sizes and formats",
    "metaTitle": "Jean Patou Fragrances | Sizes & Formats",
    "metaDescription": "Compare Jean Patou listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Jean Patou catalog contains 26 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Jean Patou contiene 26 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Jean Patou catalog contains 26 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "memo": {
    "name": "Memo",
    "matchers": [
      "memo"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/memo",
    "color": "#293b35",
    "heading": "Memo Fragrances",
    "tagline": "Compare Memo catalog sizes and formats",
    "metaTitle": "Memo Fragrances | Sizes & Formats",
    "metaDescription": "Compare Memo listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Memo catalog contains 26 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Memo contiene 26 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Memo catalog contains 26 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "jesus-del-pozo": {
    "name": "Jesus Del Pozo",
    "matchers": [
      "jesus del pozo"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/jesus-del-pozo",
    "color": "#293b35",
    "heading": "Jesus Del Pozo Fragrances",
    "tagline": "Compare Jesus Del Pozo catalog sizes and formats",
    "metaTitle": "Jesus Del Pozo Fragrances | Sizes & Formats",
    "metaDescription": "Compare Jesus Del Pozo listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Jesus Del Pozo catalog contains 25 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Jesus Del Pozo contiene 25 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Jesus Del Pozo catalog contains 25 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "v-canto": {
    "name": "V Canto",
    "matchers": [
      "v canto"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/v-canto",
    "color": "#293b35",
    "heading": "V Canto Fragrances",
    "tagline": "Compare V Canto catalog sizes and formats",
    "metaTitle": "V Canto Fragrances | Sizes & Formats",
    "metaDescription": "Compare V Canto listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The V Canto catalog contains 25 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo V Canto contiene 25 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The V Canto catalog contains 25 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "adidas": {
    "name": "Adidas",
    "matchers": [
      "adidas"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/adidas",
    "color": "#293b35",
    "heading": "Adidas Fragrances",
    "tagline": "Compare Adidas catalog sizes and formats",
    "metaTitle": "Adidas Fragrances | Sizes & Formats",
    "metaDescription": "Compare Adidas listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The Adidas catalog contains 24 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo Adidas contiene 24 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The Adidas catalog contains 24 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  },
  "english-laundry": {
    "name": "English Laundry",
    "matchers": [
      "english laundry"
    ],
    "priorityRollout": true,
    "spanishPath": "/es/brand/english-laundry",
    "color": "#293b35",
    "heading": "English Laundry Fragrances",
    "tagline": "Compare English Laundry catalog sizes and formats",
    "metaTitle": "English Laundry Fragrances | Sizes & Formats",
    "metaDescription": "Compare English Laundry listings by labeled size, format and packaging. Check each product for current price and catalog availability.",
    "catalogContext": "The English Laundry catalog contains 24 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.",
    "catalogContextEs": "El catálogo English Laundry contiene 24 fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.",
    "introHtml": "<p>The English Laundry catalog contains 24 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.</p>",
    "catalogExpansion18": true
  }
};
// generated-brand-hubs:end

// --- 5. CATEGORY SEO ---
// generated-category-seo:start
const CATEGORY_SEO = {
  "mens-cologne": {
    "title": "Discount Men's Cologne & Fragrances Sale | PerfumeRegistry",
    "desc": "Shop authentic designer cologne for men at outlet prices. Browse top brands including Versace, Tom Ford, Hugo Boss, and Calvin Klein with free shipping on orders of $50 or more.",
    "heading": "Men's Designer Colognes & Fragrances"
  },
  "womens-perfume": {
    "title": "Discount Women's Perfume & Fragrances | PerfumeRegistry",
    "desc": "Discover luxury women's perfumes at outlet prices. Find top designer scents from Chanel, Yves Saint Laurent, Gucci, and Dolce & Gabbana.",
    "heading": "Women's Designer Perfumes & Fragrances"
  },
  "unisex-fragrances": {
    "title": "Unisex Fragrances & Niche Perfumes | PerfumeRegistry",
    "desc": "Browse premium unisex fragrances and niche perfumes at discount outlet prices. Free shipping on orders of $50 or more.",
    "heading": "Unisex & Niche Fragrances"
  },
  "gift-sets": {
    "title": "Designer Fragrance Gift Sets on Sale | PerfumeRegistry",
    "desc": "Buy authentic perfume and cologne gift sets at outlet prices. Perfect gifts for men and women with free shipping on orders of $50 or more.",
    "heading": "Designer Fragrance Gift Sets"
  }
};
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
function buildCombinedInjector(product, { title, description, image, canonical, jsonLd, brandFaqs }) {
  const productId = String(product.id || '');
  return new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(title); } })
    .on('meta[name="description"]', { element(el) { el.setAttribute('content', description); } })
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

    const transformed = activateEnglishView(buildCombinedInjector(product, { title, description, image, canonical, jsonLd }).transform(assetResp), "product", {product});
    const headers = new Headers(transformed.headers);
    headers.set('Content-Type', 'text/html; charset=utf-8');
    headers.set('Cache-Control', 'no-store, private, max-age=0');
    headers.set('CDN-Cache-Control', 'no-store');
    headers.set('X-Edge-SEO', 'no-store');
    return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
  }

  // --- Brand Hub ---
  if (parts[0] === 'brand' && parts[1]) {
    const hubSlug=({'mont-blanc':'montblanc','dolce-and-gabbana':'dolce-gabbana','mfk':'maison-francis-kurkdjian'})[parts[1]]||parts[1];
    const hub = BRAND_HUBS[hubSlug];
    if (!hub) return null;
    const page=await getBrandPageArtifact(hubSlug,env,request);if(!page)return publicPageError(request,503);
    const {title,description}=SEO_PRESENTATION.collectionMeta(hub.name+' fragrances');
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
 home:'Shop designer perfumes and colognes by brand, size and concentration. Compare outlet prices and item conditions. Free standard US shipping at $50 or more.',
 shop:'Browse designer fragrances, compare bottle sizes and prices, and check tester or unboxed conditions. Explore the complete crawlable catalog directory.',
 guides:'Explore fragrance comparisons and buying guides. Check editions, sizes and listing conditions before choosing a perfume or cologne.',
 about:'Meet PerfumeRegistry and find our business information, customer support contacts and shopping policies.',
 faq:'Find answers about ordering fragrances, delivery estimates, unopened returns, item conditions and contacting PerfumeRegistry support.',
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
  let page=ENGLISH_PAGES[path], response;
  const parts=path.split('/').filter(Boolean);
  if(parts[0]==='products'||parts[0]==='brand'||(parts[0]==='shop'&&parts[1])) {
    if(parts.length!==2)return publicPageError(request,404);
    response=await handleEdgeSEO(new Request(request.url,{method:'GET',headers:request.headers}),env,new URL(url.origin+path+url.search));
    if(!response)return publicPageError(request,404);
    if(response.status!==200)return request.method==='HEAD'?new Response(null,response):response;
  } else if(page) {
    const shell=await env.ASSETS.fetch(new Request(new URL('/index.html',url),{method:'GET'}));
    if(!shell.ok||!(shell.headers.get('content-type')||'').includes('text/html'))return publicPageError(request,503);
    const canonical=SITE_URL+path;
    const description=page[0]==='shipping-returns'?'Free US shipping at $50+, otherwise $7.95. Handling 1–2 business days; transit 3–5. Unopened returns within 30 days; customer pays return postage.':PAGE_DESCRIPTIONS[page[0]] || page[1];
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
  const robots=url.search||['/track-order','/wishlist'].includes(path)?'noindex, follow':'index, follow';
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

async function handleAdmin(request, env, path) {
  // Reject encoded/private paths as well as extensionless and trailing-slash forms.
  let normalized=path;
  try { for(let i=0;i<4;i++){const next=decodeURIComponent(normalized);if(next===normalized)break;normalized=next;} } catch (_) {return new Response('Bad path',{status:400});}
  normalized=normalized.replace(/\\/g,'/').replace(/\/+/g,'/');
  if (/^\/_private(?:\/|$)/i.test(normalized) || /^\/marketing-automation-hub(?:\/|$)/i.test(normalized)) return new Response('Not found',{status:404,headers:adminHeaders});
  if (!/^\/admin(?:\.html)?(?:\/|$)/i.test(normalized)) return null;
  if (!env.ADMIN_PASSWORD) return adminLogin('Admin access is not configured. The site owner must set the ADMIN_PASSWORD Worker secret.',503);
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
  .on('meta[name="robots"]',{element(el){const value=el.getAttribute('content')||'index,follow';if(!value.includes('max-image-preview:large'))el.setAttribute('content',value+',max-image-preview:large');}})
  .on('script[type="application/ld+json"]',pdpSchemaEnrichment(product,path.startsWith('/es/')?'es':'en'))
  .transform(response);
}

async function withConfirmedProductVideo(request,response,env){
 response=await withCuratedPresentation(request,response,env);
 response=await withPdpDelivery(request,await withStorefrontUI(request,response,env),env);
 response=await withPdpCatalogChoices(request,response,env);
 response=await withBoutiquePresentation(request,response,env);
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

export default {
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
    const retiredProduct = await handleRetiredProductURL(request,env,path);
    if(retiredProduct)return retiredProduct;
    const oldGuide=path.replace(/\/+$/,'');
    if(legacyGuideTargets[oldGuide])return Response.redirect(new URL(legacyGuideTargets[oldGuide],request.url).toString(),301);
    if (path === '/sitemap' || path === '/sitemap/') return Response.redirect(new URL('/sitemap.xml',request.url).toString(),301);
    if (path === '/brand/mfk' || path === '/brand/mfk/') return Response.redirect(new URL('/brand/maison-francis-kurkdjian', request.url).toString(), 301);
    // 0. Video/Shorts APIs — all blobs live in VIDEOS KV (separate from ORDERS_KV)
    const u0 = new URL(request.url);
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
        const headers = new Headers(localized.headers);
        headers.set('Cache-Control', 'no-store, private');
        headers.set('CDN-Cache-Control', 'no-store');
        return withConfirmedProductVideo(request,await globalThis.ReviewHub.decorate(request,new Response(localized.body, {status:localized.status, headers}),env),env);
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
 function select(p,catalog){const i=index(catalog),key=family(p),siblings=key?(i.family.get(key)||[]).filter(x=>String(x.id)!==String(p.id)).slice(0,4):[],exclude=new Set([String(p.id),...siblings.map(x=>String(x.id))]);const related=[...(i.brand.get(p.brand)||[]),...(p.category?i.category.get(p.category)||[]:[])].filter(x=>{const id=String(x.id);if(exclude.has(id))return false;exclude.add(id);return true;}).slice(0,4);return {siblings,related};}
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
async function withCuratedPresentation(request,response,env){if(request.method!=='GET'||response.status!==200||!response.headers.get('content-type')?.includes('text/html'))return response;const path=new URL(request.url).pathname,es=path.startsWith('/es'),grid=/^\/(?:$|es$|shop(?:\/|$)|es\/tienda(?:\/|$)|brand\/|es\/(?:marca|brand)\/)/.test(path),guide=['/guides','/es/guias','/embed/scent-quiz'].includes(path);if(!grid&&!guide)return response;try{const rw=new HTMLRewriter();if(grid)rw.on('#card-unit-methodology',{element(e){e.remove();}}).on('main',{element(e){e.append(globalThis.ProductUnitValue.methodology(es?'es':'en'),{html:true});}});if(guide){const bridge=await curatedAsset('bridge',env,request);if(bridge)rw.on('[data-curated-bridge]',{element(e){e.remove();}}).on('main',{element(e){e.append(bridge[es?'es':'en'],{html:true});}});}return rw.transform(response);}catch(_){return response;}}

// Cycle56 presentation lookup indexes are initialized once; no per-request catalog scan.
const boutiqueBrands=new Map();for(const [slug,h]of Object.entries(BRAND_HUBS)){if(slug==='mfk')continue;for(const name of h.matchers||[h.name])if(!boutiqueBrands.has(name.toLowerCase().trim()))boutiqueBrands.set(name.toLowerCase().trim(),{en:'/brand/'+({'montblanc':'mont-blanc','dolce-gabbana':'dolce-and-gabbana'}[slug]||slug),es:h.spanishPath||'/es/marca/'+slug});}
async function withBoutiquePresentation(request,response,env){if(request.method!=='GET'||response.status!==200||!response.headers.get('content-type')?.includes('text/html'))return response;function canonicalLinks(response){const links={"/brand/dolce-gabbana":"/brand/dolce-and-gabbana","/brand/mfk":"/brand/maison-francis-kurkdjian","/brand/montblanc":"/brand/mont-blanc","/es/":"/es","/es/marca/4711":"/es/brand/4711","/es/marca/acqua-di-parma":"/es/brand/acqua-di-parma","/es/marca/adidas":"/es/brand/adidas","/es/marca/ajmal":"/es/brand/ajmal","/es/marca/al-rehab":"/es/brand/al-rehab","/es/marca/al-zaafaran":"/es/brand/al-zaafaran","/es/marca/alexandre-j":"/es/brand/alexandre-j","/es/marca/anfar":"/es/brand/anfar","/es/marca/antonio-banderas":"/es/brand/antonio-banderas","/es/marca/arabiyat-prestige":"/es/brand/arabiyat-prestige","/es/marca/ariana-grande":"/es/brand/ariana-grande","/es/marca/azha":"/es/brand/azha","/es/marca/azzaro":"/es/brand/azzaro","/es/marca/banana-republic":"/es/brand/banana-republic","/es/marca/benetton":"/es/brand/benetton","/es/marca/bharara-beauty":"/es/brand/bharara-beauty","/es/marca/byredo":"/es/brand/byredo","/es/marca/cacharel":"/es/brand/cacharel","/es/marca/chloe":"/es/brand/chloe","/es/marca/chopard":"/es/brand/chopard","/es/marca/clean":"/es/brand/clean","/es/marca/clive-christian":"/es/brand/clive-christian","/es/marca/coach":"/es/brand/coach","/es/marca/cristiano-ronaldo":"/es/brand/cristiano-ronaldo","/es/marca/ds-and-durga":"/es/brand/ds-and-durga","/es/marca/dana":"/es/brand/dana","/es/marca/davidoff":"/es/brand/davidoff","/es/marca/disney":"/es/brand/disney","/es/marca/donna-karan":"/es/brand/donna-karan","/es/marca/dumont-paris":"/es/brand/dumont-paris","/es/marca/elie-saab":"/es/brand/elie-saab","/es/marca/elizabeth-arden":"/es/brand/elizabeth-arden","/es/marca/elizabeth-taylor":"/es/brand/elizabeth-taylor","/es/marca/english-laundry":"/es/brand/english-laundry","/es/marca/estee-lauder":"/es/brand/estee-lauder","/es/marca/etat-libre-dorange":"/es/brand/etat-libre-dorange","/es/marca/flavia":"/es/brand/flavia","/es/marca/fragrance-world":"/es/brand/fragrance-world","/es/marca/franck-boclet":"/es/brand/franck-boclet","/es/marca/franck-olivier":"/es/brand/franck-olivier","/es/marca/frederic-malle":"/es/brand/frederic-malle","/es/marca/french-avenue":"/es/brand/french-avenue","/es/marca/guerlain":"/es/brand/guerlain","/es/marca/hamidi":"/es/brand/hamidi","/es/marca/issey-miyake":"/es/brand/issey-miyake","/es/marca/jacques-bogart":"/es/brand/jacques-bogart","/es/marca/jean-patou":"/es/brand/jean-patou","/es/marca/jean-paul-gaultier":"/es/brand/jean-paul-gaultier","/es/marca/jeanne-arthes":"/es/brand/jeanne-arthes","/es/marca/jesus-del-pozo":"/es/brand/jesus-del-pozo","/es/marca/jimmy-choo":"/es/brand/jimmy-choo","/es/marca/jo-milano":"/es/brand/jo-milano","/es/marca/john-varvatos":"/es/brand/john-varvatos","/es/marca/joop":"/es/brand/joop","/es/marca/juliette-has-a-gun":"/es/brand/juliette-has-a-gun","/es/marca/kenneth-cole":"/es/brand/kenneth-cole","/es/marca/kenzo":"/es/brand/kenzo","/es/marca/khadlaj":"/es/brand/khadlaj","/es/marca/khalis":"/es/brand/khalis","/es/marca/lacoste":"/es/brand/lacoste","/es/marca/lalique":"/es/brand/lalique","/es/marca/lanvin":"/es/brand/lanvin","/es/marca/liz-claiborne":"/es/brand/liz-claiborne","/es/marca/lomani":"/es/brand/lomani","/es/marca/maison-margiela":"/es/brand/maison-margiela","/es/marca/marc-jacobs":"/es/brand/marc-jacobs","/es/marca/memo":"/es/brand/memo","/es/marca/mercedes-benz":"/es/brand/mercedes-benz","/es/marca/michael-malul":"/es/brand/michael-malul","/es/marca/mind-games":"/es/brand/mind-games","/es/marca/moschino":"/es/brand/moschino","/es/marca/narciso-rodriguez":"/es/brand/narciso-rodriguez","/es/marca/nishane":"/es/brand/nishane","/es/marca/nusuk":"/es/brand/nusuk","/es/marca/orientica":"/es/brand/orientica","/es/marca/oscar-de-la-renta":"/es/brand/oscar-de-la-renta","/es/marca/parfums-de-coeur":"/es/brand/parfums-de-coeur","/es/marca/paris-corner":"/es/brand/paris-corner","/es/marca/paris-hilton":"/es/brand/paris-hilton","/es/marca/penhaligons":"/es/brand/penhaligons","/es/marca/perry-ellis":"/es/brand/perry-ellis","/es/marca/police-colognes":"/es/brand/police-colognes","/es/marca/reyane-tradition":"/es/brand/reyane-tradition","/es/marca/riiffs":"/es/brand/riiffs","/es/marca/roberto-cavalli":"/es/brand/roberto-cavalli","/es/marca/rochas":"/es/brand/rochas","/es/marca/roja-parfums":"/es/brand/roja-parfums","/es/marca/salvatore-ferragamo":"/es/brand/salvatore-ferragamo","/es/marca/sapil":"/es/brand/sapil","/es/marca/swiss-arabian":"/es/brand/swiss-arabian","/es/marca/thierry-mugler":"/es/brand/thierry-mugler","/es/marca/tiziana-terenzi":"/es/brand/tiziana-terenzi","/es/marca/tommy-hilfiger":"/es/brand/tommy-hilfiger","/es/marca/v-canto":"/es/brand/v-canto","/es/marca/valentino":"/es/brand/valentino","/es/marca/victorias-secret":"/es/brand/victorias-secret","/es/marca/vince-camuto":"/es/brand/vince-camuto","/es/marca/xerjoff":"/es/brand/xerjoff","/es/marca/yardley-london":"/es/brand/yardley-london","/es/marca/mfk":"/es/marca/maison-francis-kurkdjian"};return new HTMLRewriter().on('a[href]',{element(el){const href=el.getAttribute('href');if(!href)return;let u;try{u=new URL(href,SITE_URL);}catch(_){return;}if(u.origin!==SITE_URL||!Object.hasOwn(links,u.pathname))return;const target=links[u.pathname]+u.search+u.hash;el.setAttribute('href',href.startsWith('https://')?SITE_URL+target:target);}}).transform(response);}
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
