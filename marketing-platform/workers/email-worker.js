// Email engine: personalisation, compliance footer, signed unsubscribe/tracking links,
// provider adapters (SendGrid / Mailgun) and chunked campaign sending.
import { dbAll, dbFirst, dbRun, escapeHtml, fetchJson, hmacB64, htmlToText, now, oneLine, sanitizeHtml, timingSafeEqual } from './lib.js';

const CHUNK = 20; // recipients per run: keeps each invocation well inside Worker subrequest limits

export function emailConfigError(env) {
  const missing = [];
  if (!env.FROM_EMAIL) missing.push('FROM_EMAIL');
  if (!env.MAIL_FOOTER_ADDRESS) missing.push('MAIL_FOOTER_ADDRESS (physical postal address, required by CAN-SPAM)');
  if (!env.PUBLIC_API_URL) missing.push('PUBLIC_API_URL');
  if (!providerName(env)) missing.push('SENDGRID_API_KEY or MAILGUN_API_KEY + MAILGUN_DOMAIN');
  return missing.length ? `Email is not configured. Missing: ${missing.join(', ')}` : null;
}
export function providerName(env) {
  const pref = (env.EMAIL_PROVIDER || '').toLowerCase();
  if ((pref === 'mailgun' || !pref) && env.MAILGUN_API_KEY && env.MAILGUN_DOMAIN) return 'mailgun';
  if (env.SENDGRID_API_KEY) return 'sendgrid';
  if (env.MAILGUN_API_KEY && env.MAILGUN_DOMAIN) return 'mailgun';
  return null;
}

// ---------- signed URLs ----------
const apiBase = (env) => env.PUBLIC_API_URL.replace(/\/+$/, '');
export const unsubSig = (env, contactId) => hmacB64(env.JWT_SECRET, `unsub|${contactId}`);
export const openSig = (env, cid, kid) => hmacB64(env.JWT_SECRET, `open|${cid}|${kid}`);
export const clickSig = (env, cid, kid, url) => hmacB64(env.JWT_SECRET, `click|${cid}|${kid}|${url}`);
export async function verifySig(expectedPromise, given) { return timingSafeEqual(await expectedPromise, given || ''); }

const MERGE = { first_name: (c) => c.first_name || 'there', last_name: (c) => c.last_name || '', email: (c) => c.email };

