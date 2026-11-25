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
 return {facts,property,html};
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
  return [...new Map(paths.map(x=>[x.href,x])).values()].slice(0,9);
 }
 function nav(p,spanish=false){const local=x=>spanish?(data.routes||{})[x.split('#')[0]]+(x.includes('#')?'#'+x.split('#')[1]:''):x;
  return '<nav data-product-discovery aria-label="'+(spanish?'Explorar fragancias':'Related fragrance discovery')+'"><h2>'+(spanish?'Explorar y comparar':'Explore and compare')+'</h2><ul>'+links(p).filter(x=>!spanish||(data.routes||{})[x.href.split('#')[0]]).map(x=>'<li><a href="'+esc(local(x.href))+'">'+esc(spanish?(x.href.startsWith('/brand/')?'Fragancias '+p.brand:x.href.startsWith('/guides/')?'Guía: '+((data.spanishTitles||{})[x.href]||'comparar fragancias'):x.href.includes('#')?'Explorar filtros de notas':'Comparar fragancias de la categoría'):x.label)+'</a></li>').join('')+'</ul></nav>';
 }
 return {breadcrumbNav,budget,compact,metadata,productMeta,identifiers,imageAlt,brandIndex,links,nav};
})({"brands":[{"path":"/brand/viktor-and-rolf","names":["viktor & rolf"],"guides":[]},{"path":"/brand/boucheron","names":["boucheron"],"guides":[]},{"path":"/brand/jo-malone","names":["jo malone"],"guides":[]},{"path":"/brand/juicy-couture","names":["juicy couture"],"guides":[]},{"path":"/brand/lancome","names":["lancome"],"guides":[]},{"path":"/brand/parfums-de-marly","names":["parfums de marly"],"guides":[]},{"path":"/brand/ralph-lauren","names":["ralph lauren"],"guides":[]},{"path":"/brand/nautica","names":["nautica"],"guides":[]},{"path":"/brand/cartier","names":["cartier"],"guides":[]},{"path":"/brand/tom-ford","names":["tom ford"],"guides":[]},{"path":"/brand/versace","names":["versace"],"guides":[{"href":"/guides/versace-perfume-questions-and-buying-guide","label":"Versace Perfumes: Crystal Editions, Seasons and Bottle Checks"}]},{"path":"/brand/chanel","names":["chanel"],"guides":[{"href":"/guides/chanel-perfume-questions-and-buying-guide","label":"Chanel Perfumes: N°5, Coco Mademoiselle and Format Questions"}]},{"path":"/brand/dior","names":["dior","christian dior"],"guides":[]},{"path":"/brand/creed","names":["creed"],"guides":[]},{"path":"/brand/yves-saint-laurent","names":["yves saint laurent","ysl"],"guides":[{"href":"/guides/yves-saint-laurent-perfume-questions-and-buying-guide","label":"Yves Saint Laurent Perfumes: Libre, Black Opium and Choosing a First Bottle"}]},{"path":"/brand/armaf","names":["armaf"],"guides":[{"href":"/guides/armaf-perfume-questions-and-buying-guide","label":"Armaf Perfumes: Club de Nuit Versions, Comparisons and Value"}]},{"path":"/brand/calvin-klein","names":["calvin klein"],"guides":[]},{"path":"/brand/hugo-boss","names":["hugo boss"],"guides":[{"href":"/guides/hugo-boss-perfume-questions-and-buying-guide","label":"Hugo Boss Perfumes: Boss Bottled, HUGO and First-Bottle Questions"}]},{"path":"/brand/burberry","names":["burberry"],"guides":[{"href":"/guides/burberry-perfume-questions-and-buying-guide","label":"Burberry Perfumes: Goddess Formats, Her and Everyday Expectations"}]},{"path":"/brand/gucci","names":["gucci"],"guides":[{"href":"/guides/gucci-perfume-questions-and-buying-guide","label":"Gucci Perfumes: Bloom, Flora, Guilty and Collection Choices"}]},{"path":"/brand/giorgio-armani","names":["giorgio armani","armani"],"guides":[{"href":"/guides/giorgio-armani-perfume-questions-and-buying-guide","label":"Giorgio Armani Perfumes: Acqua di Giò Versions and Collection Decisions"}]},{"path":"/brand/paco-rabanne","names":["paco rabanne"],"guides":[{"href":"/guides/paco-rabanne-perfume-questions-and-buying-guide","label":"Paco Rabanne Perfumes: 1 Million, Rabanne Names and Sweetness Questions"}]},{"path":"/brand/dolce-and-gabbana","names":["dolce & gabbana","dolce and gabbana","dolce&gabbana","d&g"],"guides":[]},{"path":"/brand/prada","names":["prada"],"guides":[{"href":"/guides/prada-perfume-questions-and-buying-guide","label":"Prada Perfumes: Paradoxe Refills, Versions and Daily Use"}]},{"path":"/brand/bvlgari","names":["bvlgari","bulgari"],"guides":[{"href":"/guides/bvlgari-perfume-questions-and-buying-guide","label":"Bvlgari Perfumes: Omnia, Man and Luxury Comparisons"}]},{"path":"/brand/mont-blanc","names":["montblanc","mont blanc"],"guides":[]},{"path":"/brand/afnan","names":["afnan"],"guides":[{"href":"/guides/afnan-perfume-questions-and-buying-guide","label":"Afnan Perfumes: 9PM, Supremacy and Resemblance Questions"}]},{"path":"/brand/lattafa","names":["lattafa"],"guides":[]},{"path":"/brand/mancera","names":["mancera"],"guides":[{"href":"/guides/mancera-perfume-questions-and-buying-guide","label":"Mancera Perfumes: Cedrat Boisé, Gourmands and Performance Claims"}]},{"path":"/brand/montale","names":["montale"],"guides":[{"href":"/guides/montale-perfume-questions-and-buying-guide","label":"Montale Perfumes: Intense Café, Aluminum Bottles and Wear Questions"}]},{"path":"/brand/givenchy","names":["givenchy"],"guides":[{"href":"/guides/givenchy-perfume-questions-and-buying-guide","label":"Givenchy Perfumes: L’Interdit, Gentleman and Modern Versions"}]},{"path":"/brand/maison-francis-kurkdjian","names":["maison francis kurkdjian","mfk","kurkdjian","baccarat rouge"],"guides":[{"href":"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide","label":"Maison Francis Kurkdjian Perfumes: Baccarat Rouge Versions, Price and Sampling"}]},{"path":"/brand/carolina-herrera","names":["carolina herrera"],"guides":[{"href":"/guides/carolina-herrera-perfume-questions-and-buying-guide","label":"Carolina Herrera Perfumes: Good Girl Editions, Bottles and Gifting"}]},{"path":"/brand/demeter","names":["demeter"],"guides":[]},{"path":"/brand/al-haramain","names":["al haramain"],"guides":[]},{"path":"/brand/fragluxe","names":["fragluxe"],"guides":[]},{"path":"/brand/maison-alhambra","names":["maison alhambra"],"guides":[]},{"path":"/brand/rasasi","names":["rasasi"],"guides":[]},{"path":"/brand/hermes","names":["hermes","hermès"],"guides":[]},{"path":"/brand/guess","names":["guess"],"guides":[]},{"path":"/brand/kilian","names":["kilian"],"guides":[]},{"path":"/brand/risala","names":["risala"],"guides":[]}],"bySku":{"400012":[{"href":"/guides/is-givenchy-authentic-how-to-verify","label":"Is Givenchy Authentic? Evidence and Verification Limits"},{"href":"/guides/best-givenchy-gift","label":"Givenchy fragrance gifts: choose for the recipient"}],"400028":[{"href":"/guides/is-calvin-klein-authentic-how-to-verify","label":"Is Calvin Klein Perfume Authentic? Bottle and Seller Checks"},{"href":"/guides/best-calvin-klein-gift","label":"Calvin Klein Fragrance Gifts: How to Choose"}],"400037":[{"href":"/guides/top-10-office-safe-fragrances","label":"Workplace Fragrances: Shared Spaces and Personal Preferences"},{"href":"/guides/is-calvin-klein-authentic-how-to-verify","label":"Is Calvin Klein Perfume Authentic? Bottle and Seller Checks"},{"href":"/guides/best-calvin-klein-gift","label":"Calvin Klein Fragrance Gifts: How to Choose"}],"400050":[{"href":"/guides/best-first-perfume-for-teenagers","label":"First Perfume and Cologne: Beginner Bottles by Budget and Occasion"}],"400068":[{"href":"/guides/best-travel-size-fragrances","label":"Best Travel-Size Fragrances for Flying (TSA-Approved Under 3.4 oz)"},{"href":"/guides/niche-vs-designer-fragrances","label":"Niche vs Designer Fragrances: What's the Difference and Which Should You Buy?"}],"400105":[{"href":"/guides/yves-saint-laurent-perfume-questions-and-buying-guide","label":"Yves Saint Laurent Perfumes: Libre, Black Opium and Choosing a First Bottle"},{"href":"/guides/best-date-night-perfumes-for-women","label":"Date Night Perfumes for Women: Choosing for the Setting"},{"href":"/guides/best-winter-colognes-for-men","label":"Winter Colognes for Men: How to Choose Warm and Spicy Scents"},{"href":"/guides/top-10-celebrity-inspired-fragrances","label":"Celebrity Fragrances: Compare Before Choosing"},{"href":"/guides/fragrance-finder-which-perfume-suits-me","label":"Fragrance Finder: Which Perfume or Cologne Should I Buy? (2026 Guide)"},{"href":"/guides/best-oud-fragrances-under-100","label":"Best Oud Fragrances Under $100 (2026 Guide)"},{"href":"/guides/is-yves-saint-laurent-authentic-how-to-verify","label":"Is Yves Saint Laurent Authentic? Evidence and Verification Limits"},{"href":"/guides/best-yves-saint-laurent-gift","label":"Yves Saint Laurent fragrance gifts: choose for the recipient"}],"400148":[{"href":"/guides/is-givenchy-authentic-how-to-verify","label":"Is Givenchy Authentic? Evidence and Verification Limits"},{"href":"/guides/best-givenchy-gift","label":"Givenchy fragrance gifts: choose for the recipient"}],"400231":[{"href":"/guides/10-luxury-designer-cologne-clones","label":"Designer Cologne Alternatives: Compare Before Buying"},{"href":"/guides/best-niche-unisex-fragrances-2024","label":"Niche and Unisex Fragrances: A Style Guide"},{"href":"/guides/is-paco-rabanne-authentic-how-to-verify","label":"Is Paco Rabanne Authentic? Evidence and Verification Limits"},{"href":"/guides/best-paco-rabanne-gift","label":"Paco Rabanne fragrance gifts: choose for the recipient"}],"400500":[{"href":"/guides/calvin-klein-perfume-best-popular-beauty-guide","label":"Calvin Klein Perfume: Popular Classics, Best Choices and Beauty"}],"400595":[{"href":"/guides/givenchy-perfume-questions-and-buying-guide","label":"Givenchy Perfumes: L’Interdit, Gentleman and Modern Versions"}],"400700":[{"href":"/guides/is-dior-authentic-how-to-verify","label":"Is Dior Authentic? Evidence and Verification Limits"},{"href":"/guides/best-dior-gift","label":"Dior fragrance gifts: choose for the recipient"}],"400707":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"},{"href":"/guides/is-dior-authentic-how-to-verify","label":"Is Dior Authentic? Evidence and Verification Limits"},{"href":"/guides/best-dior-gift","label":"Dior fragrance gifts: choose for the recipient"}],"400725":[{"href":"/guides/ralph-lauren-perfume-questions-and-buying-guide","label":"Ralph Lauren Perfumes: Ralph’s Club, Polo and Replacement Questions"}],"401019":[{"href":"/guides/best-date-night-perfumes-for-women","label":"Date Night Perfumes for Women: Choosing for the Setting"},{"href":"/guides/fragrance-families-explained","label":"Fragrance Families Explained: Fresh, Floral, Woody, Oriental & More (2026 Guide)"},{"href":"/guides/is-versace-authentic-how-to-verify","label":"Is Versace Authentic? Evidence and Verification Limits"},{"href":"/guides/best-versace-gift","label":"Versace fragrance gifts: choose for the recipient"}],"401043":[{"href":"/guides/is-yves-saint-laurent-authentic-how-to-verify","label":"Is Yves Saint Laurent Authentic? Evidence and Verification Limits"},{"href":"/guides/best-yves-saint-laurent-gift","label":"Yves Saint Laurent fragrance gifts: choose for the recipient"}],"401098":[{"href":"/guides/ralph-lauren-perfume-questions-and-buying-guide","label":"Ralph Lauren Perfumes: Ralph’s Club, Polo and Replacement Questions"}],"402086":[{"href":"/guides/best-beginner-fragrances-for-men","label":"Best Cologne for Beginners: 5 Entry Level Picks"}],"402113":[{"href":"/guides/lancome-perfume-questions-and-buying-guide","label":"Lancôme Perfumes: La Vie Est Belle, Idôle and Refill Checks"}],"402420":[{"href":"/guides/is-burberry-authentic-how-to-verify","label":"Is Burberry Authentic? Evidence and Verification Limits"},{"href":"/guides/best-burberry-gift","label":"Burberry fragrance gifts: choose for the recipient"}],"402424":[{"href":"/guides/build-a-5-fragrance-wardrobe","label":"Build a 5-Fragrance Wardrobe: The Only Scents You Need"},{"href":"/guides/top-10-long-lasting-summer-colognes-men","label":"Summer Colognes for Men: Styles and Wear Expectations"},{"href":"/guides/top-10-office-safe-fragrances","label":"Workplace Fragrances: Shared Spaces and Personal Preferences"},{"href":"/guides/best-beginner-fragrances-for-men","label":"Best Cologne for Beginners: 5 Entry Level Picks"},{"href":"/guides/fragrance-finder-which-perfume-suits-me","label":"Fragrance Finder: Which Perfume or Cologne Should I Buy? (2026 Guide)"},{"href":"/guides/fragrance-families-explained","label":"Fragrance Families Explained: Fresh, Floral, Woody, Oriental & More (2026 Guide)"},{"href":"/guides/why-perfume-smells-different-on-everyone","label":"Why Does Perfume Smell Different on Me? (Skin Chemistry Explained)"},{"href":"/guides/best-first-perfume-for-teenagers","label":"First Perfume and Cologne: Beginner Bottles by Budget and Occasion"},{"href":"/guides/how-to-layer-fragrances","label":"Layering fragrances: compare combinations without fixed rules"},{"href":"/guides/bleu-de-chanel-edp-vs-parfum","label":"Bleu de Chanel EDP vs Parfum: Which Should You Buy? (2026)"},{"href":"/guides/is-burberry-authentic-how-to-verify","label":"Is Burberry Authentic? Evidence and Verification Limits"},{"href":"/guides/best-burberry-gift","label":"Burberry fragrance gifts: choose for the recipient"},{"href":"/guides/is-montblanc-authentic-how-to-verify","label":"Is Montblanc Authentic? Evidence and Verification Limits"},{"href":"/guides/best-montblanc-gift","label":"Montblanc fragrance gifts: choose for the recipient"}],"402820":[{"href":"/guides/ralph-lauren-perfume-questions-and-buying-guide","label":"Ralph Lauren Perfumes: Ralph’s Club, Polo and Replacement Questions"}],"403207":[{"href":"/guides/is-hugo-boss-authentic-how-to-verify","label":"Is Hugo Boss Authentic? Evidence and Verification Limits"},{"href":"/guides/best-hugo-boss-gift","label":"Hugo Boss fragrance gifts: choose for the recipient"}],"403606":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"405020":[{"href":"/guides/is-dior-authentic-how-to-verify","label":"Is Dior Authentic? Evidence and Verification Limits"},{"href":"/guides/best-dior-gift","label":"Dior fragrance gifts: choose for the recipient"}],"405021":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"411205":[{"href":"/guides/build-a-5-fragrance-wardrobe","label":"Build a 5-Fragrance Wardrobe: The Only Scents You Need"},{"href":"/guides/how-to-choose-your-signature-scent","label":"How to Choose Your Signature Scent — Complete Fragrance Buying Guide"},{"href":"/guides/fragrance-finder-which-perfume-suits-me","label":"Fragrance Finder: Which Perfume or Cologne Should I Buy? (2026 Guide)"},{"href":"/guides/fragrance-families-explained","label":"Fragrance Families Explained: Fresh, Floral, Woody, Oriental & More (2026 Guide)"},{"href":"/guides/why-perfume-smells-different-on-everyone","label":"Why Does Perfume Smell Different on Me? (Skin Chemistry Explained)"},{"href":"/guides/how-to-layer-fragrances","label":"Layering fragrances: compare combinations without fixed rules"},{"href":"/guides/sauvage-edp-vs-sauvage-elixir","label":"Dior Sauvage EDP vs Elixir: Which Is Worth It in 2026?"},{"href":"/guides/is-dolce-gabbana-authentic-how-to-verify","label":"Is Dolce & Gabbana Authentic? Evidence and Verification Limits"},{"href":"/guides/best-dolce-gabbana-gift","label":"Dolce & Gabbana fragrance gifts: choose for the recipient"},{"href":"/guides/is-montblanc-authentic-how-to-verify","label":"Is Montblanc Authentic? Evidence and Verification Limits"},{"href":"/guides/best-montblanc-gift","label":"Montblanc fragrance gifts: choose for the recipient"}],"412776":[{"href":"/guides/build-a-5-fragrance-wardrobe","label":"Build a 5-Fragrance Wardrobe: The Only Scents You Need"},{"href":"/guides/top-10-long-lasting-summer-colognes-men","label":"Summer Colognes for Men: Styles and Wear Expectations"},{"href":"/guides/10-luxury-designer-cologne-clones","label":"Designer Cologne Alternatives: Compare Before Buying"},{"href":"/guides/best-niche-unisex-fragrances-2024","label":"Niche and Unisex Fragrances: A Style Guide"},{"href":"/guides/is-giorgio-armani-authentic-how-to-verify","label":"Is Giorgio Armani Authentic? Evidence and Verification Limits"},{"href":"/guides/best-giorgio-armani-gift","label":"Giorgio Armani fragrance gifts: choose for the recipient"}],"412777":[{"href":"/guides/is-giorgio-armani-authentic-how-to-verify","label":"Is Giorgio Armani Authentic? Evidence and Verification Limits"},{"href":"/guides/best-giorgio-armani-gift","label":"Giorgio Armani fragrance gifts: choose for the recipient"}],"413158":[{"href":"/guides/is-carolina-herrera-authentic-how-to-verify","label":"Is Carolina Herrera Authentic? Evidence and Verification Limits"},{"href":"/guides/best-carolina-herrera-gift","label":"Carolina Herrera fragrance gifts: choose for the recipient"}],"413209":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"413785":[{"href":"/guides/top-10-office-safe-fragrances","label":"Workplace Fragrances: Shared Spaces and Personal Preferences"},{"href":"/guides/is-gucci-authentic-how-to-verify","label":"Is Gucci Authentic? Evidence and Verification Limits"},{"href":"/guides/best-gucci-gift","label":"Gucci fragrance gifts: choose for the recipient"}],"414057":[{"href":"/guides/hugo-boss-perfume-questions-and-buying-guide","label":"Hugo Boss Perfumes: Boss Bottled, HUGO and First-Bottle Questions"}],"414254":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"414270":[{"href":"/guides/boucheron-perfume-questions-and-buying-guide","label":"Boucheron Perfumes: Quatre, Classic Names and Jewelry-Inspired Design"}],"414604":[{"href":"/guides/carolina-herrera-perfume-questions-and-buying-guide","label":"Carolina Herrera Perfumes: Good Girl Editions, Bottles and Gifting"}],"416381":[{"href":"/guides/is-bvlgari-authentic-how-to-verify","label":"Is Bvlgari Authentic? Evidence and Verification Limits"},{"href":"/guides/best-bvlgari-gift","label":"Bvlgari fragrance gifts: choose for the recipient"}],"416537":[{"href":"/guides/best-fragrances-under-100","label":"10 Best Designer Fragrances Under $100 (2026 Outlet Guide)"}],"416544":[{"href":"/guides/giorgio-armani-perfume-questions-and-buying-guide","label":"Giorgio Armani Perfumes: Acqua di Giò Versions and Collection Decisions"}],"417593":[{"href":"/guides/boucheron-perfume-questions-and-buying-guide","label":"Boucheron Perfumes: Quatre, Classic Names and Jewelry-Inspired Design"}],"418742":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"419388":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"420446":[{"href":"/guides/versace-perfume-questions-and-buying-guide","label":"Versace Perfumes: Crystal Editions, Seasons and Bottle Checks"}],"420986":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"},{"href":"/guides/best-woody-fragrances","label":"10 Best Woody Fragrances for Men & Women (2026 Guide)"}],"421614":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"},{"href":"/guides/is-creed-authentic-how-to-verify","label":"Is Creed Authentic? Evidence and Verification Limits"},{"href":"/guides/best-creed-gift","label":"Creed fragrance gifts: choose for the recipient"}],"422976":[{"href":"/guides/best-aquatic-fragrances","label":"10 Best Aquatic Fragrances (Ocean-Fresh Scents)"}],"422977":[{"href":"/guides/is-creed-authentic-how-to-verify","label":"Is Creed Authentic? Evidence and Verification Limits"},{"href":"/guides/best-creed-gift","label":"Creed fragrance gifts: choose for the recipient"}],"423278":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"424727":[{"href":"/guides/burberry-perfume-questions-and-buying-guide","label":"Burberry Perfumes: Goddess Formats, Her and Everyday Expectations"}],"424728":[{"href":"/guides/affordable-winter-perfumes-women","label":"Top Cozy Winter Perfumes for Women Under $50"}],"425072":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"425075":[{"href":"/guides/nautica-perfume-questions-and-buying-guide","label":"Nautica Perfumes: Voyage, Freshness and Budget Expectations"},{"href":"/guides/best-beginner-fragrances-for-men","label":"Best Cologne for Beginners: 5 Entry Level Picks"},{"href":"/guides/best-affordable-fragrances-under-50","label":"Best Designer Fragrances Under $50 (2026 Outlet Buyer's Guide)"},{"href":"/guides/best-first-perfume-for-teenagers","label":"First Perfume and Cologne: Beginner Bottles by Budget and Occasion"}],"427251":[{"href":"/guides/versace-perfume-questions-and-buying-guide","label":"Versace Perfumes: Crystal Editions, Seasons and Bottle Checks"}],"428965":[{"href":"/guides/is-bvlgari-authentic-how-to-verify","label":"Is Bvlgari Authentic? Evidence and Verification Limits"},{"href":"/guides/best-bvlgari-gift","label":"Bvlgari fragrance gifts: choose for the recipient"}],"429247":[{"href":"/guides/best-beginner-fragrances-for-men","label":"Best Cologne for Beginners: 5 Entry Level Picks"}],"429836":[{"href":"/guides/how-to-make-perfume-last-longer","label":"The Science of Application: How to Properly Apply Perfume to Make It Last All Day"},{"href":"/guides/how-to-store-cologne","label":"How to Safely Store Your Luxury Cologne Collection to Prevent Spoilage"},{"href":"/guides/best-oud-fragrances-under-100","label":"Best Oud Fragrances Under $100 (2026 Guide)"},{"href":"/guides/is-paco-rabanne-authentic-how-to-verify","label":"Is Paco Rabanne Authentic? Evidence and Verification Limits"},{"href":"/guides/best-paco-rabanne-gift","label":"Paco Rabanne fragrance gifts: choose for the recipient"}],"429839":[{"href":"/guides/viktor-rolf-perfume-questions-and-buying-guide","label":"Viktor & Rolf Perfumes: Flowerbomb, Spicebomb and Version Checks"}],"434478":[{"href":"/guides/best-fragrances-under-100","label":"10 Best Designer Fragrances Under $100 (2026 Outlet Guide)"}],"434507":[{"href":"/guides/best-unisex-fragrances-2026","label":"Best Unisex Fragrances of 2026 (Tested Picks Under $100)"}],"436525":[{"href":"/guides/is-gucci-authentic-how-to-verify","label":"Is Gucci Authentic? Evidence and Verification Limits"},{"href":"/guides/best-gucci-gift","label":"Gucci fragrance gifts: choose for the recipient"}],"439640":[{"href":"/guides/versace-perfume-questions-and-buying-guide","label":"Versace Perfumes: Crystal Editions, Seasons and Bottle Checks"}],"439949":[{"href":"/guides/best-winter-colognes-for-men","label":"Winter Colognes for Men: How to Choose Warm and Spicy Scents"},{"href":"/guides/is-hugo-boss-authentic-how-to-verify","label":"Is Hugo Boss Authentic? Evidence and Verification Limits"},{"href":"/guides/best-hugo-boss-gift","label":"Hugo Boss fragrance gifts: choose for the recipient"}],"440210":[{"href":"/guides/hugo-boss-perfume-questions-and-buying-guide","label":"Hugo Boss Perfumes: Boss Bottled, HUGO and First-Bottle Questions"}],"444015":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"445526":[{"href":"/guides/nautica-perfume-questions-and-buying-guide","label":"Nautica Perfumes: Voyage, Freshness and Budget Expectations"}],"445907":[{"href":"/guides/is-burberry-authentic-how-to-verify","label":"Is Burberry Authentic? Evidence and Verification Limits"},{"href":"/guides/best-burberry-gift","label":"Burberry fragrance gifts: choose for the recipient"}],"445931":[{"href":"/guides/is-paco-rabanne-authentic-how-to-verify","label":"Is Paco Rabanne Authentic? Evidence and Verification Limits"},{"href":"/guides/best-paco-rabanne-gift","label":"Paco Rabanne fragrance gifts: choose for the recipient"}],"445989":[{"href":"/guides/is-dolce-gabbana-authentic-how-to-verify","label":"Is Dolce & Gabbana Authentic? Evidence and Verification Limits"},{"href":"/guides/best-dolce-gabbana-gift","label":"Dolce & Gabbana fragrance gifts: choose for the recipient"}],"446012":[{"href":"/guides/is-givenchy-authentic-how-to-verify","label":"Is Givenchy Authentic? Evidence and Verification Limits"},{"href":"/guides/best-givenchy-gift","label":"Givenchy fragrance gifts: choose for the recipient"}],"446380":[{"href":"/guides/is-bvlgari-authentic-how-to-verify","label":"Is Bvlgari Authentic? Evidence and Verification Limits"},{"href":"/guides/best-bvlgari-gift","label":"Bvlgari fragrance gifts: choose for the recipient"}],"446694":[{"href":"/guides/is-versace-authentic-how-to-verify","label":"Is Versace Authentic? Evidence and Verification Limits"},{"href":"/guides/best-versace-gift","label":"Versace fragrance gifts: choose for the recipient"}],"450140":[{"href":"/guides/is-hugo-boss-authentic-how-to-verify","label":"Is Hugo Boss Authentic? Evidence and Verification Limits"},{"href":"/guides/best-hugo-boss-gift","label":"Hugo Boss fragrance gifts: choose for the recipient"}],"450237":[{"href":"/guides/tom-ford-perfume-scents-value-and-buying-guide","label":"Tom Ford Perfumes: Scent Choices, Value, Wear and Compliment Questions"}],"453483":[{"href":"/guides/is-versace-authentic-how-to-verify","label":"Is Versace Authentic? Evidence and Verification Limits"},{"href":"/guides/best-versace-gift","label":"Versace fragrance gifts: choose for the recipient"}],"454661":[{"href":"/guides/juicy-couture-perfume-questions-and-buying-guide","label":"Juicy Couture Perfumes: Viva La Juicy Flankers, Sweetness and Gifting"}],"456675":[{"href":"/guides/how-to-make-perfume-last-longer","label":"The Science of Application: How to Properly Apply Perfume to Make It Last All Day"},{"href":"/guides/how-to-store-cologne","label":"How to Safely Store Your Luxury Cologne Collection to Prevent Spoilage"},{"href":"/guides/best-fragrance-discounters-2026","label":"Best Fragrance Discounters 2026: Who to Trust for Authentic Designer Perfume"},{"href":"/guides/best-summer-perfumes-women-2026","label":"Best Summer Perfumes for Women 2026: Fresh, Light & Heat-Proof Picks"},{"href":"/guides/how-to-buy-perfume-online-safely","label":"How to Buy Perfume Online Safely in 2026: A Shopper's Trust Checklist"}],"457587":[{"href":"/guides/is-carolina-herrera-authentic-how-to-verify","label":"Is Carolina Herrera Authentic? Evidence and Verification Limits"},{"href":"/guides/best-carolina-herrera-gift","label":"Carolina Herrera fragrance gifts: choose for the recipient"}],"458682":[{"href":"/guides/is-prada-authentic-how-to-verify","label":"Is Prada Authentic? Evidence and Verification Limits"},{"href":"/guides/best-prada-gift","label":"Prada fragrance gifts: choose for the recipient"}],"460226":[{"href":"/guides/nautica-perfume-questions-and-buying-guide","label":"Nautica Perfumes: Voyage, Freshness and Budget Expectations"}],"462271":[{"href":"/guides/dolce-gabbana-perfume-questions-and-buying-guide","label":"Dolce & Gabbana Perfumes: Light Blue Editions, The One and Seasonal Choices"}],"463402":[{"href":"/guides/best-spicy-oriental-fragrances","label":"10 Best Spicy Oriental Fragrances (Bold & Warm)"},{"href":"/guides/10-luxury-designer-cologne-clones","label":"Designer Cologne Alternatives: Compare Before Buying"},{"href":"/guides/best-niche-unisex-fragrances-2024","label":"Niche and Unisex Fragrances: A Style Guide"},{"href":"/guides/how-to-choose-your-signature-scent","label":"How to Choose Your Signature Scent — Complete Fragrance Buying Guide"},{"href":"/guides/top-10-celebrity-inspired-fragrances","label":"Celebrity Fragrances: Compare Before Choosing"},{"href":"/guides/how-to-make-perfume-last-longer","label":"The Science of Application: How to Properly Apply Perfume to Make It Last All Day"},{"href":"/guides/how-to-store-cologne","label":"How to Safely Store Your Luxury Cologne Collection to Prevent Spoilage"},{"href":"/guides/best-oud-fragrances-under-100","label":"Best Oud Fragrances Under $100 (2026 Guide)"},{"href":"/guides/is-tom-ford-authentic-how-to-verify","label":"Is Tom Ford Authentic? Evidence and Verification Limits"},{"href":"/guides/best-tom-ford-gift","label":"Tom Ford fragrance gifts: choose for the recipient"},{"href":"/guides/best-fragrance-discounters-2026","label":"Best Fragrance Discounters 2026: Who to Trust for Authentic Designer Perfume"},{"href":"/guides/best-summer-perfumes-women-2026","label":"Best Summer Perfumes for Women 2026: Fresh, Light & Heat-Proof Picks"},{"href":"/guides/how-to-buy-perfume-online-safely","label":"How to Buy Perfume Online Safely in 2026: A Shopper's Trust Checklist"}],"464383":[{"href":"/guides/top-10-long-lasting-summer-colognes-men","label":"Summer Colognes for Men: Styles and Wear Expectations"}],"465186":[{"href":"/guides/calvin-klein-perfume-best-popular-beauty-guide","label":"Calvin Klein Perfume: Popular Classics, Best Choices and Beauty"}],"467077":[{"href":"/guides/paco-rabanne-perfume-questions-and-buying-guide","label":"Paco Rabanne Perfumes: 1 Million, Rabanne Names and Sweetness Questions"}],"467432":[{"href":"/guides/is-yves-saint-laurent-authentic-how-to-verify","label":"Is Yves Saint Laurent Authentic? Evidence and Verification Limits"},{"href":"/guides/best-yves-saint-laurent-gift","label":"Yves Saint Laurent fragrance gifts: choose for the recipient"}],"476602":[{"href":"/guides/calvin-klein-perfume-best-popular-beauty-guide","label":"Calvin Klein Perfume: Popular Classics, Best Choices and Beauty"}],"482466":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"489386":[{"href":"/guides/paco-rabanne-perfume-questions-and-buying-guide","label":"Paco Rabanne Perfumes: 1 Million, Rabanne Names and Sweetness Questions"}],"491718":[{"href":"/guides/is-prada-authentic-how-to-verify","label":"Is Prada Authentic? Evidence and Verification Limits"},{"href":"/guides/best-prada-gift","label":"Prada fragrance gifts: choose for the recipient"}],"492296":[{"href":"/guides/prada-perfume-questions-and-buying-guide","label":"Prada Perfumes: Paradoxe Refills, Versions and Daily Use"},{"href":"/guides/is-prada-authentic-how-to-verify","label":"Is Prada Authentic? Evidence and Verification Limits"},{"href":"/guides/best-prada-gift","label":"Prada fragrance gifts: choose for the recipient"}],"497589":[{"href":"/guides/montblanc-perfume-questions-and-buying-guide","label":"Montblanc Perfumes: Explorer, Legend and Accessible Buying Choices"}],"497824":[{"href":"/guides/lancome-perfume-questions-and-buying-guide","label":"Lancôme Perfumes: La Vie Est Belle, Idôle and Refill Checks"},{"href":"/guides/best-gourmand-fragrances","label":"10 Best Gourmand Fragrances (Sweet, Warm & Addictive)"}],"497875":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"},{"href":"/guides/club-de-nuit-intense-man-vs-aventus","label":"Club de Nuit Intense Man vs Aventus: Compare Exact Editions"},{"href":"/guides/how-to-spot-fake-perfume","label":"How to Spot Fake Perfume: Checks, Limits and Safer Buying"}],"498150":[{"href":"/guides/versace-eros-edt-vs-edp-vs-parfum","label":"Versace Eros EDT vs EDP vs Parfum: Which Version Fits You?"}],"498578":[{"href":"/guides/how-to-read-batch-codes","label":"Perfume batch codes: what to check and what they cannot prove"},{"href":"/guides/sauvage-vs-bleu-de-chanel","label":"Dior Sauvage vs Bleu de Chanel: Which Should You Buy in 2026?"},{"href":"/guides/niche-vs-designer-fragrances","label":"Niche vs Designer Fragrances: What's the Difference and Which Should You Buy?"},{"href":"/guides/best-perfume-for-gym-and-workout","label":"Best Perfume for the Gym or Workout (Fresh, Gym-Safe Picks)"},{"href":"/guides/what-is-sillage-and-projection","label":"What Is Sillage? Perfume Projection Explained (And How to Control It)"},{"href":"/guides/best-perfume-for-first-date","label":"Best Perfume for a First Date (2026 Picks That Won't Overwhelm)"},{"href":"/guides/how-to-make-cologne-project-longer","label":"How to Make Cologne Last All Day and Project More (2026 Tips)"},{"href":"/guides/lattafa-khamrah-vs-qahwa","label":"Lattafa Khamrah vs Qahwa: Which Clone Should You Buy? (2026)"},{"href":"/guides/ysl-libre-vs-mon-paris","label":"YSL Libre vs YSL Mon Paris: Which Should You Buy? (2026)"},{"href":"/guides/creed-aventus-vs-aventus-cologne","label":"Creed Aventus vs Aventus Cologne: What's the Difference? (2026)"},{"href":"/guides/best-tom-ford-for-the-office","label":"Tom Ford fragrances for work: what to check before choosing"},{"href":"/guides/tom-ford-vs-creed","label":"Tom Ford vs Creed: compare exact fragrances, not whole brands"},{"href":"/guides/best-tom-ford-fragrances-under-50","label":"Tom Ford on a $50 budget: compare the exact listing"},{"href":"/guides/best-versace-for-the-office","label":"Versace fragrances for work: what to check before choosing"},{"href":"/guides/versace-vs-dior","label":"Versace vs Dior: compare exact fragrances, not whole brands"},{"href":"/guides/best-versace-fragrances-under-50","label":"Versace on a $50 budget: compare the exact listing"},{"href":"/guides/best-chanel-for-the-office","label":"Chanel fragrances for work: what to check before choosing"},{"href":"/guides/chanel-vs-dior","label":"Chanel vs Dior: compare exact fragrances, not whole brands"},{"href":"/guides/best-chanel-fragrances-under-50","label":"Chanel on a $50 budget: compare the exact listing"},{"href":"/guides/best-dior-for-the-office","label":"Dior fragrances for work: what to check before choosing"},{"href":"/guides/dior-vs-chanel","label":"Dior vs Chanel: compare exact fragrances, not whole brands"},{"href":"/guides/best-dior-fragrances-under-50","label":"Dior on a $50 budget: compare the exact listing"},{"href":"/guides/best-creed-for-the-office","label":"Creed fragrances for work: what to check before choosing"},{"href":"/guides/creed-vs-tom-ford","label":"Creed vs Tom Ford: compare exact fragrances, not whole brands"},{"href":"/guides/best-creed-fragrances-under-50","label":"Creed on a $50 budget: compare the exact listing"},{"href":"/guides/best-yves-saint-laurent-for-the-office","label":"Yves Saint Laurent fragrances for work: what to check before choosing"},{"href":"/guides/yves-saint-laurent-vs-dior","label":"Yves Saint Laurent vs Dior: compare exact fragrances, not whole brands"},{"href":"/guides/best-yves-saint-laurent-fragrances-under-50","label":"Yves Saint Laurent on a $50 budget: compare the exact listing"},{"href":"/guides/best-armaf-for-the-office","label":"Armaf fragrances for work: what to check before choosing"},{"href":"/guides/armaf-vs-creed","label":"Armaf vs Creed: compare exact fragrances, not whole brands"},{"href":"/guides/best-armaf-fragrances-under-50","label":"Armaf on a $50 budget: compare the exact listing"},{"href":"/guides/best-calvin-klein-for-the-office","label":"Calvin Klein fragrances for work: what to check before choosing"},{"href":"/guides/calvin-klein-vs-hugo-boss","label":"Calvin Klein vs Hugo Boss: compare exact fragrances, not whole brands"},{"href":"/guides/best-calvin-klein-fragrances-under-50","label":"Calvin Klein on a $50 budget: compare the exact listing"},{"href":"/guides/best-hugo-boss-for-the-office","label":"Hugo Boss fragrances for work: what to check before choosing"},{"href":"/guides/hugo-boss-vs-calvin-klein","label":"Hugo Boss vs Calvin Klein: compare exact fragrances, not whole brands"},{"href":"/guides/best-hugo-boss-fragrances-under-50","label":"Hugo Boss on a $50 budget: compare the exact listing"},{"href":"/guides/best-burberry-for-the-office","label":"Burberry fragrances for work: what to check before choosing"},{"href":"/guides/burberry-vs-giorgio-armani","label":"Burberry vs Giorgio Armani: compare exact fragrances, not whole brands"},{"href":"/guides/best-burberry-fragrances-under-50","label":"Burberry on a $50 budget: compare the exact listing"},{"href":"/guides/best-gucci-for-the-office","label":"Gucci fragrances for work: what to check before choosing"},{"href":"/guides/gucci-vs-burberry","label":"Gucci vs Burberry: compare exact fragrances, not whole brands"},{"href":"/guides/best-gucci-fragrances-under-50","label":"Gucci on a $50 budget: compare the exact listing"},{"href":"/guides/best-giorgio-armani-for-the-office","label":"Giorgio Armani fragrances for work: what to check before choosing"},{"href":"/guides/giorgio-armani-vs-burberry","label":"Giorgio Armani vs Burberry: compare exact fragrances, not whole brands"},{"href":"/guides/best-giorgio-armani-fragrances-under-50","label":"Giorgio Armani on a $50 budget: compare the exact listing"},{"href":"/guides/best-paco-rabanne-for-the-office","label":"Paco Rabanne fragrances for work: what to check before choosing"},{"href":"/guides/paco-rabanne-vs-yves-saint-laurent","label":"Paco Rabanne vs Yves Saint Laurent: compare exact fragrances, not whole brands"},{"href":"/guides/best-paco-rabanne-fragrances-under-50","label":"Paco Rabanne on a $50 budget: compare the exact listing"},{"href":"/guides/best-dolce-gabbana-for-the-office","label":"Dolce & Gabbana fragrances for work: what to check before choosing"},{"href":"/guides/dolce-gabbana-vs-versace","label":"Dolce & Gabbana vs Versace: compare exact fragrances, not whole brands"},{"href":"/guides/best-dolce-gabbana-fragrances-under-50","label":"Dolce & Gabbana on a $50 budget: compare the exact listing"},{"href":"/guides/best-prada-for-the-office","label":"Prada fragrances for work: what to check before choosing"},{"href":"/guides/prada-vs-dior","label":"Prada vs Dior: compare exact fragrances, not whole brands"},{"href":"/guides/best-prada-fragrances-under-50","label":"Prada on a $50 budget: compare the exact listing"},{"href":"/guides/best-bvlgari-for-the-office","label":"Bvlgari fragrances for work: what to check before choosing"},{"href":"/guides/bvlgari-vs-hugo-boss","label":"Bvlgari vs Hugo Boss: compare exact fragrances, not whole brands"},{"href":"/guides/best-bvlgari-fragrances-under-50","label":"Bvlgari on a $50 budget: compare the exact listing"},{"href":"/guides/best-montblanc-for-the-office","label":"Montblanc fragrances for work: what to check before choosing"},{"href":"/guides/montblanc-vs-armaf","label":"Montblanc vs Armaf: compare exact fragrances, not whole brands"},{"href":"/guides/best-montblanc-fragrances-under-50","label":"Montblanc on a $50 budget: compare the exact listing"},{"href":"/guides/best-afnan-for-the-office","label":"Afnan fragrances for work: what to check before choosing"},{"href":"/guides/afnan-vs-yves-saint-laurent","label":"Afnan vs Yves Saint Laurent: compare exact fragrances, not whole brands"},{"href":"/guides/best-afnan-fragrances-under-50","label":"Afnan on a $50 budget: compare the exact listing"},{"href":"/guides/best-lattafa-for-the-office","label":"Lattafa fragrances for work: what to check before choosing"},{"href":"/guides/lattafa-vs-armaf","label":"Lattafa vs Armaf: compare exact fragrances, not whole brands"},{"href":"/guides/best-lattafa-fragrances-under-50","label":"Lattafa on a $50 budget: compare the exact listing"},{"href":"/guides/best-mancera-for-the-office","label":"Mancera fragrances for work: what to check before choosing"},{"href":"/guides/mancera-vs-creed","label":"Mancera vs Creed: compare exact fragrances, not whole brands"},{"href":"/guides/best-mancera-fragrances-under-50","label":"Mancera on a $50 budget: compare the exact listing"},{"href":"/guides/best-montale-for-the-office","label":"Montale fragrances for work: what to check before choosing"},{"href":"/guides/montale-vs-lattafa","label":"Montale vs Lattafa: compare exact fragrances, not whole brands"},{"href":"/guides/best-montale-fragrances-under-50","label":"Montale on a $50 budget: compare the exact listing"},{"href":"/guides/best-givenchy-for-the-office","label":"Givenchy fragrances for work: what to check before choosing"},{"href":"/guides/givenchy-vs-dior","label":"Givenchy vs Dior: compare exact fragrances, not whole brands"},{"href":"/guides/best-givenchy-fragrances-under-50","label":"Givenchy on a $50 budget: compare the exact listing"},{"href":"/guides/best-mfk-for-the-office","label":"Maison Francis Kurkdjian fragrances for work: what to check before choosing"},{"href":"/guides/mfk-vs-creed","label":"Maison Francis Kurkdjian vs Creed: compare exact fragrances, not whole brands"},{"href":"/guides/best-mfk-fragrances-under-50","label":"Maison Francis Kurkdjian on a $50 budget: compare the exact listing"},{"href":"/guides/best-carolina-herrera-for-the-office","label":"Carolina Herrera fragrances for work: what to check before choosing"},{"href":"/guides/carolina-herrera-vs-yves-saint-laurent","label":"Carolina Herrera vs Yves Saint Laurent: compare exact fragrances, not whole brands"},{"href":"/guides/best-carolina-herrera-fragrances-under-50","label":"Carolina Herrera on a $50 budget: compare the exact listing"}],"501446":[{"href":"/guides/how-many-sprays-of-perfume","label":"How much perfume to apply: product directions and shared spaces"}],"503519":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"513451":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"513459":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"513583":[{"href":"/guides/how-to-spot-fake-perfume","label":"How to Spot Fake Perfume: Checks, Limits and Safer Buying"}],"515387":[{"href":"/guides/best-perfume-for-gym-and-workout","label":"Best Perfume for the Gym or Workout (Fresh, Gym-Safe Picks)"}],"515828":[{"href":"/guides/burberry-perfume-questions-and-buying-guide","label":"Burberry Perfumes: Goddess Formats, Her and Everyday Expectations"}],"517436":[{"href":"/guides/yves-saint-laurent-perfume-questions-and-buying-guide","label":"Yves Saint Laurent Perfumes: Libre, Black Opium and Choosing a First Bottle"}],"518147":[{"href":"/guides/is-montale-authentic-how-to-verify","label":"Is Montale Authentic? Evidence and Verification Limits"},{"href":"/guides/best-montale-gift","label":"Montale fragrance gifts: choose for the recipient"}],"518227":[{"href":"/guides/is-montale-authentic-how-to-verify","label":"Is Montale Authentic? Evidence and Verification Limits"},{"href":"/guides/best-montale-gift","label":"Montale fragrance gifts: choose for the recipient"}],"518299":[{"href":"/guides/is-dolce-gabbana-authentic-how-to-verify","label":"Is Dolce & Gabbana Authentic? Evidence and Verification Limits"},{"href":"/guides/best-dolce-gabbana-gift","label":"Dolce & Gabbana fragrance gifts: choose for the recipient"}],"518671":[{"href":"/guides/boucheron-perfume-questions-and-buying-guide","label":"Boucheron Perfumes: Quatre, Classic Names and Jewelry-Inspired Design"}],"526215":[{"href":"/guides/tom-ford-perfume-scents-value-and-buying-guide","label":"Tom Ford Perfumes: Scent Choices, Value, Wear and Compliment Questions"}],"526216":[{"href":"/guides/tom-ford-perfume-scents-value-and-buying-guide","label":"Tom Ford Perfumes: Scent Choices, Value, Wear and Compliment Questions"}],"526690":[{"href":"/guides/mancera-perfume-questions-and-buying-guide","label":"Mancera Perfumes: Cedrat Boisé, Gourmands and Performance Claims"},{"href":"/guides/is-mancera-authentic-how-to-verify","label":"Is Mancera Authentic? Evidence and Verification Limits"},{"href":"/guides/best-mancera-gift","label":"Mancera fragrance gifts: choose for the recipient"}],"528953":[{"href":"/guides/tom-ford-perfume-scents-value-and-buying-guide","label":"Tom Ford Perfumes: Scent Choices, Value, Wear and Compliment Questions"}],"530747":[{"href":"/guides/bvlgari-perfume-questions-and-buying-guide","label":"Bvlgari Perfumes: Omnia, Man and Luxury Comparisons"}],"530757":[{"href":"/guides/is-mancera-authentic-how-to-verify","label":"Is Mancera Authentic? Evidence and Verification Limits"},{"href":"/guides/best-mancera-gift","label":"Mancera fragrance gifts: choose for the recipient"}],"531783":[{"href":"/guides/is-calvin-klein-authentic-how-to-verify","label":"Is Calvin Klein Perfume Authentic? Bottle and Seller Checks"},{"href":"/guides/best-calvin-klein-gift","label":"Calvin Klein Fragrance Gifts: How to Choose"}],"531952":[{"href":"/guides/dolce-gabbana-perfume-questions-and-buying-guide","label":"Dolce & Gabbana Perfumes: Light Blue Editions, The One and Seasonal Choices"}],"532708":[{"href":"/guides/chanel-perfume-questions-and-buying-guide","label":"Chanel Perfumes: N°5, Coco Mademoiselle and Format Questions"},{"href":"/guides/best-woody-fragrances","label":"10 Best Woody Fragrances for Men & Women (2026 Guide)"},{"href":"/guides/best-fresh-citrus-colognes","label":"10 Best Fresh Citrus Colognes for Men (2026 Guide)"},{"href":"/guides/best-floral-perfumes-for-women","label":"10 Best Floral Perfumes for Women (2026 Guide)"},{"href":"/guides/best-date-night-perfumes-for-women","label":"Date Night Perfumes for Women: Choosing for the Setting"},{"href":"/guides/how-to-choose-your-signature-scent","label":"How to Choose Your Signature Scent — Complete Fragrance Buying Guide"},{"href":"/guides/top-10-celebrity-inspired-fragrances","label":"Celebrity Fragrances: Compare Before Choosing"},{"href":"/guides/bleu-de-chanel-vs-dior-sauvage","label":"Bleu de Chanel vs Dior Sauvage: The Ultimate King of Blue Fragrances Showdown"},{"href":"/guides/best-fragrances-for-job-interviews","label":"Best Fragrances for Job Interviews (2026 First-Impression Guide)"},{"href":"/guides/is-chanel-authentic-how-to-verify","label":"Is Chanel Authentic? Evidence and Verification Limits"},{"href":"/guides/best-chanel-gift","label":"Chanel fragrance gifts: choose for the recipient"}],"533218":[{"href":"/guides/best-clubbing-fragrances","label":"Best Clubbing Fragrances: Night Out Styles and Buying Tips"}],"533327":[{"href":"/guides/montblanc-perfume-questions-and-buying-guide","label":"Montblanc Perfumes: Explorer, Legend and Accessible Buying Choices"},{"href":"/guides/best-beginner-fragrances-for-men","label":"Best Cologne for Beginners: 5 Entry Level Picks"}],"533525":[{"href":"/guides/viktor-rolf-perfume-questions-and-buying-guide","label":"Viktor & Rolf Perfumes: Flowerbomb, Spicebomb and Version Checks"}],"533568":[{"href":"/guides/tom-ford-perfume-scents-value-and-buying-guide","label":"Tom Ford Perfumes: Scent Choices, Value, Wear and Compliment Questions"}],"534785":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"}],"535615":[{"href":"/guides/is-mancera-authentic-how-to-verify","label":"Is Mancera Authentic? Evidence and Verification Limits"},{"href":"/guides/best-mancera-gift","label":"Mancera fragrance gifts: choose for the recipient"}],"535801":[{"href":"/guides/montale-perfume-questions-and-buying-guide","label":"Montale Perfumes: Intense Café, Aluminum Bottles and Wear Questions"}],"535823":[{"href":"/guides/prada-perfume-questions-and-buying-guide","label":"Prada Perfumes: Paradoxe Refills, Versions and Daily Use"},{"href":"/guides/long-lasting-office-fragrances","label":"Office Fragrance Longevity: Compare Without Hour Guarantees"},{"href":"/guides/best-fragrances-for-job-interviews","label":"Best Fragrances for Job Interviews (2026 First-Impression Guide)"}],"535900":[{"href":"/guides/armaf-perfume-questions-and-buying-guide","label":"Armaf Perfumes: Club de Nuit Versions, Comparisons and Value"},{"href":"/guides/longest-lasting-fragrances-2026","label":"12 Longest-Lasting Fragrances of 2026 (8+ Hour Wear)"},{"href":"/guides/club-de-nuit-intense-man-vs-aventus","label":"Club de Nuit Intense Man vs Aventus: Compare Exact Editions"},{"href":"/guides/best-affordable-fragrances-under-50","label":"Best Designer Fragrances Under $50 (2026 Outlet Buyer's Guide)"},{"href":"/guides/best-creed-aventus-alternatives-under-50","label":"Best Creed Aventus Alternatives Under $50 (2026 Honest Guide)"},{"href":"/guides/is-armaf-authentic-how-to-verify","label":"Is Armaf Authentic? How to Check a Bottle and Seller"},{"href":"/guides/best-armaf-gift","label":"Armaf fragrance gifts: choose for the recipient"}],"536038":[{"href":"/guides/montale-perfume-questions-and-buying-guide","label":"Montale Perfumes: Intense Café, Aluminum Bottles and Wear Questions"}],"536468":[{"href":"/guides/mancera-perfume-questions-and-buying-guide","label":"Mancera Perfumes: Cedrat Boisé, Gourmands and Performance Claims"}],"537553":[{"href":"/guides/parfums-de-marly-perfume-questions-and-buying-guide","label":"Parfums de Marly Perfumes: Delina, Althaïr and Niche Buying Questions"}],"537623":[{"href":"/guides/carolina-herrera-perfume-questions-and-buying-guide","label":"Carolina Herrera Perfumes: Good Girl Editions, Bottles and Gifting"}],"538035":[{"href":"/guides/dolce-gabbana-perfume-questions-and-buying-guide","label":"Dolce & Gabbana Perfumes: Light Blue Editions, The One and Seasonal Choices"}],"538488":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"538638":[{"href":"/guides/burberry-perfume-questions-and-buying-guide","label":"Burberry Perfumes: Goddess Formats, Her and Everyday Expectations"}],"538869":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"539142":[{"href":"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide","label":"Maison Francis Kurkdjian Perfumes: Baccarat Rouge Versions, Price and Sampling"}],"539149":[{"href":"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide","label":"Maison Francis Kurkdjian Perfumes: Baccarat Rouge Versions, Price and Sampling"}],"540333":[{"href":"/guides/parfums-de-marly-perfume-questions-and-buying-guide","label":"Parfums de Marly Perfumes: Delina, Althaïr and Niche Buying Questions"}],"540440":[{"href":"/guides/how-to-make-cologne-project-longer","label":"How to Make Cologne Last All Day and Project More (2026 Tips)"}],"540672":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"541535":[{"href":"/guides/best-clubbing-fragrances","label":"Best Clubbing Fragrances: Night Out Styles and Buying Tips"}],"541673":[{"href":"/guides/mancera-perfume-questions-and-buying-guide","label":"Mancera Perfumes: Cedrat Boisé, Gourmands and Performance Claims"},{"href":"/guides/longest-lasting-fragrances-2026","label":"12 Longest-Lasting Fragrances of 2026 (8+ Hour Wear)"}],"542014":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"542130":[{"href":"/guides/tom-ford-perfume-scents-value-and-buying-guide","label":"Tom Ford Perfumes: Scent Choices, Value, Wear and Compliment Questions"}],"542157":[{"href":"/guides/parfums-de-marly-perfume-questions-and-buying-guide","label":"Parfums de Marly Perfumes: Delina, Althaïr and Niche Buying Questions"}],"542796":[{"href":"/guides/best-aquatic-fragrances","label":"10 Best Aquatic Fragrances (Ocean-Fresh Scents)"},{"href":"/guides/best-fresh-citrus-colognes","label":"10 Best Fresh Citrus Colognes for Men (2026 Guide)"}],"543321":[{"href":"/guides/dolce-gabbana-perfume-questions-and-buying-guide","label":"Dolce & Gabbana Perfumes: Light Blue Editions, The One and Seasonal Choices"}],"543569":[{"href":"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide","label":"Maison Francis Kurkdjian Perfumes: Baccarat Rouge Versions, Price and Sampling"}],"543798":[{"href":"/guides/gucci-perfume-questions-and-buying-guide","label":"Gucci Perfumes: Bloom, Flora, Guilty and Collection Choices"}],"545552":[{"href":"/guides/best-perfumes-for-weddings","label":"Best Perfumes for Weddings: What to Wear as a Guest, Bride, or Groom"}],"545976":[{"href":"/guides/montblanc-perfume-questions-and-buying-guide","label":"Montblanc Perfumes: Explorer, Legend and Accessible Buying Choices"}],"546045":[{"href":"/guides/yves-saint-laurent-perfume-questions-and-buying-guide","label":"Yves Saint Laurent Perfumes: Libre, Black Opium and Choosing a First Bottle"}],"546493":[{"href":"/guides/givenchy-perfume-questions-and-buying-guide","label":"Givenchy Perfumes: L’Interdit, Gentleman and Modern Versions"}],"546573":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"}],"546767":[{"href":"/guides/ysl-y-vs-ysl-libre","label":"YSL Y EDP vs YSL Libre: Which Yves Saint Laurent Fragrance Should You Buy?"}],"547513":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"}],"547531":[{"href":"/guides/yves-saint-laurent-perfume-questions-and-buying-guide","label":"Yves Saint Laurent Perfumes: Libre, Black Opium and Choosing a First Bottle"}],"547890":[{"href":"/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide","label":"Maison Francis Kurkdjian Perfumes: Baccarat Rouge Versions, Price and Sampling"}],"548459":[{"href":"/guides/best-floral-perfumes-for-women","label":"10 Best Floral Perfumes for Women (2026 Guide)"},{"href":"/guides/ysl-y-vs-ysl-libre","label":"YSL Y EDP vs YSL Libre: Which Yves Saint Laurent Fragrance Should You Buy?"}],"549940":[{"href":"/guides/best-clubbing-fragrances","label":"Best Clubbing Fragrances: Night Out Styles and Buying Tips"}],"550225":[{"href":"/guides/creed-aventus-scent-price-and-buying-guide","label":"Creed Perfumes: Aventus Scent, Value, Longevity and Choosing a Bottle"},{"href":"/guides/is-creed-authentic-how-to-verify","label":"Is Creed Authentic? Evidence and Verification Limits"},{"href":"/guides/best-creed-gift","label":"Creed fragrance gifts: choose for the recipient"}],"550661":[{"href":"/guides/giorgio-armani-perfume-questions-and-buying-guide","label":"Giorgio Armani Perfumes: Acqua di Giò Versions and Collection Decisions"}],"550811":[{"href":"/guides/mancera-perfume-questions-and-buying-guide","label":"Mancera Perfumes: Cedrat Boisé, Gourmands and Performance Claims"}],"551003":[{"href":"/guides/montale-perfume-questions-and-buying-guide","label":"Montale Perfumes: Intense Café, Aluminum Bottles and Wear Questions"}],"551142":[{"href":"/guides/juicy-couture-perfume-questions-and-buying-guide","label":"Juicy Couture Perfumes: Viva La Juicy Flankers, Sweetness and Gifting"}],"551416":[{"href":"/guides/armaf-perfume-questions-and-buying-guide","label":"Armaf Perfumes: Club de Nuit Versions, Comparisons and Value"},{"href":"/guides/is-armaf-authentic-how-to-verify","label":"Is Armaf Authentic? How to Check a Bottle and Seller"},{"href":"/guides/best-armaf-gift","label":"Armaf fragrance gifts: choose for the recipient"}],"551755":[{"href":"/guides/is-afnan-authentic-how-to-verify","label":"Is Afnan Authentic? Evidence and Verification Limits"},{"href":"/guides/best-afnan-gift","label":"Afnan fragrance gifts: choose for the recipient"}],"552861":[{"href":"/guides/best-aquatic-fragrances","label":"10 Best Aquatic Fragrances (Ocean-Fresh Scents)"}],"552912":[{"href":"/guides/long-lasting-office-fragrances","label":"Office Fragrance Longevity: Compare Without Hour Guarantees"}],"554046":[{"href":"/guides/juicy-couture-perfume-questions-and-buying-guide","label":"Juicy Couture Perfumes: Viva La Juicy Flankers, Sweetness and Gifting"}],"554295":[{"href":"/guides/versace-eros-edt-vs-edp-vs-parfum","label":"Versace Eros EDT vs EDP vs Parfum: Which Version Fits You?"}],"555026":[{"href":"/guides/is-tom-ford-authentic-how-to-verify","label":"Is Tom Ford Authentic? Evidence and Verification Limits"},{"href":"/guides/best-tom-ford-gift","label":"Tom Ford fragrance gifts: choose for the recipient"}],"555499":[{"href":"/guides/paco-rabanne-perfume-questions-and-buying-guide","label":"Paco Rabanne Perfumes: 1 Million, Rabanne Names and Sweetness Questions"}],"555578":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"556129":[{"href":"/guides/best-unisex-fragrances-2026","label":"Best Unisex Fragrances of 2026 (Tested Picks Under $100)"},{"href":"/guides/best-perfume-for-first-date","label":"Best Perfume for a First Date (2026 Picks That Won't Overwhelm)"}],"556237":[{"href":"/guides/best-oud-fragrances","label":"10 Best Oud Fragrances for Men & Women (2026 Guide)"}],"556985":[{"href":"/guides/is-montale-authentic-how-to-verify","label":"Is Montale Authentic? Evidence and Verification Limits"},{"href":"/guides/best-montale-gift","label":"Montale fragrance gifts: choose for the recipient"}],"557317":[{"href":"/guides/jo-malone-perfume-questions-and-buying-guide","label":"Jo Malone Perfumes: Cologne Labels, Pairing and Value"}],"558298":[{"href":"/guides/ralph-lauren-perfume-questions-and-buying-guide","label":"Ralph Lauren Perfumes: Ralph’s Club, Polo and Replacement Questions"}],"558702":[{"href":"/guides/carolina-herrera-perfume-questions-and-buying-guide","label":"Carolina Herrera Perfumes: Good Girl Editions, Bottles and Gifting"}],"558956":[{"href":"/guides/is-lattafa-authentic-how-to-verify","label":"Is Lattafa Authentic? Evidence and Verification Limits"},{"href":"/guides/best-lattafa-gift","label":"Lattafa fragrance gifts: choose for the recipient"}],"559616":[{"href":"/guides/best-gourmand-fragrances","label":"10 Best Gourmand Fragrances (Sweet, Warm & Addictive)"}],"560304":[{"href":"/guides/afnan-perfume-questions-and-buying-guide","label":"Afnan Perfumes: 9PM, Supremacy and Resemblance Questions"}],"560307":[{"href":"/guides/afnan-perfume-questions-and-buying-guide","label":"Afnan Perfumes: 9PM, Supremacy and Resemblance Questions"}],"561338":[{"href":"/guides/is-lattafa-authentic-how-to-verify","label":"Is Lattafa Authentic? Evidence and Verification Limits"},{"href":"/guides/best-lattafa-gift","label":"Lattafa fragrance gifts: choose for the recipient"}],"561339":[{"href":"/guides/is-lattafa-authentic-how-to-verify","label":"Is Lattafa Authentic? Evidence and Verification Limits"},{"href":"/guides/best-lattafa-gift","label":"Lattafa fragrance gifts: choose for the recipient"}],"561562":[{"href":"/guides/prada-perfume-questions-and-buying-guide","label":"Prada Perfumes: Paradoxe Refills, Versions and Daily Use"}],"563106":[{"href":"/guides/boucheron-perfume-questions-and-buying-guide","label":"Boucheron Perfumes: Quatre, Classic Names and Jewelry-Inspired Design"}],"563393":[{"href":"/guides/gucci-perfume-questions-and-buying-guide","label":"Gucci Perfumes: Bloom, Flora, Guilty and Collection Choices"}],"563816":[{"href":"/guides/affordable-winter-perfumes-women","label":"Top Cozy Winter Perfumes for Women Under $50"}],"564390":[{"href":"/guides/best-date-night-colognes-men","label":"Date Night Colognes for Men"}],"565033":[{"href":"/guides/hugo-boss-perfume-questions-and-buying-guide","label":"Hugo Boss Perfumes: Boss Bottled, HUGO and First-Bottle Questions"}],"565227":[{"href":"/guides/lattafa-ajayeb-dubai-scent-price-guide","label":"Lattafa Ajayeb Dubai: Scent, Dupe Questions and Price"}],"565870":[{"href":"/guides/club-de-nuit-intense-man-vs-aventus","label":"Club de Nuit Intense Man vs Aventus: Compare Exact Editions"}],"565963":[{"href":"/guides/lattafa-ajayeb-dubai-scent-price-guide","label":"Lattafa Ajayeb Dubai: Scent, Dupe Questions and Price"}],"565966":[{"href":"/guides/is-giorgio-armani-authentic-how-to-verify","label":"Is Giorgio Armani Authentic? Evidence and Verification Limits"},{"href":"/guides/best-giorgio-armani-gift","label":"Giorgio Armani fragrance gifts: choose for the recipient"}],"566408":[{"href":"/guides/cartier-perfume-la-panthere-declaration-buying-guide","label":"Cartier Perfumes: La Panthère, Déclaration, Value and Warm-Weather Choices"}],"566681":[{"href":"/guides/longest-lasting-fragrances-2026","label":"12 Longest-Lasting Fragrances of 2026 (8+ Hour Wear)"},{"href":"/guides/best-spicy-oriental-fragrances","label":"10 Best Spicy Oriental Fragrances (Bold & Warm)"},{"href":"/guides/best-date-night-colognes-men","label":"Date Night Colognes for Men"}],"566705":[{"href":"/guides/is-mfk-authentic-how-to-verify","label":"Is Maison Francis Kurkdjian Authentic? Evidence and Verification Limits"},{"href":"/guides/best-mfk-gift","label":"Maison Francis Kurkdjian fragrance gifts: choose for the recipient"}],"566784":[{"href":"/guides/giorgio-armani-perfume-questions-and-buying-guide","label":"Giorgio Armani Perfumes: Acqua di Giò Versions and Collection Decisions"}],"566889":[{"href":"/guides/jo-malone-perfume-questions-and-buying-guide","label":"Jo Malone Perfumes: Cologne Labels, Pairing and Value"}],"567334":[{"href":"/guides/versace-eros-edt-vs-edp-vs-parfum","label":"Versace Eros EDT vs EDP vs Parfum: Which Version Fits You?"}],"567706":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"567795":[{"href":"/guides/is-armaf-authentic-how-to-verify","label":"Is Armaf Authentic? How to Check a Bottle and Seller"},{"href":"/guides/best-armaf-gift","label":"Armaf fragrance gifts: choose for the recipient"}],"567962":[{"href":"/guides/givenchy-perfume-questions-and-buying-guide","label":"Givenchy Perfumes: L’Interdit, Gentleman and Modern Versions"}],"568063":[{"href":"/guides/best-affordable-fragrances-under-50","label":"Best Designer Fragrances Under $50 (2026 Outlet Buyer's Guide)"}],"568442":[{"href":"/guides/lattafa-ajayeb-dubai-scent-price-guide","label":"Lattafa Ajayeb Dubai: Scent, Dupe Questions and Price"}],"569690":[{"href":"/guides/best-spicy-oriental-fragrances","label":"10 Best Spicy Oriental Fragrances (Bold & Warm)"},{"href":"/guides/best-gourmand-fragrances","label":"10 Best Gourmand Fragrances (Sweet, Warm & Addictive)"}],"569808":[{"href":"/guides/armaf-perfume-questions-and-buying-guide","label":"Armaf Perfumes: Club de Nuit Versions, Comparisons and Value"}],"571177":[{"href":"/guides/perfume-vs-cologne","label":"Perfume vs Cologne: Concentration Labels Without the Myths"},{"href":"/guides/difference-between-edt-edp-parfum","label":"Fragrance Concentrations Demystified: EDT vs EDP vs Parfum"},{"href":"/guides/edt-vs-edp-vs-parfum","label":"EDT vs EDP vs Parfum: What's the Difference and Which Should You Buy?"}],"571208":[{"href":"/guides/gucci-perfume-questions-and-buying-guide","label":"Gucci Perfumes: Bloom, Flora, Guilty and Collection Choices"},{"href":"/guides/is-gucci-authentic-how-to-verify","label":"Is Gucci Authentic? Evidence and Verification Limits"},{"href":"/guides/best-gucci-gift","label":"Gucci fragrance gifts: choose for the recipient"}],"571766":[{"href":"/guides/perfume-vs-cologne","label":"Perfume vs Cologne: Concentration Labels Without the Myths"},{"href":"/guides/difference-between-edt-edp-parfum","label":"Fragrance Concentrations Demystified: EDT vs EDP vs Parfum"},{"href":"/guides/edt-vs-edp-vs-parfum","label":"EDT vs EDP vs Parfum: What's the Difference and Which Should You Buy?"}],"572425":[{"href":"/guides/affordable-winter-perfumes-women","label":"Top Cozy Winter Perfumes for Women Under $50"}],"572429":[{"href":"/guides/jo-malone-perfume-questions-and-buying-guide","label":"Jo Malone Perfumes: Cologne Labels, Pairing and Value"}],"572889":[{"href":"/guides/lancome-perfume-questions-and-buying-guide","label":"Lancôme Perfumes: La Vie Est Belle, Idôle and Refill Checks"}],"573483":[{"href":"/guides/dior-perfume-miss-dior-versions-and-buying-guide","label":"Dior Perfumes: Miss Dior Versions, Flowers, Wear and Gift Questions"}],"573485":[{"href":"/guides/viktor-rolf-perfume-questions-and-buying-guide","label":"Viktor & Rolf Perfumes: Flowerbomb, Spicebomb and Version Checks"}],"573719":[{"href":"/guides/is-mfk-authentic-how-to-verify","label":"Is Maison Francis Kurkdjian Authentic? Evidence and Verification Limits"},{"href":"/guides/best-mfk-gift","label":"Maison Francis Kurkdjian fragrance gifts: choose for the recipient"}],"573723":[{"href":"/guides/best-oud-fragrances","label":"10 Best Oud Fragrances for Men & Women (2026 Guide)"},{"href":"/guides/is-mfk-authentic-how-to-verify","label":"Is Maison Francis Kurkdjian Authentic? Evidence and Verification Limits"},{"href":"/guides/best-mfk-gift","label":"Maison Francis Kurkdjian fragrance gifts: choose for the recipient"}],"573843":[{"href":"/guides/hermes-perfume-terre-h24-barenia-buying-guide","label":"Hermès Perfumes: Terre, H24, Barénia and Questions Before Buying"}],"573898":[{"href":"/guides/best-date-night-colognes-men","label":"Date Night Colognes for Men"}],"574404":[{"href":"/guides/is-tom-ford-authentic-how-to-verify","label":"Is Tom Ford Authentic? Evidence and Verification Limits"},{"href":"/guides/best-tom-ford-gift","label":"Tom Ford fragrance gifts: choose for the recipient"}]},"routes":{"/":"/es","/shop":"/es/tienda","/shop/mens-cologne":"/es/tienda/colonias-para-hombre","/shop/womens-perfume":"/es/tienda/perfumes-para-mujer","/shop/unisex-fragrances":"/es/tienda/fragancias-unisex","/shop/gift-sets":"/es/tienda/sets-de-regalo","/guides":"/es/guias","/guides/how-to-buy-perfume-online-safely":"/es/guias/como-comprar-perfume-online-de-forma-segura","/guides/best-summer-perfumes-women-2026":"/es/guias/mejores-perfumes-de-verano-para-mujer-2026","/guides/best-fragrance-discounters-2026":"/es/guias/mejores-descuentos-de-fragancias-2026","/about-us":"/es/sobre-nosotros","/faq":"/es/preguntas-frecuentes","/privacy":"/es/privacidad","/terms":"/es/terminos","/shipping-and-returns":"/es/envios-y-devoluciones","/track-order":"/es/seguimiento-de-pedido","/wishlist":"/es/favoritos","/guides/best-office-colognes-for-men":"/es/guias/mejores-colonias-para-oficina-para-hombre","/guides/top-10-long-lasting-summer-colognes-men":"/es/guias/10-colonias-duraderas-de-verano-para-hombre","/guides/10-luxury-designer-cologne-clones":"/es/guias/10-alternativas-a-colonias-de-lujo","/guides/best-date-night-perfumes-for-women":"/es/guias/mejores-perfumes-para-citas-para-mujer","/guides/best-winter-colognes-for-men":"/es/guias/mejores-colonias-de-invierno-para-hombre","/guides/top-10-office-safe-fragrances":"/es/guias/10-fragancias-adecuadas-para-la-oficina","/guides/best-gift-set-fragrances-under-75":"/es/guias/mejores-sets-de-fragancias-por-menos-de-75-dolares","/guides/best-niche-unisex-fragrances-2024":"/es/guias/mejores-fragancias-de-nicho-unisex-2024","/guides/best-beginner-fragrances-for-men":"/es/guias/mejores-fragancias-para-principiantes-hombre","/guides/how-to-choose-your-signature-scent":"/es/guias/como-elegir-tu-aroma-personal","/guides/top-10-celebrity-inspired-fragrances":"/es/guias/10-fragancias-inspiradas-en-famosos","/guides/versace-eros-edt-vs-edp-vs-parfum":"/es/guias/versace-eros-edt-frente-a-edp-vs-parfum","/guides/club-de-nuit-intense-man-vs-aventus":"/es/guias/club-de-nuit-intense-man-frente-a-aventus","/guides/bleu-de-chanel-vs-dior-sauvage":"/es/guias/bleu-de-chanel-frente-a-dior-sauvage","/guides/best-date-night-colognes-men":"/es/guias/mejores-colonias-para-citas-para-hombre","/guides/long-lasting-office-fragrances":"/es/guias/fragancias-duraderas-para-oficina","/guides/affordable-winter-perfumes-women":"/es/guias/perfumes-de-invierno-economicos-para-mujer","/guides/best-clubbing-fragrances":"/es/guias/mejores-fragancias-para-salir-de-fiesta","/guides/difference-between-edt-edp-parfum":"/es/guias/diferencias-entre-edt-edp-y-parfum","/guides/how-to-make-perfume-last-longer":"/es/guias/como-hacer-que-el-perfume-dure-mas","/guides/how-to-store-cologne":"/es/guias/como-guardar-colonias","/guides/longest-lasting-summer-perfumes":"/es/guias/perfumes-de-verano-mas-duraderos","/guides/top-winter-fragrances-for-women":"/es/guias/mejores-fragancias-de-invierno-para-mujer","/guides/edt-vs-edp-vs-parfum":"/es/guias/edt-frente-a-edp-vs-parfum","/guides/best-perfumes-for-weddings":"/es/guias/mejores-perfumes-para-bodas","/guides/best-affordable-fragrances-under-50":"/es/guias/fragancias-de-affordable-por-menos-de-50-dolares","/guides/ysl-y-vs-ysl-libre":"/es/guias/ysl-y-frente-a-ysl-libre","/guides/fragrance-finder-which-perfume-suits-me":"/es/guias/buscador-de-fragancias-que-perfume-te-queda","/guides/fragrance-families-explained":"/es/guias/familias-de-fragancias-explicadas","/guides/how-to-choose-a-perfume-gift":"/es/guias/como-elegir-un-perfume-de-regalo","/guides/sauvage-vs-bleu-de-chanel":"/es/guias/sauvage-frente-a-bleu-de-chanel","/guides/best-oud-fragrances-under-100":"/es/guias/mejores-fragancias-de-oud-por-menos-de-100","/guides/best-creed-aventus-alternatives-under-50":"/es/guias/mejores-alternativas-a-creed-aventus-por-menos-de-50","/guides/why-perfume-smells-different-on-everyone":"/es/guias/por-que-el-perfume-huele-diferente-en-cada-persona","/guides/best-first-perfume-for-teenagers":"/es/guias/mejor-primer-perfume-para-adolescentes","/guides/niche-vs-designer-fragrances":"/es/guias/fragancias-de-nicho-vs-de-marca","/guides/are-tester-bottles-worth-it":"/es/guias/merecen-los-frascos-tester","/guides/best-unisex-fragrances-2026":"/es/guias/mejores-fragancias-unisex-2026","/guides/how-to-layer-fragrances":"/es/guias/como-combinar-fragancias","/guides/best-perfume-for-gym-and-workout":"/es/guias/mejor-perfume-para-el-gimnasio","/guides/what-is-sillage-and-projection":"/es/guias/que-es-el-sillage-y-la-proyeccion","/guides/best-perfume-for-first-date":"/es/guias/mejor-perfume-para-una-primera-cita","/guides/how-to-make-cologne-project-longer":"/es/guias/como-hacer-que-la-colonia-dure-mas","/guides/sauvage-edp-vs-sauvage-elixir":"/es/guias/sauvage-edp-vs-elixir","/guides/lattafa-khamrah-vs-qahwa":"/es/guias/lattafa-khamrah-frente-a-qahwa","/guides/ysl-libre-vs-mon-paris":"/es/guias/ysl-libre-frente-a-mon-paris","/guides/creed-aventus-vs-aventus-cologne":"/es/guias/creed-aventus-frente-a-aventus-cologne","/guides/bleu-de-chanel-edp-vs-parfum":"/es/guias/bleu-de-chanel-edp-frente-a-parfum","/guides/best-tom-ford-for-the-office":"/es/guias/mejores-fragancias-de-tom-ford-para-la-oficina","/guides/tom-ford-vs-creed":"/es/guias/tom-ford-frente-a-creed","/guides/best-tom-ford-fragrances-under-50":"/es/guias/fragancias-de-tom-ford-por-menos-de-50-dolares","/guides/is-tom-ford-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-tom-ford","/guides/best-tom-ford-gift":"/es/guias/regalos-de-fragancias-tom-ford","/guides/best-versace-for-the-office":"/es/guias/mejores-fragancias-de-versace-para-la-oficina","/guides/versace-vs-dior":"/es/guias/versace-frente-a-dior","/guides/best-versace-fragrances-under-50":"/es/guias/fragancias-de-versace-por-menos-de-50-dolares","/guides/is-versace-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-versace","/guides/best-versace-gift":"/es/guias/regalos-de-fragancias-versace","/guides/best-chanel-for-the-office":"/es/guias/mejores-fragancias-de-chanel-para-la-oficina","/guides/chanel-vs-dior":"/es/guias/chanel-frente-a-dior","/guides/best-chanel-fragrances-under-50":"/es/guias/fragancias-de-chanel-por-menos-de-50-dolares","/guides/is-chanel-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-chanel","/guides/best-chanel-gift":"/es/guias/regalos-de-fragancias-chanel","/guides/best-dior-for-the-office":"/es/guias/mejores-fragancias-de-dior-para-la-oficina","/guides/dior-vs-chanel":"/es/guias/dior-frente-a-chanel","/guides/best-dior-fragrances-under-50":"/es/guias/fragancias-de-dior-por-menos-de-50-dolares","/guides/is-dior-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-dior","/guides/best-dior-gift":"/es/guias/regalos-de-fragancias-dior","/guides/best-creed-for-the-office":"/es/guias/mejores-fragancias-de-creed-para-la-oficina","/guides/creed-vs-tom-ford":"/es/guias/creed-frente-a-tom-ford","/guides/best-creed-fragrances-under-50":"/es/guias/fragancias-de-creed-por-menos-de-50-dolares","/guides/is-creed-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-creed","/guides/best-creed-gift":"/es/guias/regalos-de-fragancias-creed","/guides/best-yves-saint-laurent-for-the-office":"/es/guias/mejores-fragancias-de-yves-saint-laurent-para-la-oficina","/guides/yves-saint-laurent-vs-dior":"/es/guias/yves-saint-laurent-frente-a-dior","/guides/best-yves-saint-laurent-fragrances-under-50":"/es/guias/fragancias-de-yves-saint-laurent-por-menos-de-50-dolares","/guides/is-yves-saint-laurent-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-yves-saint-laurent","/guides/best-yves-saint-laurent-gift":"/es/guias/regalos-de-fragancias-yves-saint-laurent","/guides/best-armaf-for-the-office":"/es/guias/mejores-fragancias-de-armaf-para-la-oficina","/guides/armaf-vs-creed":"/es/guias/armaf-frente-a-creed","/guides/best-armaf-fragrances-under-50":"/es/guias/fragancias-de-armaf-por-menos-de-50-dolares","/guides/is-armaf-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-armaf","/guides/best-armaf-gift":"/es/guias/regalos-de-fragancias-armaf","/guides/best-calvin-klein-for-the-office":"/es/guias/mejores-fragancias-de-calvin-klein-para-la-oficina","/guides/calvin-klein-vs-hugo-boss":"/es/guias/calvin-klein-frente-a-hugo-boss","/guides/best-calvin-klein-fragrances-under-50":"/es/guias/fragancias-de-calvin-klein-por-menos-de-50-dolares","/guides/is-calvin-klein-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-calvin-klein","/guides/best-calvin-klein-gift":"/es/guias/regalos-de-fragancias-calvin-klein","/guides/best-hugo-boss-for-the-office":"/es/guias/mejores-fragancias-de-hugo-boss-para-la-oficina","/guides/hugo-boss-vs-calvin-klein":"/es/guias/hugo-boss-frente-a-calvin-klein","/guides/best-hugo-boss-fragrances-under-50":"/es/guias/fragancias-de-hugo-boss-por-menos-de-50-dolares","/guides/is-hugo-boss-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-hugo-boss","/guides/best-hugo-boss-gift":"/es/guias/regalos-de-fragancias-hugo-boss","/guides/best-burberry-for-the-office":"/es/guias/mejores-fragancias-de-burberry-para-la-oficina","/guides/burberry-vs-giorgio-armani":"/es/guias/burberry-frente-a-giorgio-armani","/guides/best-burberry-fragrances-under-50":"/es/guias/fragancias-de-burberry-por-menos-de-50-dolares","/guides/is-burberry-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-burberry","/guides/best-burberry-gift":"/es/guias/regalos-de-fragancias-burberry","/guides/best-gucci-for-the-office":"/es/guias/mejores-fragancias-de-gucci-para-la-oficina","/guides/gucci-vs-burberry":"/es/guias/gucci-frente-a-burberry","/guides/best-gucci-fragrances-under-50":"/es/guias/fragancias-de-gucci-por-menos-de-50-dolares","/guides/is-gucci-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-gucci","/guides/best-gucci-gift":"/es/guias/regalos-de-fragancias-gucci","/guides/best-giorgio-armani-for-the-office":"/es/guias/mejores-fragancias-de-giorgio-armani-para-la-oficina","/guides/giorgio-armani-vs-burberry":"/es/guias/giorgio-armani-frente-a-burberry","/guides/best-giorgio-armani-fragrances-under-50":"/es/guias/fragancias-de-giorgio-armani-por-menos-de-50-dolares","/guides/is-giorgio-armani-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-giorgio-armani","/guides/best-giorgio-armani-gift":"/es/guias/regalos-de-fragancias-giorgio-armani","/guides/best-paco-rabanne-for-the-office":"/es/guias/mejores-fragancias-de-paco-rabanne-para-la-oficina","/guides/paco-rabanne-vs-yves-saint-laurent":"/es/guias/paco-rabanne-frente-a-yves-saint-laurent","/guides/best-paco-rabanne-fragrances-under-50":"/es/guias/fragancias-de-paco-rabanne-por-menos-de-50-dolares","/guides/is-paco-rabanne-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-paco-rabanne","/guides/best-paco-rabanne-gift":"/es/guias/regalos-de-fragancias-paco-rabanne","/guides/best-dolce-gabbana-for-the-office":"/es/guias/mejores-fragancias-de-dolce-gabbana-para-la-oficina","/guides/dolce-gabbana-vs-versace":"/es/guias/dolce-gabbana-frente-a-versace","/guides/best-dolce-gabbana-fragrances-under-50":"/es/guias/fragancias-de-dolce-gabbana-por-menos-de-50-dolares","/guides/is-dolce-gabbana-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-dolce-gabbana","/guides/best-dolce-gabbana-gift":"/es/guias/regalos-de-fragancias-dolce-gabbana","/guides/best-prada-for-the-office":"/es/guias/mejores-fragancias-de-prada-para-la-oficina","/guides/prada-vs-dior":"/es/guias/prada-frente-a-dior","/guides/best-prada-fragrances-under-50":"/es/guias/fragancias-de-prada-por-menos-de-50-dolares","/guides/is-prada-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-prada","/guides/best-prada-gift":"/es/guias/regalos-de-fragancias-prada","/guides/best-bvlgari-for-the-office":"/es/guias/mejores-fragancias-de-bvlgari-para-la-oficina","/guides/bvlgari-vs-hugo-boss":"/es/guias/bvlgari-frente-a-hugo-boss","/guides/best-bvlgari-fragrances-under-50":"/es/guias/fragancias-de-bvlgari-por-menos-de-50-dolares","/guides/is-bvlgari-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-bvlgari","/guides/best-bvlgari-gift":"/es/guias/regalos-de-fragancias-bvlgari","/guides/best-montblanc-for-the-office":"/es/guias/mejores-fragancias-de-montblanc-para-la-oficina","/guides/montblanc-vs-armaf":"/es/guias/montblanc-frente-a-armaf","/guides/best-montblanc-fragrances-under-50":"/es/guias/fragancias-de-montblanc-por-menos-de-50-dolares","/guides/is-montblanc-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-montblanc","/guides/best-montblanc-gift":"/es/guias/regalos-de-fragancias-montblanc","/guides/best-afnan-for-the-office":"/es/guias/mejores-fragancias-de-afnan-para-la-oficina","/guides/afnan-vs-yves-saint-laurent":"/es/guias/afnan-frente-a-yves-saint-laurent","/guides/best-afnan-fragrances-under-50":"/es/guias/fragancias-de-afnan-por-menos-de-50-dolares","/guides/is-afnan-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-afnan","/guides/best-afnan-gift":"/es/guias/regalos-de-fragancias-afnan","/guides/best-lattafa-for-the-office":"/es/guias/mejores-fragancias-de-lattafa-para-la-oficina","/guides/lattafa-vs-armaf":"/es/guias/lattafa-frente-a-armaf","/guides/best-lattafa-fragrances-under-50":"/es/guias/fragancias-de-lattafa-por-menos-de-50-dolares","/guides/is-lattafa-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-lattafa","/guides/best-lattafa-gift":"/es/guias/regalos-de-fragancias-lattafa","/guides/best-mancera-for-the-office":"/es/guias/mejores-fragancias-de-mancera-para-la-oficina","/guides/mancera-vs-creed":"/es/guias/mancera-frente-a-creed","/guides/best-mancera-fragrances-under-50":"/es/guias/fragancias-de-mancera-por-menos-de-50-dolares","/guides/is-mancera-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-mancera","/guides/best-mancera-gift":"/es/guias/regalos-de-fragancias-mancera","/guides/best-montale-for-the-office":"/es/guias/mejores-fragancias-de-montale-para-la-oficina","/guides/montale-vs-lattafa":"/es/guias/montale-frente-a-lattafa","/guides/best-montale-fragrances-under-50":"/es/guias/fragancias-de-montale-por-menos-de-50-dolares","/guides/is-montale-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-montale","/guides/best-montale-gift":"/es/guias/regalos-de-fragancias-montale","/guides/best-givenchy-for-the-office":"/es/guias/mejores-fragancias-de-givenchy-para-la-oficina","/guides/givenchy-vs-dior":"/es/guias/givenchy-frente-a-dior","/guides/best-givenchy-fragrances-under-50":"/es/guias/fragancias-de-givenchy-por-menos-de-50-dolares","/guides/is-givenchy-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-givenchy","/guides/best-givenchy-gift":"/es/guias/regalos-de-fragancias-givenchy","/guides/best-mfk-for-the-office":"/es/guias/mejores-fragancias-de-mfk-para-la-oficina","/guides/mfk-vs-creed":"/es/guias/mfk-frente-a-creed","/guides/best-mfk-fragrances-under-50":"/es/guias/fragancias-de-mfk-por-menos-de-50-dolares","/guides/is-mfk-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-mfk","/guides/best-mfk-gift":"/es/guias/regalos-de-fragancias-mfk","/guides/best-carolina-herrera-for-the-office":"/es/guias/mejores-fragancias-de-carolina-herrera-para-la-oficina","/guides/carolina-herrera-vs-yves-saint-laurent":"/es/guias/carolina-herrera-frente-a-yves-saint-laurent","/guides/best-carolina-herrera-fragrances-under-50":"/es/guias/fragancias-de-carolina-herrera-por-menos-de-50-dolares","/guides/is-carolina-herrera-authentic-how-to-verify":"/es/guias/como-comprobar-fragancias-de-carolina-herrera","/guides/best-carolina-herrera-gift":"/es/guias/regalos-de-fragancias-carolina-herrera","/guides/best-fragrances-under-100":"/es/guias/mejores-fragancias-por-menos-de-100","/guides/how-to-spot-fake-perfume":"/es/guias/como-detectar-perfumes-falsos","/guides/how-to-read-batch-codes":"/es/guias/como-leer-el-codigo-de-lote-de-un-perfume","/guides/perfume-vs-cologne":"/es/guias/perfume-vs-cologne-vs-eau-de-toilette","/guides/best-oud-fragrances":"/es/guias/mejores-fragancias-de-oud","/guides/best-fragrances-for-job-interviews":"/es/guias/mejores-fragancias-para-entrevistas-de-trabajo","/guides/how-many-sprays-of-perfume":"/es/guias/cuantos-sprays-de-perfume","/guides/best-gourmand-fragrances":"/es/guias/mejores-fragancias-gourmand","/guides/best-fresh-citrus-colognes":"/es/guias/mejores-colognes-frescos-citricos","/guides/best-floral-perfumes-for-women":"/es/guias/mejores-perfumes-florales-para-mujer","/guides/best-woody-fragrances":"/es/guias/mejores-fragancias-amaderadas","/guides/best-aquatic-fragrances":"/es/guias/mejores-fragancias-acuaticas","/guides/best-spicy-oriental-fragrances":"/es/guias/mejores-fragancias-orientales-especiadas","/guides/longest-lasting-fragrances-2026":"/es/guias/fragancias-mas-duraderas-2026","/guides/build-a-5-fragrance-wardrobe":"/es/guias/crea-un-armario-de-5-fragancias","/guides/best-travel-size-fragrances":"/es/guias/mejores-fragancias-de-viaje","/guides/lattafa-ajayeb-dubai-scent-price-guide":"/es/guias/lattafa-ajayeb-dubai-aroma-y-precio","/guides/calvin-klein-perfume-best-popular-beauty-guide":"/es/guias/perfumes-calvin-klein-como-elegir-y-beauty","/guides/creed-aventus-scent-price-and-buying-guide":"/es/guias/perfumes-creed-aventus-aroma-precio-y-como-elegir","/guides/hermes-perfume-terre-h24-barenia-buying-guide":"/es/guias/perfumes-hermes-terre-h24-barenia-como-elegir","/guides/cartier-perfume-la-panthere-declaration-buying-guide":"/es/guias/perfumes-cartier-la-panthere-declaration-como-elegir","/guides/dior-perfume-miss-dior-versions-and-buying-guide":"/es/guias/perfumes-dior-miss-dior-versiones-y-como-elegir","/guides/tom-ford-perfume-scents-value-and-buying-guide":"/es/guias/perfumes-tom-ford-aromas-precio-y-como-elegir","/guides/versace-perfume-questions-and-buying-guide":"/es/guias/perfumes-versace-preguntas-y-como-elegir","/guides/yves-saint-laurent-perfume-questions-and-buying-guide":"/es/guias/perfumes-yves-saint-laurent-preguntas-y-como-elegir","/guides/chanel-perfume-questions-and-buying-guide":"/es/guias/perfumes-chanel-preguntas-y-como-elegir","/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide":"/es/guias/perfumes-maison-francis-kurkdjian-preguntas-y-como-elegir","/guides/parfums-de-marly-perfume-questions-and-buying-guide":"/es/guias/perfumes-parfums-de-marly-preguntas-y-como-elegir","/guides/armaf-perfume-questions-and-buying-guide":"/es/guias/perfumes-armaf-preguntas-y-como-elegir","/guides/dolce-gabbana-perfume-questions-and-buying-guide":"/es/guias/perfumes-dolce-gabbana-preguntas-y-como-elegir","/guides/burberry-perfume-questions-and-buying-guide":"/es/guias/perfumes-burberry-preguntas-y-como-elegir","/guides/gucci-perfume-questions-and-buying-guide":"/es/guias/perfumes-gucci-preguntas-y-como-elegir","/guides/prada-perfume-questions-and-buying-guide":"/es/guias/perfumes-prada-preguntas-y-como-elegir","/guides/giorgio-armani-perfume-questions-and-buying-guide":"/es/guias/perfumes-giorgio-armani-preguntas-y-como-elegir","/guides/paco-rabanne-perfume-questions-and-buying-guide":"/es/guias/perfumes-paco-rabanne-preguntas-y-como-elegir","/guides/viktor-rolf-perfume-questions-and-buying-guide":"/es/guias/perfumes-viktor-rolf-preguntas-y-como-elegir","/guides/bvlgari-perfume-questions-and-buying-guide":"/es/guias/perfumes-bvlgari-preguntas-y-como-elegir","/guides/carolina-herrera-perfume-questions-and-buying-guide":"/es/guias/perfumes-carolina-herrera-preguntas-y-como-elegir","/guides/givenchy-perfume-questions-and-buying-guide":"/es/guias/perfumes-givenchy-preguntas-y-como-elegir","/guides/jo-malone-perfume-questions-and-buying-guide":"/es/guias/perfumes-jo-malone-preguntas-y-como-elegir","/guides/juicy-couture-perfume-questions-and-buying-guide":"/es/guias/perfumes-juicy-couture-preguntas-y-como-elegir","/guides/lancome-perfume-questions-and-buying-guide":"/es/guias/perfumes-lancome-preguntas-y-como-elegir","/guides/montblanc-perfume-questions-and-buying-guide":"/es/guias/perfumes-montblanc-preguntas-y-como-elegir","/guides/nautica-perfume-questions-and-buying-guide":"/es/guias/perfumes-nautica-preguntas-y-como-elegir","/guides/ralph-lauren-perfume-questions-and-buying-guide":"/es/guias/perfumes-ralph-lauren-preguntas-y-como-elegir","/guides/boucheron-perfume-questions-and-buying-guide":"/es/guias/perfumes-boucheron-preguntas-y-como-elegir","/guides/hugo-boss-perfume-questions-and-buying-guide":"/es/guias/perfumes-hugo-boss-preguntas-y-como-elegir","/guides/afnan-perfume-questions-and-buying-guide":"/es/guias/perfumes-afnan-preguntas-y-como-elegir","/guides/mancera-perfume-questions-and-buying-guide":"/es/guias/perfumes-mancera-preguntas-y-como-elegir","/guides/montale-perfume-questions-and-buying-guide":"/es/guias/perfumes-montale-preguntas-y-como-elegir","/brand/cartier":"/es/marca/cartier","/brand/demeter":"/es/marca/demeter","/brand/al-haramain":"/es/marca/al-haramain","/brand/fragluxe":"/es/marca/fragluxe","/brand/maison-alhambra":"/es/marca/maison-alhambra","/brand/rasasi":"/es/marca/rasasi","/brand/hermes":"/es/marca/hermes","/brand/guess":"/es/marca/guess","/guides/choose-tea-perfume-without-dessert-sweetness":"/es/guias/elegir-perfume-de-te-sin-dulzor-de-postre","/guides/perfume-sample-smells-different-from-full-bottle-checklist":"/es/guias/muestra-de-perfume-huele-distinto-al-frasco-comprobaciones","/guides/choose-skin-scent-without-expecting-unscented":"/es/guias/elegir-perfume-intimo-sin-esperar-ausencia-de-aroma","/guides/compare-milky-creamy-perfume-descriptions":"/es/guias/comparar-descripciones-perfumes-lacteos-cremosos","/guides/choose-discovery-set-for-your-preferences":"/es/guias/elegir-estuche-descubrimiento-segun-tus-gustos","/guides/perfume-sample-budget-including-delivery":"/es/guias/presupuesto-muestras-perfume-incluyendo-envio","/guides/turn-fragrance-wishlist-into-purchase-plan":"/es/guias/convertir-lista-deseos-perfumes-en-plan-compra","/guides/audit-similar-perfumes-before-buying-another":"/es/guias/revisar-perfumes-parecidos-antes-de-comprar-otro","/guides/gourmand-perfume-when-you-dislike-sugary-vanilla":"/es/guias/perfume-gourmand-si-no-te-gusta-vainilla-azucarada","/guides/fragrance-buying-pause-without-more-sample-orders":"/es/guias/pausa-compras-perfumes-sin-mas-pedidos-muestras","/guides/travel-spray-or-full-bottle-real-use":"/es/guias/formato-viaje-o-frasco-segun-uso-real","/guides/perfume-sample-journal-that-prevents-wrong-purchases":"/es/guias/diario-muestras-perfume-para-evitar-compras-equivocadas","/guides/compare-conflicting-perfume-reviews":"/es/guias/comparar-opiniones-contradictorias-perfumes","/guides/admire-perfume-without-wanting-to-wear-it":"/es/guias/admirar-perfume-sin-querer-usarlo","/guides/revisit-classic-perfume-without-age-stereotypes":"/es/guias/probar-perfume-clasico-sin-prejuicios-edad","/guides/does-new-perfume-flanker-add-to-collection":"/es/guias/nueva-version-perfume-aporta-a-tu-coleccion","/guides/backup-perfume-bottle-without-urgency-pressure":"/es/guias/frasco-reserva-perfume-sin-presion-urgencia","/guides/real-cost-of-several-inexpensive-perfumes":"/es/guias/coste-real-varias-compras-perfumes-economicos","/guides/useful-perfume-store-visit-without-pressure-to-buy":"/es/guias/visita-perfumeria-util-sin-presion-comprar","/guides/write-personal-scent-brief-before-recommendations":"/es/guias/definir-preferencias-perfume-antes-pedir-recomendaciones","/guides/rice-perfume-steamed-grain-or-sweet-pudding":"/es/guias/perfume-arroz-grano-vapor-o-postre-dulce","/guides/savory-perfume-without-smelling-like-dinner":"/es/guias/perfume-salado-sin-oler-a-comida-preparada","/guides/tomato-leaf-perfume-garden-not-sauce":"/es/guias/perfume-hoja-tomate-jardin-no-salsa","/guides/mint-perfume-leaf-cocktail-or-toothpaste":"/es/guias/perfume-menta-hoja-bebida-o-dentifrico","/guides/fig-perfume-green-leaf-or-ripe-fruit":"/es/guias/perfume-higo-hoja-verde-o-fruto-maduro","/guides/greenhouse-perfume-leaves-humidity-or-flowers":"/es/guias/perfume-invernadero-hojas-humedad-o-flores","/guides/rain-perfume-wet-earth-pavement-or-air":"/es/guias/perfume-lluvia-tierra-pavimento-o-aire","/guides/aquatic-perfume-freshwater-or-salty-sea":"/es/guias/perfume-acuatico-agua-dulce-o-mar-salado","/guides/coconut-perfume-water-flesh-or-sunscreen":"/es/guias/perfume-coco-agua-pulpa-o-protector-solar","/guides/iris-perfume-lipstick-powder-or-root":"/es/guias/perfume-iris-labial-polvo-o-raiz","/guides/violet-perfume-petals-candy-or-green-leaf":"/es/guias/perfume-violeta-petalos-caramelo-u-hoja-verde","/guides/rose-perfume-green-stems-or-jammy-petals":"/es/guias/perfume-rosa-tallos-verdes-o-petalos-dulces","/guides/orange-blossom-perfume-flower-cologne-or-soap":"/es/guias/perfume-azahar-flor-colonia-o-jabon","/guides/lavender-perfume-herbal-barbershop-or-sweet":"/es/guias/perfume-lavanda-herbal-barberia-o-dulce","/guides/vetiver-perfume-clean-citrus-or-earthy-roots":"/es/guias/perfume-vetiver-citrico-limpio-o-raices-terrosas","/guides/patchouli-perfume-earthy-herbal-or-chocolate":"/es/guias/perfume-pachuli-tierra-hierbas-o-chocolate","/guides/sandalwood-perfume-creamy-dry-or-savory":"/es/guias/perfume-sandalo-cremoso-seco-o-salado","/guides/incense-perfume-resin-church-or-campfire":"/es/guias/perfume-incienso-resina-iglesia-o-hoguera","/guides/leather-perfume-soft-suede-or-smoky-jacket":"/es/guias/perfume-cuero-ante-suave-o-chaqueta-ahumada","/guides/coffee-perfume-roasted-beans-or-sweet-latte":"/es/guias/perfume-cafe-granos-tostados-o-latte-dulce","/brand/kilian":"/es/marca/kilian","/brand/risala":"/es/marca/risala","/discover/concentration-edp":"/es/descubrir/concentration-edp","/discover/concentration-edt":"/es/descubrir/concentration-edt","/discover/concentration-edc":"/es/descubrir/concentration-edc","/discover/concentration-extrait":"/es/descubrir/concentration-extrait","/discover/price-under-25":"/es/descubrir/price-under-25","/discover/price-25-50":"/es/descubrir/price-25-50","/discover/price-50-100":"/es/descubrir/price-50-100","/discover/price-100-plus":"/es/descubrir/price-100-plus","/guides/compare-fragrance-formats-prices-policies":"/es/guias/comparar-presentaciones-precios-politicas","/guides/bottle-size-tester-gift-set-buying-checklist":"/es/guias/tamanos-testers-sets-lista-compra","/guides/blind-buying-reviews-shipping-returns-checklist":"/es/guias/compra-sin-probar-resenas-envios-devoluciones","/brand/viktor-and-rolf":"/es/marca/viktor-and-rolf","/brand/boucheron":"/es/marca/boucheron","/brand/jo-malone":"/es/marca/jo-malone","/brand/juicy-couture":"/es/marca/juicy-couture","/brand/lancome":"/es/marca/lancome","/brand/parfums-de-marly":"/es/marca/parfums-de-marly","/brand/ralph-lauren":"/es/marca/ralph-lauren","/brand/nautica":"/es/marca/nautica","/brand/tom-ford":"/es/marca/tom-ford","/brand/versace":"/es/marca/versace","/brand/chanel":"/es/marca/chanel","/brand/dior":"/es/marca/dior","/brand/creed":"/es/marca/creed","/brand/yves-saint-laurent":"/es/marca/yves-saint-laurent","/brand/armaf":"/es/marca/armaf","/brand/calvin-klein":"/es/marca/calvin-klein","/brand/hugo-boss":"/es/marca/hugo-boss","/brand/burberry":"/es/marca/burberry","/brand/gucci":"/es/marca/gucci","/brand/giorgio-armani":"/es/marca/giorgio-armani","/brand/paco-rabanne":"/es/marca/paco-rabanne","/brand/dolce-and-gabbana":"/es/marca/dolce-gabbana","/brand/prada":"/es/marca/prada","/brand/bvlgari":"/es/marca/bvlgari","/brand/mont-blanc":"/es/marca/montblanc","/brand/afnan":"/es/marca/afnan","/brand/lattafa":"/es/marca/lattafa","/brand/mancera":"/es/marca/mancera","/brand/montale":"/es/marca/montale","/brand/givenchy":"/es/marca/givenchy","/brand/maison-francis-kurkdjian":"/es/marca/maison-francis-kurkdjian","/brand/carolina-herrera":"/es/marca/carolina-herrera"},"spanishTitles":{"/guides/best-office-colognes-for-men":"Colonias para la oficina: cómo elegir según el entorno","/guides/longest-lasting-summer-perfumes":"Perfumes de verano: frescura y expectativas de duración","/guides/top-winter-fragrances-for-women":"Perfumes de invierno para mujer: dulzor cálido y especias","/guides/montale-perfume-questions-and-buying-guide":"Perfumes Montale: Intense Café, frascos de aluminio y duración","/guides/mancera-perfume-questions-and-buying-guide":"Perfumes Mancera: Cedrat Boisé, gourmands y afirmaciones de duración","/guides/afnan-perfume-questions-and-buying-guide":"Perfumes Afnan: 9PM, Supremacy y preguntas de semejanza","/guides/hugo-boss-perfume-questions-and-buying-guide":"Perfumes Hugo Boss: Boss Bottled, HUGO y preguntas del primer frasco","/guides/boucheron-perfume-questions-and-buying-guide":"Perfumes Boucheron: Quatre, nombres clásicos y diseño joyero","/guides/ralph-lauren-perfume-questions-and-buying-guide":"Perfumes Ralph Lauren: Ralph’s Club, Polo y reposición de favoritos","/guides/nautica-perfume-questions-and-buying-guide":"Perfumes Nautica: Voyage, frescura y expectativas de presupuesto","/guides/montblanc-perfume-questions-and-buying-guide":"Perfumes Montblanc: Explorer, Legend y elecciones accesibles","/guides/lancome-perfume-questions-and-buying-guide":"Perfumes Lancôme: La Vie Est Belle, Idôle y recargas","/guides/juicy-couture-perfume-questions-and-buying-guide":"Perfumes Juicy Couture: variantes Viva La Juicy, dulzor y regalos","/guides/jo-malone-perfume-questions-and-buying-guide":"Perfumes Jo Malone: etiquetas Cologne, combinaciones y valor","/guides/givenchy-perfume-questions-and-buying-guide":"Perfumes Givenchy: L’Interdit, Gentleman y versiones modernas","/guides/carolina-herrera-perfume-questions-and-buying-guide":"Perfumes Carolina Herrera: ediciones Good Girl, frascos y regalos","/guides/bvlgari-perfume-questions-and-buying-guide":"Perfumes Bvlgari: Omnia, Man y comparaciones de lujo","/guides/viktor-rolf-perfume-questions-and-buying-guide":"Perfumes Viktor & Rolf: Flowerbomb, Spicebomb y comprobación de versiones","/guides/paco-rabanne-perfume-questions-and-buying-guide":"Perfumes Paco Rabanne: 1 Million, nombres Rabanne y preguntas sobre dulzor","/guides/giorgio-armani-perfume-questions-and-buying-guide":"Perfumes Giorgio Armani: versiones Acqua di Giò y decisiones de colección","/guides/prada-perfume-questions-and-buying-guide":"Perfumes Prada: recargas Paradoxe, versiones y uso diario","/guides/gucci-perfume-questions-and-buying-guide":"Perfumes Gucci: Bloom, Flora, Guilty y elección de colección","/guides/burberry-perfume-questions-and-buying-guide":"Perfumes Burberry: formatos Goddess, Her y expectativas diarias","/guides/dolce-gabbana-perfume-questions-and-buying-guide":"Perfumes Dolce & Gabbana: ediciones Light Blue, The One y elecciones estacionales","/guides/armaf-perfume-questions-and-buying-guide":"Perfumes Armaf: versiones Club de Nuit, comparaciones y valor","/guides/parfums-de-marly-perfume-questions-and-buying-guide":"Perfumes Parfums de Marly: Delina, Althaïr y preguntas de compra niche","/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide":"Perfumes Maison Francis Kurkdjian: versiones Baccarat Rouge, precio y pruebas","/guides/chanel-perfume-questions-and-buying-guide":"Perfumes Chanel: N°5, Coco Mademoiselle y preguntas sobre formatos","/guides/yves-saint-laurent-perfume-questions-and-buying-guide":"Perfumes Yves Saint Laurent: Libre, Black Opium y elección del primer frasco","/guides/versace-perfume-questions-and-buying-guide":"Perfumes Versace: ediciones Crystal, estaciones y comprobaciones del frasco","/guides/tom-ford-perfume-scents-value-and-buying-guide":"Perfumes Tom Ford: aromas, valor, duración y preguntas sobre cumplidos","/guides/dior-perfume-miss-dior-versions-and-buying-guide":"Perfumes Dior: versiones de Miss Dior, flores, duración y regalos","/guides/cartier-perfume-la-panthere-declaration-buying-guide":"Perfumes Cartier: La Panthère, Déclaration, valor y opciones para el calor","/guides/hermes-perfume-terre-h24-barenia-buying-guide":"Perfumes Hermès: Terre, H24, Barénia y preguntas antes de comprar","/guides/creed-aventus-scent-price-and-buying-guide":"Perfumes Creed: aroma de Aventus, precio, duración y cómo elegir","/guides/calvin-klein-perfume-best-popular-beauty-guide":"Perfumes Calvin Klein: clásicos, cómo elegir y Beauty","/guides/lattafa-ajayeb-dubai-scent-price-guide":"Lattafa Ajayeb Dubai: aroma, comparaciones y precio","/guides/longest-lasting-fragrances-2026":"Duración de las fragancias: cómo interpretar las comparaciones","/guides/build-a-5-fragrance-wardrobe":"Cómo organizar una colección de cinco perfumes según tus gustos","/guides/best-travel-size-fragrances":"Perfumes de viaje: formatos y restricciones que conviene revisar","/guides/best-woody-fragrances":"Fragancias amaderadas: cómo comparar texturas y estilos","/guides/best-aquatic-fragrances":"Fragancias acuáticas: cómo comparar estilos frescos y marinos","/guides/best-spicy-oriental-fragrances":"Fragancias cálidas y especiadas: cómo comparar estilos","/guides/best-gourmand-fragrances":"Fragancias gourmand: aromas dulces, cálidos y comestibles","/guides/best-fresh-citrus-colognes":"Colonias cítricas frescas para hombre: cómo elegir","/guides/best-floral-perfumes-for-women":"Diez perfumes florales para mujer (guía de 2026)","/guides/top-10-long-lasting-summer-colognes-men":"Colonias de verano para hombre: estilos y expectativas de duración","/guides/10-luxury-designer-cologne-clones":"Alternativas a colonias de diseñador: cómo comparar antes de comprar","/guides/best-date-night-perfumes-for-women":"Perfumes de noche para mujer: cómo elegir según el lugar","/guides/best-winter-colognes-for-men":"Colonias de invierno para hombre: cómo elegir aromas cálidos y especiados","/guides/top-10-office-safe-fragrances":"Fragancias para el trabajo: qué valorar antes de usarlas","/guides/best-gift-set-fragrances-under-75":"Sets de fragancias con un presupuesto de 75 dólares: qué comparar","/guides/best-niche-unisex-fragrances-2024":"Fragancias de nicho unisex: cómo explorar estilos y preferencias","/guides/best-beginner-fragrances-for-men":"Colonias para principiantes: cinco opciones para empezar","/guides/how-to-choose-your-signature-scent":"Cómo elegir tu fragancia distintiva: guía completa de compra","/guides/top-10-celebrity-inspired-fragrances":"Fragancias de celebridades: cómo comparar antes de elegir","/guides/versace-eros-edt-vs-edp-vs-parfum":"Versace Eros EDT, EDP o Parfum: diferencias y cómo elegir","/guides/club-de-nuit-intense-man-vs-aventus":"Club de Nuit Intense Man y Aventus: compara versiones exactas","/guides/bleu-de-chanel-vs-dior-sauvage":"Bleu de Chanel vs Dior Sauvage: comparativa de fragancias azules","/guides/best-date-night-colognes-men":"Colonias para una cita nocturna para hombre","/guides/long-lasting-office-fragrances":"Fragancias para la oficina: preferencias, duración y normas del entorno","/guides/affordable-winter-perfumes-women":"Los mejores perfumes cálidos de invierno para mujer por menos de $50","/guides/best-fragrances-under-100":"Fragancias de diseñador por menos de 100 dólares: qué comparar","/guides/how-to-spot-fake-perfume":"Cómo detectar un perfume falso: comprobaciones y límites","/guides/how-to-read-batch-codes":"Códigos de lote de perfumes: qué comprobar y qué no demuestran","/guides/perfume-vs-cologne":"Perfume y colonia: etiquetas de concentración sin mitos","/guides/best-oud-fragrances":"Perfumes de oud: cómo comparar interpretaciones","/guides/best-fragrances-for-job-interviews":"Perfume para una entrevista de trabajo: contexto y discreción","/guides/how-many-sprays-of-perfume":"Cuánto perfume aplicar: indicaciones y espacios compartidos","/guides/best-clubbing-fragrances":"Perfumes para salir de fiesta: estilos y consejos de compra","/guides/difference-between-edt-edp-parfum":"Concentraciones de perfume: cómo comparar EDT, EDP y Parfum","/guides/how-to-make-perfume-last-longer":"Duración del perfume: aplicación, preferencias y límites","/guides/how-to-store-cologne":"Cómo guardar tus perfumes y revisar sus condiciones de conservación","/guides/edt-vs-edp-vs-parfum":"EDT, EDP y Parfum: diferencias y preguntas antes de elegir","/guides/best-perfumes-for-weddings":"Perfumes para bodas: cómo elegir para la celebración","/guides/best-affordable-fragrances-under-50":"","/guides/ysl-y-vs-ysl-libre":"","/guides/fragrance-finder-which-perfume-suits-me":"Qué perfume elegir: define tus preferencias antes de comprar","/guides/fragrance-families-explained":"Familias olfativas: aromas frescos, florales, amaderados y más","/guides/how-to-choose-a-perfume-gift":"Cómo elegir un perfume para regalar según los gustos de la persona","/guides/sauvage-vs-bleu-de-chanel":"","/guides/best-oud-fragrances-under-100":"Perfumes de oud por menos de 100 dólares: qué comprobar","/guides/best-creed-aventus-alternatives-under-50":"Alternativas a Creed Aventus por menos de 50 dólares: guía de 2026","/guides/why-perfume-smells-different-on-everyone":"Por qué puedes percibir un perfume de forma distinta","/guides/best-first-perfume-for-teenagers":"Primer perfume o colonia: opciones por presupuesto y ocasión","/guides/niche-vs-designer-fragrances":"Perfumes de nicho y de diseñador: diferencias y cómo comparar","/guides/are-tester-bottles-worth-it":"¿Merecen la pena los frascos tester? Diferencias con el perfume de venta al público (2026)","/guides/best-unisex-fragrances-2026":"Fragancias unisex: cómo elegir sin etiquetas de género","/guides/how-to-layer-fragrances":"Combinar perfumes: cómo probar sin reglas universales","/guides/best-perfume-for-gym-and-workout":"Perfume en el gimnasio: normas, contexto y preferencias","/guides/what-is-sillage-and-projection":"Estela y proyección: qué describen y cómo compararlas","/guides/best-perfume-for-first-date":"Perfume para una primera cita: cómo elegir según el contexto","/guides/how-to-make-cologne-project-longer":"Proyección y duración de una colonia: expectativas y límites","/guides/sauvage-edp-vs-sauvage-elixir":"","/guides/lattafa-khamrah-vs-qahwa":"Lattafa Khamrah y Qahwa: qué comparar entre las versiones","/guides/ysl-libre-vs-mon-paris":"","/guides/creed-aventus-vs-aventus-cologne":"Creed Aventus y Aventus Cologne: cómo distinguir las versiones","/guides/bleu-de-chanel-edp-vs-parfum":"","/guides/best-tom-ford-for-the-office":"Fragancias Tom Ford para el trabajo: qué comprobar antes de elegir","/guides/tom-ford-vs-creed":"Tom Ford frente a Creed: compara perfumes concretos, no marcas enteras","/guides/best-tom-ford-fragrances-under-50":"Tom Ford con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-tom-ford-authentic-how-to-verify":"Tom Ford: comprobaciones de autenticidad y sus límites","/guides/best-tom-ford-gift":"Perfumes Tom Ford para regalar: elige según la persona","/guides/best-versace-for-the-office":"Fragancias Versace para el trabajo: qué comprobar antes de elegir","/guides/versace-vs-dior":"Versace frente a Dior: compara perfumes concretos, no marcas enteras","/guides/best-versace-fragrances-under-50":"Versace con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-versace-authentic-how-to-verify":"Versace: comprobaciones de autenticidad y sus límites","/guides/best-versace-gift":"Perfumes Versace para regalar: elige según la persona","/guides/best-chanel-for-the-office":"Fragancias Chanel para el trabajo: qué comprobar antes de elegir","/guides/chanel-vs-dior":"Chanel frente a Dior: compara perfumes concretos, no marcas enteras","/guides/best-chanel-fragrances-under-50":"Chanel con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-chanel-authentic-how-to-verify":"Chanel: comprobaciones de autenticidad y sus límites","/guides/best-chanel-gift":"Perfumes Chanel para regalar: elige según la persona","/guides/best-dior-for-the-office":"Fragancias Dior para el trabajo: qué comprobar antes de elegir","/guides/dior-vs-chanel":"Dior frente a Chanel: compara perfumes concretos, no marcas enteras","/guides/best-dior-fragrances-under-50":"Dior con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-dior-authentic-how-to-verify":"Dior: comprobaciones de autenticidad y sus límites","/guides/best-dior-gift":"Perfumes Dior para regalar: elige según la persona","/guides/best-creed-for-the-office":"Fragancias Creed para el trabajo: qué comprobar antes de elegir","/guides/creed-vs-tom-ford":"Creed frente a Tom Ford: compara perfumes concretos, no marcas enteras","/guides/best-creed-fragrances-under-50":"Creed con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-creed-authentic-how-to-verify":"Creed: comprobaciones de autenticidad y sus límites","/guides/best-creed-gift":"Perfumes Creed para regalar: elige según la persona","/guides/best-yves-saint-laurent-for-the-office":"Fragancias Yves Saint Laurent para el trabajo: qué comprobar antes de elegir","/guides/yves-saint-laurent-vs-dior":"Yves Saint Laurent frente a Dior: compara perfumes concretos, no marcas enteras","/guides/best-yves-saint-laurent-fragrances-under-50":"Yves Saint Laurent con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-yves-saint-laurent-authentic-how-to-verify":"Yves Saint Laurent: comprobaciones de autenticidad y sus límites","/guides/best-yves-saint-laurent-gift":"Perfumes Yves Saint Laurent para regalar: elige según la persona","/guides/best-armaf-for-the-office":"Fragancias Armaf para el trabajo: qué comprobar antes de elegir","/guides/armaf-vs-creed":"Armaf frente a Creed: compara perfumes concretos, no marcas enteras","/guides/best-armaf-fragrances-under-50":"Armaf con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-armaf-authentic-how-to-verify":"¿Es Armaf original? Cómo verificar una botella auténtica (Guía 2026)","/guides/best-armaf-gift":"Perfumes Armaf para regalar: elige según la persona","/guides/best-calvin-klein-for-the-office":"Fragancias Calvin Klein para el trabajo: qué comprobar antes de elegir","/guides/calvin-klein-vs-hugo-boss":"Calvin Klein frente a Hugo Boss: compara perfumes concretos, no marcas enteras","/guides/best-calvin-klein-fragrances-under-50":"Calvin Klein con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-calvin-klein-authentic-how-to-verify":"¿Es original tu perfume Calvin Klein? Qué comprobar antes de usarlo","/guides/best-calvin-klein-gift":"Regalos de fragancias Calvin Klein: cómo elegir","/guides/best-hugo-boss-for-the-office":"Fragancias Hugo Boss para el trabajo: qué comprobar antes de elegir","/guides/hugo-boss-vs-calvin-klein":"Hugo Boss frente a Calvin Klein: compara perfumes concretos, no marcas enteras","/guides/best-hugo-boss-fragrances-under-50":"Hugo Boss con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-hugo-boss-authentic-how-to-verify":"Hugo Boss: comprobaciones de autenticidad y sus límites","/guides/best-hugo-boss-gift":"Perfumes Hugo Boss para regalar: elige según la persona","/guides/best-burberry-for-the-office":"Fragancias Burberry para el trabajo: qué comprobar antes de elegir","/guides/burberry-vs-giorgio-armani":"Burberry frente a Giorgio Armani: compara perfumes concretos, no marcas enteras","/guides/best-burberry-fragrances-under-50":"Burberry con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-burberry-authentic-how-to-verify":"Burberry: comprobaciones de autenticidad y sus límites","/guides/best-burberry-gift":"Perfumes Burberry para regalar: elige según la persona","/guides/best-gucci-for-the-office":"Fragancias Gucci para el trabajo: qué comprobar antes de elegir","/guides/gucci-vs-burberry":"Gucci frente a Burberry: compara perfumes concretos, no marcas enteras","/guides/best-gucci-fragrances-under-50":"Gucci con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-gucci-authentic-how-to-verify":"Gucci: comprobaciones de autenticidad y sus límites","/guides/best-gucci-gift":"Perfumes Gucci para regalar: elige según la persona","/guides/best-giorgio-armani-for-the-office":"Fragancias Giorgio Armani para el trabajo: qué comprobar antes de elegir","/guides/giorgio-armani-vs-burberry":"Giorgio Armani frente a Burberry: compara perfumes concretos, no marcas enteras","/guides/best-giorgio-armani-fragrances-under-50":"Giorgio Armani con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-giorgio-armani-authentic-how-to-verify":"Giorgio Armani: comprobaciones de autenticidad y sus límites","/guides/best-giorgio-armani-gift":"Perfumes Giorgio Armani para regalar: elige según la persona","/guides/best-paco-rabanne-for-the-office":"Fragancias Paco Rabanne para el trabajo: qué comprobar antes de elegir","/guides/paco-rabanne-vs-yves-saint-laurent":"Paco Rabanne frente a Yves Saint Laurent: compara perfumes concretos, no marcas enteras","/guides/best-paco-rabanne-fragrances-under-50":"Paco Rabanne con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-paco-rabanne-authentic-how-to-verify":"Paco Rabanne: comprobaciones de autenticidad y sus límites","/guides/best-paco-rabanne-gift":"Perfumes Paco Rabanne para regalar: elige según la persona","/guides/best-dolce-gabbana-for-the-office":"Fragancias Dolce & Gabbana para el trabajo: qué comprobar antes de elegir","/guides/dolce-gabbana-vs-versace":"Dolce & Gabbana frente a Versace: compara perfumes concretos, no marcas enteras","/guides/best-dolce-gabbana-fragrances-under-50":"Dolce & Gabbana con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-dolce-gabbana-authentic-how-to-verify":"Dolce & Gabbana: comprobaciones de autenticidad y sus límites","/guides/best-dolce-gabbana-gift":"Perfumes Dolce & Gabbana para regalar: elige según la persona","/guides/best-prada-for-the-office":"Fragancias Prada para el trabajo: qué comprobar antes de elegir","/guides/prada-vs-dior":"Prada frente a Dior: compara perfumes concretos, no marcas enteras","/guides/best-prada-fragrances-under-50":"Prada con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-prada-authentic-how-to-verify":"Prada: comprobaciones de autenticidad y sus límites","/guides/best-prada-gift":"Perfumes Prada para regalar: elige según la persona","/guides/best-bvlgari-for-the-office":"Fragancias Bvlgari para el trabajo: qué comprobar antes de elegir","/guides/bvlgari-vs-hugo-boss":"Bvlgari frente a Hugo Boss: compara perfumes concretos, no marcas enteras","/guides/best-bvlgari-fragrances-under-50":"Bvlgari con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-bvlgari-authentic-how-to-verify":"Bvlgari: comprobaciones de autenticidad y sus límites","/guides/best-bvlgari-gift":"Perfumes Bvlgari para regalar: elige según la persona","/guides/best-montblanc-for-the-office":"Fragancias Montblanc para el trabajo: qué comprobar antes de elegir","/guides/montblanc-vs-armaf":"Montblanc frente a Armaf: compara perfumes concretos, no marcas enteras","/guides/best-montblanc-fragrances-under-50":"Montblanc con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-montblanc-authentic-how-to-verify":"Montblanc: comprobaciones de autenticidad y sus límites","/guides/best-montblanc-gift":"Perfumes Montblanc para regalar: elige según la persona","/guides/best-afnan-for-the-office":"Fragancias Afnan para el trabajo: qué comprobar antes de elegir","/guides/afnan-vs-yves-saint-laurent":"Afnan frente a Yves Saint Laurent: compara perfumes concretos, no marcas enteras","/guides/best-afnan-fragrances-under-50":"Afnan con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-afnan-authentic-how-to-verify":"Afnan: comprobaciones de autenticidad y sus límites","/guides/best-afnan-gift":"Perfumes Afnan para regalar: elige según la persona","/guides/best-lattafa-for-the-office":"Fragancias Lattafa para el trabajo: qué comprobar antes de elegir","/guides/lattafa-vs-armaf":"Lattafa frente a Armaf: compara perfumes concretos, no marcas enteras","/guides/best-lattafa-fragrances-under-50":"Lattafa con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-lattafa-authentic-how-to-verify":"Lattafa: comprobaciones de autenticidad y sus límites","/guides/best-lattafa-gift":"Perfumes Lattafa para regalar: elige según la persona","/guides/best-mancera-for-the-office":"Fragancias Mancera para el trabajo: qué comprobar antes de elegir","/guides/mancera-vs-creed":"Mancera frente a Creed: compara perfumes concretos, no marcas enteras","/guides/best-mancera-fragrances-under-50":"Mancera con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-mancera-authentic-how-to-verify":"Mancera: comprobaciones de autenticidad y sus límites","/guides/best-mancera-gift":"Perfumes Mancera para regalar: elige según la persona","/guides/best-montale-for-the-office":"Fragancias Montale para el trabajo: qué comprobar antes de elegir","/guides/montale-vs-lattafa":"Montale frente a Lattafa: compara perfumes concretos, no marcas enteras","/guides/best-montale-fragrances-under-50":"Montale con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-montale-authentic-how-to-verify":"Montale: comprobaciones de autenticidad y sus límites","/guides/best-montale-gift":"Perfumes Montale para regalar: elige según la persona","/guides/best-givenchy-for-the-office":"Fragancias Givenchy para el trabajo: qué comprobar antes de elegir","/guides/givenchy-vs-dior":"Givenchy frente a Dior: compara perfumes concretos, no marcas enteras","/guides/best-givenchy-fragrances-under-50":"Givenchy con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-givenchy-authentic-how-to-verify":"Givenchy: comprobaciones de autenticidad y sus límites","/guides/best-givenchy-gift":"Perfumes Givenchy para regalar: elige según la persona","/guides/best-mfk-for-the-office":"Fragancias Maison Francis Kurkdjian para el trabajo: qué comprobar antes de elegir","/guides/mfk-vs-creed":"Maison Francis Kurkdjian frente a Creed: compara perfumes concretos, no marcas enteras","/guides/best-mfk-fragrances-under-50":"Maison Francis Kurkdjian con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-mfk-authentic-how-to-verify":"Maison Francis Kurkdjian: comprobaciones de autenticidad y sus límites","/guides/best-mfk-gift":"Perfumes Maison Francis Kurkdjian para regalar: elige según la persona","/guides/best-carolina-herrera-for-the-office":"Fragancias Carolina Herrera para el trabajo: qué comprobar antes de elegir","/guides/carolina-herrera-vs-yves-saint-laurent":"Carolina Herrera frente a Yves Saint Laurent: compara perfumes concretos, no marcas enteras","/guides/best-carolina-herrera-fragrances-under-50":"Carolina Herrera con un presupuesto de 50 dólares: compara la ficha exacta","/guides/is-carolina-herrera-authentic-how-to-verify":"Carolina Herrera: comprobaciones de autenticidad y sus límites","/guides/best-carolina-herrera-gift":"Perfumes Carolina Herrera para regalar: elige según la persona","/guides/best-fragrance-discounters-2026":"Dónde comprar perfumes con descuento: qué comprobar del vendedor","/guides/best-summer-perfumes-women-2026":"Perfumes de verano para mujer: frescura, textura y preferencias","/guides/how-to-buy-perfume-online-safely":"Cómo comprar perfume por internet: comprobaciones antes de pedir","/guides/choose-tea-perfume-without-dessert-sweetness":"Cómo elegir un perfume de té sin dulzor de postre","/guides/perfume-sample-smells-different-from-full-bottle-checklist":"Por qué tu muestra de perfume huele distinta al frasco","/guides/choose-skin-scent-without-expecting-unscented":"Elegir un perfume íntimo sin esperar un producto sin aroma","/guides/compare-milky-creamy-perfume-descriptions":"Perfumes lácteos o cremosos: cómo comparar descripciones antes de comprar","/guides/choose-discovery-set-for-your-preferences":"¿Ese estuche de descubrimiento encaja con tus gustos reales?","/guides/perfume-sample-budget-including-delivery":"Prepara un presupuesto de muestras de perfume que incluya el envío","/guides/turn-fragrance-wishlist-into-purchase-plan":"Convierte tu lista de deseos de perfumes en un plan de compra realista","/guides/audit-similar-perfumes-before-buying-another":"Revisa tus perfumes parecidos antes de comprar otro frasco","/guides/gourmand-perfume-when-you-dislike-sugary-vanilla":"Explora perfumes gourmand si no te gusta la vainilla azucarada","/guides/fragrance-buying-pause-without-more-sample-orders":"Planea una pausa de compras de perfumes sin sustituir frascos por muestras","/guides/travel-spray-or-full-bottle-real-use":"Formato de viaje o frasco: elige por uso real y no solo por precio","/guides/perfume-sample-journal-that-prevents-wrong-purchases":"Crea un diario de muestras que ayude a descartar el frasco equivocado","/guides/compare-conflicting-perfume-reviews":"Cómo comparar opiniones contradictorias sobre perfumes sin buscar un ganador","/guides/admire-perfume-without-wanting-to-wear-it":"Puedes admirar un perfume sin querer usarlo","/guides/revisit-classic-perfume-without-age-stereotypes":"Vuelve a probar un perfume clásico sin prejuicios de edad","/guides/does-new-perfume-flanker-add-to-collection":"¿Una nueva versión de perfume aporta algo a tu colección?","/guides/backup-perfume-bottle-without-urgency-pressure":"¿Necesitas un frasco de reserva o una pausa frente a la urgencia?","/guides/real-cost-of-several-inexpensive-perfumes":"El coste real de comprar varios perfumes económicos","/guides/useful-perfume-store-visit-without-pressure-to-buy":"Aprovecha una visita a perfumería sin sentir obligación de comprar","/guides/write-personal-scent-brief-before-recommendations":"Define tus preferencias antes de pedir recomendaciones de perfumes","/guides/rice-perfume-steamed-grain-or-sweet-pudding":"Perfume de arroz: ¿buscas grano al vapor o un postre dulce?","/guides/savory-perfume-without-smelling-like-dinner":"Perfumes de inspiración salada sin querer oler a una cena","/guides/tomato-leaf-perfume-garden-not-sauce":"Perfume de hoja de tomate: buscar un jardín y no una salsa","/guides/mint-perfume-leaf-cocktail-or-toothpaste":"Perfume de menta: ¿hoja fresca, bebida dulce o dentífrico?","/guides/fig-perfume-green-leaf-or-ripe-fruit":"Perfume de higo: ¿hojas verdes, fruto maduro o madera cremosa?","/guides/greenhouse-perfume-leaves-humidity-or-flowers":"Perfume de invernadero: ¿hojas, humedad o una sala de flores?","/guides/rain-perfume-wet-earth-pavement-or-air":"Perfume de lluvia: ¿tierra mojada, pavimento o aire fresco?","/guides/aquatic-perfume-freshwater-or-salty-sea":"Perfume acuático: ¿agua dulce, mar salado o ducha limpia?","/guides/coconut-perfume-water-flesh-or-sunscreen":"Perfume de coco: ¿agua, pulpa, postre tostado o protector solar?","/guides/iris-perfume-lipstick-powder-or-root":"Perfume de iris: ¿labial, polvo suave o impresión de raíz?","/guides/violet-perfume-petals-candy-or-green-leaf":"Perfume de violeta: ¿pétalos, caramelo, polvo u hojas verdes?","/guides/rose-perfume-green-stems-or-jammy-petals":"Perfume de rosa: ¿tallos verdes, pétalos frescos o impresión de mermelada?","/guides/orange-blossom-perfume-flower-cologne-or-soap":"Perfume de azahar: ¿flores, colonia cítrica o jabón?","/guides/lavender-perfume-herbal-barbershop-or-sweet":"Perfume de lavanda: ¿tallos herbales, barbería o dulzor suave?","/guides/vetiver-perfume-clean-citrus-or-earthy-roots":"Perfume de vetiver: ¿cítrico limpio, raíces secas o tierra ahumada?","/guides/patchouli-perfume-earthy-herbal-or-chocolate":"Perfume de pachulí: ¿tierra, madera suave o profundidad de chocolate?","/guides/sandalwood-perfume-creamy-dry-or-savory":"Perfume de sándalo: ¿madera cremosa, textura seca o sorpresa salada?","/guides/incense-perfume-resin-church-or-campfire":"Perfume de incienso: ¿resina, iglesia tranquila o humo de hoguera?","/guides/leather-perfume-soft-suede-or-smoky-jacket":"Perfume de cuero: ¿ante suave, accesorios pulidos o chaqueta ahumada?","/guides/coffee-perfume-roasted-beans-or-sweet-latte":"Perfume de café: ¿granos tostados, café negro o latte dulce?","/guides/compare-fragrance-formats-prices-policies":"Comparar concentraciones y precios de fragancias","/guides/bottle-size-tester-gift-set-buying-checklist":"Tamaños, testers y sets: lista antes de comprar","/guides/blind-buying-reviews-shipping-returns-checklist":"Comprar sin probar: reseñas, envíos y devoluciones"}});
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
    index = { byId: new Map(), bySlug: new Map() };
    for (const product of catalog) {
      const id = String(product.id);
      if (!index.byId.has(id)) index.byId.set(id, product);
      if (!index.bySlug.has(product.slug)) index.bySlug.set(product.slug, product);
    }
    catalogIndexes.set(catalog, index);
  }
  return index;
}

