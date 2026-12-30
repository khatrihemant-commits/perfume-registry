'use strict';
// Two explicit catalog-identity advances; the captured historical baseline is
// never rewritten. Both the baseline and the complete new rendered signature
// are pinned, and the advance is valid only for the exact active catalog SKU.
// Any later content, redirect or identity change remains a ranking failure.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const raw=fs.readFileSync(path.join(__dirname,'../data/spanish-ranking-catalog-advance.json'));
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
assert.equal(sha(raw),'397c369acc9f7280993d85d9ad2048b52125bbc30e13e903b897525dbe2551fb','Protected catalog-advance fixture changed');
const rows=JSON.parse(raw).rows;
function verify(expected,actual,url){
 const row=rows[url];if(!row)return false;
 assert.equal(sha(JSON.stringify(expected)),row.beforeSHA256,'Protected historical ranking baseline changed: '+url);
 const catalog=require('../../products.json'),matches=catalog.filter(p=>String(p.id)===row.id);assert.equal(matches.length,1,'Catalog advance SKU missing or duplicated: '+url);const p=matches[0];
 for(const key of ['id','slug','name','brand','type','size'])assert.equal(p[key],row[key],'Catalog advance identity changed: '+url+' / '+key);
 if(row.unavailable){assert.equal(p.catalog_status,'missing_from_supplier','Catalog advance status changed: '+url);assert.equal(p.orderable,false,'Catalog advance eligibility changed: '+url);assert.ok(!require('./catalog-link-priority.cjs').linkable(p),'Catalog advance unexpectedly linkable: '+url);}else{assert.equal(p.catalog_status,'active_feed','Catalog advance is no longer active: '+url);assert.equal(p.orderable,true,'Catalog advance is not orderable: '+url);assert.ok(require('./catalog-link-priority.cjs').linkable(p),'Catalog advance is not linkable: '+url);}
 assert.deepEqual(actual.chain,[{url,status:200,location:null}],'Catalog advance must resolve directly: '+url);assert.deepEqual(actual.signature?.canonicals,[url],'Catalog advance canonical changed: '+url);
 const title=require('../../assets/spanish-product-title.js').title(p.name,p.type);assert.ok(actual.signature.title.includes(title)&&actual.signature.title.includes(p.id),'Catalog advance title is not the current SKU identity: '+url);assert.ok(actual.signature.h1.length===1&&actual.signature.h1[0].includes(title)&&actual.signature.h1[0].includes(p.id),'Catalog advance H1 is not the current SKU identity: '+url);
 assert.equal(sha(JSON.stringify(actual)),row.afterSHA256,'Protected catalog-advance ranking content changed: '+url);return true;
}
module.exports={verify,urls:Object.keys(rows)};
