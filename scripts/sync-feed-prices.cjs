'use strict';
const fs=require('node:fs'),path=require('node:path');
const {productImage}=require('../assets/catalog-policy.js');
const {normalizeProduct,validBrand}=require('./lib/product-feed.cjs');
const {googleProductCategory}=require('./lib/google-product-category.cjs');
const identifierPresentation=require('./lib/seo-presentation.cjs').createSeoPresentation();
const root=path.resolve(__dirname,'..'),products=require('../products.json');
const esc=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function item(p,{language='en'}={}){if(!['en','es'].includes(language))throw Error('Unsupported XML feed language');if(!productImage(p)||!validBrand(p.brand))return '';const facts=normalizeProduct(p);
 if(language==='es'){
  const {title,type}=require('../assets/spanish-product-title.js');
  const {productDescription}=require('../assets/catalog-policy.js');
  const {plainText}=require('./lib/product-feed.cjs');
  const name=plainText(title(p.title||p.name,p.type));
  facts.title=require('./lib/catalog-segments.cjs').merchantTitle({...p,title:name},{spanish:true});
  facts.description=plainText(productDescription({...p,name:facts.title,title:facts.title,type:type(p.type),desc:'',description:''},'es'));
  facts.link='https://www.perfumeregistry.com/es/productos/'+p.slug;
 }
 // Active-feed orderability is the authorized listing policy. Explicit supplier
 // unavailable stock wins; unknown non-orderable records do not get invented stock.
 const fields={id:facts.id,title:facts.title,description:facts.description,link:facts.link,image_link:facts.image_link,price:facts.price,availability:facts.availability==='unknown'?undefined:facts.availability==='pre_order'?'preorder':facts.availability,brand:facts.brand,condition:facts.condition,size:facts.size,gender:facts.gender,product_type:facts.product_type,unit_pricing_measure:facts.unit_pricing_measure||undefined,google_product_category:googleProductCategory(p)};
 const segments=require('./lib/catalog-segments.cjs');fields.custom_label_0=segments.format(p)||undefined;fields.custom_label_1=segments.priceTier(p)||undefined;
 if(facts.availability_date)fields.availability_date=facts.availability_date;
 // Share the existing checksum/length-validated identifier presentation, never
 // infer a manufacturer identifier from our internal SKU or unknown absence.
 const identifiers=identifierPresentation.identifiers(p);
 const gtin=Object.entries(identifiers).find(([key])=>key.startsWith('gtin'))?.[1];
 if(gtin)fields.gtin=gtin;
 if(identifiers.mpn)fields.mpn=identifiers.mpn;
 for(const key of ['id','title','description','link','image_link','price','availability','brand','condition'])if(!String(fields[key]??'').trim())throw Error('Missing required merchant field '+key+' for '+facts.id);
 if(!/^\d+\.\d{2} USD$/.test(facts.price)||!(Number(facts.price.split(' ')[0])>0))throw Error('Invalid merchant price '+facts.id);
 if(!/^[a-z0-9-]+$/.test(p.slug||'')||facts.id.length>50)throw Error('Invalid merchant identity '+facts.id);
 for(const key of ['link','image_link']){const u=new URL(fields[key]);if(u.protocol!=='https:'||u.username||u.password)throw Error('Invalid merchant URL '+facts.id);}
 if(['pre_order','backorder'].includes(facts.availability)&&(!facts.availability_date||!Number.isFinite(Date.parse(facts.availability_date))||Date.parse(facts.availability_date)<=Date.now()))throw Error('Future availability_date required for '+facts.id);
 const enrichment=require('./lib/merchant-enrichment.cjs'),extra=[...enrichment.highlights(p,language==='es').map(v=>['product_highlight',v]),...enrichment.videos(p).map(v=>['video_link',v])];
 return '    <item>\n'+Object.entries(fields).filter(([,v])=>v!==undefined&&v!=='').map(([k,v])=>'      <g:'+k+'>'+esc(v)+'</g:'+k+'>').join('\n')+(extra.length?'\n'+extra.map(([k,v])=>'      <g:'+k+'>'+esc(v)+'</g:'+k+'>').join('\n'):'')+'\n    </item>';
}
function generate(){const included=products.filter(p=>productImage(p)&&validBrand(p.brand));const xml='<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n  <channel>\n    <title>PerfumeRegistry.com — Designer Fragrance Outlet</title>\n    <link>https://www.perfumeregistry.com</link>\n    <description>Designer fragrance catalog</description>\n'+included.map(item).join('\n')+'\n  </channel>\n</rss>\n';fs.writeFileSync(path.join(root,'feed.xml'),xml);console.log('Retail feed: '+included.length+' eligible products; '+(products.length-included.length)+' excluded without real photos or verified brands.');return {included:included.length,excluded:products.length-included.length};}
function generateSpanish(outDir=path.join(root,'public')){
 const included=products.filter(p=>productImage(p)&&validBrand(p.brand)),seen=new Set();
 const entries=included.map(p=>{const id=String(p.id??'').trim();if(!id||seen.has(id))throw Error('Missing/duplicate Spanish XML ID: '+id);seen.add(id);return item(p,{language:'es'});});
 fs.mkdirSync(outDir,{recursive:true});
 fs.writeFileSync(path.join(outDir,'feed-es.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Perfume Registry: catálogo de fragancias</title><link>https://www.perfumeregistry.com/es</link><description>Fichas del catálogo en español; precios en USD.</description><language>es-us</language>\n'+entries.join('\n')+'\n</channel></rss>\n');
 console.log('Spanish XML feed: '+included.length+' unique canonical product items');
 return {items:included.length};
}
module.exports={generate,item,generateSpanish};if(require.main===module){generate();generateSpanish();}
