import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import worker from '../workers/api-gateway.js';
import { runDue } from '../workers/scheduler-worker.js';

const schema = readFileSync(new URL('../schema.sql', import.meta.url), 'utf8');
class D1Shim {
  constructor() { this.db = new DatabaseSync(':memory:'); this.db.exec(schema); }
  prepare(sql) { const db = this.db; return { args: [], bind(...a) { this.args = a; return this; },
    async first() { return db.prepare(sql).get(...this.args) ?? null; }, async all() { return { results: db.prepare(sql).all(...this.args) }; },
    async run() { const r = db.prepare(sql).run(...this.args); return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; } }; }
  async batch(st) { const o = []; this.db.exec('BEGIN'); try { for (const s of st) o.push(await s.run()); this.db.exec('COMMIT'); } catch (e) { this.db.exec('ROLLBACK'); throw e; } return o; }
}
const kv = new Map();
const env = { DB: new D1Shim(), KV: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => kv.set(k, v) }, JWT_SECRET: 'y'.repeat(48), SETUP_TOKEN: 'setup-token-123456789',
  WA_TOKEN: 'EAAtoken', WA_PHONE_NUMBER_ID: '111', WA_VERIFY_TOKEN: 'verify-me', WA_APP_SECRET: 'appsecret', WA_BUSINESS_ACCOUNT_ID: '222' };

const TEMPLATES = [
  { name: 'fall_sale', language: 'en_US', status: 'APPROVED', category: 'MARKETING', components: [{ type: 'BODY', text: 'Hi {{1}}, sale ends {{2}}!' }] },
  { name: 'pending_one', language: 'en_US', status: 'PENDING', components: [{ type: 'BODY', text: 'Hi' }] },
  { name: 'with_image', language: 'en_US', status: 'APPROVED', components: [{ type: 'HEADER', format: 'IMAGE' }, { type: 'BODY', text: 'Hi' }] },
];
const out = []; let throttleAfter = Infinity, msgN = 0;
globalThis.fetch = async (url, opts = {}) => {
  const u = String(url); out.push({ url: u, opts });
  if (u.includes('/message_templates')) return new Response(JSON.stringify({ data: TEMPLATES }));
  if (u.endsWith('/messages')) {
    if (msgN++ >= throttleAfter) return new Response(JSON.stringify({ error: { message: 'Too many messages', code: 130429 } }), { status: 429 });
    const to = JSON.parse(opts.body).to; if (to === '15550000666') return new Response(JSON.stringify({ error: { message: 'Undeliverable' } }), { status: 400 });
    return new Response(JSON.stringify({ messages: [{ id: 'wamid.' + msgN }] }));
  }
  return new Response('{}');
};
const pending = []; const ctx = { waitUntil: (p) => pending.push(p) };
async function call(method, path, { body, token, raw, headers = {} } = {}) {
  const res = await worker.fetch(new Request('https://api.test' + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), 'CF-Connecting-IP': '1.1.1.1', ...headers }, body: raw ?? (body ? JSON.stringify(body) : undefined) }), env, ctx);
  await Promise.all(pending.splice(0));
  const t = await res.text(); let data = t; try { data = JSON.parse(t); } catch { /* text */ }
  return { status: res.status, data };
}
const sign = (raw) => ({ 'X-Hub-Signature-256': 'sha256=' + createHmac('sha256', env.WA_APP_SECRET).update(raw).digest('hex') });
const hook = (value) => { const raw = JSON.stringify({ entry: [{ changes: [{ value }] }] }); return call('POST', '/webhook/whatsapp', { raw, headers: sign(raw) }); };
const inbound = (from, text, id, name = 'Sam Lee') => hook({ contacts: [{ wa_id: from, profile: { name } }], messages: [{ from, id, type: 'text', timestamp: String(Math.floor(Date.now() / 1000)), text: { body: text } }] });
let tok;

test('setup admin', async () => {
  await call('POST', '/api/setup', { body: { setup_token: env.SETUP_TOKEN, username: 'boss', password: 'a-long-password-123' } });
  tok = (await call('POST', '/api/auth/login', { body: { username: 'boss', password: 'a-long-password-123' } })).data.token;
  assert.ok(tok);
});

