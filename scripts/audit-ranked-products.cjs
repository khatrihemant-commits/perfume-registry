'use strict';
// Public HTTP checks only. Does not access Search Console or submit indexing requests.
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const contracts = require('./data/product-url-history.json').canonicalSlugs;
const legacy = {
  '574338': 'risala-risala-zenith-ayla-by-risala-3-4-oz',
  '573039': 'michael-kors-michael-kors-pour-homme-absolu-by-michael-kors-3-4-oz',
  '562425': 'maison-alhambra-b-a-d-homme-by-maison-alhambra-3-4-oz'
};
async function inspect(url, target, expectedSku) {
  const hops = [], seen = new Set();
  let current = url;
  try {
    for (let n = 0; n < 8; n++) {
      if (seen.has(current)) throw new Error('Redirect loop');
      seen.add(current);
      const response = await fetch(current, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
      const location = response.headers.get('location');
      hops.push({ url: current, status: response.status, location });
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        await response.body?.cancel();
        if (!location) throw new Error('Missing Location');
        const next = new URL(location, current);
        if (!['http:', 'https:'].includes(next.protocol)) throw new Error('Unsafe redirect');
        current = next.href;
        continue;
      }
      const dom = new JSDOM(await response.text());
      let canonical, robots;
      const productSkus=[];let malformedSchema=false;
      try {
        canonical = dom.window.document.querySelector('link[rel="canonical"]')?.getAttribute('href');
        robots = [...dom.window.document.querySelectorAll('meta[name="robots"],meta[name="googlebot"]')].map(x => x.content).join(' ');
        if(expectedSku!=null)for(const node of dom.window.document.querySelectorAll('script[type="application/ld+json"]')){
          try{productSkus.push(...require('./audit-merchant-schema.cjs').products(JSON.parse(node.textContent)).map(p=>String(p.sku??'')));}
          catch(_){malformedSchema=true;}
        }
      } finally { dom.window.close(); }
      const noindex = /\bnoindex\b/i.test(robots + ' ' + (response.headers.get('x-robots-tag') || ''));
      const extraHops = hops.length > 2;
      const issues = [];
      if(response.status !== 200) issues.push('HTTP_' + response.status);
      if(current !== target) issues.push('WRONG_DESTINATION');
      if(response.status === 200 && canonical !== target) issues.push('WRONG_CANONICAL');
      if(noindex) issues.push('NOINDEX');
      if(!hops.slice(0,-1).every(h => [301,308].includes(h.status))) issues.push('TEMPORARY_REDIRECT');
      if(extraHops) issues.push('EXTRA_REDIRECT_HOPS');
      if(response.status===200 && expectedSku!=null){
        if(malformedSchema)issues.push('INVALID_JSON_LD');
        if(productSkus.length!==1 || productSkus[0]!==String(expectedSku))issues.push('WRONG_OR_MISSING_PRODUCT_SKU');
      }
      return { url, target, hops, canonical, noindex, ...(expectedSku!=null?{expectedSku:String(expectedSku),productSkus}:{}), issues, ok: issues.length === 0, extraHops };
    }
    throw new Error('Redirect limit exceeded');
  } catch (error) {
    return { url, target, hops, issues: ['FETCH_OR_REDIRECT_ERROR'], ok: false, error: error.message };
  }
}
function formatResult(result) {
  const issues=result.issues?.length ? ' ['+result.issues.join(', ')+']' : '';
  const detail=result.error ? ' [error: '+result.error+']' : '';
  const catalog=result.catalogPresence==='absent' ? ' [SKU absent from checked-out catalog; ranked-page alert remains active]' : '';
  return `${result.ok ? 'PASS' : 'FAIL'} ${result.url} (${result.hops.map(h=>h.status).join(' -> ') || result.error})${issues}${detail}${catalog}`;
}
async function main() {
  // Context only: a checkout is not proof of the currently deployed catalog. Never skip HTTP checks.
  const catalogIds=new Set(require('../products.json').map(p=>String(p.id)));
  const results = [];
  for (const [id, slug] of Object.entries(contracts)) {
    const target = 'https://www.perfumeregistry.com/products/' + slug;
    const urls = new Set([target, 'https://www.perfumeregistry.com/products/' + legacy[id], 'https://www.perfumeregistry.com/es/productos/' + slug]);
    if (id !== '574338') for (const protocol of ['http:', 'https:']) for (const host of ['rangoutlet.com', 'www.rangoutlet.com']) urls.add(protocol + '//' + host + '/products/' + legacy[id]);
    for (const url of urls) {
      const expected = url.includes('/es/productos/') ? 'https://www.perfumeregistry.com/es/productos/' + slug : target;
      const result = { id, catalogPresence: catalogIds.has(id) ? 'listed' : 'absent', ...await inspect(url, expected, id) };
      results.push(result);
      console.log(formatResult(result));
    }
  }
  const report = { checkedAt: new Date().toISOString(), note: 'Reconstructed historical RangOutlet paths; not user-confirmed ranking URLs. Public HTTP checks do not establish Google indexing or rankings. catalogPresence describes the checked-out snapshot, not independently verified live inventory; absent SKUs are still checked and missing ranked pages still fail.', results };
  const output = process.argv[2];
  if (output) fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
  if (results.some(r => !r.ok || r.extraHops)) process.exitCode = 1;
}
if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1; });
module.exports = { inspect, formatResult };
