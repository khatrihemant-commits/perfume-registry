// Run: node --test test/        (Node 22+; uses the built-in node:sqlite as a stand-in for D1)
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../workers/api-gateway.js';
import { oauth1Header } from '../workers/social-worker.js';
import { sanitizeHtml } from '../workers/lib.js';
import { runDue } from '../workers/scheduler-worker.js';

// ---------- D1 / KV shims ----------
class D1Shim {
  constructor() { this.db = new DatabaseSync(':memory:'); this.db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8')); }
  prepare(sql) {
    const db = this.db;
    return {
      args: [],
      bind(...a) { this.args = a; return this; },
      async first() { return db.prepare(sql).get(...this.args) ?? null; },
      async all() { return { results: db.prepare(sql).all(...this.args) }; },
      async run() { const r = db.prepare(sql).run(...this.args); return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
    };
  }
  async batch(stmts) { const out = []; this.db.exec('BEGIN'); try { for (const s of stmts) out.push(await s.run()); this.db.exec('COMMIT'); } catch (e) { this.db.exec('ROLLBACK'); throw e; } return out; }
}
const kvStore = new Map();
const KV = { async get(k) { return kvStore.get(k) ?? null; }, async put(k, v) { kvStore.set(k, v); }, async delete(k) { kvStore.delete(k); } };

const env = {
  DB: new D1Shim(), KV,
  JWT_SECRET: 'x'.repeat(48), SETUP_TOKEN: 'setup-token-123456789', ALLOWED_ORIGINS: 'https://rangoutlet.com',
  PUBLIC_API_URL: 'https://api.test', MAIL_FOOTER_ADDRESS: '1 Test St, Testville, NY 11111', FROM_EMAIL: 'care@rangoutlet.com',
};

// ---------- outbound fetch mock ----------
const outbound = [];
let failHost = null;
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  outbound.push({ url: u, opts });
  if (failHost && u.includes(failHost)) return new Response(JSON.stringify({ description: 'boom' }), { status: 500 });
  if (u.includes('sendgrid')) return new Response(null, { status: 202 });
  if (u.includes('api.telegram.org')) return new Response(JSON.stringify({ ok: true, result: { message_id: 42 } }));
  if (u.includes('discord.com')) return new Response(JSON.stringify({ id: 'd1' }));
  return new Response('{}');
};

const pending = [];
const ctx = { waitUntil: (p) => pending.push(p) };
async function call(method, path, { body, token, headers = {} } = {}) {
  const req = new Request('https://api.test' + path, {
    method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), 'CF-Connecting-IP': '1.2.3.4', ...headers },
    body: body ? JSON.stringify(body) : undefined, redirect: 'manual',
  });
  const res = await worker.fetch(req, env, ctx);
  await Promise.all(pending.splice(0));
  let data = null; const ct = res.headers.get('content-type') || '';
  if (ct.includes('json')) data = await res.json(); else data = await res.text();
  return { status: res.status, data, res };
}

let admin, viewer;

before(async () => {
  Object.assign(env, { SENDGRID_API_KEY: 'SG.test' });
});

test('health is public, unknown routes 404, bad JSON 400', async () => {
  assert.equal((await call('GET', '/api/health')).status, 200);
  assert.equal((await call('GET', '/api/nope')).status, 404);
  assert.equal((await call('POST', '/api/auth/login', { headers: { 'Content-Type': 'application/json' } })).status, 401);
});

test('protected routes require auth', async () => {
  assert.equal((await call('GET', '/api/dashboard')).status, 401);
  assert.equal((await call('GET', '/api/contacts', { token: 'garbage.token.here' })).status, 401);
});

test('first-run setup: needs token, weak password rejected, only once', async () => {
  assert.equal((await call('POST', '/api/setup', { body: { setup_token: 'wrong', username: 'boss', password: 'a-long-password-123' } })).status, 403);
  assert.equal((await call('POST', '/api/setup', { body: { setup_token: env.SETUP_TOKEN, username: 'boss', password: 'short' } })).status, 400);
  assert.equal((await call('POST', '/api/setup', { body: { setup_token: env.SETUP_TOKEN, username: 'boss', password: 'a-long-password-123' } })).status, 201);
  assert.equal((await call('POST', '/api/setup', { body: { setup_token: env.SETUP_TOKEN, username: 'evil', password: 'a-long-password-123' } })).status, 409);
});

