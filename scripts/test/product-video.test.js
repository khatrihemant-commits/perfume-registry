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
  const dom = new JSDOM(`<div class="pd-layout"><div class="pd-media"><div id="pdImageWrap"><img id="pdImage" src="/bottle.jpg"></div><div id="productVideoSlot" data-product-id="${id}" hidden></div></div><div>Product details</div></div>`, {url:'https://www.perfumeregistry.com/products/test',runScripts:'outside-only'});
  dom.window.fetch = fetch;
  dom.window.HTMLMediaElement.prototype.play = function() { return Promise.resolve(); };
  dom.window.HTMLMediaElement.prototype.pause = function() {};
  dom.window.AbortController = AbortController;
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
      await tick();
      assert.ok(dom.window.document.querySelector('button'));
      dom.window.document.querySelector('button').click();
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
    assert.equal(d.getElementById('productVideoSlot').hidden,false);
    await tick();
    assert.deepEqual(calls,[]);
    assert.equal(d.getElementById('pdImage').style.display, '');
    assert.equal(d.getElementById('productVideoSlot').previousElementSibling.id, 'pdImageWrap');
    assert.equal(d.querySelector('button').className, 'product-video-tile');
    assert.equal(d.querySelector('button').textContent, '▶Product video');
    assert.equal(d.getElementById('productVideoSlot').hidden,false);
    assert.equal(d.querySelector('video'),null);
    w.eval(source);await tick();
    assert.equal(calls.length,0);
    assert.equal(d.querySelectorAll('button').length,1);
    const button=d.querySelector('button');button.click();await tick();
    assert.deepEqual(calls,[{url:'/api/video?id=429247&policy=price-free-v1',method:'HEAD'}]);
    const video=d.querySelector('video');
    assert.equal(video.getAttribute('src'),'/api/video?id=429247&policy=price-free-v1');
    assert.equal(video.preload,'none');assert.equal(video.controls,true);
    assert.equal(video.autoplay, false);assert.equal(video.loop, false);
    assert.equal(d.getElementById('pdImage').style.display, '');
    assert.equal(video.parentElement.parentElement.className, 'pd-media');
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
  assert.match(view,/window\.initProductVideo&&window\.initProductVideo\(o\)/);
  assert.doesNotMatch(view,/m\.autoplay|m\.oncanplay|c\.style\.display="none"/);
  assert.match(fs.readFileSync(path.join(root,'scripts/generate-product-pages.js'),'utf8'),/id="productVideoSlot"[^>]* hidden/);
});

test('rapid navigation cancels stale availability and leaving the page stops/removes media', async () => {
  const pending=[];
  const dom=fixture((url, options)=>new Promise(resolve=>pending.push({url,options,resolve})));
  try {
    const w=dom.window,d=w.document;
    d.getElementById('productVideoPlay').click();
    w.initProductVideo({id:'second'});
    d.getElementById('productVideoPlay').click();
    assert.equal(pending[0].options.signal.aborted,true);
    pending[1].resolve({ok:true,headers:new Headers({'Content-Type':'video/webm'})});
    await tick();
    pending[0].resolve({ok:true,headers:new Headers({'Content-Type':'video/webm'})});
    await tick();
    assert.equal(d.querySelectorAll('#productVideoPlay').length,1);
    assert.equal(d.getElementById('productVideoSlot').dataset.productId,'second');
    let played=0,paused=0;
    w.HTMLMediaElement.prototype.play=function(){played++;return Promise.resolve();};
    w.HTMLMediaElement.prototype.pause=function(){paused++;};
    assert.equal(played,0);
    d.getElementById('productVideoPlay').click();
    assert.equal(played,0);
    assert.equal(d.querySelector('video').getAttribute('src'),'/api/video?id=second&policy=price-free-v1');
    w.clearProductVideo();
    assert.equal(paused,2);
    assert.equal(d.querySelector('video'),null);
    assert.equal(d.getElementById('productVideoSlot'),null);
    assert.equal(d.getElementById('pdImage').getAttribute('src'),'/bottle.jpg');
  } finally {dom.window.close();}
});

test('actual product renderer leaves image visible and delegates to the click-only gallery', async () => {
  const dom=fixture(async()=>({ok:true,headers:new Headers({'Content-Type':'video/webm'})}));
  try {
    const w=dom.window,d=w.document;
    let played=0;
    w.HTMLMediaElement.prototype.play=function(){played++;return Promise.resolve();};
    w.catalogLoaded=true;
    const product={id:'429247',slug:'test',brand:'Calvin Klein',name:'Obsession',image:'/bottle.jpg',price:20};
    w.state={all:[product],bySlug:{test:product},byId:{}};
    w.eval(fs.readFileSync(path.join(root,'assets/catalog-policy.js'),'utf8'));w.eval(fs.readFileSync(path.join(root,'assets/view.js'),'utf8'));
    w.generateOlfactoryNotes=()=>({});
    w.renderFrequentlyBoughtTogether=()=>'';
    w.scrollTo=()=>{};
    for(let i=0;i<3;i++) w.renderProductDetail('test');
    await tick();
    d.getElementById('pdImage').dispatchEvent(new w.Event('canplay'));
    assert.equal(d.getElementById('pdImage').style.display,'block');
    assert.equal(d.getElementById('pdVideo'),null);
    assert.equal(d.querySelector('video'),null);
    assert.equal(played,0);
    assert.equal(d.querySelectorAll('#productVideoPlay').length,1);
    d.getElementById('productVideoPlay').click();
    await tick();
    assert.equal(played,1);
    assert.equal(d.getElementById('pdImage').style.display,'block');
    w.clearProductSchema();
    assert.equal(d.querySelector('video'),null);
    assert.equal(d.getElementById('productVideoSlot'),null);
  } finally {dom.window.close();}
});
