// WhatsApp Business (Meta Cloud API). Rules this module enforces:
//  * Marketing messages go ONLY to contacts with status 'opted_in', and ONLY as approved templates.
//  * Free-form replies are allowed ONLY inside the 24h window that opens when the customer messages us.
//  * STOP-style keywords opt the contact out immediately; opted-out numbers are never messaged again.
//  * Webhook POSTs must carry a valid X-Hub-Signature-256 (HMAC of the raw body with the app secret).
import { HttpError, dbAll, dbFirst, dbRun, fetchJson, hmac, now, timingSafeEqual } from './lib.js';

const CHUNK = 20;
const DAY = 24 * 3600 * 1000;
const graph = (env) => `https://graph.facebook.com/${env.WA_API_VERSION || 'v21.0'}`;
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

export const waMissing = (env) => ['WA_TOKEN', 'WA_PHONE_NUMBER_ID', 'WA_VERIFY_TOKEN', 'WA_APP_SECRET', 'WA_BUSINESS_ACCOUNT_ID'].filter((k) => !env[k]);
const needSend = (env) => { if (!env.WA_TOKEN || !env.WA_PHONE_NUMBER_ID) throw new HttpError(503, 'WhatsApp is not configured (WA_TOKEN, WA_PHONE_NUMBER_ID)'); };

// Digits only, country code required (no guessing). Returns null when invalid.
export function normalizePhone(input) {
  let d = String(input || '').trim().replace(/[\s().-]/g, '');
  if (d.startsWith('+')) d = d.slice(1); else if (d.startsWith('00')) d = d.slice(2);
  return /^[1-9]\d{7,14}$/.test(d) ? d : null;
}
export const windowOpen = (lastInbound) => !!lastInbound && Date.now() - new Date(lastInbound).getTime() < DAY;

// Meta rejects params containing newlines/tabs/4+ spaces or empty strings.
export const cleanParam = (s) => String(s ?? '').replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' ').trim().slice(0, 1024) || '-';
export const fillParams = (params, c) => params.map((p) => String(p).replace(/\{\{\s*(first_name|name|phone)\s*\}\}/g, (_, k) => (k === 'phone' ? c.phone : (c.name || '').split(' ')[0] || 'there')));