test('webhook verification handshake', async () => {
  assert.equal((await call('GET', '/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=verify-me&hub.challenge=12345')).data, 12345);
  assert.equal((await call('GET', '/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=nope&hub.challenge=12345')).status, 403);
  assert.equal((await call('GET', '/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=verify-me&hub.challenge=<script>')).status, 403);
});

test('webhook rejects missing or forged signatures', async () => {
  const raw = JSON.stringify({ entry: [] });
  assert.equal((await call('POST', '/webhook/whatsapp', { raw })).status, 401);
  assert.equal((await call('POST', '/webhook/whatsapp', { raw, headers: { 'X-Hub-Signature-256': 'sha256=' + '0'.repeat(64) } })).status, 401);
  assert.equal((await call('POST', '/webhook/whatsapp', { raw, headers: sign(raw) })).status, 200);
});

test('inbound message creates an inbound_only contact, is deduped, opens the 24h window', async () => {
  await inbound('15551110001', 'Do you ship to Canada?', 'wamid.in1');
  await inbound('15551110001', 'Do you ship to Canada?', 'wamid.in1'); // Meta redelivery
  const conv = (await call('GET', '/api/whatsapp/conversations', { token: tok })).data.conversations;
  assert.equal(conv.length, 1);
  assert.equal(conv[0].status, 'inbound_only');
  assert.equal(conv[0].window_open, true);
  const msgs = (await call('GET', `/api/whatsapp/messages?contact=${conv[0].id}`, { token: tok })).data.messages;
  assert.equal(msgs.length, 1);
});

test('reply works inside the window, blocked outside it and for opted-out people', async () => {
  const id = (await call('GET', '/api/whatsapp/conversations', { token: tok })).data.conversations[0].id;
  out.length = 0;
  assert.equal((await call('POST', '/api/whatsapp/reply', { token: tok, body: { contact_id: id, text: 'Yes we do!' } })).status, 200);
  assert.equal(JSON.parse(out.at(-1).opts.body).text.body, 'Yes we do!');
  env.DB.db.exec(`UPDATE wa_contacts SET last_inbound_at='2020-01-01T00:00:00Z' WHERE id=${id}`);
  const r = await call('POST', '/api/whatsapp/reply', { token: tok, body: { contact_id: id, text: 'late' } });
  assert.equal(r.status, 409); assert.match(r.data.error, /24-hour/);
  env.DB.db.exec(`UPDATE wa_contacts SET last_inbound_at='${new Date().toISOString()}', status='opted_out' WHERE id=${id}`);
  assert.equal((await call('POST', '/api/whatsapp/reply', { token: tok, body: { contact_id: id, text: 'hey' } })).status, 409);
  env.DB.db.exec(`UPDATE wa_contacts SET status='inbound_only' WHERE id=${id}`);
});

test('import requires consent, validates numbers, upgrades inbound_only, never re-opts-in opted_out', async () => {
  const contacts = [{ phone: '+1 (555) 111-0001', name: 'Sam', tags: 'VIP' }, { phone: '15551110002', name: 'Ann', tags: 'vip,outlet' }, { phone: '5551234' }, { phone: '0015551110003', name: 'Bo' }, { phone: '15551110002' }, { phone: '15550000666', name: 'Bad' }];
  assert.equal((await call('POST', '/api/whatsapp/contacts/import', { token: tok, body: { contacts } })).status, 400);
  const r = await call('POST', '/api/whatsapp/contacts/import', { token: tok, body: { contacts, consent_confirmed: true, consent_source: 'In-store QR opt-in' } });
  assert.equal(r.status, 201); assert.equal(r.data.invalid, 2);
  const all = (await call('GET', '/api/whatsapp/contacts?status=opted_in', { token: tok })).data;
  assert.equal(all.total, 4); // Sam upgraded + Ann + Bo + Bad
  // opted-out stays opted-out
  env.DB.db.exec("UPDATE wa_contacts SET status='opted_out' WHERE phone='15551110003'");
  await call('POST', '/api/whatsapp/contacts/import', { token: tok, body: { contacts: [{ phone: '15551110003' }], consent_confirmed: true, consent_source: 'again' } });
  assert.equal((await call('GET', '/api/whatsapp/contacts?status=opted_out', { token: tok })).data.total, 1);
});

