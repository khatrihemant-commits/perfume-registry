'use strict';
// Serializable, presentation-only helpers shared with the edge. Never change catalog facts.
function createSeoPresentation(data={}){
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function budget(text,max){text=String(text||'').replace(/\s+/g,' ').trim();if(text.length<=max)return text;const part=text.slice(0,max+1);return part.slice(0,part.lastIndexOf(' ')>max/2?part.lastIndexOf(' '):max).replace(/[,:;|—– -]+$/,'');}
 function compact(text){return String(text||'').replace(/\s*\|\s*Perfume\s*Registry\s*$/i,'').replace(/Eau de Parfum/gi,'EDP').replace(/Eau de Toilette/gi,'EDT').replace(/Eau de Cologne/gi,'EDC').replace(/Questions (?:and|&) (?:Buying|Shopping) Guide/gi,'Buying Guide').replace(/Authentic Outlet Prices/gi,'Outlet Prices').replace(/\s+/g,' ').trim();}
 function metadata(title,description){return {title:budget(compact(title),60),description:budget(description,155)};}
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
  const copy=spanish?'Compra '+compact(p.name||p.brand)+'. Compara la presentación, el embalaje y el precio actual.':'Shop '+compact(p.name||p.brand)+'. Compare exact format, packaging condition and current price.';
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
  if(category)paths.push({href:'/shop/'+category,label:'Compare '+p.category+' fragrances'});
  paths.push({href:'/shop#noteFilterPills',label:'Explore scent-note filters'});
  return [...new Map(paths.map(x=>[x.href,x])).values()].slice(0,9);
 }
 function nav(p,spanish=false){const local=x=>spanish?(data.routes||{})[x.split('#')[0]]+(x.includes('#')?'#'+x.split('#')[1]:''):x;
  return '<nav data-product-discovery aria-label="'+(spanish?'Explorar fragancias':'Related fragrance discovery')+'"><h2>'+(spanish?'Explorar y comparar':'Explore and compare')+'</h2><ul>'+links(p).filter(x=>!spanish||(data.routes||{})[x.href.split('#')[0]]).map(x=>'<li><a href="'+esc(local(x.href))+'">'+esc(spanish?(x.href.startsWith('/brand/')?'Fragancias '+p.brand:x.href.startsWith('/guides/')?'Guía: '+((data.spanishTitles||{})[x.href]||'comparar fragancias'):x.href.includes('#')?'Explorar filtros de notas':'Comparar fragancias de la categoría'):x.label)+'</a></li>').join('')+'</ul></nav>';
 }
 return {breadcrumbNav,budget,compact,metadata,productMeta,identifiers,imageAlt,brandIndex,links,nav};
}
function loadData(){
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),root=path.resolve(__dirname,'../..');
 const c={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/config.js'),'utf8'),c);
 const guides=require('../generate-citation-guides.cjs').load(),routes={...require('../spanish-route-map.json')},aliases={montblanc:'mont-blanc','dolce-gabbana':'dolce-and-gabbana',mfk:'maison-francis-kurkdjian'},bySku={};
 const available=Object.values(guides).filter(g=>!g.editorialWithdrawn),manifest=require('../brand-question-guide-manifest.json');
 const link=g=>({href:'/guides/'+g.slug,label:g.title});
 for(const g of available)for(const id of g.featuredSkus||[])(bySku[id]??=[]).push(link(g));
 const brands=Object.entries(c.window.BRAND_HUBS).filter(([slug])=>slug!=='mfk').map(([slug,b])=>({path:'/brand/'+(aliases[slug]||slug),names:(b.matchers||[b.name]).map(n=>n.toLowerCase()),guides:manifest.filter(g=>g.shoppingPath==='/brand/'+(aliases[slug]||slug)).map(g=>guides[g.slug]).filter(g=>g&&!g.editorialWithdrawn).map(link)}));
 const routeContext={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/spanish-routes.js'),'utf8'),routeContext);
 for(const brand of brands)routes[brand.path]=routeContext.window.englishRouteToSpanish(brand.path);
 const dictionary=JSON.parse(fs.readFileSync(path.join(root,'assets/spanish-ui-overrides.json'),'utf8'));
 return {brands,bySku,routes,spanishTitles:Object.fromEntries(available.map(g=>['/guides/'+g.slug,dictionary[g.title]||'']))};
}
module.exports={createSeoPresentation,loadData};
