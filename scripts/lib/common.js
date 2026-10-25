'use strict';

/**
 * Returns canonical site URL for Perfume Registry.
 */
const siteURL = (pathOrUrl = '') => {
  if (!pathOrUrl) return 'https://www.perfumeregistry.com';
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `https://www.perfumeregistry.com${cleanPath}`;
};

/**
 * Promise-based delay helper.
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Formatted ISO logger.
 */
const log = (msg, detail = '') => {
  const ts = new Date().toISOString();
  if (detail) {
    console.log(`${ts} ${msg} ${detail}`);
  } else {
    console.log(`${ts} ${msg}`);
  }
};

/**
 * Fatal error exit helper.
 */
const fail = (err) => {
  console.error(err);
  process.exit(1);
};

/**
 * Groups URLs by hostname (separates apex domain and www subdomain),
 * stripping fragments and deduplicating entries per host.
 */
function groupURLs(urls = []) {
  const groups = new Map();

  for (const rawUrl of urls) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
      
      const host = parsed.hostname.toLowerCase();
      if (!groups.has(host)) {
        groups.set(host, new Set());
      }
      
      // Remove fragment / hash
      parsed.hash = '';
      groups.get(host).add(parsed.toString());
    } catch (e) {
      // Ignore malformed URLs
    }
  }

  // Dual-access structure supporting both Map methods (.get(), .has(), .entries())
  // and direct property key access (group['www.perfumeregistry.com'])
  return new Proxy(groups, {
    get(target, prop, receiver) {
      if (prop in target || typeof prop === 'symbol') {
        const val = Reflect.get(target, prop, receiver);
        return typeof val === 'function' ? val.bind(target) : val;
      }
      if (typeof prop === 'string' && target.has(prop)) {
        return Array.from(target.get(prop));
      }
      return undefined;
    }
  });
}

/**
 * Parses Sitemap XML content to extract valid page URLs.
 */
function parseSitemapXml(xmlText) {
  if (!xmlText || typeof xmlText !== 'string') return [];

  if (/<!DOCTYPE|<!ENTITY/i.test(xmlText)) {
    throw new Error('DTD/entity declarations are not permitted');
  }

  const locRegex = /<loc>(https?:\/\/[^<]+)<\/loc>/gi;
  const urls = [];
  let match;

  while ((match = locRegex.exec(xmlText)) !== null) {
    if (match[1]) {
      const u = match[1].trim();
      if (!/\.(png|jpg|jpeg|gif|svg|webp|css|js)$/i.test(u)) {
        urls.push(u);
      }
    }
  }

  return Array.from(new Set(urls));
}

module.exports = {
  siteURL,
  sleep,
  log,
  fail,
  groupURLs,
  parseSitemapXml
};