test('STOP opts out with confirmation; START opts back in; status callbacks never downgrade', async () => {
  out.length = 0;
  await inbound('15551110002', 'stop', 'wamid.in2');
  assert.equal((await call('GET', '/api/whatsapp/contacts?q=15551110002', { token: tok })).data.contacts[0].status, 'opted_out');
  assert.match(JSON.parse(out.find((o) => o.url.endsWith('/messages')).opts.body).text.body, /unsubscribed/);
  await inbound('15551110002', 'START', 'wamid.in3');
  assert.equal((await call('GET', '/api/whatsapp/contacts?q=15551110002', { token: tok })).data.contacts[0].status, 'opted_in');

  const id = (await call('GET', '/api/whatsapp/conversations', { token: tok })).data.conversations.find((c) => c.phone === '15551110001').id;
  await call('POST', '/api/whatsapp/reply', { token: tok, body: { contact_id: id, text: 'track me' } });
  const wamid = env.DB.db.prepare("SELECT wa_message_id w FROM wa_messages WHERE body='track me'").get().w;
  await hook({ statuses: [{ id: wamid, status: 'read' }] });
  await hook({ statuses: [{ id: wamid, status: 'delivered' }] });
  assert.equal(env.DB.db.prepare('SELECT status FROM wa_messages WHERE wa_message_id=?').get(wamid).status, 'read');
  await hook({ statuses: [{ id: wamid, status: 'failed', errors: [{ title: 'Undeliverable' }] }] });
  assert.equal(env.DB.db.prepare('SELECT status FROM wa_messages WHERE wa_message_id=?').get(wamid).status, 'failed');
});

test('templates: lists, flags unsupported; campaign creation validates them', async () => {
  const t = (await call('GET', '/api/whatsapp/templates', { token: tok })).data.templates;
  assert.equal(t.find((x) => x.name === 'fall_sale').params, 2);
  assert.equal(t.find((x) => x.name === 'with_image').supported, false);
  const mk = (b) => call('POST', '/api/whatsapp/campaigns', { token: tok, body: { name: 'c', language: 'en_US', ...b } });
  assert.match((await mk({ template_name: 'pending_one', params: [] })).data.error, /PENDING/);
  assert.match((await mk({ template_name: 'with_image', params: [] })).data.error, /media/);
  assert.match((await mk({ template_name: 'fall_sale', params: ['{{first_name}}'] })).data.error, /expects 2/);
  assert.match((await mk({ template_name: 'ghost', params: [] })).data.error, /not found/);
});

let campId;
test('campaign sends only to opted_in contacts, fills + cleans params, records failures', async () => {
  const c = await call('POST', '/api/whatsapp/campaigns', { token: tok, body: { name: 'Fall', template_name: 'fall_sale', language: 'en_US', params: ['{{first_name}}', 'Sunday\n  night'] } });
  assert.equal(c.status, 201); campId = c.data.id;
  const n = (await call('GET', '/api/whatsapp/campaigns/preview-count', { token: tok })).data.recipients;
  assert.equal(n, 3); // Sam, Ann (restarted), Bad  (Bo opted out)
  assert.equal((await call('POST', `/api/whatsapp/campaigns/${campId}/send`, { token: tok, body: { confirm_recipients: 99 } })).status, 409);
  out.length = 0;
  assert.equal((await call('POST', `/api/whatsapp/campaigns/${campId}/send`, { token: tok, body: { confirm_recipients: n } })).status, 200);
  const sends = out.filter((o) => o.url.endsWith('/messages')).map((o) => JSON.parse(o.opts.body));
  assert.equal(sends.length, 3);
  assert.ok(!sends.some((s) => s.to === '15551110003'), 'opted-out number never messaged');
  const sam = sends.find((s) => s.to === '15551110001');
  assert.deepEqual(sam.template.components[0].parameters.map((p) => p.text), ['Sam', 'Sunday night']);
  const camp = env.DB.db.prepare('SELECT status,sent_count,failed_count FROM wa_campaigns WHERE id=?').get(campId);
  assert.deepEqual({ ...camp }, { status: 'sent', sent_count: 2, failed_count: 1 });
  assert.equal(env.DB.db.prepare("SELECT COUNT(*) n FROM wa_messages WHERE status='failed' AND campaign_id=?").get(campId).n, 1);
});

