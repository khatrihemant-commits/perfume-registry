'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {classify,buildRows}=require('../export-perfume-migration-review.cjs');
const reservations={exactPaths:['/','/guides','/guides/shared'],reservedPrefixes:['/api/','/assets/']};
test('clothing exact paths and reserved prefixes block candidates without reserving all guides/products',()=>{
 for(const p of ['/','/guides/','/guides/shared','/api/checkout','/assets/a.js'])assert.equal(classify(p,reservations),true,p);
 for(const p of ['/guides/perfume','/products/example','/guides/shared-other'])assert.equal(classify(p,reservations),false,p);
});
test('missing and ambiguous identities remain unresolved, including current slug collisions',()=>{
 const history={owners:{old:['1'],missing:['2'],ambiguous:['1','2'],current:['2']},canonicalSlugs:{}};
 const rows=buildRows(history,[{id:'1',slug:'current',size:'3 oz'}],{},reservations);
 assert.ok(rows.filter(r=>r.sourcePath.endsWith('/old')).every(r=>r.destination.endsWith('/current')));
 for(const slug of ['missing','ambiguous','current'])assert.ok(rows.filter(r=>r.sourcePath.endsWith('/'+slug)).every(r=>r.destination===null));
 assert.ok(rows.every(r=>r.approval==='not_approved'&&!r.historicalRangOutletVerified&&r.liveStatus==='not_checked'));
});
test('approved archive remains an offline candidate, guide collisions are flagged, no whole-site rule is exported',()=>{
 const slug='maison-alhambra-b-a-d-homme-eau-de-parfum-spray-3-4-oz';
 const rows=buildRows({owners:{old:['562425']},canonicalSlugs:{'562425':slug}},[],{'/guides/shared':'/es/guias/shared','/':'/es'},reservations);
 assert.equal(rows.length,8);
 assert.ok(rows.filter(r=>r.kind==='product').every(r=>r.destination.endsWith(slug)&&r.destinationReadiness.includes('archive')));
 assert.ok(rows.filter(r=>r.sourcePath==='/guides/shared').every(r=>r.clothingConflict));
 assert.ok(rows.every(r=>r.sourcePath!=='/'&&r.queryPolicy==='unreviewed_do_not_deploy'));
});