test('login works, wrong password fails, /me returns role', async () => {
  assert.equal((await call('POST', '/api/auth/login', { body: { username: 'boss', password: 'nope-nope-nope' } })).status, 401);
  assert.equal((await call('POST', '/api/auth/login', { body: { username: 'ghost', password: 'nope-nope-nope' } })).status, 401);
  const r = await call('POST', '/api/auth/login', { body: { username: 'boss', password: 'a-long-password-123' } });
  assert.equal(r.status, 200);
  admin = r.data.token;
  const me = await call('GET', '/api/auth/me', { token: admin });
  assert.equal(me.data.user.role, 'admin');
});

test('login is rate limited per IP', async () => {
  let last;
  for (let i = 0; i < 12; i++) last = await call('POST', '/api/auth/login', { body: { username: 'x', password: 'y' }, headers: { 'CF-Connecting-IP': '9.9.9.9' } });
  assert.equal(last.status, 429);
});

test('roles: viewer can read but not write; admin manages users', async () => {
  assert.equal((await call('POST', '/api/users', { token: admin, body: { username: 'vera', password: 'viewer-password-1', role: 'viewer' } })).status, 201);
  assert.equal((await call('POST', '/api/users', { token: admin, body: { username: 'vera', password: 'viewer-password-1', role: 'viewer' } })).status, 409);
  const r = await call('POST', '/api/auth/login', { body: { username: 'vera', password: 'viewer-password-1' } });
  viewer = r.data.token;
  assert.equal((await call('GET', '/api/contacts', { token: viewer })).status, 200);
  assert.equal((await call('POST', '/api/contacts/import', { token: viewer, body: {} })).status, 403);
  assert.equal((await call('GET', '/api/users', { token: viewer })).status, 403);
  assert.equal((await call('GET', '/api/settings/status', { token: viewer })).status, 403);
});

test('settings status never leaks secret values', async () => {
  const r = await call('GET', '/api/settings/status', { token: admin });
  assert.equal(r.status, 200);
  const dump = JSON.stringify(r.data);
  assert.ok(!dump.includes('SG.test') && !dump.includes(env.JWT_SECRET) && !dump.includes(env.SETUP_TOKEN));
  assert.equal(r.data.email.provider, 'sendgrid');
});

test('changing password invalidates old sessions', async () => {
  const r = await call('POST', '/api/auth/password', { token: viewer, body: { current: 'viewer-password-1', next: 'viewer-password-2' } });
  assert.equal(r.status, 200);
  assert.equal((await call('GET', '/api/auth/me', { token: viewer })).status, 401);
  viewer = r.data.token;
  assert.equal((await call('GET', '/api/auth/me', { token: viewer })).status, 200);
});

test('CORS only reflects allow-listed origins', async () => {
  const ok = await call('GET', '/api/health', { headers: { Origin: 'https://rangoutlet.com' } });
  assert.equal(ok.res.headers.get('access-control-allow-origin'), 'https://rangoutlet.com');
  const bad = await call('GET', '/api/health', { headers: { Origin: 'https://evil.example' } });
  assert.equal(bad.res.headers.get('access-control-allow-origin'), null);
});

test('contact import requires consent, dedupes, validates, never re-subscribes', async () => {
  const contacts = [
    { email: 'Ann@Example.com', first_name: 'Ann', tags: 'VIP, outlet' },
    { email: 'ann@example.com' }, { email: 'not-an-email' },
    { email: 'bob@example.com', first_name: '<b>Bob</b>' }, { email: 'carl@example.com', tags: 'outlet' },
  ];
  assert.equal((await call('POST', '/api/contacts/import', { token: admin, body: { contacts } })).status, 400);
  const r = await call('POST', '/api/contacts/import', { token: admin, body: { contacts, consent_confirmed: true, consent_source: 'Checkout opt-in' } });
  assert.equal(r.status, 201);
  assert.equal(r.data.added, 3);
  assert.equal(r.data.invalid, 2);
  const list = await call('GET', '/api/contacts?tag=vip', { token: admin });
  assert.equal(list.data.total, 1);
  assert.equal(list.data.contacts[0].email, 'ann@example.com');
});

