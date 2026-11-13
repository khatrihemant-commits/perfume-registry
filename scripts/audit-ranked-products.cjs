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
async function inspect(url, target) {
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
      try {
        canonical = dom.window.document.querySelector('link[rel="canonical"]')?.getAttribute('href');
        robots = [...dom.window.document.querySelectorAll('meta[name="robots"],meta[name="googlebot"]')].map(x => x.content).join(' ');
      } finally { dom.window.close(); }
      const noindex = /\bnoindex\b/i.test(robots + ' ' + (response.headers.get('x-robots-tag') || ''));
      const ok = response.status === 200 && current === target && canonical === target && !noindex && hops.slice(0, -1).every(h => [301, 308].includes(h.status));
      return { url, target, hops, canonical, noindex, ok, extraHops: hops.length > 2 };
    }
    throw new Error('Redirect limit exceeded');
  } catch (error) {
    return { url, target, hops, ok: false, error: error.message };
  }
}
async function main() {
  const results = [];
  for (const [id, slug] of Object.entries(contracts)) {
    const target = 'https://www.perfumeregistry.com/products/' + slug;
    const urls = new Set([target, 'https://www.perfumeregistry.com/products/' + legacy[id], 'https://www.perfumeregistry.com/es/productos/' + slug]);
    if (id !== '574338') for (const protocol of ['http:', 'https:']) for (const host of ['rangoutlet.com', 'www.rangoutlet.com']) urls.add(protocol + '//' + host + '/products/' + legacy[id]);
    for (const url of urls) {
      const expected = url.includes('/es/productos/') ? 'https://www.perfumeregistry.com/es/productos/' + slug : target;
      const result = { id, ...await inspect(url, expected) };
      results.push(result);
      console.log(`${result.ok ? 'PASS' : 'FAIL'} ${url} (${result.hops.map(h => h.status).join(' -> ') || result.error})${result.extraHops ? ' [extra redirect hop]' : ''}`);
    }
  }
  const report = { checkedAt: new Date().toISOString(), note: 'Reconstructed historical RangOutlet paths; not user-confirmed ranking URLs. Public HTTP checks do not establish Google indexing or rankings.', results };
  const output = process.argv[2];
  if (output) fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
  if (results.some(r => !r.ok || r.extraHops)) process.exitCode = 1;
}
if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1; });
module.exports = { inspect };
