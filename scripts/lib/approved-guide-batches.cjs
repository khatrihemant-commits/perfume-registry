'use strict';
// Only the two explicitly approved packages; no filesystem/prefix-based discovery.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function pairs(){
 const refined=require('../../deliverables/fragrance-guides-publication/articles.json').articles;
 const approval=require('../../deliverables/guide-asset-integration/approved-input.json');
 assert.equal(sha(fs.readFileSync(path.join(root,'deliverables/fragrance-guides-publication/articles.json'))),approval.articlesSHA256);
 const byURL=new Map(refined.map(a=>[a.url,a]));assert.equal(refined.length,66);assert.equal(byURL.size,66);
 const rows=refined.filter(a=>a.language==='en').map(a=>{const es=byURL.get(a.pairedUrl);assert.equal(es?.language,'es');assert.equal(es.pairedUrl,a.url);return {batch:'refined',en:a.url,es:es.url,titleEn:a.title,titleEs:es.title};});
 const cycle=require('../integrate-cycle138.cjs'),hashes=require('../data/cycle138-guide-hashes.json');
 assert.equal(cycle.data.pairs.length,50);
 for(const r of cycle.data.pairs){for(const lang of ['en','es'])assert.equal(cycle.sha(cycle.render(r,lang)),hashes['public/guide-content'+(lang==='es'?'-es':'')+'/'+r.slug+'.html'],'Approved Cycle138 HTML hash');rows.push({batch:'cycle138',en:'/guides/'+r.slug,es:'/es/guias/'+r.spanishSlug,titleEn:r.en.title,titleEs:r.es.title});}
 assert.equal(rows.length,83);const seen=new Set();for(const r of rows)for(const lang of ['en','es']){assert.match(r[lang],lang==='en'?/^\/guides\/[a-z0-9]+(?:-[a-z0-9]+)*$/:/^\/es\/guias\/[a-z0-9]+(?:-[a-z0-9]+)*$/);assert.ok(!seen.has(r[lang]),'Duplicate approved guide route');seen.add(r[lang]);}return rows;
}
module.exports={pairs};