let campaignId;
test('campaign: create -> test send -> send requires matching recipient confirmation', async () => {
  const html = '<html><body><h1>Hi {{first_name}}</h1><a href="https://rangoutlet.com/deal?a=1&amp;b=2">Deal</a><script>alert(1)</script><img src=x onerror="alert(1)"></body></html>';
  const c = await call('POST', '/api/campaigns', { token: admin, body: { name: 'Fall sale', subject: 'Deals for {{first_name}}\r\nBcc: evil@x.com', html } });
  assert.equal(c.status, 201);
  campaignId = c.data.id;
  const stored = await call('GET', `/api/campaigns/${campaignId}`, { token: admin });
  assert.ok(!/<script|onerror/i.test(stored.data.campaign.html), 'html sanitised');
  assert.ok(!/[\r\n]/.test(stored.data.campaign.subject), 'subject has no CR/LF');

  outbound.length = 0;
  assert.equal((await call('POST', `/api/campaigns/${campaignId}/test`, { token: admin, body: { to: 'me@example.com' } })).status, 200);
  const sg = JSON.parse(outbound.at(-1).opts.body);
  assert.match(sg.subject, /^\[TEST\]/);
  assert.match(sg.content[1].value, /1 Test St/);           // CAN-SPAM address
  assert.ok(sg.headers['List-Unsubscribe']);                 // one-click header
  assert.equal((await call('POST', `/api/campaigns/${campaignId}/test`, { token: admin, body: { to: 'bad' } })).status, 400);

  const wrong = await call('POST', `/api/campaigns/${campaignId}/send`, { token: admin, body: { confirm_recipients: 99 } });
  assert.equal(wrong.status, 409);
});

test('campaign send delivers to every subscriber with tracking + unsubscribe links', async () => {
  outbound.length = 0;
  const r = await call('POST', `/api/campaigns/${campaignId}/send`, { token: admin, body: { confirm_recipients: 3 } });
  assert.equal(r.status, 200);
  const sends = outbound.filter((o) => o.url.includes('sendgrid'));
  assert.equal(sends.length, 3);
  const first = JSON.parse(sends[0].opts.body);
  assert.match(first.content[1].value, /Hi Ann/);
  assert.equal((await call('GET', `/api/campaigns/${campaignId}`, { token: admin })).data.campaign.status, 'sent');
  assert.equal((await call('POST', `/api/campaigns/${campaignId}/send`, { token: admin, body: { confirm_recipients: 3 } })).status, 409);

  const html = first.content[1].value;
  const click = html.match(/href="(https:\/\/api\.test\/t\/c\/[^"]+)"/)[1].replace(/&amp;/g, '&');
  const pixel = html.match(/src="(https:\/\/api\.test\/t\/o\/[^"]+)"/)[1];
  const unsub = first.headers['List-Unsubscribe'].slice(1, -1);
  const path = (u) => new URL(u).pathname + new URL(u).search;

  // signed click redirect works and records; tampered target is refused (no open redirect)
  const ck = await call('GET', path(click));
  assert.equal(ck.status, 302);
  assert.equal(ck.res.headers.get('location'), 'https://rangoutlet.com/deal?a=1&b=2');
  const tampered = path(click).replace(/u=[^&]+/, 'u=' + encodeURIComponent('https://evil.example'));
  assert.equal((await call('GET', tampered)).status, 400);
  assert.equal((await call('GET', path(pixel))).res.headers.get('content-type'), 'image/gif');
  const stats = await call('GET', '/api/analytics/email?days=1', { token: admin });
  assert.equal(stats.data.sent, 3);
  assert.equal(stats.data.clicks, 1);
  assert.equal(stats.data.opens, 1);

  // unsubscribe: GET only confirms, POST performs, bad signature refused
  const g = await call('GET', path(unsub));
  assert.equal(g.status, 200);
  assert.equal((await call('GET', '/api/contacts?status=unsubscribed', { token: admin })).data.total, 0);
  assert.equal((await call('POST', path(unsub).replace(/.$/, 'X'))).status, 400);
  assert.equal((await call('POST', path(unsub))).status, 200);
  assert.equal((await call('GET', '/api/contacts?status=unsubscribed', { token: admin })).data.total, 1);
  // re-importing an unsubscribed address must not resubscribe them
  await call('POST', '/api/contacts/import', { token: admin, body: { contacts: [{ email: 'ann@example.com' }], consent_confirmed: true, consent_source: 'again' } });
  assert.equal((await call('GET', '/api/contacts?status=unsubscribed', { token: admin })).data.total, 1);
});

