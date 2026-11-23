'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
test('bilingual feeds are real XML assets with unique canonical IDs, translated content and fail-closed routing',async()=>{
 const report=await require('../audit-cycle37.cjs').audit();assert.equal(report.passed,true);assert.equal(report.feeds.length,4);assert.equal(report.routes.length,4);
});
test('Spanish product XML reuses price/stock/identifier rules without modifying English output',()=>{
 const {item}=require('../sync-feed-prices.cjs'),p={id:'real-1',slug:'example',name:'Example Eau De Parfum Spray',brand:'House',type:'Eau De Parfum Spray',price:20,image:'https://example.com/photo.jpg',gtin:'1234567890123'};
 const en=item(p),es=item(p,{language:'es'});assert.match(en,/<g:link>https:\/\/www.perfumeregistry.com\/products\/example<\/g:link>/);assert.match(es,/<g:link>https:\/\/www.perfumeregistry.com\/es\/productos\/example<\/g:link>/);
 for(const key of ['id','price','availability','brand','condition'])assert.equal(es.match(new RegExp('<g:'+key+'>(.*?)</g:'+key+'>'))[1],en.match(new RegExp('<g:'+key+'>(.*?)</g:'+key+'>'))[1]);
 assert.doesNotMatch(es,/<g:gtin>|<g:mpn>|rating/);assert.match(es,/Marca: House/);assert.equal(item(p),en);assert.throws(()=>item(p,{language:'fr'}),/Unsupported/);
});
test('Spanish guide RSS requires an existing canonical route and committed translation',()=>{
 const {guideRSS}=require('../generate-link-assets.cjs');assert.throws(()=>guideRSS({x:{slug:'missing-route',title:'Missing'}},{language:'es'}),/Missing canonical/);assert.throws(()=>guideRSS({}, {language:'fr'}),/Unsupported/);
});
