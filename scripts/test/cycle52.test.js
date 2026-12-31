'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{JSDOM}=require('jsdom');
const paa=require('../lib/brand-paa.cjs'),selection=require('../lib/brand-selection-path.cjs'),snapshot=require('../lib/brand-catalog-snapshot.cjs');
const read=p=>fs.readFileSync(p,'utf8'),facts=require('../../assets/brand-paa-facts.json'),snapshots=require('../../assets/brand-paa-snapshots.json'),catalog=require('../../products.json'),routes=require('../spanish-route-map.json');
test('Cycle52 every localized shortlist links unique actual brand records, or the brand hub when no orderable line matches, with exact price, size and condition evidence',()=>{
 let checked=0;for(const [slug,f]of Object.entries(facts)){
  const expected=selection.choices(f);assert.ok(expected.length<=3);assert.equal(new Set(expected.map(p=>p.id)).size,expected.length);
  for(const es of [false,true]){const dom=new JSDOM(snapshots[slug][es?'es':'en']);try{const d=dom.window.document,section=d.querySelector('[data-brand-selection-path]'),rows=[...section.querySelectorAll('[data-brand-selection-id]')];assert.ok(section.textContent.includes(f.name));assert.doesNotMatch(section.textContent,paa.prohibited);assert.doesNotMatch(section.textContent,/US fragrance discounters|no expired|batch.code|factory sealed|best price|guaranteed savings/i);assert.match(section.textContent,es?/no recomendaciones con existencias verificadas/:/not verified in-stock recommendations/);assert.equal(d.querySelectorAll('table tr').length,5);assert.equal(d.querySelectorAll('script').length,0);
   if(!expected.length){const enHub='/brand/'+slug,hub=es?(routes[enHub]||'/es/marca/'+slug):enHub;assert.equal(rows.length,1,slug+' hub fallback row');assert.equal(rows[0].dataset.brandSelectionId,'hub-'+slug);assert.equal(rows[0].querySelector('a').getAttribute('href'),hub);}
   else{assert.deepEqual(rows.map(el=>el.dataset.brandSelectionId),expected.map(p=>p.id));
    rows.forEach((row,i)=>{const p=expected[i],actual=catalog.find(r=>String(r.id)===p.id);assert.ok(actual);assert.equal(actual.slug,p.slug);assert.equal(row.querySelector('a').textContent,p.title);assert.ok(row.querySelector('a').getAttribute('href').startsWith(es?'/es/productos/':'/products/'));assert.ok(row.textContent.includes(p.price.toFixed(2)));assert.ok(row.textContent.includes(p.size));
     const labels=es?{inStock:'existencias indicadas explícitamente',outOfStock:'ficha marcada como agotada',other:'otro estado de disponibilidad',unknown:'disponibilidad sin verificar'}:{inStock:'explicitly in stock',outOfStock:'explicitly out of stock',other:'other availability status',unknown:'availability unverified'};
     assert.equal(p.stock,paa.stockEvidence(actual),p.id+' stock evidence');assert.ok(row.textContent.includes(labels[p.stock]),p.id+' availability label');});}
   checked++;
  }finally{dom.window.close();}}
 }assert.equal(checked,282);
});

