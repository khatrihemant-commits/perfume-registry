'use strict';
// Read-only initial-HTML navigation inventory. No browser hydration or live claims.
const {decodeHTML}=require('entities');
const base='https://www.perfumeregistry.com';
function create(){
 const targets=new Map();let anchors=0,malformed=0;
 function observe(source,html){
  const markup=html.replace(/<!--[^]*?-->|<script\b[^>]*>[^]*?<\/script\s*>/gi,'');
  for(const match of markup.matchAll(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)){
   const raw=decodeHTML(match[1]??match[2]).trim();if(!raw||raw.startsWith('#')||/^(?:mailto|tel|javascript|data):/i.test(raw))continue;
   let url;try{url=new URL(raw,source);}catch(_){malformed++;continue;}if(!['perfumeregistry.com','www.perfumeregistry.com'].includes(url.hostname))continue;
   url.hash='';anchors++;const target=url.href;let row=targets.get(target);if(!row){if(targets.size>=100000)throw Error('Internal-link diagnostic inventory cap exceeded');row={references:0,sources:[]};targets.set(target,row);}row.references++;if(row.sources.length<3&&!row.sources.includes(source))row.sources.push(source);
  }
 }
 async function finish({request,inventory}){
  const report={scope:'All initial HTML anchor hrefs observed during canonical GET audit; not hydrated DOM or external backlinks',anchors,uniqueTargets:targets.size,malformed,knownCanonicalTargets:0,otherTargets:[],statuses:{}};
  for(const [target,evidence]of targets){if(Object.hasOwn(inventory.pages,target)){report.knownCanonicalTargets++;continue;}
   const u=new URL(target);if(/^\/(?:api\/|checkout(?:\/|$)|admin(?:\.html|\/|$)|_private\/|auth\/)/i.test(u.pathname)){report.otherTargets.push({url:target,...evidence,classification:'protected endpoint not requested by diagnostic'});continue;}
   try{const r=await request(target,'HEAD'),row={url:target,...evidence,status:r.status,location:r.headers.get('location'),xRobotsTag:r.headers.get('x-robots-tag')};await r.arrayBuffer();report.statuses[r.status]=(report.statuses[r.status]||0)+1;if(r.status>=300&&r.status<400&&row.location){const destination=new URL(row.location,target);if(destination.origin===base){const final=await request(destination.href,'HEAD');row.destinationStatus=final.status;row.destinationLocation=final.headers.get('location');await final.arrayBuffer();}}
    row.classification=r.status>=500?'server error':r.status===404?'not found':r.status>=300&&r.status<400?'internal redirect':u.search?'query/interactive utility':'non-sitemap utility';report.otherTargets.push(row);
   }catch(e){report.otherTargets.push({url:target,...evidence,classification:'transport error',error:e.message});}
  }
  return report;
 }
 return {observe,finish};
}
module.exports={create};
