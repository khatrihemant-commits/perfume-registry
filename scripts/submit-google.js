'use strict';

const fetch = require('node-fetch');
const crypto = require('crypto');
const { siteURL, log, fail } = require('./lib/common');

/**
 * Creates a signed RS256 JWT for Google OAuth 2.0.
 */
function createGoogleJwt(clientEmail, privateKey, scope) {
  const header = { alg: 'RS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const claimSet = {
    iss: clientEmail,
    scope: scope,
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now
  };

  const base64UrlEncode = (obj) =>
    Buffer.from(JSON.stringify(obj))
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

  const encodedHeader = base64UrlEncode(header);
  const encodedClaim = base64UrlEncode(claimSet);
  const signatureInput = `${encodedHeader}.${encodedClaim}`;

  let formattedKey = privateKey;
  if (!formattedKey.includes('\n') && formattedKey.includes('\\n')) {
    formattedKey = formattedKey.replace(/\\n/g, '\n');
  }

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signatureInput);
  const signature = signer
    .sign(formattedKey, 'base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${signatureInput}.${signature}`;
}

/**
 * Exchanges JWT for Google OAuth2 Access Token.
 */
async function getAccessToken(clientEmail, privateKey, scope) {
  const jwt = createGoogleJwt(clientEmail, privateKey, scope);
  const params = new URLSearchParams();
  params.append('grant_type', 'urn:ietf:params:oauth:grant-type:jwt-bearer');
  params.append('assertion', jwt);

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString()
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google OAuth token request failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return data.access_token;
}

(async () => {
  log('Google Search Console Sitemap Submission', 'Perfume Registry');

  const sitemapUrl = process.env.SITEMAP_URL || 'https://www.perfumeregistry.com/sitemap.xml';
  const property = process.env.GOOGLE_SEARCH_CONSOLE_PROPERTY || 'sc-domain:perfumeregistry.com';
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL || process.env.GCP_CLIENT_EMAIL;
  let privateKey = process.env.GOOGLE_PRIVATE_KEY || process.env.GCP_PRIVATE_KEY;

  if (!clientEmail || !privateKey) {
    log(
      'INFO: Google Service Account credentials not found in GitHub Secrets.',
      `Target Sitemap: ${sitemapUrl}\nProperty: ${property}\nManual Submission URL: https://search.google.com/search-console/sitemaps?resource_id=${encodeURIComponent(property)}`
    );
    // Exit cleanly to avoid blocking deployment pipelines when credentials aren't set
    process.exit(0);
  }

  try {
    const scope = 'https://www.googleapis.com/auth/webmasters';
    const accessToken = await getAccessToken(clientEmail, privateKey, scope);

    log('Google OAuth2 Authentication Successful', `Account: ${clientEmail}`);

    const encodedProperty = encodeURIComponent(property);
    const encodedSitemap = encodeURIComponent(sitemapUrl);
    const apiUrl = `https://www.googleapis.com/webmasters/v3/sites/${encodedProperty}/sitemaps/${encodedSitemap}`;

    log('Submitting sitemap to Google Search Console API...', apiUrl);

    const submitRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (submitRes.ok || submitRes.status === 204) {
      log('SUCCESS: Sitemap submitted to Google Search Console!', `Sitemap: ${sitemapUrl} | Property: ${property}`);
    } else {
      const errBody = await submitRes.text();
      log(`WARNING: Search Console API response HTTP ${submitRes.status}`, errBody);

      if (submitRes.status === 403) {
        log(
          'GSC Owner Delegation Needed:',
          `Please add ${clientEmail} as an Owner in Google Search Console for property ${property}.`
        );
      }
    }
  } catch (err) {
    log('Google Submission Warning:', err.message);
    if (process.env.STRICT_INDEXING === 'true') {
      fail(err);
    }
  }
})();
