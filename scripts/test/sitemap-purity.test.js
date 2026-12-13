'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {inspect,audit}=require('../audit-sitemap-purity.cjs');
const base='https://www.perfumeregistry.com';
test('sitemap purity rejects aliases, utility noindex routes, non-www, query, slash and duplicates',()=>{
 const allowed=new Set([base+'/',base+'/guides/example']);
 const xml=urls=>'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>';
 assert.deepEqual(inspect(xml([...allowed]),allowed).errors,[]);
 for(const bad of ['https://perfumeregistry.com/guides/example',base+'/guides/example/',base+'/guides/example?q=x',base+'/track-order',base+'/brand/mfk'])assert.ok(inspect(xml([bad]),allowed).errors.length,bad);
 assert.ok(inspect(xml([base+'/',base+'/']),allowed).errors.some(e=>/Duplicate/.test(e)));
});
test('both generated sitemaps contain only unique known indexable canonical locations',async()=>{
 const report=await audit();assert.deepEqual(report.errors,[]);assert.ok(report.counts['sitemap.xml']>11000);assert.equal(report.httpChecked,0);
});
