'use strict';
// Exact additive removal for historical sitemap byte assertions, not a baseline repin.
const assert=require('node:assert/strict'),rows=require('../../deliverables/buyer-roadmap-pairs-6-10-publication/pairs.json'),base='https://www.perfumeregistry.com';
function withoutNewEntries(xml,lang){xml=require('./roadmap-fifteen-test-boundary.cjs').withoutNewEntries(xml,lang);for(const p of rows){const entry='<url><loc>'+base+p[lang]+'</loc>'+['en','es','x-default'].map(l=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+base+p[l==='x-default'?'en':l]+'"/>').join('')+'</url>\n';assert.equal(xml.split(entry).length,2);xml=xml.replace(entry,'');}return xml;}
module.exports={withoutNewEntries};
