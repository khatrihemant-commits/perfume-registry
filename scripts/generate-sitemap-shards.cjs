'use strict';
// Source urlsets remain generator compatibility inputs. Only public/ is deployed:
// its master sitemap.xml is ALWAYS an index, never the source urlset.
const fs=require('node:fs'),path=require('node:path'),base='https://www.perfumeregistry.com',root=path.resolve(__dirname,'..');
const header='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n',tail='\n</urlset>\n';
function partition(nodes,maxUrls=10000,maxBytes=20000000){const chunks=[];let part=[],bytes=Buffer.byteLength(header+tail);for(const node of nodes){const n=Buffer.byteLength(node+'\n');if(n+Buffer.byteLength(header+tail)>=maxBytes)throw Error('Single sitemap entry too large');if(part.length&&(part.length>=maxUrls||bytes+n>=maxBytes)){chunks.push(part);part=[];bytes=Buffer.byteLength(header+tail);}part.push(node);bytes+=n;}if(part.length)chunks.push(part);return chunks;}
function index(files){return '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+files.map(f=>'<sitemap><loc>'+base+'/'+f+'</loc></sitemap>').join('\n')+'\n</sitemapindex>\n';}
function completeAlternates(xml,pair){
 const tags=xml.match(/<(?:[\w]+:)?link\b[^>]*>/g)||[];
 if(tags.some(t=>/hreflang=/.test(t)))return xml;
 if(!pair)throw Error('Missing verified canonical pair');
 const links=[['en',pair[0]],['es',pair[1]],['x-default',pair[0]]].map(([lang,p])=>'<xhtml:link rel="alternate" hreflang="'+lang+'" href="'+base+p+'"/>').join('');
 return xml.replace('</url>',links+'</url>');
}
function productSitemapFilter(products) {
 const policy=require('./lib/product-indexing-policy.cjs'),bySlug=new Map(products.map(p=>[p.slug,p]));
 const loc=/^https:\/\/www\.perfumeregistry\.com\/(?:products|es\/productos)\/([a-z0-9-]+)$/;
 return location=>{const m=loc.exec(location);if(!m)return true;const product=bySlug.get(m[1]);return product?policy.inSitemap(product):true;};
}
function generate({catalog=false}={}){const out=path.join(root,'public'),shards=[],languages={},coverage=require('./sitemap-canonical-coverage.cjs'),pairs=(catalog&&coverage.catalogPairs(root))||coverage.canonicalPairs(),byURL=new Map(pairs.flatMap(pair=>pair.map(p=>[base+p,pair]))),products=JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8')),eligible=productSitemapFilter(products),excluded={};for(const lang of ['en','es']){const raw=fs.readFileSync(path.join(root,lang==='en'?'sitemap.xml':'sitemap-es.xml'),'utf8'),all=require('./lib/sitemap-urlset.cjs').entries(raw),kept=all.filter(e=>eligible(e.location));excluded[lang]=all.length-kept.length;const nodes=kept.map(e=>completeAlternates(e.xml,byURL.get(e.location)));if(!nodes.length)throw Error('Empty source sitemap');const files=[];for(const [i,part]of partition(nodes).entries()){const name='sitemap-'+lang+'-'+(i+1)+'.xml',xml=header+part.join('\n')+tail;if(part.length>=50000||Buffer.byteLength(xml)>=50000000)throw Error('Sitemap shard exceeds strict limits');fs.writeFileSync(path.join(out,name),xml);files.push(name);shards.push({file:name,language:lang,urls:part.length,bytes:Buffer.byteLength(xml)});}languages[lang]=files;}
 const routes=Object.fromEntries(pairs.flatMap(pair=>pair.filter(p=>!/^\/(?:products|es\/productos)\//.test(p)).map(p=>[p.toLowerCase(),p])));Object.assign(routes,{'/brand/mfk':'/brand/maison-francis-kurkdjian','/brand/montblanc':'/brand/mont-blanc','/brand/dolce-gabbana':'/brand/dolce-and-gabbana'});for(const line of fs.readFileSync(path.join(root,'_redirects'),'utf8').split('\n')){const match=line.match(/^(\/\S+)\s+(\/\S+)\s+301\s*$/);if(match&&routes[match[2]])routes[match[1].toLowerCase()]=routes[match[2]];}fs.writeFileSync(path.join(out,'assets/historical-public-routes.json'),JSON.stringify(routes));
 fs.writeFileSync(path.join(out,'sitemap.xml'),index(shards.map(s=>s.file)));fs.writeFileSync(path.join(out,'sitemap-es.xml'),index(languages.es));const report={scope:'Deployed public sitemap indexes and shards; source root urlsets retained as build inputs',total:shards.reduce((n,s)=>n+s.urls,0),excluded,shards};fs.writeFileSync(path.join(out,'assets/sitemap-manifest.json'),JSON.stringify(report));console.log(JSON.stringify(report));return report;}
module.exports={generate,partition,index,completeAlternates,productSitemapFilter};if(require.main===module)generate({catalog:process.argv.includes('--catalog')});
