'use strict';
// Namespace-aware XML reading shared by validation, sharding and local tooling.
// Never repair malformed XML or silently discard an unrecognized URL entry.
const {JSDOM}=require('jsdom'),NS='http://www.sitemaps.org/schemas/sitemap/0.9';
function entriesDOM(xml,{serialize=true}={}){
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('DTD/entity declarations are forbidden');
 let dom;
 try{
  dom=new JSDOM(xml,{contentType:'application/xml'});
  const root=dom.window.document.documentElement;
  if(root.localName!=='urlset'||root.namespaceURI!==NS)throw Error('Expected sitemap namespace urlset');
  const out=[];
  for(const node of root.childNodes){
   if(node.nodeType===3){if(node.textContent.trim())throw Error('Unexpected text in sitemap urlset');continue;}
   if(node.nodeType!==1)continue; // XML comments and processing instructions.
   if(node.localName!=='url'||node.namespaceURI!==NS)throw Error('Unexpected sitemap urlset child');
   const locs=[...node.children].filter(n=>n.localName==='loc'&&n.namespaceURI===NS);
   if(locs.length!==1||!locs[0].textContent||locs[0].children.length||node.getElementsByTagNameNS(NS,'loc').length!==1||node.getElementsByTagNameNS(NS,'url').length)throw Error('Each URL entry must contain exactly one location');
   // Serialize each entry independently so inherited prefix declarations remain
   // valid when the entry is moved into a standalone shard.
   if(!serialize){out.push({location:locs[0].textContent});continue;}
   const wrapper=dom.window.document.createElementNS(NS,'urlset');
   wrapper.setAttributeNS('http://www.w3.org/2000/xmlns/','xmlns',NS);
   wrapper.setAttributeNS('http://www.w3.org/2000/xmlns/','xmlns:xhtml','http://www.w3.org/1999/xhtml');
   wrapper.appendChild(node.cloneNode(true));
   const text=new dom.window.XMLSerializer().serializeToString(wrapper).replace(/^<urlset\b[^>]*>/,'').replace(/<\/urlset>$/,'');
   out.push({location:locs[0].textContent,xml:text});
  }
  if(!out.length)throw Error('Empty sitemap');
  return out;
 }finally{if(dom)dom.window.close();}
}
function entries(xml,options={}){if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('DTD/entity declarations are forbidden');return require('./generated-sitemap-fast-path.cjs').entries(xml,options)||entriesDOM(xml,options);}
module.exports={entries,entriesDOM,NS};
