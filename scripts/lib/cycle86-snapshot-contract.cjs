'use strict';
// Offline test contract only: Cycle86's seven edited heroes use DOM serialization.
// Preserve exact bytes everywhere else and the complete expected snapshot DOM here.
const assert=require('node:assert/strict'),{JSDOM}=require('jsdom'),allowed=new Set(require('./cycle86-parity.cjs').hubs.map(h=>h.brand));
function verify(hero,expected,slug){if(!allowed.has(slug)){assert.ok(hero.includes(expected),slug+' snapshot bytes');return true;}const actual=new JSDOM(hero),reference=new JSDOM(expected);try{const a=actual.window.document.querySelectorAll('[data-brand-catalog-snapshot]'),b=reference.window.document.querySelectorAll('[data-brand-catalog-snapshot]');assert.equal(a.length,1,slug+' exactly one actual snapshot');assert.equal(b.length,1,slug+' exactly one reference snapshot');assert.equal(actual.window.document.querySelectorAll('[data-cycle86-hub]').length,1,slug+' only approved hero serialization scope');assert.equal(a[0].outerHTML,b[0].outerHTML,slug+' complete snapshot DOM/text/attributes unchanged');return true;}finally{actual.window.close();reference.window.close();}}
module.exports={verify};
