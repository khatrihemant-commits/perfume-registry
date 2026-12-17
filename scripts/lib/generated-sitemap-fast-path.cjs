'use strict';
// Narrow, byte-preserving fast path for our generator's canonical XML grammar.
// Anything outside it uses the existing namespace-aware DOM parser unchanged.
const NS='http://www.sitemaps.org/schemas/sitemap/0.9',XHTML='http://www.w3.org/1999/xhtml';
const url='https:\\/\\/www\\.perfumeregistry\\.com\\/[a-zA-Z0-9_./%~!()*,:@+\\-]*';
const entry=new RegExp('^<url(?: xmlns="http://www\\.sitemaps\\.org/schemas/sitemap/0\\.9")?><loc>('+url+')</loc>(?:<(changefreq|priority|lastmod)>[a-zA-Z0-9.:+\\-]+</\\2>)*(?:<xhtml:link rel="alternate" hreflang="(?:en|es|x-default)" href="'+url+'"\\s*/>)*</url>$');
function entries(xml,{serialize=true}={}){
 const start='<?xml version="1.0" encoding="UTF-8"?>';let text=xml.startsWith(start)?xml.slice(start.length).trim():xml.trim();
 const roots=['<urlset xmlns="'+NS+'" xmlns:xhtml="'+XHTML+'">','<urlset xmlns:xhtml="'+XHTML+'" xmlns="'+NS+'">'];
 const head=roots.find(h=>text.startsWith(h));if(!head||!text.endsWith('</urlset>'))return null;
 text=text.slice(head.length,-9);const out=[];let pos=0;const fragments=/<url(?: xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9")?>[\s\S]*?<\/url>/g;let match;
 while((match=fragments.exec(text))){if(text.slice(pos,match.index).trim())return null;const parsed=entry.exec(match[0]);if(!parsed)return null;out.push(serialize?{location:parsed[1],xml:match[0].replace('<url xmlns="'+NS+'">','<url>').replace(/\s*\/>/g,' />')}:{location:parsed[1]});pos=fragments.lastIndex;}
 if(text.slice(pos).trim()||!out.length)return null;return out;
}
module.exports={entries};
