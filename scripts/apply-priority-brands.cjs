'use strict';
// Owner-selected expansion only. Facts come from products.json; policy wording is owner verified.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),root=path.resolve(__dirname,'..');
const definitions=require('./data/priority-brand-pages.json');
const key=s=>String(s||'').normalize('NFKC').replace(/[’‘]/g,"'").trim().toLowerCase();
const expansion=require("./data/brand-expansion49.json").filter(d=>d.status==="create");
const nextExpansion=require('./data/brand-expansion18.json');
const wave4=require('./data/brand-wave4.json');
const wave5=require('./data/brand-wave5.json');
function entries(catalog,selected=definitions){
 const slugs=new Set(),identities=new Set();for(const d of selected){if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.slug)||slugs.has(d.slug)||identities.has(key(d.catalogBrand)))throw Error('Duplicate or invalid brand identity: '+d.slug);slugs.add(d.slug);identities.add(key(d.catalogBrand));}
 const hubs={},faqs={},dictionary={};const pair=(en,es)=>(dictionary[en]=es,en);
 for(const {slug,name,catalogBrand}of selected){
  const items=catalog.filter(p=>key(p.brand)===key(catalogBrand));if(!items.length)throw Error('Missing verified catalog brand '+slug);
  const sizes=[...new Set(items.map(p=>p.size).filter(Boolean))].sort().slice(0,8),formats=[...new Set(items.map(p=>p.type).filter(Boolean))].sort().slice(0,3),spanishType=require('../assets/spanish-product-title.js').type;
  const context=pair('The '+name+' catalog contains '+items.length+' listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.','El catálogo '+name+' contiene '+items.length+' fichas, incluidas variantes de tamaño y embalaje. Es una captura del catálogo, no un recuento de fragancias únicas ni de unidades en almacén.');
  hubs[slug]={name,matchers:[...new Set([catalogBrand.toLowerCase(),catalogBrand.replace(/'/g,'’').toLowerCase()])],priorityRollout:true,spanishPath:'/es/brand/'+slug,color:'#293b35',heading:pair(name+' Fragrances', 'Fragancias '+name),tagline:pair('Compare '+name+' catalog sizes and formats','Compara tamaños y presentaciones '+name),metaTitle:name+' Fragrances | Sizes & Formats',metaDescription:'Compare '+name+' listings by labeled size, format and packaging. Check each product for current price and catalog availability.',catalogContext:context,catalogContextEs:dictionary[context],introHtml:'<p>'+context+'</p>'};
  faqs[slug]=[
   [pair('Which '+name+' sizes appear in this catalog?','¿Qué tamaños '+name+' aparecen en este catálogo?'),pair(name+' listed sizes include '+sizes.join(', ')+'. These are supplied catalog labels; check the exact product and packaging before choosing.','Los tamaños indicados de '+name+' incluyen '+sizes.join(', ')+'. Son etiquetas del catálogo; comprueba el producto y el embalaje exactos antes de elegir.')],
   [pair('Which '+name+' formats can I compare here?','¿Qué presentaciones '+name+' puedo comparar aquí?'),pair('Examples of supplied '+name+' format labels are: '+formats.join('; ')+'. Sizes and formats identify different listings; consult the linked product details.','Ejemplos de presentaciones indicadas de '+name+': '+formats.map(spanishType).join('; ')+'. Tamaños y presentaciones identifican fichas distintas; consulta los detalles del producto enlazado.')],
   [pair('Where do I check '+name+' price and availability?','¿Dónde consulto el precio y la disponibilidad de '+name+'?'),pair('Check the exact '+name+' product page for its current USD price and catalog-qualified availability. A price per listed ounce is shown only where the supplied format and size support that calculation; it excludes shipping and applicable tax.','Consulta la ficha exacta '+name+' para ver el precio actual en USD y la disponibilidad según el catálogo. El precio por onza indicada solo se muestra cuando tamaño y presentación permiten calcularlo; no incluye envío ni impuestos aplicables.')],
   [pair('What authenticity, shipping and return policies apply to '+name+' orders?','¿Qué políticas de autenticidad, envío y devolución se aplican a pedidos '+name+'?'),pair('PerfumeRegistry offers its 100% authenticity guarantee for '+name+' purchases. US shipping is free on orders of $50 or more and $7.95 below $50. Unopened items in original condition may be returned within 30 days of delivery; the customer pays return postage.','PerfumeRegistry ofrece su garantía de autenticidad del 100% para compras '+name+'. El envío en EE. UU. es gratis desde $50 y cuesta $7.95 por debajo de $50. Los artículos sin abrir y en su condición original pueden devolverse dentro de los 30 días desde la entrega; el cliente paga el envío de devolución.')]
  ];
 }
 return {hubs,faqs,dictionary};
}
// Reconstruct repeated text templates synchronously; keep every runtime config value
// identical while avoiding 25 copies of policy paragraphs in PDP startup config.
// Reversible repeated-phrase encoding of JSON data only; never evaluate generated code.
// Runtime objects remain identical, including all original non-guide properties.
function packedText(value){
 let text=JSON.stringify(value);const dict=[];
 if(text.includes('~'))return JSON.stringify(value);
 for(let i=0;i<160;i++){
  const counts=new Map(),words=[...text.matchAll(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9' .,:;/-]{3,}/g)];
  for(const match of words){const parts=match[0].split(' ');for(let start=0;start<parts.length;start++)for(let n=1;n<=8&&start+n<=parts.length;n++){const phrase=parts.slice(start,start+n).join(' ');if(phrase.length>=5)counts.set(phrase,(counts.get(phrase)||0)+1);}}
  const token='~'+i+'~';let best='',score=0;
  for(const [phrase,count]of counts){const gain=(count-1)*phrase.length-count*token.length-5;if(gain>score){best=phrase;score=gain;}}
  if(score<=0)break;dict.push(best);text=text.split(best).join(token);
 }
 const encoded='(function(){let s='+JSON.stringify(text)+',d='+JSON.stringify(dict)+';for(let i=d.length-1;i>=0;i--)s=s.split("~"+i+"~").join(d[i]);return JSON.parse(s);})()';
 return Buffer.byteLength(encoded)<Buffer.byteLength(JSON.stringify(value))?encoded:JSON.stringify(value);
}
function compactBlock(hubs,faqs,catalog,selected=definitions){
 const rows=selected.map(d=>{const items=catalog.filter(p=>key(p.brand)===key(d.catalogBrand));return {slug:d.slug,name:d.name,count:String(items.length),sizes:[...new Set(items.map(p=>p.size).filter(Boolean))].sort().slice(0,8).join(', '),formats:[...new Set(items.map(p=>p.type).filter(Boolean))].sort().slice(0,3).join('; '),matchers:hubs[d.slug].matchers};});
 const first=rows[0],template=JSON.parse(JSON.stringify({hub:hubs[first.slug],faq:faqs[first.slug]})),tokens=['sizes','formats','name','slug','count'];
 function encode(x){if(typeof x==='string'){for(const k of tokens)x=x.split(first[k]).join('{'+k+'}');return x;}if(Array.isArray(x))return x.map(encode);if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,encode(v)]));return x;}
 const columns=Object.keys(first),pool=[],intern=x=>{const text=JSON.stringify(x);let i=pool.indexOf(text);if(i<0){i=pool.length;pool.push(text);}return i;},packed=rows.map(row=>columns.map(k=>intern(row[k])));
 return '(function(){const template='+packedText(encode(template))+',columns='+JSON.stringify(columns)+',pool='+packedText(pool.map(x=>JSON.parse(x)))+',packed='+JSON.stringify(packed)+';const rows=packed.map(a=>Object.fromEntries(columns.map((k,i)=>[k,pool[a[i]]])));function fill(x,row){if(typeof x==="string")return x.replace(/\\{(sizes|formats|name|slug|count)\\}/g,(_,k)=>row[k]);if(Array.isArray(x))return x.map(v=>fill(v,row));if(x&&typeof x==="object")return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,fill(v,row)]));return x;}for(const row of rows){const x=fill(template,row);x.hub.matchers=row.matchers;window.BRAND_HUBS[row.slug]=x.hub;window.BRAND_FAQS[row.slug]=x.faq;}})();';
}
function heritageBlock(){return '\n(function(){const rows='+JSON.stringify(expansion.map(d=>[d.slug,d.name,d.heritage]))+';for(const [slug,name,fact]of rows){window.BRAND_HUBS[slug].expansion49=true;window.BRAND_FAQS[slug].push(["What is the heritage of "+name+"?",fact]);}})();';}
function apply(){
 const selected=[...definitions,...expansion,...nextExpansion,...wave4,...wave5];
 const {hubs,faqs,dictionary}=entries(JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8')),selected),config=require('./lib/catalog-build-config.cjs').configPath(root);let source=fs.readFileSync(config,'utf8').replace(/\n\/\/ priority-brand-pages:start[\s\S]*?\/\/ priority-brand-pages:end\n?/g,'');
 // Remove formatting whitespace from the legacy literal registries only. The
 // independent baseline digest tests pin every hub/FAQ value across this rewrite.
 const ast=require('acorn').parse(source,{ecmaVersion:'latest'}),edits=[];
 for(const st of ast.body){const e=st.expression;if(e?.type==='AssignmentExpression'&&e.left.type==='MemberExpression'&&e.left.object.name==='window'&&['BRAND_HUBS','BRAND_FAQS'].includes(e.left.property.name)&&e.right.type==='ObjectExpression'){const a=e.right;edits.push({start:a.start,end:a.end,text:JSON.stringify(vm.runInNewContext('('+source.slice(a.start,a.end)+')'))});}}
 for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 const baseline={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(source,baseline);for(const d of selected)for(const [slug,h]of Object.entries(baseline.window.BRAND_HUBS)){if(slug===d.slug||key(h.name)===key(d.name)||(h.matchers||[]).some(m=>key(m)===key(d.catalogBrand)))throw Error('Refusing existing brand overwrite: '+d.slug+' matches '+slug);}
 source+='\n// priority-brand-pages:start\n'+compactBlock(hubs,faqs,JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8')),selected)+heritageBlock()+'\n'+JSON.stringify([...nextExpansion,...wave4,...wave5].map(d=>d.slug))+'.forEach(s=>{window.BRAND_HUBS[s].catalogExpansion18=true;});'+'\n// priority-brand-pages:end\n';fs.writeFileSync(config,source);
 const file=path.join(root,'assets/spanish-ui-overrides.json'),dict=JSON.parse(fs.readFileSync(file,'utf8'));Object.assign(dict,dictionary);for(const d of expansion){dict['What is the heritage of '+d.name+'?']='¿Cuál es el origen de '+d.name+'?';dict[d.heritage]=d.heritageEs;}fs.writeFileSync(file,JSON.stringify(dict,null,2)+'\n');
 const routeFile=path.join(__dirname,'spanish-route-map.json'),routes=JSON.parse(fs.readFileSync(routeFile,'utf8'));for(const d of selected){const en='/brand/'+d.slug,es='/es/brand/'+d.slug;if(routes[en]&&routes[en]!==es)throw Error('Conflicting brand route: '+en);routes[en]=es;}fs.writeFileSync(routeFile,JSON.stringify(routes,null,2)+'\n');require('./generate-spanish-routes.js');
 console.log('Priority brand pages: '+definitions.length+' preserved + '+expansion.length+' preserved expansion + '+nextExpansion.length+' preserved Wave 3 + '+wave4.length+' preserved Wave 4 + '+wave5.length+' Wave 5 additions; prior empty-brand deferrals retained.');
}
// Consumer API follows the current catalog-driven FAQ contract; the historical
// compact hub generator above is retained so all hub values stay byte-equivalent.
function currentEntries(catalog,selected=definitions){const result=entries(catalog,selected),data=require('./lib/brand-paa.cjs').generate(result.hubs,catalog);result.faqs=data.en;for(const slug of Object.keys(data.en))for(let i=0;i<data.en[slug].length;i++)for(let j=0;j<2;j++)result.dictionary[data.en[slug][i][j]]=data.es[slug][i][j];return result;}
module.exports={definitions,expansion,nextExpansion,wave4,wave5,key,entries:currentEntries,packedText,apply};if(require.main===module)apply();
