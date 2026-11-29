'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {fingerprint,indexable}=require('../lib/indexnow-fingerprint.cjs'),{eligible,delta}=require('../submit-indexnow.js');
const origin='https://www.perfumeregistry.com',url=origin+'/products/example';
function page({price=29,stock='InStock',body='Exact product',date='2026-11-07',footer='old directory',meta='Edition'}={}){return '<title>'+meta+'</title><meta name="description" content="Compare editions"><link href="'+url+'" rel="canonical"><header>Site nav</header><main><section id="view-product"><h1>'+body+'</h1></section><aside hidden>changed hidden copy</aside></main><footer>'+footer+'</footer><script type="application/ld+json">'+JSON.stringify({'@type':'Product',sku:'test',offers:{price,availability:stock,validFrom:date}})+'</script>';}
test('IndexNow semantic product fingerprints ignore observed dates/chrome and detect price, stock, content and metadata',()=>{
 const first=fingerprint(page(),url);for(const options of [{date:'2026-11-08'},{footer:'different global directory'}])assert.equal(fingerprint(page(options),url),first);
 for(const options of [{price:30},{stock:'OutOfStock'},{body:'Changed edition guidance'},{meta:'Different edition'}])assert.notEqual(fingerprint(page(options),url),first);
 assert.throws(()=>fingerprint('<h1>missing content</h1>',url),/Missing rendered page content/);
});
test('IndexNow canonical and noindex validation handles reordered attributes, bot directives and duplicate canonicals',()=>{
 const headers=new Headers();assert.equal(indexable(page(),headers,url),true);
 for(const extra of ['<meta content="noindex,follow" name="robots">','<meta name="bingbot" content="none">','<link rel="canonical" href="'+url+'">'])assert.equal(indexable(page()+extra,headers,url),false);
 assert.equal(indexable(page(),new Headers({'x-robots-tag':'noindex'}),url),false);assert.equal(indexable(page(),headers,url+'/other'),false);
 for(const path of ['/shop','/privacy','/cart','/checkout','/track-order','/es/seguimiento-de-pedido','/catalog/page/1'])assert.equal(eligible(origin+path),false);
 assert.deepEqual(delta({[url]:'same',[origin+'/guides/retired']:'old'},{[url]:'same'}),[]);
 for(const path of ['/products/a','/brand/kilian','/guides/example','/es/productos/a','/es/marca/risala','/es/guias/ejemplo'])assert.equal(eligible(origin+path),true);
});
test('real GTIN/MPN identifiers are preserved only with valid lengths/check digits, never guessed from SKU',()=>{
 const ids=require('../lib/seo-presentation.cjs').createSeoPresentation().identifiers;
 assert.deepEqual(ids({id:'123'}),{sku:'123'});assert.deepEqual(ids({id:'123',mpn:' VERIFIED-MPN ',gtin:'4006381333931'}),{sku:'123',mpn:'VERIFIED-MPN',gtin13:'4006381333931'});
 for(const gtin of ['4006381333932','00000000','not-a-gtin','1234567'])assert.deepEqual(ids({id:'123',gtin}),{sku:'123'});
 assert.deepEqual(ids({id:'123',gtin12:'4006381333931'}),{sku:'123'});
});
test('query sections use current under-$50 listing prices, exact destinations and no unsupported clone percentage',()=>{
 const {render}=require('../lib/query-intent.cjs'),catalog=require('../../products.json'),policy=require('../../assets/catalog-policy.js');
 for(const spanish of [false,true]){const html=render({slug:'best-affordable-fragrances-under-50'},catalog,spanish);assert.ok(html.includes('data-query-intent'));for(const match of html.matchAll(/href="\/(?:es\/productos|products)\/([^"]+)"/g)){const p=catalog.find(p=>p.slug===match[1]);assert.ok(p);assert.ok(policy.retailPrice(p.price)<50);}assert.doesNotMatch(html,/href="undefined"/);}
 const g=require('../generate-citation-guides.cjs').load()['club-de-nuit-intense-man-vs-aventus'];assert.doesNotMatch(JSON.stringify(g),/90-95%|90%\+|Beast-mode|9-12 hour|12\+ hour/);assert.match(g.items[0].body,/supplier/i);
});
test('all eight requested brand tables contain each exact current SKU in both languages, without claiming historical completeness',()=>{
 const data=require('../data/cycle18-brands.json'),config=require('../audit-guide-library.cjs').config(),catalog=require('../../products.json'),tools=require('../lib/seo-presentation.cjs').createSeoPresentation();
 for(const entry of data){const hub=config.BRAND_HUBS[entry.slug],items=catalog.filter(p=>p.brand===entry.catalogBrand);assert.ok(items.length);for(const es of [false,true]){const html=tools.brandIndex(hub,items,es);assert.equal((html.match(/<tr>/g)||[]).length,items.length+1);for(const p of items)assert.ok(html.includes('<td>'+p.id+'</td>'));}assert.equal(config.BRAND_FAQS[entry.slug].length,10);}
 assert.match(config.BRAND_HUBS['ralph-lauren'].catalogContext,/not a complete release history/);
});
test('Offer parity audit detects catalog/merchant field drift without changing retail policy',()=>{
 const p=require('../../products.json').find(p=>p.id==='535900'),html=fs.readFileSync(path.resolve(__dirname,'../../public/products',p.slug+'.html'),'utf8');
 const schemas=[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1])),schema=schemas.find(x=>x['@type']==='Product'),{inspect}=require('../audit-catalog-offers.cjs');assert.deepEqual(inspect(schema,p),[]);
 for(const key of ['price','priceCurrency','availability','itemCondition','shippingDetails','hasMerchantReturnPolicy']){const broken=JSON.parse(JSON.stringify(schema));delete broken.offers[key];assert.ok(inspect(broken,p).length,key);}
 for(const key of ['brand','sku']){const broken=JSON.parse(JSON.stringify(schema));delete broken[key];assert.ok(inspect(broken,p).length,key);}
});
