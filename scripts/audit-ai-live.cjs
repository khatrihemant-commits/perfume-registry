'use strict';
// Read-only public HTTP probe. Its user-agent is NOT an authenticated AI crawler.
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const {inspect} = require('./audit-ai-resources.cjs');
const {inspect: inspectIdentity} = require('./audit-business-identity.cjs');
const product = '/products/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz';
const paths = ['/', '/shop', '/es/tienda', '/shop/mens-cologne', '/shop/womens-perfume', '/shop/unisex-fragrances', '/about-us', '/faq', '/brand/dolce-gabbana', '/brand/dolce-and-gabbana', '/brand/montblanc', '/brand/mont-blanc', '/catalog/page/1', '/robots.txt', '/sitemap.xml', '/sitemap-es.xml', '/llms.txt', '/llms-full.txt', '/ai', '/ai-catalog.json', '/.well-known/ard.json', product, '/es/productos/' + product.split('/').pop()];
function inspectResponse(route, status, headers, body, origin) {
  const errors = [];
  const alias={'/brand/dolce-gabbana':'/brand/dolce-and-gabbana','/brand/montblanc':'/brand/mont-blanc'}[route];
  if(alias){
    if(status!==301 || new URL(headers.get('location')||'/',origin).pathname!==alias)errors.push('Incorrect canonical brand redirect');
    return errors;
  }
  if (status !== 200) errors.push(`Expected 200, got ${status}`);
  if (/noindex|none/i.test(headers.get('x-robots-tag') || '')) errors.push('X-Robots-Tag prevents indexing');
  if (/cf-chl-|Just a moment\.\.\.|Attention Required! \| Cloudflare/i.test(body)) errors.push('Possible WAF challenge');
  const type = headers.get('content-type') || '';
  if (/sitemap/.test(route)) {
    if (!/xml/i.test(type) || !/<(?:\w+:)?(?:urlset|sitemapindex)\b/.test(body)) errors.push('Not an XML sitemap');
  } else if (route.endsWith('.json')) {
    if (!/json/i.test(type)) errors.push('Expected JSON content type');
    try { JSON.parse(body); } catch (_) { errors.push('Invalid JSON'); }
  } else if (route.endsWith('.txt')) {
    if (!/text\/plain/i.test(type)) errors.push('Expected plain text, not HTML fallback');
    if (route === '/robots.txt' && !/User-agent:/i.test(body)) errors.push('Not robots.txt');
  } else {
    if (!/text\/html/i.test(type)) errors.push('Expected HTML');
    errors.push(...inspectIdentity(body, route + '.html'));
    const dom = new JSDOM(body);
    try {
      const doc = dom.window.document;
      if (route==='/' && (!doc.querySelector('meta[name="description"]')?.content || doc.querySelector('meta[name="description"]').content===doc.title)) errors.push('Missing or title-duplicated homepage description');
      if (!doc.querySelector('h1')?.textContent.trim()) errors.push('Missing initial HTML H1');
      if (/noindex|none/i.test(doc.querySelector('meta[name="robots"]')?.content || '')) errors.push('HTML prevents indexing');
      if (doc.querySelector('link[rel="canonical"]')?.href !== origin + route) errors.push('Unexpected canonical');
      if (route.includes('/products/') || route.includes('/productos/')) {
        const data = [];
        function walk(value) {
          if (!value || typeof value !== 'object') return;
          if ([].concat(value['@type'] || []).includes('Product')) data.push(value);
          for (const child of Object.values(value)) if (Array.isArray(child)) child.forEach(walk); else walk(child);
        }
        for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
          try { walk(JSON.parse(script.textContent)); } catch (_) { errors.push('Malformed JSON-LD'); }
        }
        if (!data.some(p => p.name && [].concat(p.image||[]).some(image=>/^https?:\/\//.test(typeof image==='string'?image:image?.url||'')) && (p.brand?.name || typeof p.brand==='string') && [].concat(p.offers || []).some(o => Number.isFinite(Number(o.price)) && Number(o.price)>=0 && o.priceCurrency==='USD' && (/^https:\/\/schema.org\//.test(o.availability||'') || (o.availability===undefined && /not verified|no verificada/i.test(doc.querySelector('#pdAvailability')?.textContent||'')))))) errors.push('Missing readable Product/brand/image/Offer data');
        const price=doc.querySelector('#pdPrice');
        if(price && data.length && !data.some(p=>[].concat(p.offers||[]).some(o=>Number(o.price)===Number(price.textContent.replace(/[^0-9.]/g,''))))) errors.push('Visible product price differs from Offer');
      }
    } finally { dom.window.close(); }
  }
  if (['/llms.txt', '/llms-full.txt', '/ai'].includes(route)) errors.push(...inspect(body.split('Total products:')[0]));
  return errors;
}
async function audit(origin = 'https://www.perfumeregistry.com', fetcher = fetch) {
  const results = await Promise.all(paths.map(async route => {
    try {
      const url = origin + route;
      const response = await fetcher(url, {redirect: 'manual', signal: AbortSignal.timeout(15000), headers: {'User-Agent': 'PerfumeRegistry-PublicAudit/1.0'}});
      const body = await response.text();
      return {route, status: response.status, contentType: response.headers.get('content-type'), location: response.headers.get('location'), cfRay: response.headers.get('cf-ray'), errors: inspectResponse(route, response.status, response.headers, body, origin)};
    } catch (error) { return {route, status: null, unverified: true, errors: [error.message]}; }
  }));
  return {checkedAt: new Date().toISOString(), origin, scope: 'Public HTTP only; not authenticated AI bot traffic, Google rendering or field performance', cloudflareAccountReview: 'UNVERIFIED: requires dashboard/security events and verified-bot logs', results, passed: results.every(r => r.errors.length === 0)};
}
module.exports = {audit, inspectResponse, paths};
if (require.main === module) audit().then(report => {
  const output = process.argv[2] || 'ai-live-report.json';
  fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
  if(process.env.GITHUB_ACTIONS)console.log('::notice title=Public AI summary::'+JSON.stringify(report.results).replace(/%/g,'%25').replace(/\r/g,'%0D').replace(/\n/g,'%0A'));
  if (!report.passed) process.exitCode = 1;
}).catch(error => { console.error(error); process.exitCode = 1; });
