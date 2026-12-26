'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');

function verifyFormat(window) {
  const f = window.formatProductName;
  assert.equal(f('Calvin Klein', 'Calvin Klein Obsession Eau De Toilette Spray 2.5 oz'), 'Calvin Klein Obsession Eau De Toilette Spray 2.5 oz');
  assert.equal(f('CALVIN KLEIN', 'calvin klein Obsession'), 'calvin klein Obsession');
  assert.equal(f('Dior', 'Sauvage'), 'Dior Sauvage');
  assert.equal(f('Dior', 'Diorissimo'), 'Dior Diorissimo');
  assert.equal(f('', 'Obsession'), 'Obsession');
  assert.equal(f('Dior', ''), 'Dior');
  assert.equal(window.appendMissingProductVariant('Calvin Klein Obsession Eau De Toilette Spray 2.5 oz', 'Eau De Toilette Spray · 2.5 oz'), 'Calvin Klein Obsession Eau De Toilette Spray 2.5 oz');
  assert.equal(window.appendMissingProductVariant('Dior Sauvage', 'Eau De Toilette · 2.5 oz', ' — '), 'Dior Sauvage — Eau De Toilette · 2.5 oz');
}

test('product title formatter handles brand prefixes, missing values, and variants', () => {
  const context = {window: {}, document: {getElementById: () => null}};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/config.js'), 'utf8'), context);
  verifyFormat(context.window);
});

test('view fallback works even if an old service-worker cache serves older config', () => {
  const source = fs.readFileSync(path.join(root, 'assets/view.js'), 'utf8');
  const start = '!function(){"use strict";';
  const end = 'const e=window.SITE_URL';
  assert.ok(source.startsWith(start));
  const context = {window:{}};
  vm.runInNewContext(source.slice(start.length, source.indexOf(end)), context);
  verifyFormat(context.window);
  assert.ok(source.includes('g.textContent=window.PdpDepth.quickName(o)||window.PdpDepth.displayParts([window.formatProductName(o.brand,o.name)])'));assert.ok(source.includes('e.textContent=window.PdpDepth.variant(o)'));
});

test('static generator uses clean title for products with or without existing brand', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'product-title-'));
  try {
    fs.mkdirSync(path.join(dir, 'scripts', 'lib'), {recursive:true});
    fs.copyFileSync(path.join(root,'scripts/lib/seo-presentation.cjs'),path.join(dir,'scripts/lib/seo-presentation.cjs'));
    for(const file of ['catalog-build-config.cjs','catalog-hubs.cjs','catalog-segments.cjs','product-feed.cjs'])fs.copyFileSync(path.join(root,'scripts/lib',file),path.join(dir,'scripts/lib',file));
    fs.mkdirSync(path.join(dir,'scripts/data'),{recursive:true});fs.writeFileSync(path.join(dir,'scripts/data/retired-guide-routes.json'),'[]');
    fs.writeFileSync(path.join(dir,'scripts/generate-citation-guides.cjs'),'module.exports={load:()=>({})};');
    // This fixture intentionally has no guides; match its empty citation-guide source.
    fs.writeFileSync(path.join(dir,'scripts/lib/cycle68-guides.cjs'),'module.exports={definitions:[]};');
    fs.writeFileSync(path.join(dir,'scripts/lib/cycle70-guides.cjs'),'module.exports={definitions:[]};');
    fs.writeFileSync(path.join(dir,'scripts/lib/cycle71-guides.cjs'),'module.exports={specs:[]};');fs.writeFileSync(path.join(dir,'scripts/lib/cycle74-guides.cjs'),'module.exports={specs:[]};');fs.writeFileSync(path.join(dir,'scripts/lib/cycle75-guides.cjs'),'module.exports={specs:[]};');fs.writeFileSync(path.join(dir,'scripts/lib/cycle76-guides.cjs'),'module.exports={specs:[]};');fs.writeFileSync(path.join(dir,'scripts/lib/cycle78-guides.cjs'),'module.exports={specs:[]};');fs.mkdirSync(path.join(dir,'scripts/data'),{recursive:true});fs.writeFileSync(path.join(dir,'scripts/data/cycle73-candidates.json'),'[]');
    for(const [file,value]of [['spanish-route-map.json',{}],['brand-question-guide-manifest.json',[]]])fs.writeFileSync(path.join(dir,'scripts',file),JSON.stringify(value));
    fs.copyFileSync(path.join(root, 'scripts/lib/business-identity.cjs'), path.join(dir, 'scripts/lib/business-identity.cjs'));
    fs.copyFileSync(path.join(root, 'scripts/lib/availability-presentation.cjs'), path.join(dir, 'scripts/lib/availability-presentation.cjs'));
    fs.copyFileSync(path.join(root, 'scripts/generate-product-pages.js'), path.join(dir, 'scripts/generate-product-pages.js'));
    fs.copyFileSync(path.join(root,'scripts/lib/pdp-identity.cjs'),path.join(dir,'scripts/lib/pdp-identity.cjs'));
    fs.mkdirSync(path.join(dir,'assets'),{recursive:true});
    for(const f of ['pdp-depth.js','spanish-product-title.js'])fs.copyFileSync(path.join(root,'assets',f),path.join(dir,'assets',f));
    fs.writeFileSync(path.join(dir,'assets/config.js'),'window.BRAND_HUBS={};');fs.writeFileSync(path.join(dir,'assets/spanish-ui-overrides.json'),'{}');
    fs.copyFileSync(path.join(root,'assets/catalog-policy.js'),path.join(dir,'assets/catalog-policy.js'));
    fs.copyFileSync(path.join(root,'assets/pdp-comparison.js'),path.join(dir,'assets/pdp-comparison.js'));
    fs.copyFileSync(path.join(root,'assets/product-unit-value.js'),path.join(dir,'assets/product-unit-value.js'));
    fs.copyFileSync(path.join(root,'assets/spanish-routes.js'),path.join(dir,'assets/spanish-routes.js'));
    fs.writeFileSync(path.join(dir, 'products.json'), JSON.stringify([
      {id:'1',slug:'obsession',name:'Calvin Klein Obsession Eau De Toilette Spray 2.5 oz',brand:'Calvin Klein',price:29.98},
      {id:'2',slug:'sauvage',name:'Sauvage',brand:'Dior',price:100},
      {id:'3',slug:'test',name:'Scent by Dior',brand:'Dior',price:100}
    ]));
    execFileSync(process.execPath, [path.join(dir, 'scripts/generate-product-pages.js')]);
    const html = slug => fs.readFileSync(path.join(dir, 'products', slug + '.html'), 'utf8');
    assert.match(html('obsession'), /<title>Buy Calvin Klein Obsession Eau De Toilette Spray 2\.5 oz · SKU 1<\/title>/);
    assert.doesNotMatch(html('obsession'), /Obsession Eau De Toilette Spray 2\.5 oz by Calvin Klein/);
    assert.match(html('sauvage'), /<title>Buy Dior Sauvage · SKU 2<\/title>/);
    assert.doesNotMatch(html('test'), /Scent by Dior by Dior/);
  } finally { fs.rmSync(dir, {recursive:true,force:true}); }
});

