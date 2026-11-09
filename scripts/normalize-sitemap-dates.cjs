'use strict';
// Guide lastmod comes from authored editorial metadata. Omit dates elsewhere until
// a reliable per-URL content change timestamp exists; a rebuild is not such a change.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
function normalize(xml){return xml.replace(/<url>[\s\S]*?<\/url>/g,item=>{
 const loc=item.match(/<loc>([^<]+)<\/loc>/)?.[1]||'';
 return /\/(guides|es\/guias)\/[^/]+$/.test(loc)?item:item.replace(/<lastmod>[^<]*<\/lastmod>/g,'');
});}
module.exports={normalize};
if(require.main===module)for(const name of ['sitemap.xml','sitemap-es.xml']){
 const file=path.join(root,name);if(!fs.existsSync(file))continue;
 fs.writeFileSync(file,normalize(fs.readFileSync(file,'utf8')));
}