async function waPost(env, payload) {
  needSend(env);
  return fetchJson(`${graph(env)}/${encodeURIComponent(env.WA_PHONE_NUMBER_ID)}/messages`, {
    method: 'POST', headers: { Authorization: `Bearer ${env.WA_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ messaging_product: 'whatsapp', ...payload }),
  }, 'WhatsApp');
}
export async function sendText(env, to, text) {
  const d = await waPost(env, { to, type: 'text', text: { body: text, preview_url: false } });
  return d.messages?.[0]?.id || null;
}
export async function sendTemplate(env, to, name, language, params) {
  const template = { name, language: { code: language } };
  if (params.length) template.components = [{ type: 'body', parameters: params.map((p) => ({ type: 'text', text: cleanParam(p) })) }];
  const d = await waPost(env, { to, type: 'template', template });
  return d.messages?.[0]?.id || null;
}

export async function listTemplates(env) {
  if (!env.WA_TOKEN || !env.WA_BUSINESS_ACCOUNT_ID) throw new HttpError(503, 'WA_TOKEN and WA_BUSINESS_ACCOUNT_ID are required to list templates');
  const d = await fetchJson(`${graph(env)}/${encodeURIComponent(env.WA_BUSINESS_ACCOUNT_ID)}/message_templates?fields=name,language,status,category,components&limit=100`,
    { headers: { Authorization: `Bearer ${env.WA_TOKEN}` } }, 'WhatsApp templates');
  return (d.data || []).map((t) => {
    const comps = t.components || [];
    const body = comps.find((c) => c.type === 'BODY')?.text || '';
    const nums = [...body.matchAll(/\{\{(\d+)\}\}/g)].map((m) => +m[1]);
    const header = comps.find((c) => c.type === 'HEADER');
    // This sender fills body text parameters only; templates needing media/dynamic headers or dynamic buttons are flagged.
    const supported = !(header && (header.format !== 'TEXT' || /\{\{/.test(header.text || ''))) &&
      !comps.some((c) => c.type === 'BUTTONS' && (c.buttons || []).some((b) => /\{\{/.test(b.url || '')));
    return { name: t.name, language: t.language, status: t.status, category: t.category, body, params: nums.length ? Math.max(...nums) : 0, supported };
  });
}
async function requireUsableTemplate(env, name, language, paramCount) {
  const t = (await listTemplates(env)).find((x) => x.name === name && x.language === language);
  if (!t) throw new HttpError(400, `Template "${name}" (${language}) was not found on your WhatsApp account`);
  if (t.status !== 'APPROVED') throw new HttpError(400, `Template "${name}" is ${t.status}, not APPROVED`);
  if (!t.supported) throw new HttpError(400, 'This template uses media/dynamic headers or dynamic buttons, which this tool cannot fill yet');
  if (t.params !== paramCount) throw new HttpError(400, `Template expects ${t.params} parameter(s) but ${paramCount} were provided`);
  return t;
}
export const validateCampaignTemplate = requireUsableTemplate;

export const recordMessage = (env, m) => dbRun(env,
  'INSERT OR IGNORE INTO wa_messages (contact_id,direction,type,body,wa_message_id,status,error,campaign_id,created_at) VALUES (?,?,?,?,?,?,?,?,?)',
  m.contact_id, m.direction, m.type || 'text', String(m.body || '').slice(0, 4000), m.wa_message_id || null, m.status || (m.direction === 'in' ? 'received' : 'sent'), m.error || null, m.campaign_id || null, now());

// ---------- campaigns ----------
const filter = (tag) => {
  const t = (tag || '').trim().toLowerCase().replace(/[%_\\]/g, '');
  return t ? { where: "status='opted_in' AND (',' || tags || ',') LIKE ?", args: [`%,${t},%`] } : { where: "status='opted_in'", args: [] };
};
export async function countWaRecipients(env, tag) {
  const f = filter(tag);
  return (await dbFirst(env, `SELECT COUNT(*) n FROM wa_contacts WHERE ${f.where}`, ...f.args)).n;
}

const THROTTLE = /\((429|80007|130429)\)|rate limit|too many/i;
export async function sendWaChunk(env, campaignId) {
  needSend(env);
  const c = await dbFirst(env, 'SELECT * FROM wa_campaigns WHERE id=?', campaignId);
  if (!c) throw new Error('Campaign not found');
  if (c.status === 'sent') return { done: true, sent: 0, failed: 0 };
  const params = JSON.parse(c.params);
  if (c.status !== 'sending') { // first chunk: re-verify the template is still approved, then fix the recipient total
    await requireUsableTemplate(env, c.template_name, c.language, params.length);
    await dbRun(env, "UPDATE wa_campaigns SET status='sending', total=?, updated_at=? WHERE id=?", await countWaRecipients(env, c.tag_filter), now(), c.id);
  }
  const f = filter(c.tag_filter);
  const batch = await dbAll(env, `SELECT id,phone,name FROM wa_contacts WHERE ${f.where} AND id > ? ORDER BY id LIMIT ?`, ...f.args, c.cursor, CHUNK);
  let sent = 0, failed = 0, lastErr = null, cursor = c.cursor, throttled = false;
  for (const ct of batch) {
    const filled = fillParams(params, ct);
    try {
      const id = await sendTemplate(env, ct.phone, c.template_name, c.language, filled);
      await recordMessage(env, { contact_id: ct.id, direction: 'out', type: 'template', body: `[${c.template_name}] ${filled.join(' | ')}`, wa_message_id: id, campaign_id: c.id });
      sent++;
    } catch (e) {
      if (THROTTLE.test(e.message)) { throttled = true; lastErr = e.message; break; } // retry this recipient next run
      failed++; lastErr = e.message;
      await recordMessage(env, { contact_id: ct.id, direction: 'out', type: 'template', body: `[${c.template_name}]`, status: 'failed', error: e.message.slice(0, 300), campaign_id: c.id });
    }
    cursor = ct.id;
  }
  const done = !throttled && batch.length < CHUNK;
  await dbRun(env, 'UPDATE wa_campaigns SET cursor=?, sent_count=sent_count+?, failed_count=failed_count+?, last_error=COALESCE(?,last_error), status=?, updated_at=? WHERE id=?',
    cursor, sent, failed, lastErr, done ? 'sent' : 'sending', now(), c.id);
  if (batch.length && sent === 0 && (throttled || failed === batch.length)) throw new Error(lastErr || 'All sends failed');
  return { done, sent, failed };
}

// ---------- webhook ----------
export async function verifySignature(env, rawBody, header) {
  if (!env.WA_APP_SECRET) return false;
  const expected = 'sha256=' + hex(await hmac(env.WA_APP_SECRET, rawBody));
  return timingSafeEqual(expected, String(header || ''));
}
const STOP = new Set(['STOP', 'UNSUBSCRIBE', 'CANCEL', 'END', 'QUIT', 'STOP ALL']);
const START = new Set(['START', 'SUBSCRIBE']);
const RANK = { sent: 1, delivered: 2, read: 3 };

export async function handleWebhook(env, payload) {
  let inbound = 0, statuses = 0;
  for (const entry of payload.entry || []) for (const ch of entry.changes || []) {
    const v = ch.value || {};
    for (const m of v.messages || []) {
      const phone = normalizePhone(m.from); if (!phone) continue;
      const name = v.contacts?.find((x) => x.wa_id === m.from)?.profile?.name || '';
      const ts = m.timestamp ? new Date(+m.timestamp * 1000).toISOString() : now();
      await dbRun(env, `INSERT INTO wa_contacts (phone,name,status,created_at,last_inbound_at) VALUES (?,?,'inbound_only',?,?)
        ON CONFLICT(phone) DO UPDATE SET last_inbound_at=excluded.last_inbound_at, name=CASE WHEN wa_contacts.name='' THEN excluded.name ELSE wa_contacts.name END`, phone, name.slice(0, 80), now(), ts);
      const contact = await dbFirst(env, 'SELECT * FROM wa_contacts WHERE phone=?', phone);
      const text = m.text?.body || m.button?.text || m.interactive?.button_reply?.title || m.interactive?.list_reply?.title || `[${m.type}]`;
      const ins = await recordMessage(env, { contact_id: contact.id, direction: 'in', type: m.type, body: text, wa_message_id: m.id });
      if ((ins.meta?.changes || 0) !== 1) continue; // Meta redelivered an event we already handled
      inbound++;
      const kw = text.trim().toUpperCase().replace(/[.!]+$/, '');
      try {
        if (STOP.has(kw)) {
          await dbRun(env, "UPDATE wa_contacts SET status='opted_out', opted_out_at=? WHERE id=?", now(), contact.id);
          if (env.WA_TOKEN && env.WA_PHONE_NUMBER_ID) await sendText(env, phone, "You've been unsubscribed and won't receive further marketing messages. Reply START to opt back in.");
        } else if (START.has(kw)) {
          await dbRun(env, "UPDATE wa_contacts SET status='opted_in', consent_source='Texted START to our WhatsApp number', opted_out_at=NULL WHERE id=?", contact.id);
          if (env.WA_TOKEN && env.WA_PHONE_NUMBER_ID) await sendText(env, phone, "You're subscribed. Reply STOP at any time to opt out.");
        }
      } catch { /* the opt state is already saved; the confirmation reply is best-effort */ }
    }
    for (const s of v.statuses || []) {
      const row = await dbFirst(env, 'SELECT id,status FROM wa_messages WHERE wa_message_id=?', s.id);
      if (!row) continue;
      statuses++;
      if (s.status === 'failed') {
        await dbRun(env, "UPDATE wa_messages SET status='failed', error=? WHERE id=?", String(s.errors?.[0]?.title || s.errors?.[0]?.message || 'failed').slice(0, 300), row.id);
      } else if ((RANK[s.status] || 0) > (RANK[row.status] || 0)) { // webhooks can arrive out of order: never downgrade read -> delivered
        await dbRun(env, 'UPDATE wa_messages SET status=? WHERE id=?', s.status, row.id);
      }
    }
  }
  return { inbound, statuses };
}
