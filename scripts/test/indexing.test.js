'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { gzipSync } = require('node:zlib');
const { collectSitemap, siteURL, request, retryDelay } = require('../lib/common');
const { groupURLs } = require('../submit-indexnow');
const { Response } = require('node-fetch');

test('traverses nested, gzipped, prefixed sitemaps; deduplicates pages; excludes image loc', async () => {
  const root = 'https://perfumeregistry.com/sitemap.xml';
  const docs = {
    [root]: '<s:sitemapindex xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9"><s:sitemap><s:loc>https://perfumeregistry.com/a.xml.gz</s:loc></s:sitemap></s:sitemapindex>',
    'https://perfumeregistry.com/a.xml.gz': gzipSync('<urlset xmlns:image="urn:image"><url><loc>https://www.perfumeregistry.com/shop?a=1&amp;b=2</loc><image:image><image:loc>https://cdn.example.com/image.jpg</image:loc></image:image></url><url><loc>https://www.perfumeregistry.com/shop?a=1&amp;b=2</loc></url></urlset>')
  };
  const data = await collectSitemap(root, async u => docs[u]);
  assert.equal(data.pages.length, 1);
  assert.equal(data.pages[0].loc, 'https://www.perfumeregistry.com/shop?a=1&b=2');
});
test('rejects foreign hosts, fragments, non-HTTPS and credentials', () => {
  for (const value of ['https://evil.test/a','http://perfumeregistry.com/a','https://perfumeregistry.com/a#x','https://user@perfumeregistry.com/']) assert.throws(() => siteURL(value));
});
test('rejects empty, malformed and DTD XML', async () => {
  for (const xml of ['<urlset/>','<html/>','<urlset><url>','<!DOCTYPE urlset><urlset/>','<urlset><url><loc>https://evil.test/</loc></url></urlset>']) {
    await assert.rejects(collectSitemap(undefined, async () => xml));
  }
});
test('handles cyclic sitemap index without infinite traversal', async () => {
  await assert.rejects(collectSitemap(undefined, async () => '<sitemapindex><sitemap><loc>https://perfumeregistry.com/sitemap.xml</loc></sitemap></sitemapindex>'), /no page URLs/);
});
test('IndexNow groups www and apex separately and deduplicates', () => {
  const groups = groupURLs([{loc:'https://perfumeregistry.com/a'},{loc:'https://www.perfumeregistry.com/b'},{loc:'https://www.perfumeregistry.com/b'}]);
  assert.deepEqual(groups, [{host:'perfumeregistry.com',urls:['https://perfumeregistry.com/a']},{host:'www.perfumeregistry.com',urls:['https://www.perfumeregistry.com/b']}]);
});
test('retries throttling, accepts 202 and rejects 403 without retry', async () => {
  let calls = 0;
  const r = await request('https://api.indexnow.org/indexnow', {}, [200,202], async () => ++calls === 1 ? new Response('slow', {status:429,headers:{'Retry-After':'0'}}) : new Response('', {status:202}));
  assert.equal(r.status,202); assert.equal(calls,2);
  calls = 0;
  await assert.rejects(request('https://api.indexnow.org/indexnow',{},[200],async () => {calls++;return new Response('invalid key',{status:403});}), /403/);
  assert.equal(calls,1);
  assert.throws(() => retryDelay('3600',0), /Retry-After/);
});
test('Worker exact key route, HEAD, method guard and asset fallback', async () => {
  const code = await fs.readFile(path.join(__dirname,'../../_worker.js'),'utf8');
  const {default:worker} = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
  const env = { INDEXNOW_KEY:'a'.repeat(32), ASSETS:{ fetch: async () => new globalThis.Response('asset') } };
  const url = `https://www.perfumeregistry.com/${env.INDEXNOW_KEY}.txt`;
  let r = await worker.fetch(new Request(url),env);
  assert.equal(r.status,200); assert.equal(await r.text(),env.INDEXNOW_KEY);
  assert.match(r.headers.get('content-type'),/text\/plain/);
  r=await worker.fetch(new Request(url,{method:'HEAD'}),env); assert.equal(await r.text(),'');
  r=await worker.fetch(new Request(url,{method:'POST'}),env); assert.equal(r.status,405);
  r=await worker.fetch(new Request('https://www.perfumeregistry.com/shop'),env); assert.equal(await r.text(),'asset');
  r=await worker.fetch(new Request('https://www.perfumeregistry.com/wrong.txt'),env); assert.equal(await r.text(),'asset');
});
test('Google defaults to sitemap API; optional publishing needs eligibility and respects budget', async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(),'indexing-test-'));
  const names = ['SITEMAP_SNAPSHOT','REPORT_DIR','GOOGLE_SERVICE_ACCOUNT_JSON','GOOGLE_MODE','GOOGLE_ELIGIBILITY_CONFIRMED','GOOGLE_ELIGIBLE_URLS_FILE','GOOGLE_MAX_URLS_PER_RUN','GOOGLE_SEARCH_CONSOLE_PROPERTY'];
  const old = Object.fromEntries(names.map(k=>[k,process.env[k]]));
  const { google } = require('../lib/google');
  const previous = google.searchconsole;
  const previousIndexing = google.indexing;
  try {
    process.env.SITEMAP_SNAPSHOT=path.join(tmp,'sitemap.json');
    process.env.REPORT_DIR=tmp;
    process.env.GOOGLE_SERVICE_ACCOUNT_JSON=JSON.stringify({type:'service_account',client_email:'test@example.com',private_key:'not-a-real-key'});
    await fs.writeFile(process.env.SITEMAP_SNAPSHOT,JSON.stringify({sitemap:'https://perfumeregistry.com/sitemap.xml',pages:[{loc:'https://www.perfumeregistry.com/a'},{loc:'https://www.perfumeregistry.com/b'}]}));
    delete process.env.GOOGLE_MODE;
    delete process.env.GOOGLE_SEARCH_CONSOLE_PROPERTY;
    let submission;
    google.searchconsole = () => ({sitemaps:{submit:async p=>{submission=p;return {status:204,data:''};}}});
    const {main}=require('../submit-google');
    await main();
    assert.equal(submission.siteUrl,'sc-domain:perfumeregistry.com');
    assert.equal(submission.feedpath,'https://perfumeregistry.com/sitemap.xml');
    process.env.GOOGLE_MODE='eligible-indexing';
    await assert.rejects(main(),/only for JobPosting/);
    process.env.GOOGLE_ELIGIBILITY_CONFIRMED='true';
    process.env.GOOGLE_ELIGIBLE_URLS_FILE=path.join(tmp,'eligible.json');
    await fs.writeFile(process.env.GOOGLE_ELIGIBLE_URLS_FILE,JSON.stringify(['https://www.perfumeregistry.com/a','https://www.perfumeregistry.com/b']));
    process.env.GOOGLE_MAX_URLS_PER_RUN='1';
    await assert.rejects(main(),/exceed per-run budget/);
    await fs.writeFile(process.env.GOOGLE_ELIGIBLE_URLS_FILE,JSON.stringify(['https://www.perfumeregistry.com/a']));
    let published;
    google.indexing=()=>({urlNotifications:{publish:async p=>{published=p;return {status:200,data:{urlNotificationMetadata:{url:p.requestBody.url}}};}}});
    await main();
    assert.deepEqual(published.requestBody,{url:'https://www.perfumeregistry.com/a',type:'URL_UPDATED'});
  } finally {
    google.searchconsole=previous;
    google.indexing=previousIndexing;
    for (const k of names) if (old[k]===undefined) delete process.env[k]; else process.env[k]=old[k];
    await fs.rm(tmp,{recursive:true,force:true});
  }
});
