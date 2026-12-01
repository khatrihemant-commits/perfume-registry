'use strict';
const fs=require('node:fs'),path=require('node:path'),{inspect,htmlSchemas}=require('./lib/cycle58-schema.cjs');
function audit(root=path.resolve(__dirname,'../public')){let files=0,jsonLdBlocks=0;const errors=[];
 function visit(folder){for(const entry of fs.readdirSync(folder,{withFileTypes:true})){const file=path.join(folder,entry.name),relative=path.relative(root,file).replace(/\\/g,'/');if(relative==='_private/admin.html'||relative.startsWith('_private/checkout'))continue;if(entry.isDirectory())visit(file);else if(entry.name.endsWith('.html')){files++;try{const schemas=htmlSchemas(fs.readFileSync(file,'utf8'));jsonLdBlocks+=schemas.length;errors.push(...inspect(schemas).map(e=>relative+': '+e));}catch(e){errors.push(relative+': '+e.message);}}}}
 visit(root);return {scope:'Every built HTML file except protected admin and checkout',files,jsonLdBlocks,errors};
}
module.exports={audit};if(require.main===module){const result=audit();console.log(JSON.stringify(result,null,2));if(result.errors.length)process.exitCode=1;}
