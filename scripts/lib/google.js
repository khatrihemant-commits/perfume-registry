'use strict';

const fetch = require('node-fetch');
const crypto = require('crypto');
const { log } = require('./common');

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

async function submitSitemapToGoogle(sitemapUrl, property, clientEmail, privateKey) {
  if (!clientEmail || !privateKey) {
    return { status: 'SKIPPED', reason: 'Missing credentials' };
  }

  const scope = 'https://www.googleapis.com/auth/webmasters';
  const token = await getAccessToken(clientEmail, privateKey, scope);

  const encodedProperty = encodeURIComponent(property);
  const encodedSitemap = encodeURIComponent(sitemapUrl);
  const apiUrl = `https://www.googleapis.com/webmasters/v3/sites/${encodedProperty}/sitemaps/${encodedSitemap}`;

  const res = await fetch(apiUrl, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` }
  });

  return { status: res.ok || res.status === 204 ? 'SUCCESS' : 'WARNING', httpStatus: res.status };
}

module.exports = {
  createGoogleJwt,
  getAccessToken,
  submitSitemapToGoogle
};
