'use strict';
const { google } = require('googleapis');
const { sleep, retryDelay, log } = require('./common');
function auth(scope) {
  let credentials;
  try { credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON || ''); }
  catch { throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON must contain the complete service-account JSON'); }
  if (credentials.type !== 'service_account' || !credentials.client_email || !credentials.private_key) {
    throw new Error('Invalid Google service-account credentials');
  }
  // Restrict credentials to the official token endpoint; never print this object.
  return new google.auth.GoogleAuth({ credentials: { type: 'service_account',
    client_email: credentials.client_email, private_key: credentials.private_key,
    project_id: credentials.project_id, token_uri: 'https://oauth2.googleapis.com/token' }, scopes: [scope] });
}
async function call(label, operation, publish = false) {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const r = await operation();
      log(label, { status: r.status, response: r.data || '(empty)' });
      return r;
    } catch (err) {
      const status = Number(err.response?.status || err.code) || 0;
      const reasons = (err.response?.data?.error?.errors || []).map(e => e.reason).filter(Boolean);
      log(`${label} failed`, { status, reasons });
      // Indexing publish may consume daily quota. Stop on quota errors, do not loop over URLs.
      const retryable = [408, 500, 502, 503, 504].includes(status) || (!publish && status === 429)
        || (status === 0 && ['ETIMEDOUT', 'ECONNRESET', 'ENOTFOUND', 'EAI_AGAIN'].includes(err.code));
      if (!retryable || attempt === 4) throw new Error(`${label}: HTTP ${status || 'network/auth error'} ${reasons.join(', ')}`);
      const headers = err.response?.headers;
      const retryAfter = typeof headers?.get === 'function' ? headers.get('retry-after') : headers?.['retry-after'];
      await sleep(retryDelay(retryAfter, attempt));
    }
  }
}
module.exports = { google, auth, call };
