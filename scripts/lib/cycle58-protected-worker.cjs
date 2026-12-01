'use strict';
const acorn=require('acorn'),crypto=require('node:crypto');
// The only allowed Cycle58 Worker changes are two presentation functions and
// delegation of unknown-guide 404s to the existing error renderer. Hash every
// other byte, including the complete Stripe/auth/admin/API dispatch handlers.
function fingerprint(source){const ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'module'}),edits=ast.body.filter(n=>n.type==='FunctionDeclaration'&&['publicPageError','withBoutiquePresentation'].includes(n.id.name));if(edits.length!==2)throw Error('Presentation boundary changed');for(const n of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,n.start)+source.slice(n.end);const pattern=/if\(!manifest\.slugs\.includes\(guideMatch\[1\]\)\)return [^\n]+;\n/g;if([...source.matchAll(pattern)].length!==1)throw Error('Guide404 boundary changed');source=source.replace(pattern,'');return crypto.createHash('sha256').update(source).digest('hex');}
module.exports={fingerprint};
