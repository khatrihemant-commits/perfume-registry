'use strict';
// Split editorial article bodies out of the product startup payload. Every
// commerce and other non-editorial values are preserved. Brand-page-only data
// stays in the full route config, while PDPs keep lightweight brand identities.
const fs=require('node:fs'),path=require('node:path'),acorn=require('acorn'),vm=require('node:vm');
function generate(root=path.resolve(__dirname,'..')){
 const source=fs.readFileSync(require('./lib/catalog-build-config.cjs').configPath(root),'utf8'),ast=acorn.parse(source,{ecmaVersion:'latest'}),edits=[];
 const context={window:{},document:{getElementById(){},addEventListener(){}}};vm.runInNewContext(source,context);
 const keys=new Set(['slug','title','category']);
 const metadata=object=>({type:'ObjectExpression',properties:object.properties.filter(p=>keys.has(p.key.name||p.key.value))});
 function objectText(object){const kept=metadata(object).properties;return '{'+kept.map(p=>source.slice(p.start,p.end)).join(',')+'}';}
 for(const statement of ast.body){
  const e=statement.expression;if(!e)continue;
  const target=e.type==='AssignmentExpression'&&e.left.type==='MemberExpression'&&e.left.object.name==='window'&&e.left.property.name==='GUIDES_DATA_RAW'?e.right:
   e.type==='CallExpression'&&source.slice(e.callee.start,e.callee.end)==='Object.assign'&&e.arguments[0]&&source.slice(e.arguments[0].start,e.arguments[0].end)==='window.GUIDES_DATA_RAW'?e.arguments[1]:null;
  if(!target)continue;if(target.type!=='ObjectExpression')throw Error('Unexpected guide-data initializer');
  edits.push({start:target.start,end:target.end,text:'{'+target.properties.map(p=>{if(p.value.type!=='ObjectExpression')throw Error('Unexpected guide-data entry');return source.slice(p.key.start,p.key.end)+':'+objectText(p.value);}).join(',')+'}'});
 }
 if(edits.length!==3)throw Error('Guide initializer boundaries changed; review split');
 // PDPs need brand identities for discovery, not every brand's long copy/FAQ.
 // Full brand routes retain config.js; product-origin navigation reloads those
 // routes natively so their SSR and hydration always have complete brand data.
 for(const st of ast.body){const text=source.slice(st.start,st.end);if(/window\.BRAND_(?:HUBS|FAQS)\b/.test(text))edits.push({start:st.start,end:st.end,text:''});}
 const identities=Object.fromEntries(Object.entries(context.window.BRAND_HUBS).map(([slug,h])=>[slug,Object.fromEntries(['name','matchers','spanishPath'].filter(k=>h[k]!==undefined).map(k=>[k,h[k]]))]));
 let output=source;for(const e of edits.sort((a,b)=>b.start-a.start))output=output.slice(0,e.start)+e.text+output.slice(e.end);
 output+='\nwindow.BRAND_HUBS='+JSON.stringify(identities)+';window.BRAND_FAQS={};\n';
 output+='\n'+fs.readFileSync(path.join(root,'assets/ssr-guide-navigation.js'),'utf8');
 // All routes use the proven metadata-only guide split. Brand pages receive
 // only their own exact FAQ/graph/snapshot; native navigation preserves other hubs.
 const storefront=output+'\nwindow.BRAND_HUBS='+JSON.stringify(context.window.BRAND_HUBS)+';\n';
 fs.mkdirSync(path.join(root,'public/assets/config-brand'),{recursive:true});
 fs.writeFileSync(path.join(root,'public/assets/config.js'),storefront);
 for(const slug of Object.keys(context.window.BRAND_HUBS)){
  if(slug==='mfk')continue;
  let local=storefront+'window.BRAND_FAQS='+JSON.stringify({[slug]:context.window.BRAND_FAQS[slug]||[]})+';';
  for(const key of ['spanish','graphs','snapshots'])local+='Object.defineProperty(window.BRAND_FAQS,'+JSON.stringify(key)+',{value:'+JSON.stringify({[slug]:context.window.BRAND_FAQS[key]?.[slug]})+',enumerable:false});';
  if(slug==='maison-francis-kurkdjian')local+='Object.defineProperty(window.BRAND_FAQS,"mfk",{value:window.BRAND_FAQS["maison-francis-kurkdjian"],enumerable:false});';
  fs.writeFileSync(path.join(root,'public/assets/config-brand',slug+'.js'),local);
 }
 const target=path.join(root,'public/assets/config-product.js');fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,output);
 return {storefrontBytes:Buffer.byteLength(storefront),sourceBytes:Buffer.byteLength(source),productBytes:Buffer.byteLength(output),savedBytes:Buffer.byteLength(source)-Buffer.byteLength(output)};
}
module.exports={generate};if(require.main===module)console.log(JSON.stringify(generate()));
