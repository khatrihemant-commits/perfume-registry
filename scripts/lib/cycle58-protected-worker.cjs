'use strict';
const acorn=require('acorn'),crypto=require('node:crypto');
// The only allowed Cycle58 Worker changes are two presentation functions and
// delegation of unknown-guide 404s to the existing error renderer. Hash every
// other byte, including the complete Stripe/auth/admin/API dispatch handlers.
// Cycle59–60 adds nonempty scale collections; retain the exact legacy minimum for every old hub.
function fingerprint(source){source=require('./cycle68-worker-boundary.cjs').restore(source);source=source.replace("!hub||hub.count<1||(!hub.key.startsWith('scale-')&&hub.count<12)||",'!hub||hub.count<12||');const ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'module'}),edits=ast.body.filter(n=>n.type==='FunctionDeclaration'&&['publicPageError','withBoutiquePresentation'].includes(n.id.name));if(edits.length!==2)throw Error('Presentation boundary changed');for(const n of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,n.start)+source.slice(n.end);const pattern=/if\(!manifest\.slugs\.includes\(guideMatch\[1\]\)\)return [^\n]+;\n/g;if([...source.matchAll(pattern)].length!==1)throw Error('Guide404 boundary changed');source=source.replace(pattern,'');return crypto.createHash('sha256').update(source).digest('hex');}
module.exports={fingerprint};
