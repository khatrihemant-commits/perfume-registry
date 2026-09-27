'use strict';
const { inventory, request, sleep, log, report, fail } = require('./lib/common');
function groupURLs(pages) {
  const groups = new Map();
  for (const { loc } of pages) {
    const host = new URL(loc).host;
    if (!groups.has(host)) groups.set(host, new Set());
    groups.get(host).add(loc);
  }
  return [...groups].map(([host, urls]) => ({ host, urls: [...urls] }));
}
async function main() {
  const key = process.env.INDEXNOW_KEY;
  if (!key || !/^[a-zA-Z0-9-]{8,128}$/.test(key)) throw new Error('INDEXNOW_KEY must contain 8–128 letters, digits or hyphens');
  const { pages } = await inventory();
  const results = [];
  let failures = 0;
  for (const { host, urls } of groupURLs(pages)) {
    const keyLocation = `https://${host}/${key}.txt`;
    try {
      const verification = await request(keyLocation);
      if (!/^text\/plain(?:;|$)/i.test(verification.headers.get('content-type') || '') || verification.body.toString('utf8').trim() !== key) {
        throw new Error(`Key route for ${host} must return HTTP 200, text/plain and the exact key`);
      }
    } catch (err) {
      failures++;
      results.push({ host, phase: 'verification', error: err.message });
      log('Verification failed', err.message);
      continue;
    }
    for (let i = 0; i < urls.length; i += 10000) {
      const urlList = urls.slice(i, i + 10000);
      try {
        const r = await request('https://api.indexnow.org/indexnow', {
          method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: JSON.stringify({ host, key, keyLocation, urlList })
        }, [200, 202]);
        log('IndexNow response', { host, batch: i / 10000 + 1, count: urlList.length, status: r.status,
          response: r.body.toString('utf8').slice(0, 2000) || '(empty)',
          meaning: r.status === 202 ? 'Received; key validation pending' : 'Received; indexing is not guaranteed' });
        results.push({ host, count: urlList.length, status: r.status });
      } catch (err) {
        failures++;
        results.push({ host, count: urlList.length, error: err.message });
        log('IndexNow batch failed', err.message);
        // Avoid hammering a rate-limited or unavailable service; fail for operator retry.
        break;
      }
      if (i + 10000 < urls.length) await sleep(1000);
    }
  }
  await report('indexnow', { time: new Date().toISOString(), totalURLs: pages.length, results, failures });
  if (failures) throw new Error(`${failures} IndexNow operation(s) failed; inspect reports`);
}
if (require.main === module) main().catch(fail);
module.exports = { groupURLs, main };
