'use strict';

const fetch = require('node-fetch');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { siteURL, log, fail } = require('./lib/common');

function writeReport(reportDir, data) {
  try {
    if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });
    fs.writeFileSync(path.join(reportDir, 'google-status.json'), JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Failed to write Google status report:', e.message);
  }
}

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

  const reportDir = process.env.REPORT_DIR || '/tmp/indexing-reports';
  const sitemapUrl = process.env.SITEMAP_URL || 'https://www.perfumeregistry.com/sitemap.xml';
  const property = process.env.GOOGLE_SEARCH_CONSOLE_PROPERTY || 'sc-domain:perfumeregistry.com';

  let clientEmail = process.env.GOOGLE_CLIENT_EMAIL || process.env.GCP_CLIENT_EMAIL;
  let privateKey = process.env.GOOGLE_PRIVATE_KEY || process.env.GCP_PRIVATE_KEY;

  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    try {
      const sa = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
      clientEmail = sa.client_email || clientEmail;
      privateKey = sa.private_key || privateKey;
    } catch (err) {
      log('WARNING: Could not parse GOOGLE_SERVICE_ACCOUNT_JSON environment variable:', err.message);
    }
  }

  if (!clientEmail || !privateKey) {
    const msg = `GOOGLE_SERVICE_ACCOUNT_JSON secret not configured in GitHub Secrets. SITEMAP: ${sitemapUrl}`;
    log('INFO: Skipping Google API submission:', msg);
    writeReport(reportDir, {
      timestamp: new Date().toISOString(),
      status: 'SKIPPED',
      reason: 'Missing credentials in secrets',
      sitemapUrl,
      property
    });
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
      writeReport(reportDir, {
        timestamp: new Date().toISOString(),
        status: 'SUCCESS',
        httpStatus: submitRes.status,
        sitemapUrl,
        property,
        account: clientEmail
      });
    } else {
      const errBody = await submitRes.text();
      log(`WARNING: Search Console API HTTP ${submitRes.status}`, errBody);

      if (submitRes.status === 403) {
        log(
          'GSC Delegation Action Required:',
          `Add ${clientEmail} as an Owner in Google Search Console for ${property}.`
        );
      }

      writeReport(reportDir, {
        timestamp: new Date().toISOString(),
        status: submitRes.status === 403 ? 'PERMISSIONS_REQUIRED' : 'WARNING',
        httpStatus: submitRes.status,
        response: errBody,
        sitemapUrl,
        property,
        account: clientEmail
      });
    }
  } catch (err) {
    log('Google Submission Error:', err.message);
    writeReport(reportDir, {
      timestamp: new Date().toISOString(),
      status: 'ERROR',
      error: err.message,
      sitemapUrl,
      property
    });
    if (process.env.STRICT_INDEXING === 'true') {
      fail(err);
    }
  }
})();
