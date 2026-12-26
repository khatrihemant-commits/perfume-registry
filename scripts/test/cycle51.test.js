'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),{JSDOM}=require('jsdom');
const paa=require('../lib/brand-paa.cjs'),catalog=require('../../products.json'),policy=require('../../assets/catalog-policy.js'),unit=require('../../assets/product-unit-value.js'),snapshot=require('../lib/brand-catalog-snapshot.cjs');
const read=p=>fs.readFileSync(p,'utf8'),c={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(read('.generated/catalog-config.js'),c);
const hubs=c.window.BRAND_HUBS,facts=require('../../assets/brand-paa-facts.json'),snapshots=require('../../assets/brand-paa-snapshots.json');

test('Cycle51 preserves the merged Cycle50 EN/ES ten-PAA contract byte-for-byte',()=>{
 const expected={en:'e4af9389696ed9af0d7212f87600753922952e0ec868e69041324bf1cf98c72c',es:'d1edbaa39bdf7149143566330df5bc16f216f71466f176260ca7e467023d1933'};
 const authored=(()=>{const a={window:{},document:{getElementById(){},addEventListener(){}}};require('node:vm').runInNewContext(require('node:fs').readFileSync('assets/config.js','utf8'),a);return a.window;})();
 for(const [lang,pairs]of Object.entries({en:authored.BRAND_FAQS,es:authored.BRAND_FAQS.spanish})){assert.equal(crypto.createHash('sha256').update(JSON.stringify(pairs)).digest('hex'),expected[lang]);assert.equal(Object.keys(pairs).length,141);for(const rows of Object.values(pairs)){assert.equal(rows.length,10);assert.equal(new Set(rows.map(r=>r[0])).size,10);}}
});

test('Cycle51 pre-indexed aggregates and value selections equal full exact-match catalog scans for all hubs',()=>{
 const index=paa.indexCatalog(catalog);let checked=0;
 for(const [slug,hub]of Object.entries(hubs)){if(slug==='mfk')continue;
  const matchers=new Set(hub.matchers.map(paa.key)),scan=catalog.filter(p=>matchers.has(paa.key(p.brand))&&p.active!==false&&p.status!=='archived');
  assert.deepEqual(paa.itemsFor(hub,index).map(p=>p.id).sort(),[...new Set(scan.map(p=>p.id))].sort());assert.deepEqual(paa.facts(hub,scan),facts[slug]);
  const f=facts[slug],priced=scan.filter(p=>Number.isFinite(Number(p.price))&&Number(p.price)>0).sort((a,b)=>policy.retailPrice(a.price)-policy.retailPrice(b.price)||String(a.id).localeCompare(String(b.id)));
  assert.equal(f.entry?.id??null,priced[0]?.id??null);const confirmed=priced.filter(p=>p.in_stock===true);assert.equal(f.lowestInStock?.id??null,confirmed[0]?.id??null);assert.equal(f.stock.unknown,scan.filter(p=>p.catalog_status!=='missing_from_supplier').length,'only supplier-missing listings carry stock fields');
  const values=priced.map(p=>({p,u:unit.facts(p,policy.retailPrice(p.price))})).filter(v=>v.u).sort((a,b)=>a.u.perOunce-b.u.perOunce||String(a.p.id).localeCompare(String(b.p.id)));assert.equal(f.lowestUnit?.id??null,values[0]?.p.id??null);
  for(const p of [f.entry,f.lowestUnit,...f.sets].filter(Boolean)){const original=scan.find(row=>String(row.id)===p.id);assert.ok(original);assert.equal(p.condition,String(original.condition||'').replace(/\s+/g,' ').trim());assert.deepEqual(p.packaging,paa.packaging(original));}
  checked++;
 }assert.equal(checked,141);
});

test('Cycle51 value summaries are factual, crawlable and localized for all 282 brand variants',()=>{
 for(const [slug,f]of Object.entries(facts))for(const es of [false,true]){const html=snapshots[slug][es?'es':'en'],dom=new JSDOM(html);try{const d=dom.window.document,s=d.querySelector('[data-brand-value-summary]');assert.ok(s);assert.equal(d.querySelectorAll('[data-brand-value-summary]').length,1);assert.match(s.querySelector('[data-brand-stock-evidence]').textContent,es?/desconocido no significa agotado/:/unknown status does not mean sold out/);assert.ok(s.querySelector('[data-brand-packaging-summary]').textContent.includes(String(f.pack.unknown)));assert.ok(s.querySelector('[data-brand-entry-detail]'));assert.ok(s.querySelector('[data-brand-unit-min] a[href]'));assert.ok(s.querySelector('[data-brand-order-terms]').textContent.includes('$7.95'));assert.ok(s.querySelector('[data-brand-order-terms]').textContent.includes('100%'));assert.equal(d.querySelectorAll('table tr').length,5);
  assert.doesNotMatch(s.textContent,paa.prohibited);assert.doesNotMatch(s.textContent,/no expired|no caduc|US fragrance discounters|batch.code|always sealed|factory sealed|lowest price anywhere/i);assert.equal(d.querySelectorAll('script').length,0);
  for(const a of d.querySelectorAll('a')){const href=a.getAttribute('href');assert.ok(href.startsWith(es?'/es/':'/'));assert.ok(!href.startsWith('//'));assert.ok(!href.includes('?'));}
 }finally{dom.window.close();}}
});

test('Cycle51 handles explicit stock, packaging, unknown/out-of-stock and empty evidence without inventing recommendations',()=>{
 const p=(id,cost,extra={})=>({id,slug:'fixture-'+id,brand:'Fixture',name:'Fixture Eau de Parfum Spray 1 oz',type:'Eau de Parfum Spray 1 oz',size:'1 oz',price:cost,...extra});
 const fixtures=[p('cheap',1,{in_stock:false}),p('available',5,{in_stock:true,condition:'Unboxed <script>alert(1)</script>'}),p('other',10,{in_stock:true}),p('unknown',2)];
 const f=paa.facts({name:'Fixture'},fixtures),html=snapshot.render('fixture',f,{fixture:f},{fixture:{name:'Fixture'}},false,x=>'/es'+x),dom=new JSDOM(html);try{const d=dom.window.document;assert.equal(f.stock.inStock,2);assert.equal(f.stock.outOfStock,1);assert.equal(f.stock.unknown,1);assert.equal(f.lowestInStock.id,'available');assert.equal(d.querySelector('[data-brand-entry-price] a').getAttribute('href'),'/products/fixture-available');assert.match(d.querySelector('[data-brand-entry-detail]').textContent,/Unboxed/);assert.equal(d.querySelectorAll('script').length,0);assert.match(d.querySelector('[data-brand-stock-evidence]').textContent,/2 explicitly in-stock/);}finally{dom.window.close();}
 const out=paa.facts({name:'Fixture'},[fixtures[0]]);assert.match(snapshot.render('fixture',out,{fixture:out},{fixture:{name:'Fixture'}},true,x=>'/es'+x),/1 marcadas explícitamente como agotadas/);assert.match(snapshot.render('fixture',out,{fixture:out},{fixture:{name:'Fixture'}},false,x=>x),/Catalog entry price; explicitly out of stock/);
 const empty=paa.facts({name:'Empty'},[]);assert.doesNotThrow(()=>snapshot.render('empty',empty,{empty},{empty:{name:'Empty'}},false,x=>x));
});

test('Cycle51 all warm Worker brand lookups reuse indexed arrays and PDP stays under the unchanged startup limit',()=>{
 const worker=read('_worker.js'),start=worker.indexOf('const catalogIndexes = new WeakMap()'),end=worker.indexOf('async function getCachedCatalog',start),scope={};vm.runInNewContext(worker.slice(start,end)+';this.lookup=getBrandCatalogItems;',scope);
 const records=catalog.slice(),entries=records.entries.bind(records);let scans=0;records.entries=()=>{scans++;return entries();};records.filter=()=>{throw Error('Per-request full scans are forbidden');};
 for(const [slug,hub]of Object.entries(hubs)){if(slug==='mfk')continue;const first=scope.lookup(records,hub);assert.equal(first.length,facts[slug].count);for(let i=0;i<100;i++)assert.equal(scope.lookup(records,hub),first);}
 assert.equal(scans,1);const lean=read('public/assets/config-product.js');assert.ok(Buffer.byteLength(lean)<220000);assert.ok(Buffer.byteLength(lean)<100000);assert.ok(!lean.includes('data-brand-value-summary'));assert.ok(!worker.includes("require('./brand-value-summary"));
});
