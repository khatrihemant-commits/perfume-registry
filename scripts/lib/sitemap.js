'use strict';

const fetch = require('node-fetch');
const zlib = require('zlib');
const { parseSitemapXml } = require('./common');

async function collectSitemap(sitemapUrl, options = {}) {
  const visited = new Set();
  const collectedUrls = new Set();
  const maxDepth = options.maxDepth || 10;
  const targetHost = options.targetHost || 'www.perfumeregistry.com';

  async function parseUrl(url, depth = 0) {
    if (depth > maxDepth || visited.has(url)) return;
    visited.add(url);

    let parsed;
    try {
      parsed = new URL(url);
    } catch (e) {
      throw new Error(`Invalid URL format: ${url}`);
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error(`Non-HTTPS/HTTP protocol not allowed: ${parsed.protocol}`);
    }

    if (parsed.username || parsed.password) {
      throw new Error(`URL credentials not permitted: ${url}`);
    }

    if (options.rejectForeign && parsed.hostname !== targetHost && parsed.hostname !== 'perfumeregistry.com') {
      throw new Error(`Foreign host rejected: ${parsed.hostname}`);
    }

    const res = await fetch(url, {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PerfumeRegistryBot/1.0; +https://www.perfumeregistry.com)'
      }
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} fetching sitemap: ${url}`);
    }

    let buffer = await res.buffer();
    if (url.endsWith('.gz') || (res.headers.get('content-type') && res.headers.get('content-type').includes('gzip'))) {
      try {
        buffer = zlib.gunzipSync(buffer);
      } catch (e) {}
    }

    const xmlText = buffer.toString('utf-8');

    if (!xmlText.trim()) {
      throw new Error('Empty sitemap XML content');
    }

    if (/<!DOCTYPE|<!ENTITY/i.test(xmlText)) {
      throw new Error('DTD/entity declarations are not permitted');
    }

    const isIndex = /<sitemapindex/i.test(xmlText) || /<sitemap>\s*<loc>/i.test(xmlText);

    if (isIndex) {
      const locRegex = /<sitemap>\s*<loc>(https?:\/\/[^<]+)<\/loc>/gi;
      let match;
      const childSitemaps = [];
      while ((match = locRegex.exec(xmlText)) !== null) {
        if (match[1]) childSitemaps.push(match[1].trim());
      }
      for (const childUrl of childSitemaps) {
        await parseUrl(childUrl, depth + 1);
      }
    } else {
      const locRegex = /<loc>(https?:\/\/[^<]+)<\/loc>/gi;
      let match;
      while ((match = locRegex.exec(xmlText)) !== null) {
        if (!match[1]) continue;
        const pageUrl = match[1].trim();

        try {
          const u = new URL(pageUrl);
          if (u.protocol !== 'https:' && u.protocol !== 'http:') continue;
          if (u.username || u.password) continue;
          if (u.hash) continue; // exclude fragments

          // Exclude media / asset URLs
          if (/\.(png|jpg|jpeg|gif|svg|webp|css|js|ico)$/i.test(u.pathname)) continue;

          collectedUrls.add(u.toString());
        } catch (e) {}
      }
    }
  }

  await parseUrl(sitemapUrl, 0);
  return Array.from(collectedUrls);
}

module.exports = { collectSitemap };
