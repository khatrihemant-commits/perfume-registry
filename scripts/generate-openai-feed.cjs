'use strict';
// Stable discovery schema, not an Ads or checkout integration.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib');
const {normalizeProduct,availabilityValues,validBrand}=require('./lib/product-feed.cjs');
const root=path.resolve(__dirname,'..');
// The hosted importer requires explicit market fields in addition to discovery data.
// CSV single-market encoding follows OpenAI's product-feed CSV example: US.
const columns=['item_id','title','description','url','brand','seller_name','image_url','availability','price','target_countries','store_country','size','gender','product_type','unit_pricing_measure','condition','currency'];
function validateMarket(row){
 if(row.target_countries!=='US'||row.store_country!=='US')throw Error('Expected target_countries=US and store_country=US for this US-only CSV feed');
}
const cell=value=>'"'+String(value??'').replace(/"/g,'""')+'"';
function httpsURL(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}}
function rowsFor(products,{now=new Date(),language='en'}={}){
 if(!['en','es'].includes(language))throw Error('Unsupported feed language');
 const rows=[],seen=new Set();let excludedMissingPhoto=0;const excludedInvalidBrand=[];
 for(const p of products){
  const id=String(p.id??'').trim();if(!id||seen.has(id))throw Error('Missing or duplicate item_id: '+id);seen.add(id);
  const facts=normalizeProduct(p);if(!facts.image_link){excludedMissingPhoto++;continue;}
  if(!validBrand(facts.brand)){excludedInvalidBrand.push(id);continue;}
  if(!/^[a-z0-9-]+$/.test(p.slug||''))throw Error('Unsafe product slug: '+id);
  const row={item_id:id,title:facts.title,description:facts.description,url:facts.link,brand:facts.brand,seller_name:'PerfumeRegistry',image_url:facts.image_link,availability:facts.availability,price:facts.price,target_countries:'US',store_country:'US',size:facts.size,gender:facts.gender,product_type:facts.product_type,unit_pricing_measure:facts.unit_pricing_measure,condition:facts.condition,currency:'USD'};
  if(language==='es'){
   const {title,type}=require('../assets/spanish-product-title.js');
   const {productDescription}=require('../assets/catalog-policy.js');
   const {plainText}=require('./lib/product-feed.cjs');
   row.title=require('./lib/catalog-segments.cjs').merchantTitle({...p,title:plainText(title(p.title||p.name,p.type))},{spanish:true});
   // Use factual Spanish identity/variant copy, not unreviewed cached translations
   // or untranslated supplier prose. Reviewed descriptions remain available.
   row.description=plainText(productDescription({...p,name:row.title,title:row.title,type:type(p.type),desc:'',description:''},'es'));
   row.url='https://www.perfumeregistry.com/es/productos/'+p.slug;
  }
  for(const key of columns.filter(k=>!['size','gender','product_type','unit_pricing_measure'].includes(k)))if(!String(row[key]??'').trim())throw Error('Missing '+key+' for '+id);
  validateMarket(row);
  if(!httpsURL(row.url)||!httpsURL(row.image_url))throw Error('Expected public HTTPS product/image URL for '+id);
  if(!availabilityValues.has(row.availability))throw Error('Invalid availability for '+id);
  if(!/^\d+\.\d{2} USD$/.test(row.price)||!(Number(row.price.split(' ')[0])>0))throw Error('Invalid price for '+id);
  if(['pre_order','backorder'].includes(row.availability)){
   const date=facts.availability_date;
   if(!date||!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(date)||!Number.isFinite(Date.parse(date))||Date.parse(date)<=now.getTime())throw Error('Future availability_date required for '+id);
   row.availability_date=date;
  }
  rows.push(row);
 }
 if(!rows.length)throw Error('Refusing to publish an empty product feed');
 return {rows,excludedMissingPhoto,excludedInvalidBrand};
}
function serialize(rows){
 for(const row of rows){validateMarket(row);if(!validBrand(row.brand))throw Error('Invalid brand for '+row.item_id);}
 const fields=rows.some(r=>r.availability_date)?[...columns,'availability_date']:columns;
 return fields.join(',')+'\r\n'+rows.map(r=>fields.map(k=>cell(r[k])).join(',')).join('\r\n')+'\r\n';
}
function generate({products=JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8')),outDir=path.join(root,'public'),now=new Date(),language='en'}={}){
 const {rows,excludedMissingPhoto,excludedInvalidBrand}=rowsFor(products,{now,language}),csv=serialize(rows),bytes=Buffer.from(csv,'utf8');
 const stem=language==='es'?'feed-es':'feed';
 const summary={language,feedProfile:'us-hosted-csv-v2',targetCountries:['US'],storeCountry:'US',schema:'https://developers.openai.com/commerce/specs/file-upload/products',generatedAt:now.toISOString(),catalogSha256:crypto.createHash('sha256').update(JSON.stringify(products)).digest('hex'),csvSha256:crypto.createHash('sha256').update(bytes).digest('hex'),rows:rows.length,excludedMissingPhoto,excludedInvalidBrand,unknownAvailability:rows.filter(r=>r.availability==='unknown').length};
 // Validate the whole snapshot before replacing the previous build's outputs.
 fs.mkdirSync(outDir,{recursive:true});
 fs.writeFileSync(path.join(outDir,stem+'.csv'),bytes);
 fs.writeFileSync(path.join(outDir,stem+'.csv.gz'),zlib.gzipSync(bytes));
 fs.writeFileSync(path.join(outDir,stem+'-status.json'),JSON.stringify(summary,null,2)+'\n');
 console.log('OpenAI discovery feed: '+JSON.stringify(summary));return summary;
}
module.exports={columns,cell,rowsFor,serialize,generate,validateMarket};
if(require.main===module){generate();generate({language:'es'});}
