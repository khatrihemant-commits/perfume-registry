'use strict';
const fetch = require('node-fetch');
const { siteURL, sleep, log, fail } = require('./lib/common');

(async () => {
  const sha = process.env.GITHUB_SHA;
  if (!/^[a-f0-9]{40}$/.test(sha || '')) throw new Error('GITHUB_SHA is required');

  const defaultUrl = 'https://perfumeregistry.com/.well-known/indexing-deployment.txt';
  const base = siteURL(process.env.DEPLOYMENT_MARKER_URL || defaultUrl);
  const deadline = Date.now() + 15 * 60 * 1000;

  while (Date.now() < deadline) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const url = new URL(base);
      url.searchParams.set('commit', sha);
      url.searchParams.set('ts', String(Date.now()));

      const r = await fetch(url, {
        redirect: 'follow',
        size: 1024,
        signal: controller.signal,
        headers: { 'Cache-Control': 'no-cache' }
      });

      const text = (await r.text()).trim();
      if (r.status === 200 && text === sha) {
        log('Live deployment confirmed', sha);
        return;
      }
      log('Waiting for deployment', `marker HTTP ${r.status}; got "${text.slice(0, 40)}", expected "${sha}"`);
    } catch (err) {
      log('Marker not ready', `${err.name}: ${err.message}`);
    } finally {
      clearTimeout(timer);
    }
    await sleep(15000);
  }
  throw new Error('Deployment not confirmed within 15 minutes; no URLs submitted. Inspect deployment/marker and rerun.');
})().catch(fail);
