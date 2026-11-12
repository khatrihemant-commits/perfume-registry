'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('search submissions build ignored production fixtures unconditionally before full tests and live checks',()=>{
 const source=fs.readFileSync(path.resolve(__dirname,'../../.github/workflows/auto-index.yml'),'utf8');
 const build=source.indexOf('- name: Build production fixtures before regression tests'),tests=source.indexOf('- name: Test indexing automation'),wait=source.indexOf('- name: Wait for this push to be live'),submit=source.indexOf('- name: Fetch and validate shared sitemap snapshot');
 assert.ok(build>0&&build<tests&&tests<wait&&wait<submit);
 const step=source.slice(build,tests);assert.match(step,/run: bash build\.sh/);assert.doesNotMatch(step,/\bif:/);assert.equal((source.match(/run: bash build\.sh/g)||[]).length,1);
 assert.match(source,/set -euo pipefail/);assert.match(source,/--test-concurrency=2/);assert.match(source,/--test-reporter=junit/);assert.match(source,/tee "\$REPORT_DIR\/tests\.tap"/);
 assert.match(source,/- name: Save submission reports\s+if: \$\{\{ !cancelled\(\) \}\}/);
});
