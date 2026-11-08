'use strict';
// Applies to public guide hyperlinks, not supplier image URLs or catalog provenance.
const competitors=['fragrancex.com','fragrancenet.com','jomashop.com','perfume.com','fragranceoutlet.com','fragrancebuy.ca','maxaroma.com','sephora.com','ulta.com'];
function blocked(url){try{const h=new URL(url,'https://www.perfumeregistry.com').hostname.toLowerCase();return competitors.some(d=>h===d||h.endsWith('.'+d));}catch(_){return true;}}
function clean(html){return String(html).replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi,(all,attrs,body)=>{const m=attrs.match(/\bhref\s*=\s*["']([^"']+)["']/i);return m&&blocked(m[1])?body:all;});}
module.exports={blocked,clean,competitors};