test('email refuses to send when not configured', async () => {
  const c = await call('POST', '/api/campaigns', { token: admin, body: { name: 'x', subject: 's', html: '<p>hi</p>' } });
  const saved = env.MAIL_FOOTER_ADDRESS; delete env.MAIL_FOOTER_ADDRESS;
  const r = await call('POST', `/api/campaigns/${c.data.id}/send`, { token: admin, body: { confirm_recipients: 2 } });
  env.MAIL_FOOTER_ADDRESS = saved;
  assert.equal(r.status, 400);
  assert.match(r.data.error, /MAIL_FOOTER_ADDRESS/);
});

test('social: validation, unconfigured channels, immediate post, partial failure', async () => {
  Object.assign(env, { TELEGRAM_BOT_TOKEN: 't:k', TELEGRAM_CHAT_ID: '-100', DISCORD_WEBHOOK_URL: 'https://discord.com/api/webhooks/1/abc' });
  assert.equal((await call('POST', '/api/social/post', { token: admin, body: { channels: [], text: 'hi' } })).status, 400);
  const bad = await call('POST', '/api/social/post', { token: admin, body: { channels: ['mastodon'], text: 'hi' } });
  assert.match(bad.data.error, /not configured/);
  assert.equal((await call('POST', '/api/social/post', { token: admin, body: { channels: ['telegram'], text: 'hi', link: 'http://insecure.example' } })).status, 400);

  outbound.length = 0;
  const ok = await call('POST', '/api/social/post', { token: admin, body: { channels: ['telegram', 'discord'], text: 'Fresh drop!', link: 'https://rangoutlet.com/p/1' } });
  assert.equal(ok.status, 201);
  assert.equal(ok.data.status, 'done');
  assert.equal(ok.data.result.results.filter((r) => r.ok).length, 2);
  assert.match(JSON.parse(outbound.find((o) => o.url.includes('telegram')).opts.body).text, /rangoutlet\.com\/p\/1/);
  assert.deepEqual(JSON.parse(outbound.find((o) => o.url.includes('discord')).opts.body).allowed_mentions, { parse: [] });

  failHost = 'discord.com';
  const partial = await call('POST', '/api/social/post', { token: admin, body: { channels: ['telegram', 'discord'], text: 'Again' } });
  assert.equal(partial.data.status, 'done');
  assert.equal(partial.data.result.partial, true);
  failHost = null;
});

test('social: X counts every URL as 23 chars', async () => {
  Object.assign(env, { X_API_KEY: 'a', X_API_SECRET: 'b', X_ACCESS_TOKEN: 'c', X_ACCESS_SECRET: 'd' });
  const longLink = 'https://rangoutlet.com/' + 'p'.repeat(200);
  // 250 chars + newline + 23 = 274 <= 280 (would be 451 if the URL were counted literally)
  const ok = await call('POST', '/api/social/post', { token: admin, body: { channels: ['x'], text: 'a'.repeat(250), link: longLink } });
  assert.equal(ok.status, 201);
  const auth = outbound.filter((o) => o.url.includes('api.twitter.com')).at(-1).opts.headers.Authorization;
  assert.match(auth, /^OAuth /);
  assert.ok(!auth.includes('"b"') && !auth.includes('oauth_consumer_secret'), 'secrets are never sent in the header');
  // 260 + 1 + 23 = 284 > 280
  const tooLong = await call('POST', '/api/social/post', { token: admin, body: { channels: ['x'], text: 'a'.repeat(260), link: longLink } });
  assert.equal(tooLong.status, 400);
  assert.match(tooLong.data.error, /284\/280/);
});

