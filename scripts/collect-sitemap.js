'use strict';
const fs=require('node:fs'),path=require('node:path');
const {collectSitemap}=require('./lib/sitemap');
const {eligible}=require('./submit-indexnow');
async function collectBoth(collector=collectSitemap){
 const sources=[process.env.SITEMAP_URL||'https://www.perfumeregistry.com/sitemap.xml',process.env.SPANISH_SITEMAP_URL||'https://www.perfumeregistry.com/sitemap-es.xml'];
 const lists=await Promise.all(sources.map(url=>collector(url,{rejectForeign:true,targetHost:'www.perfumeregistry.com'})));
 const urls=[...new Set(lists.flat())].filter(eligible).sort();if(!urls.length)throw Error('Empty canonical sitemap snapshot');return {sources,urls};
}
async function main(){const {sources,urls}=await collectBoth();const file=process.env.SITEMAP_SNAPSHOT||'/tmp/perfumeregistry-sitemap.json';fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify({timestamp:new Date().toISOString(),sitemapUrl:sources[0],sources,totalUrls:urls.length,urls},null,2));console.log(`Collected ${urls.length} eligible EN/ES sitemap URLs`);}
module.exports={collectBoth};if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
