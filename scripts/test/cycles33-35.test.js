'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const {eligible,delta}=require('../submit-indexnow'),{inspect}=require('../audit-sitemap-purity.cjs');
const base='https://www.perfumeregistry.com';
test('canonical submission and sitemap gates reject URL-parser normalization aliases and malformed entries',()=>{
 const good=base+'/products/example',allowed=new Set([good]);
 const xml=value=>'<urlset><url><loc>'+value+'</loc></url></urlset>';
 assert.equal(eligible(good),true);
 for(const bad of ['https://WWW.perfumeregistry.com/products/example',base+':443/products/example',base+'/products/x/../example',base+'/products/%2e/example',good+'?',good+'#', ' '+good]){
  assert.equal(eligible(bad),false,bad);assert.ok(inspect(xml(bad),allowed).errors.length,bad);
 }
 assert.deepEqual(delta({[good]:'same'},{[good]:'same',[base+'/products/x/../example']:'new'}),[]);
 for(const value of ['<!DOCTYPE urlset>'+xml(good),'<urlset><url></url><url><loc>'+good+'</loc></url></urlset>', '<urlset><url><loc>'+good+'</loc><loc>'+good+'</loc></url></urlset>'])assert.ok(inspect(value,allowed).errors.length);
});
test('priority buying criteria precede long article copy once in EN and ES, with accessible comparisons',()=>{
 const {load,render}=require('../generate-citation-guides.cjs'),{record}=require('../sync-guide-translations.cjs'),catalog=require('../../products.json');
 for(const slug of ['best-beginner-fragrances-for-men','best-date-night-colognes-men','best-office-colognes-for-men','best-winter-colognes-for-men','best-niche-unisex-fragrances-2024']){
  const guide=load()[slug];for(const html of [render(guide,catalog),record(guide).html]){const dom=new JSDOM(html);try{const d=dom.window.document,answer=d.querySelector('[data-query-intent]');assert.equal(d.querySelectorAll('h1').length,1,slug);assert.equal(d.querySelectorAll('[data-query-intent]').length,1,slug);assert.ok(answer,slug);const headings=[...d.querySelectorAll('h2')],criteria=answer.querySelector('h2'),early=d.querySelector('[data-cycle71-answer] h2');assert.equal(headings[early?1:0],criteria,slug);if(early)assert.equal(headings[0],early,slug);assert.ok(!answer.previousElementSibling||answer.previousElementSibling.matches('[data-cycle71-answer],p,h1'),slug);for(const table of d.querySelectorAll('table')){assert.ok(table.querySelector('caption'),slug);for(const th of table.querySelectorAll('thead th'))assert.equal(th.getAttribute('scope'),'col',slug);}}finally{dom.window.close();}}
 }
});
test('brand catalog comparisons have localized captions, column scopes and escaped house names',()=>{
 const presentation=require('../lib/seo-presentation.cjs').createSeoPresentation();
 for(const es of [false,true]){const dom=new JSDOM(presentation.brandIndex({name:'House <sample>',catalogContext:'Current exact editions',catalogContextEs:'Versiones concretas'},[],es));try{const d=dom.window.document;assert.match(d.querySelector('caption').textContent,/House <sample>/);assert.equal(d.querySelectorAll('th[scope=col]').length,4);assert.equal(d.querySelector('sample'),null);}finally{dom.window.close();}}
});

test('new priority-house comparisons use only exact catalog facts without inventing house-wide claims',()=>{
 const presentation=require('../lib/seo-presentation.cjs').createSeoPresentation();
 for(const name of ['Dior','Chanel','Creed'])for(const es of [false,true]){const html=presentation.brandIndex({name},[{slug:'edition',name:'Exact edition',type:'EDT',size:'1 oz',id:'abc'}],es);const dom=new JSDOM(html);try{const d=dom.window.document;assert.equal(d.querySelectorAll('tbody tr').length,1);assert.deepEqual([...d.querySelectorAll('td')].map(n=>n.textContent),['Exact edition','EDT','1 oz','abc']);assert.equal(d.querySelector('a').getAttribute('href'),(es?'/es/productos/':'/products/')+'edition');assert.doesNotMatch(html,/ratingValue|aggregateRating|gtin|mpn/);}finally{dom.window.close();}}
 assert.equal(presentation.brandIndex({name:'Unreviewed house'},[]),'');
});
