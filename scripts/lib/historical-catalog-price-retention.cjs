'use strict';
// A price unchanged in the original integration ledger can change in later
// supplier refreshes. Reconstruct only exact SKU-linked price facts not already
// handled by that ledger; the caller still checks the complete historical hash.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const historical=new Map(JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'../data/catalog-integration-historical.json.gz')))).map(p=>[p.slug,p]));
function restore(source,record){
 if(!record.prices)return source;
 const current=new Map(require('../../products.json').map(p=>[p.slug,p])),retail=require('../../assets/catalog-policy.js').retailPrice,facts=new Map();
 for(const m of source.matchAll(/<li><a href="\/(?:products|es\/productos)\/([^"/]+)">[^<]*<\/a>\s*—\s*((?:USD\s*|US\$\s*|\$\s*)\d[\d,.]*)/g))facts.set(m.index+m[0].lastIndexOf(m[2]),m[1]);
 const patched=new Set(record.prices.patches.map(p=>p.index));let index=0;
 return source.replace(/(?:USD\s*|US\$\s*|\$\s*)\d[\d,.]*/g,(value,offset)=>{const skip=patched.has(index++),slug=facts.get(offset);if(skip||!slug)return value;const a=historical.get(slug),b=current.get(slug);assert.ok(a&&b,'Missing catalog price identity: '+slug);assert.equal(value.replace(/^(?:USD\s*|US\$\s*|\$\s*)/,''),retail(b.price).toFixed(2),'Unreviewed current snapshot price: '+slug);return value.replace(/\d[\d,.]*$/,retail(a.price).toFixed(2));});
}
module.exports={restore};
