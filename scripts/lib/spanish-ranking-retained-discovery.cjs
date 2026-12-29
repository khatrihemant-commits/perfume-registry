'use strict';
// Retain the reviewed discovery navigation on six protected Spanish owners.
// These are links to alternative collections, not claims that the owner is
// currently stocked or included in a collection. Never freeze catalog facts.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const raw=fs.readFileSync(path.join(__dirname,'../data/spanish-ranking-retained-discovery.json'));
if(crypto.createHash('sha256').update(raw).digest('hex')!=='1691df8b0ad367d785109a217aa6daf36fd59f49de7f60733126be5d63d00ccf')throw Error('Protected discovery fixture changed');
const rows=JSON.parse(raw).rows,{concentration,priceTier}=require('./catalog-segments.cjs');
const availableRoutes=new Set(require('./catalog-hubs.cjs').hubs(require('../../products.json')).map(h=>h.es));
function nav(p,presentation){
 const ordinary=presentation.nav(p,true),row=rows[String(p.id)]||require('./protected-product-discovery.cjs').row(p);
 if(!row||['slug','name','type','size'].some(k=>p[k]!==row[k])||concentration(p)!==row.concentration||priceTier(p)!==row.priceTier||row.links.some(([,href])=>!availableRoutes.has(href)))return ordinary;
 const {JSDOM}=require('jsdom'),dom=new JSDOM(ordinary);try{
  const list=dom.window.document.querySelector('nav[data-product-discovery] > ul');if(!list)return ordinary;
  for(const a of list.querySelectorAll('a[href^="/es/descubrir/concentration-"],a[href^="/es/descubrir/price-"]'))a.parentElement.remove();
  for(const [label,href] of row.links){const li=dom.window.document.createElement('li'),a=dom.window.document.createElement('a');a.setAttribute('href',href);a.textContent=label;li.append(a);list.append(li);}
  return dom.window.document.body.innerHTML;
 }finally{dom.window.close();}
}
module.exports={nav};