test('large campaigns are chunked across scheduler runs and survive provider throttling', async () => {
  for (let i = 0; i < 30; i++) env.DB.db.prepare("INSERT INTO wa_contacts (phone,name,tags,status,created_at) VALUES (?,?,?,'opted_in',?)").run(`1556000${String(i).padStart(4, '0')}`, `U${i}`, 'bulk', new Date().toISOString());
  const c = await call('POST', '/api/whatsapp/campaigns', { token: tok, body: { name: 'Bulk', template_name: 'fall_sale', language: 'en_US', params: ['{{first_name}}', 'today'], tag_filter: 'bulk' } });
  out.length = 0; msgN = 0; throttleAfter = 25; // 20 in chunk 1, then 5 OK + throttled in chunk 2
  await call('POST', `/api/whatsapp/campaigns/${c.data.id}/send`, { token: tok, body: { confirm_recipients: 30 } });
  const row = () => env.DB.db.prepare('SELECT status,sent_count,cursor FROM wa_campaigns WHERE id=?').get(c.data.id);
  assert.equal(row().sent_count, 20); assert.equal(row().status, 'sending');
  env.DB.db.exec("UPDATE scheduled_items SET run_at='2000-01-01T00:00:00Z' WHERE status='pending'");
  await runDue(env);
  assert.equal(row().sent_count, 25, 'progress is saved when throttled');
  throttleAfter = Infinity;
  env.DB.db.exec("UPDATE scheduled_items SET run_at='2000-01-01T00:00:00Z' WHERE status='pending'");
  await runDue(env);
  assert.equal(row().sent_count, 30);
  assert.equal(row().status, 'sent');
  const sentTo = out.filter((o) => o.url.endsWith('/messages')).map((o) => JSON.parse(o.opts.body).to);
  assert.equal(new Set(sentTo).size, 30, 'nobody gets the template twice');
});

test('viewer cannot send; settings status reports WhatsApp', async () => {
  await call('POST', '/api/users', { token: tok, body: { username: 'vera', password: 'viewer-password-1', role: 'viewer' } });
  const v = (await call('POST', '/api/auth/login', { body: { username: 'vera', password: 'viewer-password-1' } })).data.token;
  assert.equal((await call('POST', '/api/whatsapp/reply', { token: v, body: { contact_id: 1, text: 'x' } })).status, 403);
  assert.equal((await call('GET', '/api/whatsapp/contacts', { token: v })).status, 200);
  assert.equal((await call('GET', '/api/settings/status', { token: tok })).data.whatsapp.configured, true);
});

test('migration 001 upgrades an existing database and keeps its data', () => {
  const old = schema.replace(",'wa_campaign'", '').split('-- ---------------- WhatsApp')[0];
  const db = new DatabaseSync(':memory:'); db.exec(old);
  db.prepare("INSERT INTO scheduled_items (kind,title,payload,run_at,created_by,created_at,updated_at) VALUES ('social','keep me','{}','2026-01-01','a','t','t')").run();
  assert.throws(() => db.prepare("INSERT INTO scheduled_items (kind,payload,run_at,created_by,created_at,updated_at) VALUES ('wa_campaign','{}','x','a','t','t')").run());
  db.exec(readFileSync(new URL('../migrations/001_whatsapp.sql', import.meta.url), 'utf8'));
  db.prepare("INSERT INTO scheduled_items (kind,payload,run_at,created_by,created_at,updated_at) VALUES ('wa_campaign','{}','x','a','t','t')").run();
  assert.equal(db.prepare('SELECT title FROM scheduled_items WHERE id=1').get().title, 'keep me');
  db.prepare("INSERT INTO wa_contacts (phone,created_at) VALUES ('1','t')").run();
});
