'use strict';
// Dependency-free, conservative trivia minifier. Never renames identifiers or
// folds expressions. A parsed-AST equality check fails closed on any change.
const fs=require('node:fs'),path=require('node:path'),acorn=require('acorn');
const files=['product-gallery.js','catalog-policy.js','collection-schema.js'];
const options={ecmaVersion:'latest',sourceType:'script'};
const canonical=source=>JSON.stringify(acorn.parse(source,options),(key,value)=>['start','end','raw'].includes(key)?undefined:value);
function minify(source){
 const tokens=[...acorn.tokenizer(source,options)].filter(t=>t.type.label!=='eof');
 function compact(keepLines){let out='',end=0;for(const t of tokens){const gap=source.slice(end,t.start);if(out&&gap)out+=keepLines&&/[\r\n]/.test(gap)?'\n':' ';out+=source.slice(t.start,t.end);end=t.end;}return out+'\n';}
 const expected=canonical(source);
 for(const keepLines of [false,true]){const out=compact(keepLines);try{if(canonical(out)===expected)return out;}catch(_){}}
 throw Error('Unable to minify without changing AST');
}
function generate(root=path.resolve(__dirname,'..')){const rows=files.map(name=>{const source=fs.readFileSync(path.join(root,'assets',name),'utf8'),out=minify(source);if(Buffer.byteLength(out)>=Buffer.byteLength(source))throw Error('No byte reduction: '+name);fs.writeFileSync(path.join(root,'public/assets',name),out);return {path:'/assets/'+name,before:Buffer.byteLength(source),after:Buffer.byteLength(out)};});fs.writeFileSync(path.join(root,'public/assets/cycle58-assets.json'),JSON.stringify(rows));return rows;}
module.exports={minify,canonical,generate,files};if(require.main===module)console.log(JSON.stringify(generate()));
