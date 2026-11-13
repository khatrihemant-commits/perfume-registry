'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
function compile(history,products){
 if(history.version!==1||!history.owners||!Array.isArray(products)||!products.length)throw Error('Invalid URL history or empty catalog');
 const current=new Map(),ids=new Set();for(const p of products){const id=String(p.id);if(ids.has(id)||current.has(p.slug)||!/^[a-z0-9-]+$/.test(p.slug))throw Error('Duplicate/unsafe current product identity');ids.add(id);current.set(p.slug,id);}
 const aliases=Object.create(null),ambiguous=[];let recoverable=0,removed=0;
 for(const [slug,owners]of Object.entries(history.owners)){
  if(!/^[a-z0-9-]+$/.test(slug)||!Array.isArray(owners)||owners.some(id=>typeof id!=='string'||!id))throw Error('Unsafe history identity');
  const unique=[...new Set(owners)];if(unique.length!==1){ambiguous.push(slug);continue;}
  if(current.has(slug))continue; // Active URLs always win; no fuzzy rewrites.
  aliases[slug]=unique[0];if(ids.has(unique[0]))recoverable++;else removed++;
 }
 return {version:1,aliases,summary:{recoverable,removed,ambiguous:ambiguous.length},ambiguous};
}
function generate(){const output=compile(JSON.parse(fs.readFileSync(path.join(root,'scripts/data/product-url-history.json'))),JSON.parse(fs.readFileSync(path.join(root,'products.json'))));fs.mkdirSync(path.join(root,'public/assets'),{recursive:true});fs.writeFileSync(path.join(root,'public/assets/product-url-aliases.json'),JSON.stringify({version:1,aliases:output.aliases}));console.log('Historical product URL audit: '+JSON.stringify(output.summary));return output;}
module.exports={compile,generate};if(require.main===module)generate();