test('repository Worker writes nonduplicated product metadata', async () => {
  const source = require('../lib/catalog-worker-source.cjs').inlineCatalogData(fs.readFileSync(path.join(root, '_worker.js'), 'utf8'),root).replace("'./assets/brand-faqs-worker.mjs'", JSON.stringify(require('node:url').pathToFileURL(path.join(root, 'assets/brand-faqs-worker.mjs')).href)).replace("'./scripts/seo-ssr/spanish-seo-adapter.js'", JSON.stringify(require('node:url').pathToFileURL(path.join(root, 'scripts/seo-ssr/spanish-seo-adapter.js')).href));
  const worker = (await import('data:text/javascript,' + encodeURIComponent(source))).default;
  const rewritten = {};
  const old = globalThis.HTMLRewriter;
  globalThis.HTMLRewriter = class {
    constructor() { this.handlers = []; }
    on(selector, handler) { this.handlers.push([selector, handler]); return this; }
    transform(response) {
      for (const [selector, handler] of this.handlers) {
        handler.element({setInnerContent(value) { rewritten[selector] = value; },setAttribute() {},before() {},after() {},remove() {}});
      }
      return response;
    }
  };
  try {
    const product = {id:'400028',slug:'obsession',brand:'Calvin Klein',name:'Calvin Klein Obsession Eau De Toilette Spray 2.5 oz',size:'2.5 oz',price:29.98,image:'https://example.com/photo.jpg'};
    const env = {ASSETS:{fetch: async req => new URL(req.url).pathname === '/products.json' ? Response.json([product]) : new URL(req.url).pathname.startsWith('/assets/pdp-depth/') ? Response.json({version:54,records:{obsession:{product,choices:{en:'',es:''},related:[]}}}) : new Response('<html></html>')}};
    await worker.fetch(new Request('https://www.perfumeregistry.com/products/obsession', {headers:{Accept:'text/html'}}), env, {});
    assert.equal(rewritten.title,require('../lib/seo-presentation.cjs').createSeoPresentation().productMeta(product).title);assert.ok(rewritten.title.length<=60);assert.ok(rewritten.title.endsWith(product.id));
    assert.equal(JSON.parse(rewritten['#ldDynamic']).name, 'Calvin Klein Obsession Eau De Toilette Spray 2.5 oz');
  } finally { globalThis.HTMLRewriter = old; }
});
