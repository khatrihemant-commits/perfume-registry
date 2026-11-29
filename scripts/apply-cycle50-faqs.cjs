'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),root=path.resolve(__dirname,'..');
function apply(){
 const file=path.join(root,'assets/config.js');let source=fs.readFileSync(file,'utf8').replace(/\n\/\/ cycle50-brand-faqs:start[\s\S]*?\/\/ cycle50-brand-faqs:end\n?/g,'');
 const c={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(source,c);
 const data=require('./lib/brand-paa.cjs').generate(c.window.BRAND_HUBS,JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8'))),dictionary={};for(const slug of Object.keys(data.en))for(let i=0;i<data.en[slug].length;i++)for(let j=0;j<2;j++)dictionary[data.en[slug][i][j]]=data.es[slug][i][j];
 const routeContext={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/spanish-routes.js'),'utf8'),routeContext);const snapshots=require('./lib/brand-catalog-snapshot.cjs').snapshots(data.summaries,c.window.BRAND_HUBS,routeContext.window.englishRouteToSpanish);
 // One brand-only statement: the existing PDP AST split omits all these values.
 source+='\n// cycle50-brand-faqs:start\n(function(){window.BRAND_FAQS='+JSON.stringify(data.en)+';Object.defineProperty(window.BRAND_FAQS,"spanish",{value:'+JSON.stringify(data.es)+',enumerable:false});Object.defineProperty(window.BRAND_FAQS,"snapshots",{value:'+JSON.stringify(snapshots)+',enumerable:false});Object.defineProperty(window.BRAND_FAQS,"mfk",{value:window.BRAND_FAQS["maison-francis-kurkdjian"],enumerable:false});})();\n// cycle50-brand-faqs:end\n';fs.writeFileSync(file,source);
 const dictFile=path.join(root,'assets/spanish-ui-overrides.json'),dict=JSON.parse(fs.readFileSync(dictFile,'utf8'));Object.assign(dict,dictionary);fs.writeFileSync(dictFile,JSON.stringify(dict,null,2)+'\n');
 fs.writeFileSync(path.join(root,'assets/brand-paa-facts.json'),JSON.stringify(data.summaries,null,2)+'\n');fs.writeFileSync(path.join(root,'assets/brand-paa-snapshots.json'),JSON.stringify(snapshots)+'\n');fs.writeFileSync(path.join(root,'docs/seo-cycle-50-preservation-audit.json'),JSON.stringify({sourceQuestions:['scripts/data/cycle50-original-faqs.json','scripts/data/cycle50-existing-four.json'],actions:data.audit,intents:data.intents},null,2)+'\n');console.log('Cycle50: '+Object.keys(data.en).length+' catalog-grounded EN/ES FAQ sets.');return data;
}
module.exports={apply};if(require.main===module)apply();
