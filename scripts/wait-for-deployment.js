'use strict';
const fetch = require('node-fetch');
const { siteURL, sleep, log, fail } = require('./lib/common');
(async () => {
  const sha = process.env.GITHUB_SHA;
  if (!/^[a-f0-9]{40}$/.test(sha || '')) throw new Error('GITHUB_SHA is required');
  const base = siteURL(process.env.DEPLOYMENT_MARKER_URL || 'https://www.perfumeregistry.com/.well-known/indexing-deployment.txt');
  const deadline = Date.now() + 15 * 60 * 1000;
  while (Date.now() < deadline) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const url = new URL(base);
      url.searchParams.set('commit', sha);
      url.searchParams.set('ts', String(Date.now()));
      const r = await fetch(url, { redirect: 'manual', size: 1024, signal: controller.signal,
        headers: { 'Cache-Control': 'no-cache' } });
      if (r.status === 200 && (await r.text()).trim() === sha) {
        log('Live deployment confirmed', sha); return;
      }
      log('Waiting for deployment', `marker HTTP ${r.status}; expected ${sha}`);
    } catch (err) { log('Marker not ready', err.name); }
    finally { clearTimeout(timer); }
    await sleep(15000);
  }
  throw new Error('Deployment not confirmed within 15 minutes; no URLs submitted. Inspect deployment/marker and rerun.');
})().catch(fail);
