'use strict';
// Local string-script harnesses lack an ESM module resolver. Production imports
// these same generated data modules normally; this does not alter Worker code.
const fs=require('node:fs'),path=require('node:path');
function inlineCatalogData(source,root=path.resolve(__dirname,'../..')){
 for(const [names,file]of [['CATALOG_BRAND_HUBS, CATALOG_CATEGORY_SEO','catalog-brand-data.mjs'],['CATALOG_SEO_DATA','catalog-seo-data.mjs']]){
  const declaration="import { "+names+" } from './assets/"+file+"';";
  if(source.includes(declaration))source=source.replace(declaration,()=>fs.readFileSync(path.join(root,'assets',file),'utf8').replace(/^export const /gm,'const '));
 }
 return source;
}
module.exports={inlineCatalogData};
