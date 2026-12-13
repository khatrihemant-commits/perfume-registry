'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const acorn = require('acorn');
const {JSDOM} = require('jsdom');
const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const shipping = 'Free standard US shipping on orders of $50 or more; $7.95 below $50. Handling: 1–2 business days. Transit: 3–5 business days.';
const returns = 'Unopened items can be returned within 30 days of delivery. Customer pays return postage. Contact support@perfumeregistry.com to start a return.';

test('English policy, FAQ and product accordion consistently disclose eligibility, postage and both time windows', () => {
  for (const file of ['index.html', 'shipping-and-returns.html', 'faq.html', 'page-template.html']) {
    const dom = new JSDOM(read(file));
    try {
      const policy = dom.window.document.getElementById('view-shipping-returns').textContent;
      assert.ok(policy.includes(shipping), file);
      assert.ok(policy.includes(returns), file);
      const accordion = [...dom.window.document.querySelectorAll('details')].find(el => el.querySelector('summary')?.textContent.includes('Shipping & Returns'));
      if(file!=='index.html'){assert.ok(accordion.textContent.includes(shipping), file);assert.ok(accordion.textContent.includes(returns), file);}
      assert.doesNotMatch(dom.window.document.body.textContent, /free returns|orders over \$50|hassle-free money-back/i);
    } finally { dom.window.close(); }
  }
});

test('product and collection FAQ wording and schema use the same approved policy', () => {
  for (const file of ['assets/view.js', 'assets/collection-schema.js']) {
    const source = read(file==='assets/view.js'?'assets/catalog-policy.js':file);
    assert.ok(source.includes(shipping), file);
    assert.ok(source.includes(returns), file);
    assert.doesNotMatch(source, /hassle-free money-back|all orders over \$50/i);
  }
});

test('reviewed Spanish translations and generated policy routes disclose the complete policy', () => {
  const dictionary = {...JSON.parse(read('assets/spanish-ui-dictionary.json')), ...JSON.parse(read('assets/spanish-ui-overrides.json'))};
  assert.match(dictionary[shipping], /pedidos de \$50 o más; \$7\.95/);
  assert.match(dictionary[shipping], /Preparación: 1–2 días hábiles\. Tránsito: 3–5 días hábiles/);
  assert.match(dictionary[returns], /sin abrir.*30 días.*cliente paga el envío de devolución/);
  const records = Object.assign({}, ...fs.readdirSync(path.join(root, 'assets/spanish-seo')).map(file => JSON.parse(read('assets/spanish-seo/' + file))));
  for (const route of ['/shipping-and-returns', '/envios-y-devoluciones', '/faq', '/preguntas-frecuentes']) {
    const html = records[route].html;
    assert.ok(html.includes(dictionary[shipping]), route);
    assert.ok(html.includes(dictionary[returns]), route);
    assert.doesNotMatch(html, /devoluciones gratuitas|superiores a \$50|Free standard US shipping/i);
  }
});

test('generated static offers charge $7.95 below $50 and zero at exactly $50 and above', () => {
  const source = read('scripts/generate-product-pages.js');
  const ast = acorn.parse(source, {ecmaVersion: 'latest', allowHashBang: true});
  const generator = ast.body.find(node => node.type === 'FunctionDeclaration' && node.id.name === 'generateProductHtml');
  const context = {require: require('node:module').createRequire(path.join(root,'scripts/generate-product-pages.js')), __dirname: path.join(root, 'scripts'), process, URL};
  vm.createContext(context);
  vm.runInContext(source.slice(0, source.indexOf('// ============ VALIDATION')) + '\n' + source.slice(generator.start, generator.end) + '\nglobalThis.generate = generateProductHtml;', context);
  for (const price of [30, 50/1.35, 50]) {
    const retail=require('../../assets/catalog-policy.js').retailPrice(price);
    const dom = new JSDOM(context.generate({id: 'policy-test', slug: 'policy-test', name: 'Policy test', price, image:'https://example.com/photo.jpg'}));
    try {
      const schemas = [...dom.window.document.querySelectorAll('script[type="application/ld+json"]')].map(el => JSON.parse(el.textContent));
      const offer = schemas.find(schema => schema['@type'] === 'Product').offers;
      assert.equal(offer.shippingDetails.shippingRate.value, retail >= 50 ? '0.00' : '7.95');
      assert.equal(offer.hasMerchantReturnPolicy.merchantReturnDays, 30);
      assert.equal(offer.hasMerchantReturnPolicy.returnFees, 'https://schema.org/ReturnFeesCustomerResponsibility');
      assert.ok(dom.window.document.body.textContent.includes(shipping));
      assert.ok(dom.window.document.body.textContent.includes(returns));
    } finally { dom.window.close(); }
  }
});

test('legacy client product schema respects the inclusive $50 boundary', () => {
  const dom = new JSDOM('<head></head><body></body>', {url: 'https://www.perfumeregistry.com/', runScripts: 'outside-only'});
  try {
    const w = dom.window;
    w.setInterval = () => 0;
    w.eval(read('assets/config.js'));
    w.eval(read('assets/catalog-policy.js'));w.eval(read('assets/core.js'));
    for (const price of [49.99, 50, 50.01]) {
      w.injectProductSchema({id: 'policy-test', slug: 'policy-test', brand: 'Designer', name: 'Policy test', price, image:'https://example.com/photo.jpg'});
      const offer = JSON.parse(w.document.getElementById('json-ld-product-schema').textContent).offers;
      assert.equal(offer.shippingDetails.shippingRate.value, price >= 50 ? '0.00' : '7.95');
    }
  } finally { dom.window.close(); }
});
