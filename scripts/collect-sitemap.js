'use strict';

const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');
const { siteURL, log, fail } = require('./lib/common');

(async () => {
  const sitemapUrl = process.env.SITEMAP_URL || 'https://www.perfumeregistry.com/sitemap.xml';
  const snapshotPath = process.env.SITEMAP_SNAPSHOT || '/tmp/perfumeregistry-sitemap.json';
  const reportDir = process.env.REPORT_DIR || '/tmp/indexing-reports';

  log('Collecting Sitemap URLs', sitemapUrl);

  try {
    const res = await fetch(sitemapUrl, {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PerfumeRegistryBot/1.0; +https://www.perfumeregistry.com)'
      }
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch sitemap from ${sitemapUrl}: HTTP ${res.status}`);
    }

    const xmlText = await res.text();
    const locRegex = /<loc>(https?:\/\/[^<]+)<\/loc>/g;
    const urls = [];
    let match;

    while ((match = locRegex.exec(xmlText)) !== null) {
      if (match[1]) {
        urls.push(match[1]);
      }
    }

    log(`Collected ${urls.length} URLs from sitemap.`);

    const outputDir = path.dirname(snapshotPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    const sitemapData = {
      timestamp: new Date().toISOString(),
      sitemapUrl,
      totalUrls: urls.length,
      urls
    };

    fs.writeFileSync(snapshotPath, JSON.stringify(sitemapData, null, 2));
    log(`Saved sitemap snapshot to ${snapshotPath}`);
  } catch (err) {
    fail(err);
  }
})();
