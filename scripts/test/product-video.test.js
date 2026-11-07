'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');
const root = path.resolve(__dirname, '../..');
const source = fs.readFileSync(path.join(root, 'assets/product-gallery.js'), 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));
function fixture(fetch, id = '429247') {
  const dom = new JSDOM(`<div id="productVideoSlot" data-product-id="${id}" hidden></div>`, {url:'https://www.perfumeregistry.com/products/test',runScripts:'outside-only'});
  dom.window.fetch = fetch;
  dom.window.eval(source);
  return dom;
}

test('missing video, wrong MIME and network errors remove the slot without showing controls', async () => {
  for (const fetch of [
    async () => ({ok:false,headers:new Headers()}),
    async () => ({ok:true,headers:new Headers({'Content-Type':'text/html'})}),
    async () => {throw new Error('offline');}
  ]) {
    const dom = fixture(fetch);
    try {
      assert.equal(dom.window.document.querySelector('button'), null);
      await tick();
      assert.equal(dom.window.document.getElementById('productVideoSlot'), null);
      assert.equal(dom.window.document.querySelector('video'), null);
    } finally {dom.window.close();}
  }
});

test('available video checks headers only, creates one streamed player on demand and cleans failed media', async () => {
  const calls=[];
  const dom = fixture(async (url, options) => {calls.push({url,method:options.method});return {ok:true,headers:new Headers({'Content-Type':'video/webm'})};});
  try {
    const w=dom.window,d=w.document;
    assert.equal(d.getElementById('productVideoSlot').hidden,true);
    await tick();
    assert.deepEqual(calls,[{url:'/api/video?id=429247',method:'HEAD'}]);
    assert.equal(d.getElementById('productVideoSlot').hidden,false);
    assert.equal(d.querySelector('video'),null);
    w.eval(source);await tick();
    assert.equal(calls.length,1);
    assert.equal(d.querySelectorAll('button').length,1);
    const button=d.querySelector('button');button.click();
    const video=d.querySelector('video');
    assert.equal(video.getAttribute('src'),'/api/video?id=429247');
    assert.equal(video.preload,'none');assert.equal(video.controls,true);
    video.pause=()=>{};
    button.click();assert.equal(video.hidden,true);assert.equal(button.getAttribute('aria-expanded'),'false');
    button.click();assert.equal(video.hidden,false);assert.equal(d.querySelectorAll('video').length,1);
    video.dispatchEvent(new w.Event('error'));
    assert.equal(d.getElementById('productVideoSlot'),null);
  } finally {dom.window.close();}
});

test('missing product IDs do not request video and SPA video uses the same-origin API', async () => {
  let calls=0;
  const dom=fixture(async()=>{calls++;},'');
  try {await tick();assert.equal(calls,0);assert.equal(dom.window.document.getElementById('productVideoSlot'),null);} finally {dom.window.close();}
  const view=fs.readFileSync(path.join(root,'assets/view.js'),'utf8');
  assert.doesNotMatch(view,/https:\/\/orders-api[^`]*\/api\/video/);
  assert.match(view,/\/api\/video\?id=\$\{encodeURIComponent\(o.id\)\}/);
  assert.match(fs.readFileSync(path.join(root,'scripts/generate-product-pages.js'),'utf8'),/id="productVideoSlot"[^>]* hidden/);
});
