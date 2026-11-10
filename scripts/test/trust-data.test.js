'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const policy=require('../../assets/catalog-policy.js');
const read=p=>fs.readFileSync(path.resolve(__dirname,'../..',p),'utf8');
test('missing/invalid review data never becomes invented reviews and supplied valid summaries survive',()=>{
 for(const p of [null,{}, {id:'551396',name:'Example'}, {rating:6,reviews:10},{rating:4.8,reviews:0},{rating:4.8,reviews:'unknown'},{rating:4.8,reviews:1.5}])assert.deepEqual(policy.reviewSummary(p),{rating:'',reviews:'',count:''});
 const p={rating:4.2,reviewCount:17};assert.deepEqual(policy.reviewSummary(p),{rating:'4.2',reviews:'17',count:'17'});assert.deepEqual(p,{rating:4.2,reviewCount:17});
});
test('photo policy never derives an image from SKU, logo or placeholder',()=>{
 for(const p of [{id:123},{image:'javascript:alert(1)'},{image:'https://example.com/noimage_n1.gif'},{image:'https://www.perfumeregistry.com/assets/logo.png'}])assert.equal(policy.productImage(p),'');
 assert.equal(policy.productImage({image:'https://supplier.example/exact.jpg'}),'https://supplier.example/exact.jpg');
});
function browser(){const dom=new JSDOM('<main></main>',{url:'https://www.perfumeregistry.com/',runScripts:'outside-only'});const w=dom.window;w.setInterval=()=>0;w.setTimeout=()=>0;w.scrollTo=()=>{};for(const n of ['renderHome','renderCart','renderWishBadge','initNewsletterForm','initAnnounceRotator','initQuiz','renderProductDetail'])w[n]=()=>{};w.fetch=async()=>({ok:false});w.eval(read('assets/config.js'));w.eval(read('assets/catalog-policy.js'));return dom;}
test('both schema injectors omit missing MPN/photos, preserve genuine data and do not generate ratings',()=>{
 for(const file of ['assets/core.js','assets/app-v2.js']){
  const dom=browser();try{const w=dom.window;w.eval(read(file));const p={id:'12345',slug:'example',name:'Example',brand:'Designer',price:25};
   assert.equal(w.getRatingAndReviews(p).rating,'');assert.equal(p.rating,undefined);
   w.injectProductSchema(p);let schema=JSON.parse(w.document.getElementById('json-ld-product-schema').textContent);
   assert.equal(schema.sku,'12345');assert.equal(schema.mpn,undefined);assert.equal(schema.image,undefined);assert.equal(schema.aggregateRating,undefined);
   w.injectProductSchema({...p,mpn:'MAKER-42',image:'https://supplier.example/exact.jpg',rating:4.2,reviews:17});schema=JSON.parse(w.document.getElementById('json-ld-product-schema').textContent);
   assert.equal(schema.mpn,'MAKER-42');assert.deepEqual(schema.image,['https://supplier.example/exact.jpg']);
   w.injectProductSchema({...p,id:undefined});schema=JSON.parse(w.document.getElementById('json-ld-product-schema').textContent);assert.equal(schema.sku,undefined);assert.equal(schema.mpn,undefined);assert.equal(w.getRatingAndReviews({rating:4.2,reviews:17}).reviews,'17');
  }finally{dom.window.close();}
 }
});
test('browser cards omit review UI and guessed photo requests when data is absent',()=>{
 const dom=browser();try{const w=dom.window;w.eval(read('assets/core.js'));w.eval(read('assets/view.js'));const html=w.productCard? w.productCard({id:'123',slug:'example',name:'Example',brand:'Designer',price:25}):null;
 // Locate the public card renderer used by real storefront routes.
 assert.ok(html,'public card renderer exists');const doc=new JSDOM(html).window.document;
 assert.equal(doc.querySelector('.p-rating'),null);assert.equal(doc.querySelector('img'),null);assert.match(doc.body.textContent,/Photo unavailable/);
 }finally{dom.window.close();}
});
test('authored shells contain no synthetic quiz testimonials and no blanket seal/batch verification claims',()=>{
 for(const f of ['index.html','page-template.html']){
  const dom=new JSDOM(read(f));try{for(const s of dom.window.document.querySelectorAll('script[type="application/ld+json"]')){let data;try{data=JSON.parse(s.textContent)}catch{continue}if(data['@type']==='WebApplication'){assert.equal(data.aggregateRating,undefined);assert.equal(data.review,undefined);}}}finally{dom.window.close();}
 }
 for(const file of ['assets/view.js','assets/core.js','assets/collection-schema.js','index.html','SEO-SSR.js','SEO-SSR-spanish.js','SEO-SSR-staging.js'])assert.doesNotMatch(read(file),/factory batch verification|original cellophane seals|Shop verified batch-coded|Batch-code verified|Factory-sealed bottles with batch code verification/);
});
