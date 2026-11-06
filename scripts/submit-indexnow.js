'use strict';

const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');
const { siteURL, log, fail } = require('./lib/common');

function writeReport(reportDir, data) {
  try {
    if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });
    fs.writeFileSync(path.join(reportDir, 'indexnow-status.json'), JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Failed to write IndexNow report:', e.message);
  }
}

(async () => {
  log('IndexNow Submission', 'Perfume Registry');

  const reportDir = process.env.REPORT_DIR || '/tmp/indexing-reports';
  const snapshotPath = process.env.SITEMAP_SNAPSHOT || '/tmp/perfumeregistry-sitemap.json';
  const apiKey = process.env.INDEXNOW_KEY || '93c7896a3ddfb4f967b2b6ff6d84035c';
  const host = 'www.perfumeregistry.com';

  let urls = [`https://${host}/`];

  if (fs.existsSync(snapshotPath)) {
    try {
      const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
      if (Array.isArray(snapshot.urls) && snapshot.urls.length > 0) {
        urls = snapshot.urls;
      }
    } catch (e) {
      log('WARNING: Could not parse sitemap snapshot:', e.message);
    }
  }

  const payload = {
    host: host,
    key: apiKey,
    keyLocation: `https://${host}/${apiKey}.txt`,
    urlList: urls.slice(0, 10000)
  };

  log(`Submitting ${payload.urlList.length} URLs to IndexNow...`);

  const endpoints = [
    'https://api.indexnow.org/indexnow',
    'https://www.bing.com/indexnow'
  ];

  let successCount = 0;
  const results = [];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload)
      });

      const text = await res.text();
      log(`IndexNow (${endpoint}): HTTP ${res.status}`, text.slice(0, 100));

      if (res.status === 200 || res.status === 202) {
        successCount++;
        results.push({ endpoint, status: res.status, ok: true });
      } else {
        results.push({ endpoint, status: res.status, ok: false, body: text });
      }
    } catch (err) {
      log(`IndexNow fetch error (${endpoint}):`, err.message);
      results.push({ endpoint, error: err.message, ok: false });
    }
  }

  const isOk = successCount > 0;
  writeReport(reportDir, {
    timestamp: new Date().toISOString(),
    status: isOk ? 'SUCCESS' : 'WARNING',
    submittedUrls: payload.urlList.length,
    keyLocation: payload.keyLocation,
    results
  });

  if (isOk) {
    log('SUCCESS: IndexNow submission completed.');
  } else {
    log('WARNING: IndexNow endpoints did not return 200/202 status.');
  }
})();
