'use strict';
const fetch = require('node-fetch');
const { siteURL, sleep, log, fail } = require('./lib/common');
const { matchesDeployment } = require('./lib/deployment-marker.cjs');

(async () => {
  const sha = process.env.GITHUB_SHA;
  if (!/^[a-f0-9]{40}$/.test(sha || '')) throw new Error('GITHUB_SHA is required');

  const defaultUrl = 'https://www.perfumeregistry.com/.well-known/indexing-deployment.txt';
  const base = siteURL(process.env.DEPLOYMENT_MARKER_URL || defaultUrl);
  const waitSeconds = Number(process.env.DEPLOYMENT_WAIT_SECONDS || 900);
  if (!Number.isInteger(waitSeconds) || waitSeconds < 1 || waitSeconds > 900) throw new Error('DEPLOYMENT_WAIT_SECONDS must be an integer from 1 to 900');
  const deadline = Date.now() + waitSeconds * 1000;

  log('Polling Cloudflare deployment marker', `Target SHA: ${sha}`);

  while (Date.now() < deadline) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const url = new URL(base);
      url.searchParams.set('commit', sha);
      url.searchParams.set('ts', String(Date.now()));

      const r = await fetch(url, {
        redirect: 'follow',
        size: 2048,
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; PerfumeRegistryBot/1.0; +https://www.perfumeregistry.com)',
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        }
      });

      const text = (await r.text()).trim();

      // Never accept an old marker, generic success text, or a SPA HTML fallback.
      if (matchesDeployment(r.status, text, sha)) {
        log('Live deployment confirmed!', `HTTP 200 - ${base} is active on Cloudflare.`);
        return;
      }

      log('Waiting for Cloudflare deployment', `HTTP ${r.status}; got "${text.slice(0, 40)}", expected "${sha}"`);
    } catch (err) {
      log('Marker check pending', `${err.name}: ${err.message}`);
    } finally {
      clearTimeout(timer);
    }
    await sleep(15000);
  }

  throw new Error(`Deployment not confirmed within ${waitSeconds} seconds. Verify Cloudflare build status.`);
})().catch(fail);
