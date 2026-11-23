'use strict';
const crypto=require('node:crypto'),parse5=require('parse5');
function attributes(node){return Object.fromEntries((node.attrs||[]).map(a=>[a.name,a.value]));}
function find(node,predicate){if(predicate(node))return node;for(const child of node.childNodes||[]){const found=find(child,predicate);if(found)return found;}}
function normalizedSchema(value){
 if(Array.isArray(value))return value.map(normalizedSchema);
 if(!value||typeof value!=='object')return value;
 // Observed-offer dates and schema expiration maintenance alone are not a
 // changed price, stock state or user-facing product-content update.
 return Object.fromEntries(Object.keys(value).sort().filter(k=>!['validFrom','priceValidUntil','dateModified','datePublished'].includes(k)).map(k=>[k,normalizedSchema(value[k])]));
}
function fingerprint(html,url){
 const doc=parse5.parse(html),product=/\/(?:products|productos)\//.test(new URL(url).pathname);
 const content=find(doc,n=>product?attributes(n).id==='view-product':n.tagName==='main');
 if(!content)throw Error('Missing rendered page content: '+url);
 function visible(n){const a=attributes(n);if(['script','style','noscript','template'].includes(n.tagName)||'hidden'in a||'inert'in a||a['aria-hidden']==='true')return null;
  if(n.nodeName==='#text')return n.value.replace(/\s+/g,' ').trim()||null;
  const attrs=Object.fromEntries(Object.entries(a).filter(([k])=>['href','src','alt','title'].includes(k)).sort());
  return [n.tagName||n.nodeName,attrs,(n.childNodes||[]).map(visible).filter(Boolean)];
 }
 const title=find(doc,n=>n.tagName==='title'),description=find(doc,n=>n.tagName==='meta'&&attributes(n).name==='description');
 const schemas=[];function walk(n){if(n.tagName==='script'&&attributes(n).type==='application/ld+json'){try{const data=JSON.parse((n.childNodes||[]).map(x=>x.value||'').join(''));function collect(v){if(!v||typeof v!=='object')return;if([].concat(v['@type']||[]).some(t=>['Product','FAQPage','Article','CollectionPage'].includes(t)))schemas.push(normalizedSchema(v));else if(v['@graph'])v['@graph'].forEach(collect);}collect(data);}catch{throw Error('Invalid JSON-LD: '+url);}}for(const c of n.childNodes||[])walk(c);}walk(doc);
 return crypto.createHash('sha256').update(JSON.stringify({title:title&&visible(title),description:description&&attributes(description).content,content:visible(content),schemas})).digest('hex');
}
function indexable(html,headers,url){
 const doc=parse5.parse(html);let canonical=[],blocked=/\b(?:noindex|none)\b/i.test(headers.get('x-robots-tag')||'');
 function walk(n){const a=attributes(n);if(n.tagName==='link'&&a.rel==='canonical')canonical.push(a.href);if(n.tagName==='meta'&&/^(robots|googlebot|bingbot)$/i.test(a.name||'')&&/\b(?:noindex|none)\b/i.test(a.content||''))blocked=true;for(const c of n.childNodes||[])walk(c);}walk(doc);
 return !blocked&&canonical.length===1&&canonical[0]===url;
}
module.exports={fingerprint,indexable,normalizedSchema};
