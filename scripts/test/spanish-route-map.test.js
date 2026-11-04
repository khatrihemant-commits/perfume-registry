'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
test('draft Spanish route map covers core routes and configured guides without collisions',()=>{
 const root=path.resolve(__dirname,'../..'),routes=JSON.parse(fs.readFileSync(path.join(root,'scripts/spanish-route-map.json'),'utf8'));
 const context={window:{},document:{getElementById(){}}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/config.js'),'utf8'),context);
 for(const slug of Object.keys(context.window.GUIDES_DATA_RAW))assert.ok(routes['/guides/'+slug],`Missing guide ${slug}`);
 assert.equal(routes['/guides/best-office-colognes-for-men'],'/es/guias/mejores-colonias-para-oficina-para-hombre');
 const values=Object.values(routes);assert.equal(new Set(values).size,values.length);for(const value of values)assert.match(value,/^\/es(?:\/[a-z0-9-]+)*$/);
});
