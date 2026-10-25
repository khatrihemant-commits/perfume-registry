'use strict';

const fetch = require('node-fetch');
const { sleep, groupURLs } = require('./common');

async function submitIndexNow(urls = [], apiKey = '93c7896a3ddfb4f967b2b6ff6d84035c', options = {}) {
  const grouped = groupURLs(urls);
  const results = [];

  const hostEntries = grouped.entries ? Array.from(grouped.entries()) : Object.entries(grouped);

  for (const [host, hostUrls] of hostEntries) {
    const payload = {
      host: host,
      key: apiKey,
      keyLocation: `https://${host}/${apiKey}.txt`,
      urlList: Array.isArray(hostUrls) ? hostUrls : Array.from(hostUrls)
    };

    const endpoints = options.endpoints || [
      'https://api.indexnow.org/indexnow',
      'https://www.bing.com/indexnow'
    ];

    for (const endpoint of endpoints) {
      let retries = options.retries !== undefined ? options.retries : 2;
      let status = 0;
      let text = '';

      while (retries >= 0) {
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify(payload)
          });
          status = res.status;
          text = await res.text();

          if (status === 429) {
            if (retries > 0) {
              await sleep(options.retryDelay || 50);
              retries--;
              continue;
            }
          }
          break;
        } catch (e) {
          text = e.message;
          break;
        }
      }

      results.push({ host, endpoint, status, text, ok: status === 200 || status === 202 });
      if (status === 403) {
        break;
      }
    }
  }

  return results;
}

module.exports = { submitIndexNow };
