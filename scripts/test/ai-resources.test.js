'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const policy = require('../lib/ai-resource-policy.cjs');
const {audit, inspect} = require('../audit-ai-resources.cjs');
const {inspectResponse, audit: liveAudit, paths} = require('../audit-ai-live.cjs');
const root = path.resolve(__dirname, '../..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
test('authored AI resources disclose actual policy and packaging; Spanish does not assert authorization', () => {
 assert.deepEqual(audit(root).errors, []);
 const text = read('llms.txt');
 assert.ok(text.includes(policy.spanish));
 assert.ok(text.includes('/shipping-and-returns')); assert.ok(text.includes('/about-us'));
});
test('resource audit rejects policy regressions and missing disclosures', () => {
 const good = Object.values(policy).join('\n');
 assert.deepEqual(inspect(good), []);
 assert.ok(inspect(good + '\nfree return shipping').length);
 assert.ok(inspect(good.replace(policy.packaging, '')).length);
 assert.ok(inspect(good + '\nhttps://www.perfumeregistry.com/shipping-returns)').length);
});
test('catalog regeneration retains policy and condition qualifiers for tester/unboxed listings', () => {
 const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-catalog-test-'));
 try {
  fs.mkdirSync(path.join(dir, 'scripts/lib'), {recursive: true});
  for (const file of ['generate-llms-full.js', 'lib/ai-resource-policy.cjs', 'lib/llms-discovery.cjs']) fs.copyFileSync(path.join(root, 'scripts', file), path.join(dir, 'scripts', file));
  fs.mkdirSync(path.join(dir,'assets'),{recursive:true});
  fs.copyFileSync(path.join(root,'assets/catalog-policy.js'),path.join(dir,'assets/catalog-policy.js'));
  fs.copyFileSync(path.join(root, 'llms.txt'), path.join(dir, 'llms.txt'));
  fs.writeFileSync(path.join(dir, 'products.json'), JSON.stringify([{brand:'Test',name:'Tester Unboxed',slug:'tester-unboxed',price:25}]));
  execFileSync(process.execPath, [path.join(dir, 'scripts/generate-llms-full.js')]);
  const output = fs.readFileSync(path.join(dir, 'llms-full.txt'), 'utf8');
  assert.deepEqual(inspect(output), []); assert.ok(output.includes('Tester Unboxed')); assert.ok(output.includes('$37.50'));
  assert.doesNotMatch(output.split('Total products:')[1], /factory-sealed|money-back|lasts.*hours|office-safe/);
 } finally { fs.rmSync(dir, {recursive:true,force:true}); }
});
test('bot/training policy allows query crawling for noindex and keeps both sitemaps', () => {
 const robots = read('robots.txt');
 const agents=[...robots.matchAll(/^User-agent: (.+)$/gm)].map(m=>m[1]);
 assert.deepEqual(agents,['*','Googlebot','Bingbot','OAI-SearchBot','ChatGPT-User','PerplexityBot','Claude-SearchBot','ClaudeBot']);
 assert.match(robots, /User-agent: \*\s+Allow: \//);
 assert.doesNotMatch(robots, /^Disallow:.*[?&]/m);
 assert.ok(robots.includes('/sitemap.xml'));
 assert.match(robots, /noindex, follow/);
 assert.ok(robots.includes('/sitemap-es.xml'));
 for(const block of robots.split(/\n\n/).filter(b=>/^User-agent:/m.test(b)))assert.match(block,/^Allow: \/$/m);
});
test('live probe rejects challenges, redirects and HTML fallbacks for data files', () => {
 const h = new Headers({'content-type':'text/html'});
 assert.ok(inspectResponse('/robots.txt', 200, h, '<h1>Home</h1>', 'https://example.com').length);
 assert.ok(inspectResponse('/ai-catalog.json', 200, h, 'Just a moment...', 'https://example.com').length);
 assert.ok(inspectResponse('/sitemap.xml', 301, h, '', 'https://example.com').length);
 assert.deepEqual(inspectResponse('/sitemap.xml', 200, new Headers({'content-type':'application/xml'}), '<urlset></urlset>', 'https://example.com'), []);
});
test('product HTTP checks require canonical, initial heading and usable Product/Offer data', () => {
 const route = '/products/test', origin = 'https://example.com';
 const h = new Headers({'content-type':'text/html'});
 const html = '<h1>Test perfume</h1><link rel="canonical" href="'+origin+route+'"><script type="application/ld+json">'+JSON.stringify({'@type':'Product', name:'Test', brand:{name:'Test'}, image:'https://example.com/image.jpg', offers:{'@type':'Offer',price:25,priceCurrency:'USD',availability:'https://schema.org/InStock'}})+'</script>';
 assert.deepEqual(inspectResponse(route, 200, h, html, origin), []);
 assert.ok(inspectResponse(route, 200, h, html.replace('"Product"','"WebPage"'), origin).length);
 assert.ok(inspectResponse(route, 200, h, html+'<meta name="robots" content="noindex">', origin).length);
});
test('network failures are explicitly unverified, never treated as crawler blocks or passes', async () => {
 const report = await liveAudit('https://example.com', async () => {throw Error('network unavailable');});
 assert.equal(report.passed, false); assert.equal(report.results.length, paths.length);
 assert.ok(report.results.every(r => r.unverified && r.status === null));
 assert.match(report.cloudflareAccountReview, /UNVERIFIED/);
});
test('live shop source audit includes retailer JSON-LD and catches old-address spelling variants', () => {
 assert.ok(paths.includes('/shop')); assert.ok(paths.includes('/es/tienda'));
 const origin='https://example.com', h=new Headers({'content-type':'text/html'});
 const schema={'@type':'Organization',name:'PerfumeRegistry',address:{'@type':'PostalAddress',streetAddress:'100 Outlet Blvd',addressLocality:'New York',addressRegion:'NY',postalCode:'10001',addressCountry:'US'}};
 const html='<h1>Shop</h1><link rel="canonical" href="'+origin+'/shop"><script type="application/ld+json">'+JSON.stringify(schema)+'</script>';
 const errors=inspectResponse('/shop',200,h,html,origin);
 assert.ok(errors.some(e=>e.includes('placeholder identity')));assert.ok(errors.some(e=>e.includes('inconsistent address')));
});

test('both AI text resources enumerate every canonical English and Spanish guide once', () => {
 const routes = require('../spanish-route-map.json');
 const pairs = Object.entries(routes).filter(([en]) => en.startsWith('/guides/'));
 assert.equal(pairs.length, 278);
 for (const file of ['llms.txt', 'llms-full.txt']) {
  const text = read(file);
  for (const [en, es] of pairs) {
   assert.ok(es.startsWith('/es/guias/'));
   for (const route of [en, es]) {
    const link = '(https://www.perfumeregistry.com' + route + ')';
    const withdrawn=require('../withdrawn-guide-manifest.json').includes(en.slice(8));assert.equal(text.split(link).length-1,withdrawn?0:1,file+': '+route);
   }
  }
  assert.match(text, /### Guías en español/);
 }
});

test('full catalog exposes both language URLs for every product and manifests link to it', () => {
 const products = JSON.parse(read('products.json'));
 const rows = read('llms-full.txt').split('Total products:')[1].split('\n').filter(line => line.startsWith('- '));
 assert.equal(rows.length, products.length);
 const actual = new Set(rows.map(line => line.split(' | ').slice(-2).join(' | ')));
 for (const product of products) {
  assert.ok(actual.has(`https://www.perfumeregistry.com/products/${product.slug} | https://www.perfumeregistry.com/es/productos/${product.slug}`), product.slug);
 }
 for (const file of ['ai-catalog.json', '.well-known/ai-catalog.json']) {
  assert.ok(JSON.parse(read(file)).entries.some(entry => entry.url === 'https://www.perfumeregistry.com/llms-full.txt'));
 }
});
