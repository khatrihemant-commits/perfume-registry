'use strict';
const fs = require('node:fs/promises');
const { inventory, siteURL, integer, sleep, log, report, fail } = require('./lib/common');
const { google, auth, call } = require('./lib/google');
async function main() {
  const { sitemap, pages } = await inventory();
  const mode = process.env.GOOGLE_MODE || 'sitemap';
  if (mode === 'sitemap') {
    const client = google.searchconsole({ version: 'v1', auth: auth('https://www.googleapis.com/auth/webmasters') });
    const siteUrl = process.env.GOOGLE_SEARCH_CONSOLE_PROPERTY || 'sc-domain:perfumeregistry.com';
    const r = await call('Google sitemap submission', () => client.sitemaps.submit({ siteUrl, feedpath: sitemap }, { timeout: 30000, retry: false }));
    await report('google', { mode, sitemap, siteUrl, discoveredURLs: pages.length, status: r.status });
    log('Google', 'Sitemap submitted. Google discovers individual URLs through it; no guaranteed crawl or indexing time.');
    return;
  }
  if (mode !== 'eligible-indexing') throw new Error('GOOGLE_MODE must be sitemap or eligible-indexing');
  if (process.env.GOOGLE_ELIGIBILITY_CONFIRMED !== 'true' || !process.env.GOOGLE_ELIGIBLE_URLS_FILE) {
    throw new Error('Indexing API is only for JobPosting / eligible livestream pages. Supply a reviewed eligible URL JSON array and GOOGLE_ELIGIBILITY_CONFIRMED=true. Products/categories are ineligible.');
  }
  const listed = JSON.parse(await fs.readFile(process.env.GOOGLE_ELIGIBLE_URLS_FILE, 'utf8'));
  if (!Array.isArray(listed) || !listed.length || listed.some(u => typeof u !== 'string')) throw new Error('Eligible URL file must be a nonempty JSON string array');
  const allowed = new Set(pages.map(p => p.loc));
  const urls = [...new Set(listed.map(siteURL))];
  for (const url of urls) if (!allowed.has(url)) throw new Error(`Eligible URL not in sitemap: ${url}`);
  const budget = integer('GOOGLE_MAX_URLS_PER_RUN', 100, 1, 100000);
  if (urls.length > budget) throw new Error(`${urls.length} URLs exceed per-run budget ${budget}; partition reviewed input before running (no silent truncation)`);
  const interval = integer('GOOGLE_REQUEST_INTERVAL_MS', 1000, 1000, 60000);
  const client = google.indexing({ version: 'v3', auth: auth('https://www.googleapis.com/auth/indexing') });
  const results = [];
  try {
    for (const url of urls) {
      const r = await call(`Google URL_UPDATED ${url}`, () => client.urlNotifications.publish({ requestBody: { url, type: 'URL_UPDATED' } }, { timeout: 30000, retry: false }), true);
      results.push({ url, status: r.status });
      if (results.length < urls.length) await sleep(interval);
    }
  } finally { await report('google', { mode, requested: urls.length, completed: results.length, results, remaining: urls.slice(results.length) }); }
}
if (require.main === module) main().catch(fail);
module.exports = { main };
