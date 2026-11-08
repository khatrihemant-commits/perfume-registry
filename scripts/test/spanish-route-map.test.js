'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
test('draft Spanish route map covers core routes and configured guides without collisions',()=>{
 const root=path.resolve(__dirname,'../..'),routes=JSON.parse(fs.readFileSync(path.join(root,'scripts/spanish-route-map.json'),'utf8'));
 const context={window:{},document:{getElementById(){}}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/config.js'),'utf8'),context);
 for(const [slug,guide] of Object.entries(context.window.GUIDES_DATA_RAW)){
  if(guide.englishOnly===true){assert.ok(['lattafa-ajayeb-dubai-scent-price-guide','calvin-klein-perfume-best-popular-beauty-guide'].includes(slug));assert.equal(routes['/guides/'+slug],undefined);}
  else assert.ok(routes['/guides/'+slug],`Missing guide ${slug}`);
 }
 assert.equal(routes['/guides/best-office-colognes-for-men'],'/es/guias/mejores-colonias-para-oficina-para-hombre');
 const values=Object.values(routes);assert.equal(new Set(values).size,values.length);for(const value of values)assert.match(value,/^\/es(?:\/[a-z0-9-]+)*$/);
});
test('storefront maps Spanish paths to English routes without changing brand or product names',()=>{
 const root=path.resolve(__dirname,'../..'),ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/spanish-routes.js'),'utf8'),ctx);const {spanishRouteToEnglish:en,englishRouteToSpanish:es}=ctx.window;
 for(const [a,b] of Object.entries(JSON.parse(fs.readFileSync(path.join(root,'scripts/spanish-route-map.json'),'utf8')))){assert.equal(es(a),b);assert.equal(en(b),a);}
 assert.equal(es('/products/dior-sauvage-edp-3-4-oz'),'/es/productos/dior-sauvage-edp-3-4-oz');assert.equal(en('/es/productos/dior-sauvage-edp-3-4-oz'),'/products/dior-sauvage-edp-3-4-oz');assert.equal(es('/brand/dior'),'/es/marca/dior');assert.equal(en('/es/marca/dior'),'/brand/dior');assert.equal(en('/es/faq'),'/faq');assert.equal(en('/fr/faq'),'/fr/faq');
});
