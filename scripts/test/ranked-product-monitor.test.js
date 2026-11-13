'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { inspect } = require('../audit-ranked-products.cjs');
test('public monitor checks permanent redirects, canonical, noindex and loops', async () => {
  const original = global.fetch;
  const target = 'https://www.perfumeregistry.com/products/example';
  let mode = 'pass';
  global.fetch = async url => {
    if (url !== target) return new Response(null, { status: mode === 'temporary' ? 302 : 301, headers: { location: mode === 'loop' ? url : target } });
    return new Response(`<link rel="canonical" href="${mode === 'canonical' ? target + '-wrong' : target}">${mode === 'noindex' ? '<meta name="robots" content="noindex">' : ''}`, { status: 200 });
  };
  try {
    assert.equal((await inspect(target + '-old', target)).ok, true);
    for (mode of ['temporary', 'loop', 'canonical', 'noindex']) assert.equal((await inspect(target + '-old', target)).ok, false, mode);
    global.fetch = async () => { throw new Error('network unavailable'); };
    const failure = await inspect(target, target);
    assert.equal(failure.ok, false);
    assert.equal(failure.error, 'network unavailable');
  } finally { global.fetch = original; }
});
