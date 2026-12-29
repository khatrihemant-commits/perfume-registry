'use strict';
// Derive unchanged protected peer identities from authenticated historical
// evidence, not from a newly pinned current rendering or a price ranking.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict');
let rows;
function owner(product){
 if(!rows){
  const catalog=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'../data/catalog-integration-historical.json.gz'))));assert.equal(crypto.createHash('sha256').update(JSON.stringify(catalog)).digest('hex'),'0215785b0baf9f15c4f9b25ad4db080f64d7b1531e49f5538995a63b132c8ed0');
  const baseline=JSON.parse(require('./answer-first-pilot-retention.cjs').restoreBaseline('scripts/data/spanish-ranking-baseline.json',fs.readFileSync(path.join(__dirname,'../data/spanish-ranking-baseline.json')))),bySlug=new Map(catalog.map(p=>[p.slug,p]));rows=new Map();
  for(const captured of baseline.pages){
   const slug=new URL(captured.url).pathname.match(/^\/es\/productos\/([^/]+)$/)?.[1],before=bySlug.get(slug);if(!before)continue;
   const peers=[];for(const [label,href]of captured.observed.signature?.coreLinks||[]){const linked=bySlug.get(href.match(/^\/es\/productos\/([^/]+)$/)?.[1]);if(linked&&label===linked.name+' · '+linked.size)peers.push(linked);}
   if(peers.length===4&&new Set(peers.map(p=>p.id)).size===4)rows.set(slug,{before,ownerId:String(before.id),peers});
  }
 }
 const row=rows.get(product.slug);return row&&['id','slug','name','brand','type','size'].every(key=>product[key]===row.before[key])?row:null;
}
module.exports={owner};
