'use strict';
// Read-only evidence: never request admin/API routes, credentials or cookies.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {JSDOM} = require('jsdom');
const {inspect} = require('./audit-business-identity.cjs');
const origin = 'https://www.perfumeregistry.com';
const selectedHeaders = ['content-type','cache-control','cdn-cache-control','age','cf-cache-status','cf-ray','server','etag','location','x-ssr-engine','x-pr-seo-identity','x-worker-debug','x-robots-tag','x-content-type-options'];
function summarize(html, route) {
  const dom = new JSDOM(html);
  const retailers = [], schemaErrors = [];
  function walk(value) {
    if (!value || typeof value !== 'object') return;
    if ([].concat(value['@type'] || []).some(t => ['Organization','Store','OnlineStore','LocalBusiness'].includes(t))) {
      retailers.push({type:value['@type'], id:value['@id'], name:value.name, telephone:value.telephone, address:value.address});
    }
    for (const child of Object.values(value)) if (Array.isArray(child)) child.forEach(walk); else walk(child);
  }
  try {
    for (const el of dom.window.document.querySelectorAll('script[type="application/ld+json"]')) {
      try { walk(JSON.parse(el.textContent)); } catch (e) { schemaErrors.push(e.message); }
    }
    return {sha256:crypto.createHash('sha256').update(html).digest('hex'), title:dom.window.document.title,
      canonical:dom.window.document.querySelector('link[rel="canonical"]')?.href,
      retailers, schemaErrors, identityErrors:inspect(html, route + '.html'),
      footer:dom.window.document.querySelector('.business-nap')?.textContent.trim()};
  } finally { dom.window.close(); }
}
async function trace(output, fetcher=fetch) {
  fs.mkdirSync(output,{recursive:true});
  const nonce=Date.now();
  const cases=[['shop-browser','/shop','Mozilla/5.0 PerfumeRegistry-IdentityTrace/1.0'],
    ['shop-googlebot-token','/shop','Googlebot'],
    ['shop-fresh','/shop?identity_trace='+nonce,'Mozilla/5.0 PerfumeRegistry-IdentityTrace/1.0'],
    ['index-source','/index.html?identity_trace='+nonce,'Mozilla/5.0 PerfumeRegistry-IdentityTrace/1.0'],
    ['shop-source','/shop.html?identity_trace='+nonce,'Mozilla/5.0 PerfumeRegistry-IdentityTrace/1.0'],
    ['deployment-marker','/.well-known/indexing-deployment.txt?identity_trace='+nonce,'PerfumeRegistry-IdentityTrace/1.0']];
  const results=await Promise.all(cases.map(async ([label,route,agent])=>{
    const record={label,route,agent};
    try {
      const response=await fetcher(origin+route,{redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'User-Agent':agent,'Cache-Control':'no-cache'}});
      const body=await response.text();
      record.status=response.status;
      record.headers=Object.fromEntries(selectedHeaders.map(h=>[h,response.headers.get(h)]));
      if ((response.headers.get('content-type')||'').includes('text/html')) {
        record.source=summarize(body,route.split('?')[0]);
        fs.writeFileSync(path.join(output,label+'.html'),body);
      } else if (label==='deployment-marker') record.marker=body.slice(0,2048);
    } catch(error) {record.unverified=true;record.error=error.message;}
    return record;
  }));
  const shopIdentityClear=results.filter(r=>['shop-browser','shop-googlebot-token','shop-fresh'].includes(r.label)).every(r=>r.status===200&&r.source?.retailers.length>0&&r.source.identityErrors.length===0);
  const seoRevisionObserved=results.some(r=>r.headers?.['x-pr-seo-identity']==='nj-08830-v1');
  const report={origin,shopIdentityClear,seoRevisionObserved,checkedAt:new Date().toISOString(),note:'UA tokens are request variants, not authenticated crawler identities. Cache-busting is a comparison, not proof of cache bypass. No root cause inferred automatically.',results};
  fs.writeFileSync(path.join(output,'identity-trace.json'),JSON.stringify(report,null,2)+'\n');
  return report;
}
module.exports={trace,summarize};
if(require.main===module)trace(process.argv[2]||'identity-trace').then(report=>{
  console.log(JSON.stringify(report,null,2));
  // Surface compact evidence through the Checks API as well as artifacts/logs.
  // Some investigation environments cannot reach GitHub's artifact-storage hosts.
  if(process.env.GITHUB_ACTIONS)for(const result of report.results){
    const message=JSON.stringify(result).replace(/%/g,'%25').replace(/\r/g,'%0D').replace(/\n/g,'%0A');
    console.log('::notice title=Production identity '+result.label+'::'+message);
  }
  if(!report.shopIdentityClear||report.results.some(r=>r.unverified))process.exitCode=1;
}).catch(e=>{console.error(e);process.exitCode=1;});
