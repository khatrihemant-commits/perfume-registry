'use strict';
const fetch = require('node-fetch');
const { parseStringPromise, processors } = require('xml2js');
const { gunzipSync } = require('node:zlib');
const fs = require('node:fs/promises');
const path = require('node:path');
const HOSTS = new Set(['perfumeregistry.com', 'www.perfumeregistry.com']);
const SITEMAP_URL = process.env.SITEMAP_URL || 'https://perfumeregistry.com/sitemap.xml';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const log = (label, value) => console.log(`${new Date().toISOString()} ${label}`, value ?? '');
function siteURL(value) {
  const u = new URL(value);
  if (u.protocol !== 'https:' || !HOSTS.has(u.hostname) || u.port || u.username || u.password || u.hash) {
    throw new Error(`Disallowed sitemap/page URL: ${value}`);
  }
  return u.href;
}
function integer(name, fallback, min, max) {
  const n = Number(process.env[name] ?? fallback);
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`Invalid ${name}`);
  return n;
}
function retryDelay(header, attempt) {
  const parsed = header == null ? NaN : (/^\d+$/.test(String(header)) ? Number(header) * 1000 : Date.parse(header) - Date.now());
  const delay = Number.isFinite(parsed) ? Math.max(0, parsed) : Math.min(30000, 1000 * 2 ** attempt) + Math.floor(Math.random() * 500);
  if (delay > 60000) throw new Error('Server requested a long Retry-After; stopping. Retry in a later run.');
  return delay;
}
async function request(url, options = {}, accepted = [200], transport = fetch) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    let res, body;
    try {
      res = await transport(url, { ...options, redirect: 'manual', size: 52_428_800, signal: controller.signal,
        headers: { 'User-Agent': 'perfumeregistry-Indexing/1.0', ...options.headers } });
      body = await res.buffer();
    } catch (err) {
      if (attempt === 4) throw new Error(`Network request failed (${err.name}) for ${new URL(url).host}`);
    } finally { clearTimeout(timer); }
    if (!res || body === undefined) {
      log('Retrying network request', attempt + 1);
      await sleep(retryDelay(null, attempt));
      continue;
    }
    // Never log credentials, request bodies, or Google client error objects.
    log(`HTTP ${res.status} ${new URL(url).pathname}`, options.method || 'GET');
    if (accepted.includes(res.status)) return { status: res.status, headers: res.headers, body };
    log('Response', body.toString('utf8').slice(0, 2000));
    if (![408, 429, 500, 502, 503, 504].includes(res.status) || attempt === 4) {
      throw new Error(`HTTP ${res.status} from ${new URL(url).host}; see response above`);
    }
    await sleep(retryDelay(res.headers.get('retry-after'), attempt));
  }
}
async function sitemapDocument(url) {
  // Allow canonical redirects only within the two approved site hosts.
  let current = siteURL(url);
  for (let i = 0; i < 6; i++) {
    const r = await request(current, {}, [200, 301, 302, 303, 307, 308]);
    if (r.status === 200) return r.body;
    const location = r.headers.get('location');
    if (!location) throw new Error('Sitemap redirect without Location');
    current = siteURL(new URL(location, current).href);
  }
  throw new Error('Too many sitemap redirects');
}
function oneText(node) {
  if (typeof node === 'string') return node.trim();
  if (node && typeof node._ === 'string') return node._.trim();
  throw new Error('Expected XML text value');
}
async function collectSitemap(root = SITEMAP_URL, loader = sitemapDocument) {
  const visited = new Set(), pages = new Map();
  async function visit(raw, depth) {
    const url = siteURL(raw);
    if (visited.has(url)) return;
    if (depth > 8 || visited.size >= 1000) throw new Error('Sitemap traversal limit exceeded');
    visited.add(url);
    let bytes = await loader(url);
    if (!Buffer.isBuffer(bytes)) bytes = Buffer.from(bytes);
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = gunzipSync(bytes, { maxOutputLength: 52_428_800 });
    if (bytes.length > 52_428_800) throw new Error('Sitemap exceeds 50 MiB');
    const xml = bytes.toString('utf8');
    if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('DTD/entity declarations are not permitted');
    const doc = await parseStringPromise(xml, { explicitArray: true, strict: true, tagNameProcessors: [processors.stripPrefix] });
    if (doc.sitemapindex) {
      for (const child of doc.sitemapindex.sitemap || []) {
        if (child.loc?.length !== 1) throw new Error('Invalid sitemap index loc');
        await visit(oneText(child.loc[0]), depth + 1);
      }
    } else if (doc.urlset) {
      for (const entry of doc.urlset.url || []) {
        if (entry.loc?.length !== 1) throw new Error('Invalid page loc');
        const loc = siteURL(oneText(entry.loc[0]));
        pages.set(loc, { loc, lastmod: entry.lastmod?.length ? oneText(entry.lastmod[0]) : null });
        if (pages.size > 500000) throw new Error('Page limit exceeded; partition this job');
      }
    } else throw new Error(`Expected urlset or sitemapindex at ${url}`);
  }
  await visit(root, 0);
  if (!pages.size) throw new Error('Sitemap contains no page URLs');
  log('Sitemap summary', { sitemaps: visited.size, uniquePages: pages.size });
  return { sitemap: siteURL(root), pages: [...pages.values()] };
}
async function inventory() {
  if (process.env.SITEMAP_SNAPSHOT) {
    const data = JSON.parse(await fs.readFile(process.env.SITEMAP_SNAPSHOT, 'utf8'));
    siteURL(data.sitemap);
    if (!Array.isArray(data.pages) || !data.pages.length) throw new Error('Empty snapshot');
    for (const page of data.pages) siteURL(page.loc);
    return data;
  }
  return collectSitemap();
}
async function report(name, data) {
  const directory = process.env.REPORT_DIR || path.join(__dirname, '..', 'reports');
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(path.join(directory, `${name}.json`), JSON.stringify(data, null, 2) + '\n');
}
function fail(err) { console.error(`ERROR: ${err.message}`); process.exitCode = 1; }
module.exports = { SITEMAP_URL, siteURL, integer, sleep, log, retryDelay, request, collectSitemap, inventory, report, fail };
