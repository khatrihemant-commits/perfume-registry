'use strict';

const fetch = require('node-fetch');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { log } = require('./lib/common');

function writeReport(reportDir, data) {
  try {
    if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });
    fs.writeFileSync(path.join(reportDir, 'google-status.json'), JSON.stringify(data, null, 2));
    if(data.sitemapUrl)fs.writeFileSync(path.join(reportDir,data.sitemapUrl==='https://www.perfumeregistry.com/sitemap-es.xml'?'google-es-status.json':'google-master-status.json'),JSON.stringify(data,null,2));
  } catch (e) {}
}

(async () => {
  log('Google Search Console Sitemap Submission', 'Perfume Registry');

  const reportDir = process.env.REPORT_DIR || '/tmp/indexing-reports';
  const sitemapUrl = process.env.SITEMAP_URL || 'https://www.perfumeregistry.com/sitemap.xml';
  const property = process.env.GOOGLE_SEARCH_CONSOLE_PROPERTY || 'sc-domain:perfumeregistry.com';

  let clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  let privateKey = process.env.GOOGLE_PRIVATE_KEY;

  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    try {
      const sa = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
      clientEmail = sa.client_email;
      privateKey = sa.private_key;
    } catch (err) {
      writeReport(reportDir, {sitemapUrl,status:'FAILED', reason:'Invalid GOOGLE_SERVICE_ACCOUNT_JSON; check GitHub secret formatting without logging its contents.'});
      console.error('Invalid GOOGLE_SERVICE_ACCOUNT_JSON');process.exitCode=1;return;
    }
  }

  if (!clientEmail || !privateKey) {
    if(process.env.GOOGLE_SERVICE_ACCOUNT_JSON||process.env.GOOGLE_CLIENT_EMAIL||process.env.GOOGLE_PRIVATE_KEY){writeReport(reportDir,{status:'FAILED',reason:'Incomplete Google service-account credentials',sitemapUrl});console.error('Incomplete Google service-account credentials');process.exitCode=1;return;}
    log('INFO: API secrets not present. Skipping automated Google API submission.');
    writeReport(reportDir, {
      timestamp: new Date().toISOString(),
      status: 'SKIPPED',
      reason: 'No Google Service Account key provided.',
      sitemapUrl
    });
    process.exit(0);
  }

  try {
    const scope = 'https://www.googleapis.com/auth/webmasters';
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

    const signatureInput = `${base64UrlEncode({ alg: 'RS256', typ: 'JWT' })}.${base64UrlEncode(claimSet)}`;
    let formattedKey = privateKey.includes('\\n') ? privateKey.replace(/\\n/g, '\n') : privateKey;

    let jwt;
    try {
      const signer = crypto.createSign('RSA-SHA256');
      signer.update(signatureInput);
      const signature = signer.sign(formattedKey, 'base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
      jwt = `${signatureInput}.${signature}`;
    } catch (keyFormatError) {
      log('Google API Key Warning:', 'Invalid RSA Private Key format.');
      writeReport(reportDir, { timestamp: new Date().toISOString(), status: 'FAILED', sitemapUrl, reason: 'Invalid Private Key format' });
      process.exitCode=1;return;
    }

    const params = new URLSearchParams();
    params.append('grant_type', 'urn:ietf:params:oauth:grant-type:jwt-bearer');
    params.append('assertion', jwt);

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString()
    });

    if (!tokenRes.ok) throw new Error(`OAuth HTTP ${tokenRes.status}`);
    const tokenData = await tokenRes.json();
    if(typeof tokenData.access_token!=='string'||!tokenData.access_token)throw new Error('Google OAuth returned no access token');

    const apiUrl = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/sitemaps/${encodeURIComponent(sitemapUrl)}`;
    const submitRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${tokenData.access_token}` }
    });

    if (!submitRes.ok) throw new Error(`Google sitemap submission HTTP ${submitRes.status}`);
    log(`Google API Response: HTTP ${submitRes.status}`);
    writeReport(reportDir, { timestamp: new Date().toISOString(), status: 'SUCCESS', sitemapUrl, httpStatus: submitRes.status });
  } catch (err) {
    const message=/^(?:OAuth HTTP [0-9]+|Google sitemap submission HTTP [0-9]+|Google OAuth returned no access token)$/.test(err.message||'')?err.message:'Google submission network/response failure; check credentials and Google API configuration without logging token bodies.';
    log('Google Submission Info:', message);
    writeReport(reportDir, { timestamp: new Date().toISOString(), status: 'FAILED', sitemapUrl, error: message });
    process.exitCode=1;
  }
})();
