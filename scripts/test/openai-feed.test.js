'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),zlib=require('node:zlib'),{spawnSync}=require('node:child_process');
const {rowsFor,serialize,generate,columns}=require('../generate-openai-feed.cjs'),{normalizeProduct,validBrand}=require('../lib/product-feed.cjs'),{createWorker}=require('../audit-route-rendering.cjs'),catalog=require('../../products.json'),policy=require('../../assets/catalog-policy.js');
const root=path.resolve(__dirname,'../..');
const product={id:'00123',slug:'example-3-4-oz',name:'Example "Scent", 3.4 oz',title:'Example "Scent", 3.4 oz',brand:'Brand',price:36.99,type:'Eau de Parfum',size:'3.4 oz',image:'https://images.example.com/real.jpg',desc:'<p>A &amp; B</p>'};
function parseCSV(csv){const records=[];let row=[],text='',quoted=false;for(let i=0;i<csv.length;i++){const c=csv[i];if(c==='"'){if(quoted&&csv[i+1]==='"'){text+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(text);text='';}else if(c==='\n'&&!quoted){row.push(text.replace(/\r$/,''));records.push(row);row=[];text='';}else text+=c;}assert.equal(quoted,false);return records;}
test('CSV round-trips commas, quotes, Unicode and newlines without corrupting fields or leading-zero IDs',()=>{
 const {rows}=rowsFor([product]);const csv=serialize(rows),parsed=parseCSV(csv);assert.deepEqual(parsed[0],columns);assert.deepEqual(parsed[1],columns.map(k=>rows[0][k]));assert.equal(rows[0].item_id,'00123');assert.equal(rows[0].price,'49.94 USD');assert.equal(rows[0].availability,'in_stock');
 const changed={...rows[0],description:'A, "quoted" scent\nwith café'};assert.equal(parseCSV(serialize([changed]))[1][2],changed.description);
});
test('availability uses authorized active orderability and never coerces string false into stock',()=>{
 assert.equal(normalizeProduct(product).availability,'in_stock');for(const [stock,expected]of [[true,'in_stock'],[false,'out_of_stock']])assert.equal(rowsFor([{...product,in_stock:stock}]).rows[0].availability,expected);
 assert.throws(()=>rowsFor([{...product,in_stock:'false'}]),/boolean/);assert.throws(()=>rowsFor([{...product,availability:'maybe'}]),/availability/);
 assert.throws(()=>rowsFor([{...product,availability:'pre_order'}]),/availability_date/);
 const date='2099-01-01';assert.equal(rowsFor([{...product,availability:'pre_order',availability_date:date}]).rows[0].availability_date,date);
 assert.ok(serialize(rowsFor([{...product,availability:'pre_order',availability_date:date}]).rows).startsWith(columns.join(',')+',availability_date'));
});
test('feed validation rejects duplicate IDs, missing required facts, invalid prices/URLs and empty exports',()=>{
 assert.throws(()=>rowsFor([product,product]),/duplicate/);assert.throws(()=>rowsFor([{...product,id:''}]),/item_id/);assert.throws(()=>rowsFor([{...product,brand:''}]),/empty/);assert.throws(()=>rowsFor([{...product,price:0}]),/price/);assert.throws(()=>rowsFor([{...product,image:'http://images.example.com/a.jpg'}]),/HTTPS/);assert.throws(()=>rowsFor([{...product,slug:'../x'}]),/slug/);assert.throws(()=>rowsFor([{...product,image:'https://images.example.com/noimage.gif'}]),/empty/);
 assert.equal(require('../lib/product-feed.cjs').plainText('<p>Café &amp; rose</p><script>bad()</script>'),'Café & rose');
});
test('full CSV snapshot matches XML facts and retail policy, omits photos without replacements, and gzip is exact',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'openai-feed-'));try{const summary=generate({outDir:dir});const csv=fs.readFileSync(path.join(dir,'feed.csv')),decoded=zlib.gunzipSync(fs.readFileSync(path.join(dir,'feed.csv.gz')));assert.deepEqual(decoded,csv);const records=parseCSV(csv.toString('utf8')),header=records.shift();assert.deepEqual(header,columns);assert.equal(records.length,catalog.filter(p=>policy.productImage(p)&&validBrand(p.brand)).length);assert.equal(summary.excludedMissingPhoto,catalog.filter(p=>!policy.productImage(p)).length);const byId=new Map(catalog.map(p=>[p.id,p]));for(const values of records){assert.equal(values.length,header.length);const row=Object.fromEntries(header.map((k,i)=>[k,values[i]])),p=byId.get(row.item_id),facts=normalizeProduct(p);assert.equal(row.price,policy.retailPrice(p.price).toFixed(2)+' USD');assert.equal(row.url,facts.link);assert.equal(row.image_url,facts.image_link);assert.equal(row.description,facts.description);assert.equal(row.title,facts.title);assert.equal(row.availability,facts.availability);assert.ok(!/<\/?[a-z][^>]*>/i.test(row.description));const xml=require('../sync-feed-prices.cjs').item(p);assert.ok(xml.includes('<g:price>'+row.price+'</g:price>'));}
 const {csvSha256}=JSON.parse(fs.readFileSync(path.join(dir,'feed-status.json')));assert.equal(csvSha256,require('node:crypto').createHash('sha256').update(csv).digest('hex'));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('Worker feeds serve actual CSV/gzip and status, GET/HEAD parity, no stale caching and no HTML fallbacks',async()=>{
 const mf=createWorker();try{for(const route of ['/feed.xml','/feed.csv','/feed.csv.gz','/feed-status.json','/feed-es.csv','/feed-es.csv.gz','/feed-es-status.json']){const r=await mf.dispatchFetch('https://www.perfumeregistry.com'+route);assert.equal(r.status,200);assert.match(r.headers.get('cache-control'),/no-store/);assert.equal(r.headers.get('cdn-cache-control'),'no-store');const h=await mf.dispatchFetch('https://www.perfumeregistry.com'+route,{method:'HEAD'});assert.equal(h.status,200);assert.equal(await h.text(),'');assert.equal(h.headers.get('content-type'),r.headers.get('content-type'));if(route.endsWith('.gz'))assert.ok(zlib.gunzipSync(Buffer.from(await r.arrayBuffer())).toString().startsWith(columns.join(',')));else if(route.endsWith('.csv'))assert.ok((await r.text()).startsWith(columns.join(',')));else if(route.endsWith('.xml'))assert.match(await r.text(),/^<\?xml/);else assert.ok((await r.json()).rows>0);const post=await mf.dispatchFetch('https://www.perfumeregistry.com'+route,{method:'POST'});assert.equal(post.status,405);}}
 finally{await mf.dispose();}
 const bad=createWorker(()=>new Response('<html>SPA</html>',{headers:{'content-type':'text/html'}}));try{for(const route of ['/feed.xml','/feed.csv','/feed.csv.gz'])for(const method of ['GET','HEAD']){const r=await bad.dispatchFetch('https://www.perfumeregistry.com'+route,{method});assert.equal(r.status,503);if(method==='HEAD')assert.equal(await r.text(),'');}}finally{await bad.dispose();}
});
test('supplier inventory mapping is opt-in, exact and fails closed on malformed values',()=>{
 const code=`from scripts.supplier_inventory import availability_from_supplier as f
assert f('0','quantity')=='out_of_stock'
assert f(0,'quantity')=='out_of_stock'
assert f('5','quantity')=='in_stock'
assert f('false','boolean')=='out_of_stock'
assert f('yes','boolean')=='in_stock'
assert f('','quantity')=='unknown'
for v, fmt in [('NaN','quantity'),('Infinity','quantity'),('-1','quantity'),('1.5','quantity'),('maybe','boolean'),('3','guess')]:
 try: f(v, fmt)
 except ValueError: pass
 else: raise AssertionError((v, fmt))
`;
 const r=spawnSync('python3',['-c',code],{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr);
});
test('cross-format audit detects mismatched IDs/prices and gzip corruption rather than trusting generator code',()=>{
 const {inspectBuffers}=require('../audit-product-feeds.cjs');
 const csv=Buffer.from(serialize(rowsFor([product]).rows)),gzip=zlib.gzipSync(csv),xml=Buffer.from('<?xml version="1.0"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Fixture</title><link>https://www.perfumeregistry.com/</link><description>Fixture</description>'+require('../sync-feed-prices.cjs').item(product)+'</channel></rss>');
 const result=inspectBuffers({xml,csv,gzip});assert.equal(result.products,1);assert.equal(result.unknownAvailability,0);assert.equal(result.matchingRetailPrices,true);assert.equal(result.warnings.length,0);
 const changed=Buffer.from(csv.toString().replace('49.94 USD','99.99 USD'));assert.throws(()=>inspectBuffers({xml,csv:changed,gzip:zlib.gzipSync(changed)}),/price differs/);
 assert.throws(()=>inspectBuffers({xml,csv,gzip:Buffer.from('not gzip')}));
 const wrongID=Buffer.from(csv.toString().replace('00123','99999'));assert.throws(()=>inspectBuffers({xml,csv:wrongID,gzip:zlib.gzipSync(wrongID)}),/ID absent/);
});
test('independent CSV audit parser rejects malformed quotes and preserves valid multiline cells',()=>{
 const {parseCSV}=require('../audit-product-feeds.cjs');assert.deepEqual(parseCSV('a,b\r\n"A, B","C""D\nE"\r\n'),[['a','b'],['A, B','C"D\nE']]);
 assert.throws(()=>parseCSV('a\n"unterminated'),/Unclosed/);assert.throws(()=>parseCSV('a\n"closed"junk\n'),/Unexpected/);assert.throws(()=>parseCSV('a\nbad"quote\n'),/Unexpected/);
});
test('hosted CSV includes explicit US market fields on every product, with documented single-country encoding',()=>{
 const {rows}=rowsFor(catalog),csv=serialize(rows),records=parseCSV(csv),header=records.shift();
 // Literal expectations intentionally independent of generator.columns.
 assert.ok(header.includes('target_countries'));assert.ok(header.includes('store_country'));
 for(const values of records){assert.equal(values[header.indexOf('target_countries')],'US');assert.equal(values[header.indexOf('store_country')],'US');}
 assert.equal(rows.length,catalog.filter(p=>policy.productImage(p)&&validBrand(p.brand)).length);
 const summaryDir=fs.mkdtempSync(path.join(os.tmpdir(),'market-feed-'));try{const summary=generate({products:[product],outDir:summaryDir});assert.deepEqual(summary.targetCountries,['US']);assert.equal(summary.storeCountry,'US');assert.equal(summary.feedProfile,'us-hosted-csv-v2');assert.deepEqual(zlib.gunzipSync(fs.readFileSync(path.join(summaryDir,'feed.csv.gz'))),fs.readFileSync(path.join(summaryDir,'feed.csv')));}finally{fs.rmSync(summaryDir,{recursive:true,force:true});}
});
test('generation and independent byte audit reject missing, blank or unsupported market values',()=>{
 const {inspectBuffers}=require('../audit-product-feeds.cjs'),row=rowsFor([product]).rows[0];
 const xml=Buffer.from('<?xml version="1.0"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Fixture</title><link>https://www.perfumeregistry.com/</link><description>Fixture</description>'+require('../sync-feed-prices.cjs').item(product)+'</channel></rss>');
 for(const key of ['target_countries','store_country']){
  for(const value of [undefined,'','us','USA','CA','US,CA','["US"]']){
   assert.throws(()=>serialize([{...row,[key]:value}]),/Expected target_countries/);
   const fields=[...columns],csv=Buffer.from(fields.join(',')+'\r\n'+fields.map(k=>'"'+String(k===key?(value??''):row[k]).replace(/"/g,'""')+'"').join(',')+'\r\n');
   assert.throws(()=>inspectBuffers({xml,csv,gzip:zlib.gzipSync(csv)}),/market|target_countries|store_country|Blank required/);
  }
  const fields=columns.filter(k=>k!==key),csv=Buffer.from(fields.join(',')+'\r\n'+fields.map(k=>'"'+String(row[k]).replace(/"/g,'""')+'"').join(',')+'\r\n');
  assert.throws(()=>inspectBuffers({xml,csv,gzip:zlib.gzipSync(csv)}),/Missing CSV column|Missing importer market/);
 }
});

test('unverifiable brands are excluded consistently without inventing catalog identities',()=>{
 const bad=['Unknown',' unknown ','N/A','',null,'Unbranded','Generic'];
 for(const brand of bad){const p={...product,brand};assert.equal(validBrand(brand),false);assert.equal(require('../sync-feed-prices.cjs').item(p),'');assert.throws(()=>serialize([{...rowsFor([product]).rows[0],brand}]),/Invalid brand/);const result=rowsFor([p, {...product,id:'good'}]);assert.deepEqual(result.excludedInvalidBrand,['00123']);assert.deepEqual(result.rows.map(r=>r.item_id),['good']);}
 const result=rowsFor(catalog);const expected=catalog.filter(p=>policy.productImage(p)&&!validBrand(p.brand)).map(p=>String(p.id)).sort();assert.deepEqual(result.excludedInvalidBrand.sort(),expected);
 // Stable fixture verifies exclusion even if these supplier products disappear.
 assert.deepEqual(rowsFor([{...product,id:'unknown-brand',brand:'Unknown'},product]).excludedInvalidBrand,['unknown-brand']);
 for(const row of result.rows)assert.ok(validBrand(row.brand));
});

test('Spanish export preserves English identity, market, prices and exclusions while localizing text and links',()=>{
 const en=rowsFor(catalog),es=rowsFor(catalog,{language:'es'});
 assert.equal(es.rows.length,en.rows.length);assert.deepEqual(es.excludedInvalidBrand,en.excludedInvalidBrand);
 for(let i=0;i<en.rows.length;i++){const a=en.rows[i],b=es.rows[i];for(const k of ['item_id','price','brand','seller_name','image_url','availability','target_countries','store_country'])assert.equal(a[k],b[k]);assert.equal(b.url,a.url.replace('/products/','/es/productos/'));assert.match(b.description,/Marca:|Afnan 9PM/);assert.ok(!b.description.includes('Supplier description,'));}
 assert.throws(()=>rowsFor([product],{language:'fr'}),/language/);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'spanish-feed-'));try{generate({products:[product],outDir:dir});const before=fs.readFileSync(path.join(dir,'feed.csv'));const summary=generate({products:[product],outDir:dir,language:'es'});assert.equal(summary.language,'es');const csv=fs.readFileSync(path.join(dir,'feed-es.csv'));assert.deepEqual(zlib.gunzipSync(fs.readFileSync(path.join(dir,'feed-es.csv.gz'))),csv);assert.deepEqual(fs.readFileSync(path.join(dir,'feed.csv')),before);assert.ok(csv.toString().includes('/es/productos/'));}finally{fs.rmSync(dir,{recursive:true,force:true});}
});
