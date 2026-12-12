'use strict';
// Owner-requested eight-brand upgrade, not a catalog-wide thin-page generator.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
require('./lib/catalog-build-config.cjs').initialize(root);
const file=require('./lib/catalog-build-config.cjs').configPath(root),start='// cycle18-brand-discovery:start',end='// cycle18-brand-discovery:end';
let source=fs.readFileSync(file,'utf8').replace(/\n\/\/ cycle18-brand-discovery:start[\s\S]*?\/\/ cycle18-brand-discovery:end\n?/,'');
const c={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(source,c);
const dictFile=path.join(root,'assets/spanish-ui-overrides.json'),dict=JSON.parse(fs.readFileSync(dictFile)),hubs={},faqs={};
const pair=(en,es)=>{dict[en]=es;return en;};
for(const entry of require('./data/cycle18-brands.json')){
 const {slug,name,catalogBrand,context,question,answer}=entry;
 let hub=c.window.BRAND_HUBS[slug];
 if(!hub){hub={name,matchers:[catalogBrand.toLowerCase()],color:'#293b35',tagline:pair('Compare '+name+' editions and bottle sizes','Compara versiones y tamaños '+name),heading:pair(name+' Perfume & Cologne','Perfumes y colonias '+name),metaTitle:pair(name+' Fragrances: Current Catalog | PerfumeRegistry','Fragancias '+name+': catálogo actual | PerfumeRegistry'),metaDescription:pair('Compare current '+name+' fragrances by exact format, bottle size and packaging. Check the listing price before choosing.','Compara fragancias '+name+' por formato, tamaño y embalaje. Consulta el precio de la ficha antes de elegir.'),introHtml:'<p>'+pair(context[0],context[1])+'</p><p><a href="/guides/perfume-vs-cologne">'+pair('Compare fragrance concentration labels','Compara etiquetas de concentración')+'</a> · <a href="/shipping-and-returns">'+pair('Shipping and returns','Envíos y devoluciones')+'</a></p>'};}
 hubs[slug]={...hub,catalogContext:pair(context[0],context[1]),catalogContextEs:context[1]};
 const existing=c.window.BRAND_FAQS[slug];
 const extra=existing?existing.slice(1):[
 [pair('Which '+name+' bottle size is included?','¿Qué tamaño '+name+' incluye la ficha?'),pair('Use the size and format of the exact '+name+' listing, not a similar bottle photograph.','Consulta tamaño y formato de la ficha '+name+' exacta, no una foto de un frasco parecido.')],
 [pair('Are fixed wear times promised for '+name+' editions?','¿Se promete duración fija para versiones '+name+'?'),pair('No fixed longevity or projection is promised for '+name+'. Compare an exact sample where practical.','No se promete duración ni proyección fija para '+name+'. Compara una muestra exacta cuando sea posible.')],
 [pair('What packaging should I expect for '+name+'?','¿Qué embalaje debo esperar para '+name+'?'),pair('Read the exact '+name+' listing for tester, unboxed or set conditions; do not assume a cap or sealed retail box.','Lee la ficha '+name+' para comprobar tester, sin caja o estuche; no supongas tapón ni caja precintada.')],
 [pair('Where should I verify the final '+name+' order total?','¿Dónde comprobar el total final del pedido '+name+'?'),pair('Open the '+name+' product listing and confirm price, shipping and applicable tax before placing the order.','Abre la ficha '+name+' y confirma precio, envío e impuestos aplicables antes de pedir.')]
 ];
 faqs[slug]=[[pair(...question),pair(...answer)],...extra];
}
source+='\n'+start+'\nObject.assign(window.BRAND_HUBS,'+JSON.stringify(hubs)+');\nfor(const [key,rows]of Object.entries('+JSON.stringify(faqs)+')){const current=window.BRAND_FAQS[key];if(Array.isArray(current))current.splice(0,current.length,...rows);else window.BRAND_FAQS[key]=rows;}\n'+end+'\n';
fs.writeFileSync(file,source);fs.writeFileSync(dictFile,JSON.stringify(dict,null,2)+'\n');console.log('Applied eight requested-brand indexes and two requested catalog hubs.');
