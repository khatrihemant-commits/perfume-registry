'use strict';
// A rebuild is not a content modification. Only authored guide dates are known.
const fs=require('node:fs'),path=require('node:path');
const {lastmod}=require('./guide-sitemap-date.cjs');
const root=path.resolve(__dirname,'..');
function normalize(xml, guides=require('./generate-citation-guides.cjs').load()) {
 const dates=new Map();
 const routes=require('./spanish-route-map.json');
 for(const [slug,guide] of Object.entries(guides)) {
  dates.set('https://www.perfumeregistry.com/guides/'+slug,lastmod(guide));
  if(routes['/guides/'+slug])dates.set('https://www.perfumeregistry.com'+routes['/guides/'+slug],lastmod(guide));
 }
 return xml.replace(/<url>[\s\S]*?<\/url>/g,item=>{
  const loc=item.match(/<loc>([^<]+)<\/loc>/)?.[1]||'';
  const clean=item.replace(/<lastmod>[^<]*<\/lastmod>/g,'');
  return clean.replace(/<\/loc>/,'</loc>'+(dates.get(loc)||''));
 });
}
module.exports={normalize};
if(require.main===module)for(const name of ['sitemap.xml','sitemap-es.xml']){
 const file=path.join(root,name);if(!fs.existsSync(file))continue;
 fs.writeFileSync(file,normalize(fs.readFileSync(file,'utf8')));
}