test('Cycle52 explicit stock choices exclude archived/inactive and contradictory records; fallback is bounded and safe',()=>{
 const make=(id,price,extra={})=>({id,slug:'fixture-'+id,brand:'Fixture',name:'Fixture Eau de Parfum Spray 1 oz',type:'Eau de Parfum Spray 1 oz',size:'1 oz',price,...extra});
 const records=[make('inactive',1,{in_stock:true,active:false}),make('archived',1,{in_stock:true,status:'archived'}),make('out',2,{in_stock:false}),make('conflict',3,{in_stock:true,availability:'out_of_stock'}),make('a',5,{in_stock:true,condition:'Retail Box'}),make('b',6,{in_stock:true,condition:'Tester'}),make('c',7,{in_stock:true,condition:'Unboxed'}),make('d',8,{in_stock:true})];
 const f=paa.facts({name:'Fixture'},paa.itemsFor({name:'Fixture'},paa.indexCatalog(records))),chosen=selection.choices(f);assert.deepEqual(chosen.map(p=>p.id),['a','b','c']);assert.equal(f.stock.inStock,4);assert.equal(f.stock.unknown,1);assert.equal(f.stock.outOfStock,1);
 const html=snapshot.render('fixture',f,{fixture:f},{fixture:{name:'Fixture'}},false,p=>p),dom=new JSDOM(html);try{const d=dom.window.document;assert.equal(d.querySelectorAll('[data-brand-selection-id]').length,3);assert.match(d.querySelector('[data-brand-selection-path]').textContent,/Retail Box/);assert.match(d.querySelector('[data-brand-selection-path]').textContent,/Tester/);assert.match(d.querySelector('[data-brand-selection-path]').textContent,/Unboxed/);assert.match(d.querySelector('[data-brand-selection-path]').textContent,/Explicitly confirmed records/);}finally{dom.window.close();}
 const unknown=paa.facts({name:'Fixture'},[make('one',2)]);assert.deepEqual(selection.choices(unknown).map(p=>p.id),['one']);assert.deepEqual(selection.choices(paa.facts({name:'Fixture'},[])),[]);
 const unsafe={...unknown.entry,title:'Fixture <script>alert(1)</script>',condition:'<img src=x onerror=alert(1)>'};const safeHtml=snapshot.render('fixture',{...unknown,entry:unsafe,lowestUnit:unsafe},{fixture:unknown},{fixture:{name:'Fixture'}},false,p=>p),parsed=new JSDOM(safeHtml);try{assert.equal(parsed.window.document.querySelectorAll('script,img').length,0);}finally{parsed.window.close();}
});

test('Cycle52 stock evidence parser accepts only explicit supported labels, not inherited object names',()=>{
 for(const value of ['toString','constructor','__proto__','hasOwnProperty',{},null,undefined,'available','IN_STOCK'])assert.equal(paa.stockEvidence({availability:value}),'unknown');
 for(const [availability,expected]of [['in_stock','inStock'],['out_of_stock','outOfStock'],['pre_order','other'],['backorder','other']])assert.equal(paa.stockEvidence({availability}),expected);
 assert.equal(paa.stockEvidence({in_stock:false,availability:'in_stock'}),'unknown');assert.equal(paa.stockEvidence({in_stock:true,availability:'out_of_stock'}),'unknown');assert.equal(paa.stockEvidence({in_stock:true}),'inStock');assert.equal(paa.stockEvidence({in_stock:'true'}),'unknown');
});

test('Cycle52 edge snapshot export excludes unused Spanish HTML and preserves every EN snapshot (exact bytes or scoped Cycle86 DOM parity); PDP stays decoupled',()=>{
 const scope={};vm.runInNewContext(read('assets/brand-faqs-worker.mjs').replace('export const','const')+';this.faq=BRAND_FAQS;',scope);assert.equal(Object.keys(scope.faq).length,141);
 for(const [slug,value]of Object.entries(scope.faq.snapshots)){assert.deepEqual(Object.keys(value),['en']);assert.equal(value.en,snapshots[slug].en);assert.ok(snapshots[slug].es.includes('data-brand-selection-path'));}
 const bytes=Buffer.byteLength(read('assets/brand-faqs-worker.mjs'));assert.ok(bytes<1613999,'must remain smaller than merged Cycle51 edge module');const lean=read('public/assets/config-product.js');assert.ok(Buffer.byteLength(lean)<100000);assert.ok(Buffer.byteLength(lean)<220000);assert.ok(!lean.includes('data-brand-selection-path'));
 const worker=read('_worker.js');assert.ok(worker.includes('getBrandPageArtifact(hubSlug,env,request)'));assert.equal(Object.keys(scope.faq.snapshots).length,0);for(const slug of Object.keys(facts)){const page=JSON.parse(read('public/assets/brand-pages/'+slug+'.json'));require('../lib/cycle86-snapshot-contract.cjs').verify(page.hero,snapshots[slug].en,slug);}assert.ok(!worker.includes('brand-selection-path.cjs'));
});
