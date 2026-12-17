'use strict';
// Validate files, local Worker responses, or a separately deployed HTTPS origin.
// No image downloads, supplier lookups, credentials or ingestion claims.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const {JSDOM}=require('jsdom');
const {columns}=require('./generate-openai-feed.cjs');
const paths=['/feed.xml','/feed.csv','/feed.csv.gz'];
const types=['application/xml','text/csv','application/gzip'];
const ensure=(condition,message)=>{if(!condition)throw Error(message);};
function parseCSV(text){
 const records=[];let row=[],cell='',quoted=false,closed=false;
 text=text.replace(/^\uFEFF/,'');
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(quoted){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=ch;continue;}
  if(ch===','){row.push(cell);cell='';closed=false;continue;}
  if(ch==='\r'||ch==='\n'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cell);records.push(row);row=[];cell='';closed=false;continue;}
  ensure(!closed,'Unexpected characters after CSV closing quote');
  if(ch==='"'){ensure(cell==='','Unexpected CSV quote');quoted=true;}else cell+=ch;
 }
 ensure(!quoted,'Unclosed CSV quote');
 if(cell!==''||closed||row.length){row.push(cell);records.push(row);}
 return records;
}
function inspectBuffers({xml,csv,gzip,catalog}){
 const expected=catalog?new Map(catalog.filter(p=>require('../assets/catalog-policy.js').productImage(p)&&require('./lib/product-feed.cjs').validBrand(p.brand)).map(p=>[String(p.id),p])):null;
 if(expected)ensure(expected.size>0,'Empty eligible catalog');
 const decompressed=zlib.gunzipSync(gzip);ensure(decompressed.equals(csv),'Gzip does not decompress to the exact CSV bytes');
 const records=parseCSV(csv.toString('utf8')),header=records.shift();
 ensure(header&&new Set(header).size===header.length,'Missing or duplicate CSV columns');
 for(const key of columns)ensure(header.includes(key),'Missing CSV column: '+key);
 // Independent importer contract: do not rely only on the generator's column list.
 for(const key of ['target_countries','store_country'])ensure(header.includes(key),'Missing importer market column: '+key);
 const rows=new Map();for(const values of records){
  ensure(values.length===header.length,'CSV column count mismatch');
  const row=Object.fromEntries(header.map((key,i)=>[key,values[i]]));
  // Optional supplier facts may be blank; absence must not become invented data.
  for(const key of columns.filter(k=>!['size','gender','product_type','unit_pricing_measure'].includes(k)))ensure(row[key]?.trim(),'Blank required CSV value: '+key);
  ensure(row.brand?.trim()&&!/^(?:unknown|n\/?a|none|null|unbranded|generic|not available|not specified|-)$/i.test(row.brand.trim()),'Invalid CSV brand: '+row.item_id);
  ensure(row.target_countries==='US','Invalid target_countries for US-only CSV: '+row.item_id);
  ensure(row.store_country==='US','Invalid store_country for US-only CSV: '+row.item_id);
  ensure(!rows.has(row.item_id),'Duplicate CSV ID: '+row.item_id);rows.set(row.item_id,row);
 }
 ensure(rows.size>0,'Empty CSV feed');
 const dom=new JSDOM(xml.toString('utf8'),{contentType:'application/xml'});let unknownAvailability=0;
 try{
  const doc=dom.window.document;ensure(!doc.querySelector('parsererror'),'Invalid XML');
  ensure(doc.documentElement.localName==='rss'&&doc.documentElement.getAttribute('version')==='2.0','Expected RSS 2.0');
  ensure(doc.documentElement.getAttribute('xmlns:g')==='http://base.google.com/ns/1.0','Missing merchant namespace');
  for(const key of ['title','link','description'])ensure(doc.querySelector('channel > '+key)?.textContent.trim(),'Missing RSS channel '+key);
  const items=[...doc.querySelectorAll('channel > item')],ids=new Set();ensure(items.length===rows.size,'XML/CSV row counts differ');
  for(const item of items){
   const get=key=>item.getElementsByTagNameNS('http://base.google.com/ns/1.0',key)[0]?.textContent;
   ensure(Object.values(require('./lib/google-product-category.cjs').categories).includes(get('google_product_category')),'Missing or unsupported XML google_product_category');
   for(const key of ['id','title','description','link','image_link','price','availability','brand','condition'])ensure(get(key)?.trim(),'Missing required XML '+key);
   ensure(['new','used','refurbished'].includes(get('condition')),'Invalid XML condition');
   ensure(get('title').length<=150&&get('description').length<=5000&&get('id').length<=50,'Merchant text limit exceeded');
   const gtin=get('gtin');if(gtin){ensure(/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(gtin)&&!/^0+$/.test(gtin),'Invalid GTIN length/value');let sum=0;for(let i=gtin.length-2,w=3;i>=0;i--,w=4-w)sum+=Number(gtin[i])*w;ensure((10-sum%10)%10===Number(gtin.at(-1)),'Invalid GTIN checksum');}
   ensure(get('identifier_exists')!=='false','Unknown identifiers must not assert nonexistence');
   const id=get('id');ensure(id&&!ids.has(id),'Missing/duplicate XML ID: '+id);ids.add(id);
   const row=rows.get(id);ensure(row,'XML ID absent from CSV: '+id);
   if(expected){const p=expected.get(id);ensure(p,'Feed ID absent from eligible catalog: '+id);const facts=require('./lib/product-feed.cjs').normalizeProduct(p);for(const [key,value]of Object.entries({price:facts.price,availability:facts.availability==='pre_order'?'preorder':facts.availability,link:facts.link,image_link:facts.image_link,brand:facts.brand}))ensure(get(key)===value,id+': catalog '+key+' differs');expected.delete(id);}
   for(const [xmlKey,csvKey]of [['title','title'],['description','description'],['link','url'],['brand','brand'],['image_link','image_url'],['price','price'],['condition','condition']])ensure(get(xmlKey)===row[csvKey],id+': XML/CSV '+csvKey+' differs');
   for(const key of ['size','gender','product_type','unit_pricing_measure'])ensure((get(key)||'')===row[key],id+': optional XML/CSV '+key+' differs');
   ensure(/^\d+\.\d{2} USD$/.test(row.price)&&Number(row.price.split(' ')[0])>0,id+': invalid USD price');
   for(const key of ['url','image_url']){const url=new URL(row[key]);ensure(url.protocol==='https:',id+': non-HTTPS '+key);}
   ensure(['in_stock','out_of_stock','pre_order','backorder','unknown'].includes(row.availability),id+': invalid stock status');
   if(row.availability==='unknown'){
    unknownAvailability++;
    // Missing required merchant availability is disclosed, never fabricated.
    ensure(get('availability')===undefined,id+': unknown stock must omit XML availability');
   }else ensure(get('availability')===(row.availability==='pre_order'?'preorder':row.availability),id+': explicit stock statuses differ');
  }
  if(expected)ensure(expected.size===0,'Eligible catalog IDs missing from feed: '+[...expected.keys()].slice(0,5).join(','));
 }finally{dom.window.close();}
 return {products:rows.size,targetCountries:['US'],storeCountry:'US',validMarketFields:true,matchingIds:true,matchingRetailPrices:true,matchingProductFacts:true,gzipMatchesCsv:true,unknownAvailability,warnings:unknownAvailability?['Unknown stock is explicit in CSV and omitted from XML. These XML listings lack required Google Merchant availability; do not treat this audit as Merchant eligibility approval.']:[],csvSha256:crypto.createHash('sha256').update(csv).digest('hex')};
}
function inspectSpanish(csv,spanish,gzip){
 ensure(zlib.gunzipSync(gzip).equals(spanish),'Spanish gzip differs from CSV');
 const decode=bytes=>{const records=parseCSV(bytes.toString('utf8')),header=records.shift();return records.map(v=>{ensure(v.length===header.length,'Spanish column mismatch');return Object.fromEntries(header.map((k,i)=>[k,v[i]]));});};
 const en=decode(csv),es=decode(spanish);ensure(en.length===es.length,'Spanish row count differs');
 const ids=new Set();for(let i=0;i<en.length;i++){const a=en[i],b=es[i];ensure(!ids.has(b.item_id),'Duplicate Spanish ID');ids.add(b.item_id);for(const k of ['item_id','brand','seller_name','image_url','availability','availability_date','price','target_countries','store_country'])ensure(a[k]===b[k],'Spanish '+k+' differs: '+a.item_id);ensure(b.url===a.url.replace('/products/','/es/productos/'),'Spanish product URL differs');ensure(b.title?.trim()&&b.description?.trim(),'Missing Spanish text');}
 return {products:es.length,gzipMatchesCsv:true,matchingEnglishFacts:true};
}
async function auditResponses(fetcher,origin){
 const buffers={},responses=[];
 for(let i=0;i<paths.length;i++){
  const url=new URL(paths[i],origin),get=await fetcher(url.href,{method:'GET',redirect:'manual'});
  ensure(get.status===200,paths[i]+': GET returned '+get.status);
  const type=(get.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();ensure(type===types[i],paths[i]+': wrong MIME '+type);
  ensure(/no-store/i.test(get.headers.get('cache-control')||''),paths[i]+': stale-cache policy');
  ensure(/no-store/i.test(get.headers.get('cdn-cache-control')||''),paths[i]+': missing CDN no-store policy');
  const bytes=Buffer.from(await get.arrayBuffer());ensure(bytes.length>0,paths[i]+': empty body');
  const head=await fetcher(url.href,{method:'HEAD',redirect:'manual'});ensure(head.status===200,paths[i]+': HEAD failed');ensure((await head.arrayBuffer()).byteLength===0,paths[i]+': HEAD has a body');
  for(const name of ['content-type','cache-control','cdn-cache-control'])ensure(head.headers.get(name)===get.headers.get(name),paths[i]+': GET/HEAD '+name+' differs');
  buffers[['xml','csv','gzip'][i]]=bytes;responses.push({path:paths[i],getStatus:get.status,headStatus:head.status,contentType:get.headers.get('content-type'),bytes:bytes.length,cacheControl:get.headers.get('cache-control')});
 }
 return {...inspectBuffers(buffers),responses};
}
async function audit({dir=path.resolve(__dirname,'../public'),origin,worker=false}={}){
 if(origin){const result=await auditResponses((url,options)=>fetch(url,{...options,signal:AbortSignal.timeout(60000)}),origin);return {mode:'live-http',origin,...result};}
 if(worker){const mf=require('./audit-route-rendering.cjs').createWorker();try{return {mode:'local-production-worker',...await auditResponses((url,options)=>mf.dispatchFetch(url,options),'https://www.perfumeregistry.com')};}finally{await mf.dispose();}}
 const spanish=inspectSpanish(fs.readFileSync(path.join(dir,'feed.csv')),fs.readFileSync(path.join(dir,'feed-es.csv')),fs.readFileSync(path.join(dir,'feed-es.csv.gz')));
 return {mode:'built-files',spanish,...inspectBuffers({xml:fs.readFileSync(path.join(dir,'feed.xml')),csv:fs.readFileSync(path.join(dir,'feed.csv')),gzip:fs.readFileSync(path.join(dir,'feed.csv.gz'))})};
}
module.exports={inspectSpanish,parseCSV,inspectBuffers,auditResponses,audit};
if(require.main===module){const args=process.argv.slice(2),i=args.indexOf('--origin');audit({origin:i<0?undefined:args[i+1],worker:args.includes('--worker')}).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error('Feed audit failed: '+e.message);process.exitCode=1;});}
