'use strict';
// Split editorial article bodies out of the product startup payload. Every
// non-editorial statement (including all commerce configuration) is byte-preserved.
const fs=require('node:fs'),path=require('node:path'),acorn=require('acorn');
function generate(root=path.resolve(__dirname,'..')){
 const source=fs.readFileSync(path.join(root,'assets/config.js'),'utf8'),ast=acorn.parse(source,{ecmaVersion:'latest'}),edits=[];
 const keys=new Set(['slug','title','category','excerpt','publishDate','modifiedDate','author','readTime','featuredSkus']);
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
 let output=source;for(const e of edits.sort((a,b)=>b.start-a.start))output=output.slice(0,e.start)+e.text+output.slice(e.end);
 output+='\n'+fs.readFileSync(path.join(root,'assets/ssr-guide-navigation.js'),'utf8');
 const target=path.join(root,'public/assets/config-product.js');fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,output);
 return {sourceBytes:Buffer.byteLength(source),productBytes:Buffer.byteLength(output),savedBytes:Buffer.byteLength(source)-Buffer.byteLength(output)};
}
module.exports={generate};if(require.main===module)console.log(JSON.stringify(generate()));