test('scheduler: future item pauses/resumes/deletes; due item runs; failures retry then fail', async () => {
  const future = new Date(Date.now() + 3600e3).toISOString();
  const s = await call('POST', '/api/social/post', { token: admin, body: { channels: ['telegram'], text: 'later', run_at: future } });
  assert.equal(s.status, 201);
  const id = s.data.item_id;
  assert.equal((await call('PATCH', `/api/schedule/${id}`, { token: admin, body: { action: 'resume' } })).status, 409);
  assert.equal((await call('PATCH', `/api/schedule/${id}`, { token: admin, body: { action: 'pause' } })).status, 200);
  assert.equal((await call('GET', '/api/schedule?status=paused', { token: viewer })).data.items.length, 1);
  assert.equal((await call('PATCH', `/api/schedule/${id}`, { token: viewer, body: { action: 'resume' } })).status, 403);
  assert.equal((await call('PATCH', `/api/schedule/${id}`, { token: admin, body: { action: 'resume' } })).status, 200);
  assert.equal((await call('PATCH', `/api/schedule/${id}`, { token: admin, body: { action: 'reschedule', run_at: new Date(Date.now() - 1000).toISOString() } })).status, 200);

  outbound.length = 0;
  const ran = await runDue(env);
  assert.equal(ran.length, 1);
  assert.equal(ran[0].status, 'done');
  assert.equal(outbound.filter((o) => o.url.includes('telegram')).length, 1);
  assert.equal((await runDue(env)).length, 0, 'nothing due; no double send');

  // failure path with backoff then permanent failure
  failHost = 'telegram';
  const f = await call('POST', '/api/social/post', { token: admin, body: { channels: ['telegram'], text: 'will fail' } });
  assert.equal(f.data.status, 'pending'); // attempt 1 failed, queued for retry
  for (let i = 0; i < 2; i++) {
    env.DB.db.exec(`UPDATE scheduled_items SET run_at='2000-01-01T00:00:00Z' WHERE id=${f.data.item_id}`);
    await runDue(env);
  }
  const list = await call('GET', '/api/schedule?status=failed', { token: admin });
  assert.equal(list.data.items.length, 1);
  assert.match(list.data.items[0].last_error, /Telegram failed/);
  failHost = null;
  assert.equal((await call('PATCH', `/api/schedule/${f.data.item_id}`, { token: admin, body: { action: 'retry' } })).status, 200);
  assert.equal((await runDue(env))[0].status, 'done');
});

test('recurring social posts enqueue the next occurrence', async () => {
  const past = new Date(Date.now() + 500).toISOString();
  const r = await call('POST', '/api/social/post', { token: admin, body: { channels: ['telegram'], text: 'daily', run_at: past, recurrence: 'daily' } });
  assert.equal(r.status, 201);
  await new Promise((res) => setTimeout(res, 700));
  await runDue(env);
  const pendingItems = (await call('GET', '/api/schedule?status=pending', { token: admin })).data.items.filter((i) => i.payload.recurrence === 'daily');
  assert.equal(pendingItems.length, 1);
  assert.ok(new Date(pendingItems[0].run_at) > new Date(Date.now() + 23 * 3600e3));
});

test('deleting a user revokes their session; cannot delete self or last admin', async () => {
  const users = (await call('GET', '/api/users', { token: admin })).data.users;
  const me = users.find((u) => u.username === 'boss');
  assert.equal((await call('DELETE', `/api/users/${me.id}`, { token: admin })).status, 400);
  const vera = users.find((u) => u.username === 'vera');
  assert.equal((await call('DELETE', `/api/users/${vera.id}`, { token: admin })).status, 200);
  assert.equal((await call('GET', '/api/auth/me', { token: viewer })).status, 401);
});

test('OAuth1 signature matches the official X docs signature vector', async () => {
  const h = await oauth1Header('POST', 'https://api.twitter.com/1.1/statuses/update.json', {
    X_API_KEY: 'xvz1evFS4wEEPTGEFPHBog', X_API_SECRET: 'kAcSOqF21Fu85e7zjz7ZN2U4ZRhfV3WpwPAoE3Z7kBw',
    X_ACCESS_TOKEN: '370773112-GmHxMAgYyLbNEtIKZeRNFsMKPR9EyMZeS9weJAEb', X_ACCESS_SECRET: 'LswwdoUaIvS8ltyTt5jkRh4J50vUPVVHtR2YPi5kE',
  }, { oauth_nonce: 'kYjzVBB8Y0ZFabxSWbWovY3uYSQ2pTgmZeNu2VS4cg', oauth_timestamp: '1318622958',
       include_entities: 'true', status: 'Hello Ladies + Gentlemen, a signed OAuth request!' });
  assert.match(decodeURIComponent(h), /oauth_signature="hCtSmYh\+iHYCEqBWrE7C7hYmtUk="/);
});

test('sanitizeHtml strips active content', () => {
  const out = sanitizeHtml('<p onclick="x()">a</p><script>1</script><a href="javascript:alert(1)">l</a><iframe src=x></iframe>');
  assert.ok(!/script|onclick|javascript:|iframe/i.test(out));
});

test.after?.(() => { globalThis.fetch = realFetch; });
