'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process'),path=require('node:path');
test('supplier continuity guard rejects removal, rename, duplicate identity and protected-source drift',()=>{
 const r=spawnSync('python3',['-m','unittest','discover','-s','scripts/test','-p','test_catalog_continuity_guard.py'],{cwd:path.resolve(__dirname,'../..'),encoding:'utf8',timeout:30000});assert.equal(r.status,0,(r.stdout||'')+(r.stderr||'')+(r.error||''));
});
test('accepted 24114 immutable canonical sitemap URLs and 23 protected source hashes are restored',()=>{
 const baseline=require('../cycle63-64-legacy-urls.json'),current=['sitemap.xml','sitemap-es.xml'].flatMap(f=>[...fs.readFileSync(f,'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])).sort();const present=new Set(current);assert.equal(baseline.urls.length,24114);const retired=new Set(['https://www.perfumeregistry.com/es/guias/diferencias-entre-edt-edp-y-parfum','https://www.perfumeregistry.com/guides/difference-between-edt-edp-parfum']);assert.deepEqual(baseline.urls.filter(url=>!present.has(url)&&!retired.has(url)),[],'Published canonical URLs must be append-only');for(const [file,hash]of Object.entries(require('../cycle58-protected.json')))assert.equal(crypto.createHash('sha256').update(require('../lib/wrangler-keep-vars-boundary.cjs').restore(file,fs.readFileSync(file))).digest('hex'),hash,file);
});