async function getCachedCatalog(env, request) {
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
  const match=path.match(/^\/(products|es\/productos|es\/products)\/([^/]+)\/?$/);
  if(!match)return null;
  if(!['GET','HEAD'].includes(request.method))return null;
  const catalog=await getCachedCatalog(env,request);
  if(!catalog)return publicPageError(request,503);
  // Numeric URLs are exact supplier IDs, not slugs or fuzzy name searches.
  // Resolve before locale/SSR dispatch so all supported route forms redirect once.
  if(/^\d+$/.test(match[2])) {
    const product=getCatalogIndexes(catalog).byId.get(match[2]);
    if(!product)return publicPageError(request,404);
    if(!/^[a-z0-9-]+$/.test(product.slug||'')||/^\d+$/.test(product.slug))return publicPageError(request,503);
    const prefix=match[1]==='products'?'/products/':'/es/productos/';
    return new Response(null,{status:301,headers:{Location:SITE_URL+prefix+product.slug+new URL(request.url).search,'Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
  }
  // Explicitly approved archive: only these two historical slugs, only when
  // the exact SKU is missing. Catalog failures still return 503 above.
  if(!getCatalogIndexes(catalog).byId.has(BAD_HOMME_ARCHIVE.id) &&
      [BAD_HOMME_ARCHIVE.slug,BAD_HOMME_ARCHIVE.alias].includes(match[2])) {
    const spanish=match[1]!=='products';
    const canonical=SITE_URL+(spanish?'/es/productos/':'/products/')+BAD_HOMME_ARCHIVE.slug;
    if(new URL(request.url).origin+path!==canonical) return new Response(null,{status:301,headers:{Location:canonical,'Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
    return unavailableBadHommePage(request,spanish);
  }
  if(catalog.some(p=>p.slug===match[2]))return null;
  let aliases;
  try {
    const asset=await env.ASSETS.fetch(new Request(new URL('/assets/product-url-aliases.json',request.url)));
    if(!asset.ok)return publicPageError(request,503);
    const data=await asset.json();
    if(data.version!==1||!data.aliases||typeof data.aliases!=='object')return publicPageError(request,503);
    aliases=data.aliases;
  }catch(_){return publicPageError(request,503);}
  const id=Object.hasOwn(aliases,match[2])?aliases[match[2]]:null;
  if(!id)return null;
  const product=getCatalogIndexes(catalog).byId.get(id);
  if(!product)return publicPageError(request,404);
  if(!/^[a-z0-9-]+$/.test(product.slug||''))return publicPageError(request,503);
  const prefix=match[1]==='products'?'/products/':'/es/productos/';
  return new Response(null,{status:301,headers:{Location:SITE_URL+prefix+product.slug,'Cache-Control':'no-store','CDN-Cache-Control':'no-store'}});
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
    .on('#ldDynamic', { element(el) { if(product?.id&&!image){el.remove();return;} if (jsonLd) el.setInnerContent(JSON.stringify(jsonLd), { html: true }); } })
    .on('#brandFaq', { element(el) {
      if (brandFaqs) el.setInnerContent('<h2>Frequently Asked Questions</h2>' + brandFaqs.map(([q,a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join(''), { html: true });
    } })
    .on('#productVideoSlot', { element(el) { if (productId) el.remove(); } })
    .on('script[src^="/assets/product-gallery.js"]', { element(el) { if (productId) el.remove(); } })
    .on('#pdImageWrap', { element(el) { if (productId) el.after(`<div id="productVideoSlot" data-product-id="${escapeHtml(productId)}" hidden></div>`, { html: true }); } })
    .on('script[src="/assets/app-v2.js"]', { element(el) { if (productId) el.before('<script src="/assets/product-gallery.js?v=price-free-1"></script>', { html: true }); } });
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
      ...(globalThis.ProductUnitValue.property(product,retailPrice(product.price))?{additionalProperty:[globalThis.ProductUnitValue.property(product,retailPrice(product.price))]}:{}),
      "image": image ? [image] : [],
      "description": productDescription(product),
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
    const rawTitle = hub.metaTitle || `Discount ${hub.name} Perfume & Cologne — Authentic Outlet Prices | PerfumeRegistry`;
    const rawDescription = hub.metaDescription || `Shop authentic ${hub.name} fragrances at discount outlet prices. ${hub.tagline}. Free shipping on orders of $50 or more at PerfumeRegistry.`;
    const {title,description}=SEO_PRESENTATION.metadata(rawTitle,rawDescription);
    const jsonLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL + "/" },
      { "@type": "ListItem", "position": 2, "name": "Shop", "item": `${SITE_URL}/shop` },
      { "@type": "ListItem", "position": 3, "name": hub.name, "item": canonical }
    ]};

    const assetResp = await env.ASSETS.fetch(request);
    if (!assetResp.ok) return assetResp;

    const brandFaqs = BRAND_FAQS[hubSlug];
    const schema = brandFaqs ? {'@context': 'https://schema.org', '@graph': [jsonLd, {'@type':'FAQPage', mainEntity: brandFaqs.map(([q,a]) => ({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}]} : jsonLd;
    const catalog=await getCachedCatalog(env,request);
    if(!catalog)return publicPageError(request,503);
    const items=catalog.filter(p=>(hub.matchers||[hub.name]).some(m=>String(p.brand||'').toLowerCase()===m.toLowerCase()));
    if(schema['@graph'])schema['@graph'].push({'@type':'CollectionPage',url:canonical,name:hub.heading || hub.name,inLanguage:'en',mainEntity:{'@type':'ItemList',numberOfItems:items.length,itemListElement:items.map((p,i)=>({'@type':'ListItem',position:i+1,name:formatProductName(p.brand,p.name),url:SITE_URL+'/products/'+p.slug}))}});
    const links=items.map((p,i)=>'<li><a href="/products/'+escapeHtml(p.slug)+'" style="display:block;text-decoration:none;color:inherit;border:1px solid #dedbd5;padding:12px;border-radius:8px">'+(p.image&&!/noimage|placeholder/i.test(p.image)?'<img src="'+escapeHtml(p.image)+'" alt="'+escapeHtml(formatProductName(p.brand,p.name))+'" width="180" height="180" loading="'+(i<4?'eager':'lazy')+'" style="width:100%;height:150px;object-fit:contain">':'<span>Product photo unavailable</span>')+'<span style="display:block">'+escapeHtml(formatProductName(p.brand,p.name))+'</span><strong>$'+retailPrice(p.price).toFixed(2)+'</strong></a></li>').join('');
    const intro='Compare '+hub.name+' fragrances by exact edition, concentration, size and packaging. Select a listing to check its current price and condition.';
    const shopping=SEO_PRESENTATION.breadcrumbNav(jsonLd)+'<section class="catalog-discovery"><p>'+escapeHtml(intro)+'</p><ul class="catalog-discovery__products" data-brand-shopping-grid style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;list-style:none;padding:0">'+links+'</ul></section>'+SEO_PRESENTATION.brandIndex(hub,items)+'<div class="brand-editorial" data-brand-long-copy>'+(hub.introHtml||'')+'</div><p><a href="/es/marca/'+escapeHtml(hubSlug)+'" lang="es" hreflang="es">Leer en español</a> · <a href="/catalog/page/1">Browse the complete catalog</a></p>';
    const transformed = activateEnglishView(buildCombinedInjector({ id: '' }, { title, description, image: '', canonical, jsonLd: schema, brandFaqs }).transform(assetResp), 'brand', {heading:hub.heading || hub.name+' Fragrances',hero:shopping});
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
    const transformed = activateEnglishView(buildCombinedInjector({ id: '' }, { title: seo.title, description: seo.desc, image: '', canonical, jsonLd }).transform(assetResp), 'shop', {heading:seo.heading || seo.title.split(' |')[0],links:SEO_PRESENTATION.breadcrumbNav(jsonLd)+links,advice:CATEGORY_ADVICE[parts[1]],advicePath:'/shop/'+parts[1]});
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
      .on('#pdImage', {element(el) {if(product.image&&!/noimage|placeholder|\/assets\/logo/i.test(product.image))el.setAttribute('src',product.image);else{el.replace('<p id="pdImage">Product photo unavailable</p>',{html:true});return;}el.setAttribute('alt',SEO_PRESENTATION.imageAlt(product));}})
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
  return new Response(request.method==='HEAD'?null:'<!doctype html><html lang="en"><head><meta name="robots" content="noindex,follow"><title>'+(missing?'Page Not Found':'Temporarily Unavailable')+'</title></head><body><main><h1>'+(missing?'Page Not Found':'Temporarily Unavailable')+'</h1><p><a href="/">Back to Home</a></p></main></body></html>', {status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, follow','Content-Language':'en','CDN-Cache-Control':'no-store',...(status===503?{'Retry-After':'60'}:{})}});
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
      meta.on('head',{element(el){el.append('<link rel="alternate" type="application/rss+xml" title="Perfume Registry buying guides" href="https://www.perfumeregistry.com/guides-feed.xml"><link rel="alternate" type="application/rss+xml" hreflang="es" title="Guías de compra" href="https://www.perfumeregistry.com/guides-es-feed.xml">',{html:true});}});
      const manifest=await env.ASSETS.fetch(new Request(new URL('/assets/guide-manifest.json',url)));
      if(!manifest.ok)return publicPageError(request,503);
      const data=await manifest.json();if(!Array.isArray(data.slugs))return publicPageError(request,503);
      links=data.slugs.filter(slug=>!(data.withdrawnSlugs||[]).includes(slug)).map(slug=>'<a href="/guides/'+escapeHtml(slug)+'">'+escapeHtml(slug.replace(/-/g,' '))+'</a>').join(' · ');
      links='<section data-distribution-assets><h2>Data and publishing tools</h2><p><a href="/fragrance-price-index">Fragrance Outlet Price Index</a> · <a href="/es/indice-precios-perfumes" lang="es">Índice de precios</a> · <a href="/guides-feed.xml" type="application/rss+xml">Buying-guide RSS feed (English)</a> · <a href="/guides-es-feed.xml" type="application/rss+xml" lang="es">RSS de guías en español</a></p><h3>Embed the 60-second Fragrance Finder</h3><p>Five existing quiz questions, read-only catalog suggestions, no email or account. Copy this iframe; keep source attribution visible.</p><label for="quizEmbedCode">Copy embed HTML</label><textarea id="quizEmbedCode" readonly rows="4" style="width:100%">&lt;iframe src="https://www.perfumeregistry.com/embed/scent-quiz" title="Perfume Registry Fragrance Finder" width="100%" height="720" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"&gt;&lt;/iframe&gt;</textarea><p><a href="/embed/scent-quiz">Preview the widget</a></p><p>The RSS publishes excerpts and canonical links, not automatic syndication credentials or permission to republish third-party content.</p></section>'+links;
    }
    if(page[0]==='shop'){
      const catalog=await getCachedCatalog(env,request);if(!catalog)return publicPageError(request,503);
      links='<div class="catalog-discovery__header"><div><h2>Explore the catalog</h2><p>Browse the complete collection or explore a fragrance below.</p></div><a class="catalog-discovery__browse" href="/catalog/page/1">Browse the complete catalog <span aria-hidden="true">→</span></a></div><ul class="catalog-discovery__products">'+catalog.slice(0,12).map(p=>'<li><a href="/products/'+escapeHtml(p.slug)+'">'+escapeHtml(formatProductName(p.brand,p.name))+'</a></li>').join('')+'</ul>';
    }
    response=activateEnglishView(meta.transform(shell),page[0],{links});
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
  return new Response(request.method==='HEAD'?null:html.replace('<script>','<script>window.__MEDIA_ADMIN_SESSION=true;'),{headers:adminHeaders});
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
  let token;
  try {
    const response=await send(new Request('https://oauth2.googleapis.com/token',{method:'POST',redirect:'manual',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.YOUTUBE_CLIENT_ID,client_secret:env.YOUTUBE_CLIENT_SECRET,refresh_token:env.YOUTUBE_REFRESH_TOKEN,grant_type:'refresh_token'})}));
    const data=await response.json();
    if(!response.ok||!data.access_token)return {status:502,error:'YouTube authorization failed. Check OAuth credentials and youtube.upload scope. Queue unchanged.'};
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
      return {status:502,error:`YouTube rejected the upload (HTTP ${response.status}). Queue retained. Check channel/quota before retrying.`};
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
      const queue=JSON.parse(await env.VIDEOS.get('short_queue')||'[]');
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
            if(!result.receipt)return json({ok:false,error:result.error},result.status);
            receipt=result.receipt;
          }
          const latest=JSON.parse(await env.VIDEOS.get('short_queue')||'[]');
          await env.VIDEOS.put('short_queue',JSON.stringify(latest.filter(item=>item!==id)));
          return json({ok:true,videoId:id,...receipt});
        }finally{shortPublishLocks.delete(id);}
      }
      return json({ok:false,error:'No price-free clips in queue. Render and queue Shorts first; attaching a product video is a separate action.'});
}

// Disabled by default: absent binding/flag adds no KV request or network dependency.
async function withPdpCatalogChoices(request,response,env){
 const path=new URL(request.url).pathname,match=path.match(/^\/(?:products|es\/productos)\/([a-z0-9-]+)$/);
 if(!match||response.status!==200||request.method!=='GET')return response;
 try{const catalog=await getCachedCatalog(env,request),p=catalog&&getCatalogIndexes(catalog).bySlug.get(match[1]);if(!p)return response;
 const html=globalThis.PdpComparison.render(p,catalog,{spanish:path.startsWith('/es/'),price:p=>retailPrice(p.price),facts:globalThis.ProductUnitValue.facts});
 return new HTMLRewriter().on('#pdCatalogChoices',{element(el){el.remove();}}).on('#pdAvailability',{element(el){el.after(html,{html:true});}}).transform(response);
 }catch(_){return response;}
}

async function withStorefrontUI(request,response,env){
 const url=new URL(request.url),path=url.pathname,es=path.startsWith('/es'),shop=/^\/(?:shop|es\/tienda)(?:\/|$)/.test(path),brand=path.match(/^\/(?:brand|es\/marca)\/([a-z0-9-]+)$/),product=path.match(/^\/(?:products|es\/productos)\/([a-z0-9-]+)$/),home=['/','/es'].includes(path);
 if(request.method!=='GET'||response.status!==200||!(home||shop||brand||product))return response;
 const catalog=await getCachedCatalog(env,request);if(!catalog)return response;
 const ui=globalThis.StorefrontUI,escape=ui.esc,price=p=>retailPrice(p.price);let rw=new HTMLRewriter();
 rw.on('a[href*="#noteFilterPills"]',{element(el){el.remove();}});
 if(home&&es)rw.on('main',{element(el){el.append('<nav id="siteBrandDirectory" data-storefront-brands class="wrap"><h2>Comprar por marca</h2>'+ui.brandLinks(catalog,BRAND_HUBS,true,999)+'</nav>',{html:true});}});
 if(home){const html=ui.brandLinks(catalog,BRAND_HUBS,es);rw.on('#brandPills',{element(el){el.setInnerContent(html,{html:true});}}).on('#brandSsrPills',{element(el){el.setInnerContent(html,{html:true});}});}
 if(shop||brand){const aliases={'mont-blanc':'montblanc','dolce-and-gabbana':'dolce-gabbana','mfk':'maison-francis-kurkdjian'},hub=brand&&BRAND_HUBS[aliases[brand[1]]||brand[1]],category={'mens-cologne':'mens','womens-perfume':'womens','unisex-fragrances':'unisex','gift-sets':'gift-sets','colonias-para-hombre':'mens','perfumes-para-mujer':'womens','fragancias-unisex':'unisex','sets-de-regalo':'gift-sets'}[path.split('/').at(-1)]||'';
 const source=hub?catalog.filter(p=>(hub.matchers||[hub.name]).some(n=>n.toLowerCase()===String(p.brand).toLowerCase())):catalog,state={category,sort:'featured'},items=ui.filter(source,state),view=brand?'brand':'shop';
 rw.on('#'+view+'Grid',{element(el){el.setInnerContent(ui.cards(items.slice(0,24),es,price,globalThis.ProductUnitValue.facts),{html:true});}}).on(brand?'#view-brand .filters':'#shopFilters',{element(el){el.setInnerContent(ui.filters(source,state,es,view),{html:true});}}).on('#'+(brand?'brandResultCount':'resultCount'),{element(el){el.setInnerContent(items.length+' '+(es?'resultados':'results'));}}).on('#'+(brand?'brandLoadMoreWrap':'loadMoreWrap'),{element(el){if(items.length<=24)el.setAttribute('style','display:none');}});
 }
 if(product){const p=getCatalogIndexes(catalog).bySlug.get(product[1]);if(p){const related=globalThis.PdpComparison.select(p,catalog).related;rw.on('#relatedScroll',{element(el){el.setInnerContent(ui.cards(related,es,price,globalThis.ProductUnitValue.facts),{html:true});}});}}
 return rw.transform(response);
}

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
  .transform(response);
}

async function withConfirmedProductVideo(request,response,env){
 response=await withPdpDelivery(request,await withStorefrontUI(request,response,env),env);
 response=await withPdpCatalogChoices(request,response,env);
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
      return Response.redirect(url.toString(), 301);
    }
    const urlAtEntry = url;
    const path = urlAtEntry.pathname;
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
    if(linkAsset)return linkAsset;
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
      if(!manifest.slugs.includes(guideMatch[1]))return new Response('Guide not found',{status:404,headers:{'X-Robots-Tag':'noindex'}});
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
    return new Response(fallback.body, { status: fallback.status, statusText: fallback.statusText, headers: fh });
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
  if(!hub||hub.count<12||!/^[-a-z0-9]+$/.test(hub.key))return error(404);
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
 function unitLabel(p,displayPrice,es=false,facts){const value=typeof facts==='function'?facts(p,displayPrice):null;return value?'<p class="card-unit-value" data-no-translation>USD '+value.perOunce.toFixed(2)+' / '+(es?'oz indicada':'listed oz')+'</p>':'';}
 function cards(items,es=false,price=p=>Number(p.price),facts){return items.map(p=>{const displayPrice=price(p);return '<article class="p-card" data-id="'+esc(p.id)+'" data-slug="'+esc(p.slug)+'"><a href="'+(es?'/es/productos/':'/products/')+esc(p.slug)+'"><div class="thumb">'+(p.image&&!/noimage|placeholder/i.test(p.image)?'<img src="'+esc(p.image)+'" alt="'+esc(p.name)+'" width="240" height="240" loading="lazy">':'<span>'+(es?'Foto no disponible':'Product photo unavailable')+'</span>')+'</div><div class="body"><div class="pbrand">'+esc(p.brand)+'</div><h4>'+esc(p.name)+'</h4><p class="psize">'+esc(p.type||'')+' · '+esc(p.size||'')+'</p><strong class="price">USD '+displayPrice.toFixed(2)+'</strong>'+unitLabel(p,displayPrice,es,facts)+'</div></a><div class="card-actions"><button type="button" class="add-mini" data-id="'+esc(p.id)+'" aria-label="'+esc((es?'Añadir a la bolsa: ':'Add to bag: ')+p.name)+'">'+(es?'Añadir':'Add')+'</button></div></article>';}).join('');}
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
 function brandLinks(catalog,hubs,es=false,limit=16){const counts=new Map();for(const p of catalog.filter(valid))counts.set(p.brand,(counts.get(p.brand)||0)+1);const aliases={'mfk':'maison-francis-kurkdjian','mont-blanc':'montblanc','dolce-and-gabbana':'dolce-gabbana'};const links=Object.entries(hubs).filter(([slug])=>!aliases[slug]).map(([slug,h])=>({slug,name:h.name,count:[...counts].filter(([brand])=>(h.matchers||[h.name]).some(n=>n.toLowerCase()===brand.toLowerCase())).reduce((n,[,count])=>n+count,0)})).filter(h=>h.count).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name)).slice(0,limit);return links.map(h=>'<a class="brand-pill" data-no-translation href="'+(es?'/es/marca/':'/brand/')+esc(h.slug)+'">'+esc(h.name)+' <span>('+h.count+')</span></a>').join('')+(limit===16?'<a class="brand-pill" href="#siteBrandDirectory">'+(es?'Ver todas las marcas':'View All Brands')+'</a>':'');}
 function install(w){if(w.__storefrontUI)return;w.__storefrontUI=true;let relatedCache=null;const doc=w.document,es=()=>doc.documentElement.lang==='es';
  const originalCard=w.productCard;if(typeof originalCard==='function')w.productCard=function(p){const html=originalCard.apply(this,arguments),unit=unitLabel(p,Number(p?.price),es(),w.ProductUnitValue?.facts);return unit?html.replace('<div class="prow"',unit+'<div class="prow"'):html;};
  function base(brand){return brand?w.state.all.filter(p=>w.productBelongsToBrand(p,w.state.brand.slug)):w.state.all;}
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
  function arrange(){doc.querySelectorAll('a[href*="#noteFilterPills"]').forEach(n=>n.closest('li')?.remove()||n.remove());for(const id of ['noteFilterPills','brandNoteFilterPills'])doc.getElementById(id)?.closest('.filter-block')?.remove();for(const view of ['shop','brand']){const section=doc.getElementById('view-'+view),wrap=section?.querySelector('.wrap');if(!wrap)continue;for(const n of section.querySelectorAll('#'+view+'Faq,[data-brand-long-copy],.brand-editorial,[data-buying-advice]'))wrap.appendChild(n);}
   const product=doc.querySelector('#view-product > .wrap'),related=doc.getElementById('pdRelatedSection'),faq=doc.getElementById('pdFaqAccordion');if(product&&related&&faq)product.insertBefore(faq,related);
  }
  w.populateShopFilters=()=>setup(false);
  for(const name of ['renderShop','renderBrandHub','renderBrandGrid','renderProductDetail','renderHome']){const prior=w[name];if(typeof prior!=='function')continue;w[name]=function(){const result=prior.apply(this,arguments);arrange();if(name==='renderBrandHub')setup(true);if(name==='renderHome'){const pills=doc.getElementById('brandPills');if(pills&&w.catalogLoaded&&w.state.all.length)pills.innerHTML=brandLinks(w.state.all,w.BRAND_HUBS||{},es());}if(name==='renderProductDetail'){const p=w.state.bySlug[arguments[0]]||w.state.byId[arguments[0]],rail=doc.getElementById('relatedScroll');if(p&&rail&&!(relatedCache?.rail===rail&&relatedCache?.sku===p.id&&relatedCache?.catalog===w.state.all&&relatedCache?.es===es())){const related=w.PdpComparison?.select(p,w.state.all).related||[];rail.innerHTML=related.map(x=>w.productCard(x)).join('');w.wireCardEvents?.(rail);relatedCache={rail,sku:p.id,catalog:w.state.all,es:es()};}}return result;};}
  arrange();
 }
 return {esc,valid,concentration,format,unitLabel,noteKey,verifiedNotes,noteOptions,filter,cards,filters,brandLinks,install};
});
// generated-storefront-ui:end
