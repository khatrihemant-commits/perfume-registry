'use strict';
// Retag heading tokens only: never serialize/rewrite forms, scripts or commerce HTML.
const fs=require('node:fs'),path=require('node:path'),parse5=require('parse5');
function normalize(html,view='home'){
 const doc=parse5.parse(html,{sourceCodeLocationInfo:true}),headings=[];let primary,first;
 function attr(n,k){return n.attrs?.find(a=>a.name===k)?.value;}
 function walk(n,currentView,inHeader){const v=attr(n,'data-view')||currentView,header=inHeader||n.tagName==='header';
  if(/^h[12]$/.test(n.tagName||'')&&n.sourceCodeLocation?.endTag){if(n.tagName==='h1')headings.push({node:n,header});if(!header){first??=n;if(v===view&&!primary)primary=n;}}
  for(const child of n.childNodes||[])walk(child,v,header);
 }walk(doc,null,false);primary??=first;
 const edits=[];if(primary&&!headings.some(x=>x.node===primary))headings.push({node:primary,header:false});
 for(const {node,header}of headings){const tag=header?'span':node===primary?'h1':'h2',loc=node.sourceCodeLocation;
  let open=html.slice(loc.startTag.startOffset,loc.startTag.endOffset).replace(/^<h[12]/,'<'+tag);
  if(!header&&!node.attrs.some(a=>a.name==='data-page-title'))open=open.replace(/>$/,' data-page-title>');
  edits.push([loc.startTag.startOffset,loc.startTag.endOffset,open],[loc.endTag.startOffset,loc.endTag.endOffset,'</'+tag+'>']);
 }
 for(const [start,end,value]of edits.sort((a,b)=>b[0]-a[0]))html=html.slice(0,start)+value+html.slice(end);return html;
}
function generate(dir){let checked=0,changed=0;function visit(folder){for(const entry of fs.readdirSync(folder,{withFileTypes:true})){const file=path.join(folder,entry.name);if(file.includes(path.join('_private','admin')))continue;if(entry.isDirectory()){visit(file);continue;}if(!entry.name.endsWith('.html'))continue;checked++;const html=fs.readFileSync(file,'utf8');if((html.match(/<h1\b/gi)||[]).length===1&&!/<header\b[^>]*>[\s\S]*?<h1\b/i.test(html.split('</header>')[0]))continue;
 const view=({'about-us':'about','shipping-and-returns':'shipping-returns','track-order':'track','gift-sets':'shop'})[path.basename(file,'.html')]||path.basename(file,'.html');const next=normalize(html,view==='index'?'home':view);if(next!==html){fs.writeFileSync(file,next);changed++;}
 }}visit(dir);return {checked,changed,scope:'Static output heading tags only; admin excluded'};}
module.exports={normalize,generate};if(require.main===module)console.log(JSON.stringify(generate(path.resolve(process.argv[2]||'public'))));