// Renders one recipient's message. campaign may be a lightweight object for test sends (id = 0).
export async function renderEmail(env, campaign, contact, { track = true } = {}) {
  const unsubUrl = `${apiBase(env)}/u/${contact.id}/${await unsubSig(env, contact.id)}`;
  const merge = (s, escape) => String(s).replace(/\{\{\s*(first_name|last_name|email|unsubscribe_url)\s*\}\}/g, (_, k) =>
    k === 'unsubscribe_url' ? unsubUrl : (escape ? escapeHtml(MERGE[k](contact)) : MERGE[k](contact)));

  let html = merge(sanitizeHtml(campaign.html), true);
  if (track && campaign.id) {
    const links = [...new Set([...html.matchAll(/href="(https?:\/\/[^"]+)"/gi)].map((m) => m[1]))].filter((u) => u !== unsubUrl);
    for (const raw of links) {
      const url = raw.replace(/&amp;/g, '&');
      const sig = await clickSig(env, campaign.id, contact.id, url);
      const tracked = `${apiBase(env)}/t/c/${campaign.id}/${contact.id}/${sig}?u=${encodeURIComponent(url)}`;
      html = html.split(`href="${raw}"`).join(`href="${escapeHtml(tracked)}"`);
    }
  }
  const footer = `<div style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;font:12px/1.5 Arial,sans-serif;color:#6b7280;text-align:center">` +
    `${escapeHtml(env.MAIL_FOOTER_ADDRESS)}<br>You are receiving this because you subscribed. <a href="${escapeHtml(unsubUrl)}" style="color:#6b7280">Unsubscribe</a></div>`;
  const pixel = track && campaign.id
    ? `<img src="${apiBase(env)}/t/o/${campaign.id}/${contact.id}/${await openSig(env, campaign.id, contact.id)}.gif" width="1" height="1" alt="" style="display:none">` : '';
  html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, `${footer}${pixel}</body>`) : `${html}${footer}${pixel}`;

  const textBase = campaign.text_body ? merge(campaign.text_body, false) : htmlToText(merge(sanitizeHtml(campaign.html), false));
  const text = `${textBase}\n\n--\n${env.MAIL_FOOTER_ADDRESS}\nUnsubscribe: ${unsubUrl}`;
  return { subject: oneLine(merge(campaign.subject, false)), html, text, unsubUrl };
}

// ---------- providers ----------
export async function sendMessage(env, to, msg) {
  const from = env.FROM_NAME ? { email: env.FROM_EMAIL, name: oneLine(env.FROM_NAME) } : { email: env.FROM_EMAIL };
  if (providerName(env) === 'mailgun') {
    const base = (env.MAILGUN_BASE_URL || 'https://api.mailgun.net').replace(/\/+$/, '');
    const form = new URLSearchParams({
      from: from.name ? `${from.name} <${from.email}>` : from.email, to, subject: msg.subject, html: msg.html, text: msg.text,
      'h:List-Unsubscribe': `<${msg.unsubUrl}>`, 'h:List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    });
    await fetchJson(`${base}/v3/${encodeURIComponent(env.MAILGUN_DOMAIN)}/messages`, {
      method: 'POST', headers: { Authorization: 'Basic ' + btoa(`api:${env.MAILGUN_API_KEY}`) }, body: form,
    }, 'Mailgun');
    return;
  }
  // SendGrid returns 202 with an empty body on success
  const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.SENDGRID_API_KEY}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }], from, subject: msg.subject,
      content: [{ type: 'text/plain', value: msg.text }, { type: 'text/html', value: msg.html }],
      headers: { 'List-Unsubscribe': `<${msg.unsubUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
      tracking_settings: { click_tracking: { enable: false }, open_tracking: { enable: false } }, // we track ourselves
    }),
  });
  if (!res.ok) {
    let detail = ''; try { detail = (await res.json()).errors?.[0]?.message || ''; } catch { /* ignore */ }
    throw new Error(`SendGrid failed (${res.status})${detail ? ': ' + detail.slice(0, 200) : ''}`);
  }
}

// ---------- recipients ----------
function recipientFilter(tag) {
  const t = (tag || '').trim().toLowerCase();
  return t
    ? { where: "status='subscribed' AND (',' || tags || ',') LIKE ?", args: [`%,${t.replace(/[%_\\]/g, '')},%`] }
    : { where: "status='subscribed'", args: [] };
}
export async function countRecipients(env, tag) {
  const f = recipientFilter(tag);
  return (await dbFirst(env, `SELECT COUNT(*) n FROM contacts WHERE ${f.where}`, ...f.args)).n;
}

// Sends the next chunk of a campaign. Returns { done, sent, failed }.
export async function sendCampaignChunk(env, campaignId) {
  const cfgErr = emailConfigError(env);
  if (cfgErr) throw new Error(cfgErr);
  const c = await dbFirst(env, 'SELECT * FROM campaigns WHERE id=?', campaignId);
  if (!c) throw new Error('Campaign not found');
  if (c.status === 'sent') return { done: true, sent: 0, failed: 0 };
  if (c.status !== 'sending') {
    const total = await countRecipients(env, c.tag_filter);
    await dbRun(env, "UPDATE campaigns SET status='sending', total=?, updated_at=? WHERE id=?", total, now(), c.id);
  }
  const f = recipientFilter(c.tag_filter);
  const batch = await dbAll(env, `SELECT id,email,first_name,last_name FROM contacts WHERE ${f.where} AND id > ? ORDER BY id LIMIT ?`, ...f.args, c.cursor, CHUNK);

  let sent = 0, failed = 0, lastErr = null, cursor = c.cursor;
  for (const contact of batch) {
    try {
      await sendMessage(env, contact.email, await renderEmail(env, c, contact));
      sent++;
    } catch (e) { failed++; lastErr = e.message; }
    cursor = contact.id;
  }
  const done = batch.length < CHUNK;
  await dbRun(env,
    'UPDATE campaigns SET cursor=?, sent_count=sent_count+?, failed_count=failed_count+?, last_error=COALESCE(?,last_error), status=?, updated_at=? WHERE id=?',
    cursor, sent, failed, lastErr, done ? 'sent' : 'sending', now(), c.id);
  // If every message in a non-empty chunk failed, surface it so the scheduler retries/flags it.
  if (batch.length && sent === 0) throw new Error(lastErr || 'All sends failed');
  return { done, sent, failed };
}

export async function sendTest(env, campaignLike, to) {
  const cfgErr = emailConfigError(env);
  if (cfgErr) throw new Error(cfgErr);
  const msg = await renderEmail(env, { ...campaignLike, id: 0 }, { id: 0, email: to, first_name: 'Test', last_name: 'User' }, { track: false });
  msg.subject = `[TEST] ${msg.subject}`;
  await sendMessage(env, to, msg);
}
