'use strict';
// Retire purchase references only; never rewrite prose or guess replacement SKUs.
const fs=require('node:fs'),path=require('node:path');
function reconcile(source,products){
 if(!Array.isArray(products)||!products.length)throw Error('Refusing guide reconciliation against an empty catalog');
 const ids=new Set(products.map(p=>String(p.id))),removed=[];
 const text=source.replace(/((?:"featuredSkus"|'featuredSkus'|\bfeaturedSkus)\s*:\s*)(\[(?:\s|"[^"\r\n]*"|'[^'\r\n]*'|,)*\])/g,(all,prefix,list)=>{
  // Parse the literal as data; do not execute source content.
  const values=[...list.matchAll(/["']([^"']*)["']/g)].map(m=>m[1]);
  const kept=values.filter(id=>{if(ids.has(id))return true;removed.push(id);return false;});
  return kept.length===values.length?all:prefix+JSON.stringify(kept);
 });
 return {text,removed};
}
function generate(root=path.resolve(__dirname,'..')){
 const products=JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8')),report={};
 for(const file of ['assets/config.js','assets/view.js']){const target=file==='assets/config.js'?require('./lib/catalog-build-config.cjs').configPath(root):path.join(root,file),source=fs.readFileSync(target,'utf8'),result=reconcile(source,products);if(result.text!==source)fs.writeFileSync(target,result.text);report[file]=result.removed;}
 console.log('Retired guide purchase references: '+JSON.stringify(report));return report;
}
module.exports={reconcile,generate};if(require.main===module)generate();
