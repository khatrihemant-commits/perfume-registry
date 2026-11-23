'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const worker = fs.readFileSync(path.join(__dirname, '../../_worker.js'), 'utf8');
function load() {
 const start = worker.indexOf('const catalogIndexes = new WeakMap();');
 const end = worker.indexOf('\nasync function getCachedCatalog', start);
 assert.ok(start > 0 && end > start);
 return vm.runInNewContext(worker.slice(start, end) + '\ngetCatalogIndexes;');
}
test('snapshot lookup preserves exact identity and first Array.find match semantics', () => {
 const lookup = load();
 const first = {id: 123, slug: 'first'}, duplicate = {id: '123', slug: 'first'};
 const catalog = [first, duplicate, {id: '456', slug: 'second'}];
 const index = lookup(catalog);
 assert.equal(index.byId.get('123'), first);
 assert.equal(index.bySlug.get('first'), first);
 assert.equal(index.byId.has('missing'), false);
 assert.equal(index.bySlug.get('FIRST'), undefined);
 assert.equal(lookup(catalog), index);
});
test('fresh catalog snapshots get fresh indexes without stale aliases or added TTL', () => {
 const lookup = load();
 const old = [{id: '1', slug: 'old'}], fresh = [{id: '1', slug: 'new'}];
 assert.equal(lookup(old).bySlug.has('old'), true);
 assert.equal(lookup(fresh).bySlug.has('old'), false);
 assert.equal(lookup(fresh).byId.get('1'), fresh[0]);
 assert.notEqual(lookup(old), lookup(fresh));
});
test('catalog indexes eliminate repeated exact route scans and share brand selection', () => {
 assert.doesNotMatch(worker, /catalog\.find\(p=>String\(p\.id\)===|catalog\.find\(p=>p\.slug===/);
 assert.match(worker, /const links=items\.map/);
 assert.match(worker, /const CATALOG_CACHE_TTL = 300000/);
});
