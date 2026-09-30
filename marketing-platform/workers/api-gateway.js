// Marketing Platform API gateway (single Cloudflare Worker; the other files in /workers are ES modules
// bundled into it by wrangler). Also exports the scheduled() handler used by the cron trigger.
import {
  HttpError, SECURITY_HEADERS, clampInt, dbAll, dbFirst, dbRun, escapeHtml, isEmail, json, logActivity, now, sanitizeHtml, str, timingSafeEqual as timingEq,
} from './lib.js';
import {
  authenticate, changeOwnPassword, createUser, login, rateLimit, requireRole, setup,
} from './auth-worker.js';
import { CHANNELS, channelStatus, validateContent } from './social-worker.js';
import {
  clickSig, countRecipients, emailConfigError, openSig, providerName, sendTest, unsubSig, verifySig,
} from './email-worker.js';
import { CAMPAIGN_TABLE, createItem, runDue, runItem } from './scheduler-worker.js';
import {
  countWaRecipients, handleWebhook, listTemplates, normalizePhone, recordMessage, sendText, sendTemplate, sendWaChunk, validateCampaignTemplate, verifySignature, waMissing, windowOpen, fillParams,
} from './whatsapp-worker.js';
import { campaignStats, dashboard, emailSummary } from './analytics-worker.js';
import { aiGenerate, googleInterest, googleTrending, reddit, saveTrends, trendHistory } from './trends-worker.js';

// ---------------------------------------------------------------- routing
const routes = [];
// minRole: null = public. Paths support :params.
const route = (method, path, minRole, handler, opts = {}) =>
  routes.push({ method, minRole, handler, opts, re: new RegExp('^' + path.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$') });

function corsHeaders(env, origin) {
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!origin || !allowed.includes(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  };
}

async function readBody(request) {
  if (!['POST', 'PUT', 'PATCH'].includes(request.method)) return {};
  const len = parseInt(request.headers.get('Content-Length') || '0', 10);
  if (len > 2_000_000) throw new HttpError(413, 'Request body too large');
  const text = await request.text();
  if (text.length > 2_000_000) throw new HttpError(413, 'Request body too large');
  if (!text) return {};
  try { const b = JSON.parse(text); return b && typeof b === 'object' ? b : {}; }
  catch { throw new HttpError(400, 'Body must be valid JSON'); }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const cors = corsHeaders(env, request.headers.get('Origin'));
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...SECURITY_HEADERS, ...cors } });

    try {
      if (!env.DB || !env.KV) throw new HttpError(500, 'Server is missing DB/KV bindings');
      if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) throw new HttpError(500, 'Server is missing JWT_SECRET (32+ chars)');

      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      let matched = null;
      for (const r of routes) {
        if (r.method !== request.method) continue;
        const m = r.re.exec(url.pathname);
        if (m) { matched = { r, params: m.groups || {} }; break; }
      }
      if (!matched) throw new HttpError(404, 'Not found');
      const { r, params } = matched;

      // NOTE: only sensitive endpoints (login, setup, AI, test email) use the KV rate limiter, because KV
      // writes are quota-limited on the free plan. Add a Cloudflare WAF rate-limiting rule for blanket protection.

      const c = {
        request, env, ctx, url, params, ip, cors,
        body: r.opts.raw ? {} : await readBody(request),
        user: null,
      };
      if (r.minRole) { c.user = await authenticate(request, env); requireRole(c.user, r.minRole); }

      const res = await r.handler(c);
      if (r.opts.noHeaders) return res;
      for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
      return res;
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      if (!(e instanceof HttpError)) console.error('Unhandled error:', e && e.stack || e);
      return json({ error: e instanceof HttpError ? e.message : 'Internal server error' }, status, cors);
    }
  },

  // Cron Trigger (every minute): run due scheduled items.
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runDue(env, 10).catch((e) => console.error('runDue failed:', e.message)));
  },
};

// ---------------------------------------------------------------- public
route('GET', '/api/health', null, () => json({ ok: true }));

route('POST', '/api/setup', null, (c) => setup(c.env, c.ip, c.body).then((r) => json(r, 201)));
route('POST', '/api/auth/login', null, (c) => login(c.env, c.ip, c.body).then((r) => json(r)));

// Unsubscribe: GET shows a confirmation page (so link scanners can't unsubscribe people);
// POST performs it (also used by RFC 8058 one-click List-Unsubscribe-Post).
const page = (title, inner, status = 200) => new Response(
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title>` +
  `<body style="font:16px/1.5 system-ui,sans-serif;max-width:480px;margin:15vh auto;padding:0 20px;text-align:center;color:#111">${inner}</body>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'" } });

route('GET', '/u/:id/:sig', null, async (c) => {
  if (!(await verifySig(unsubSig(c.env, c.params.id), c.params.sig))) return page('Invalid link', '<h2>This link is not valid.</h2>', 400);
  return page('Unsubscribe', `<h2>Unsubscribe?</h2><p>Click below to stop receiving marketing emails.</p>
    <form method="post"><button style="padding:12px 24px;font-size:16px;border:0;border-radius:8px;background:#6366F1;color:#fff;cursor:pointer">Yes, unsubscribe me</button></form>`);
}, { raw: true, noHeaders: true });
route('POST', '/u/:id/:sig', null, async (c) => {
  if (!(await verifySig(unsubSig(c.env, c.params.id), c.params.sig))) return page('Invalid link', '<h2>This link is not valid.</h2>', 400);
  await dbRun(c.env, "UPDATE contacts SET status='unsubscribed', unsubscribed_at=? WHERE id=? AND status='subscribed'", now(), parseInt(c.params.id, 10));
  return page('Unsubscribed', '<h2>You have been unsubscribed.</h2><p>You will not receive further marketing emails from us.</p>');
}, { raw: true, noHeaders: true });

// Open pixel + signed click redirect. The redirect target is part of the HMAC, so this cannot be
// abused as an open redirect.
const GIF = Uint8Array.from(atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'), (ch) => ch.charCodeAt(0));
route('GET', '/t/o/:cid/:kid/:file', null, async (c) => {
  const sig = c.params.file.replace(/\.gif$/, '');
  const cid = parseInt(c.params.cid, 10), kid = parseInt(c.params.kid, 10);
  if (await verifySig(openSig(c.env, cid, kid), sig)) {
    c.ctx.waitUntil(dbRun(c.env, "INSERT INTO email_events (campaign_id,contact_id,type,created_at) VALUES (?,?,'open',?)", cid, kid, now()).catch(() => {}));
  }
  return new Response(GIF, { headers: { 'Content-Type': 'image/gif', 'Cache-Control': 'no-store, max-age=0', 'X-Content-Type-Options': 'nosniff' } });
}, { raw: true, noHeaders: true });
route('GET', '/t/c/:cid/:kid/:sig', null, async (c) => {
  const target = c.url.searchParams.get('u') || '';
  const cid = parseInt(c.params.cid, 10), kid = parseInt(c.params.kid, 10);
  let ok = false;
  try { ok = /^https?:$/.test(new URL(target).protocol) && (await verifySig(clickSig(c.env, cid, kid, target), c.params.sig)); } catch { /* invalid URL */ }
  if (!ok) return page('Invalid link', '<h2>This link is not valid.</h2>', 400);
  c.ctx.waitUntil(dbRun(c.env, "INSERT INTO email_events (campaign_id,contact_id,type,url,created_at) VALUES (?,?,'click',?,?)", cid, kid, target.slice(0, 1000), now()).catch(() => {}));
  return new Response(null, { status: 302, headers: { Location: target, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
}, { raw: true, noHeaders: true });

// ---------------------------------------------------------------- session / users
route('GET', '/api/auth/me', 'viewer', (c) => json({ user: c.user }));
route('POST', '/api/auth/password', 'viewer', async (c) => {
  const r = await changeOwnPassword(c.env, c.user, c.body);
  await logActivity(c.env, c.user.username, 'user.password_changed');
  return json(r);
});
route('GET', '/api/users', 'admin', async (c) => json({ users: await dbAll(c.env, 'SELECT id,username,role,created_at FROM users ORDER BY id') }));
route('POST', '/api/users', 'admin', async (c) => {
  const u = await createUser(c.env, c.body);
  await logActivity(c.env, c.user.username, 'user.created', `${u.username} (${u.role})`);
  return json(u, 201);
});
route('DELETE', '/api/users/:id', 'admin', async (c) => {
  const id = parseInt(c.params.id, 10);
  if (id === c.user.id) throw new HttpError(400, 'You cannot delete your own account');
  const target = await dbFirst(c.env, 'SELECT username,role FROM users WHERE id=?', id);
  if (!target) throw new HttpError(404, 'User not found');
  if (target.role === 'admin' && (await dbFirst(c.env, "SELECT COUNT(*) n FROM users WHERE role='admin'")).n <= 1) throw new HttpError(400, 'Cannot delete the last admin');
  await dbRun(c.env, 'DELETE FROM users WHERE id=?', id);
  await logActivity(c.env, c.user.username, 'user.deleted', target.username);
  return json({ ok: true });
});

// ---------------------------------------------------------------- dashboard / settings
route('GET', '/api/dashboard', 'viewer', async (c) => json({ ...(await dashboard(c.env)), channels: channelStatus(c.env) }));
route('GET', '/api/activity', 'viewer', async (c) =>
  json({ activity: await dbAll(c.env, 'SELECT username,action,detail,created_at FROM activity_log ORDER BY id DESC LIMIT ?', clampInt(c.url.searchParams.get('limit'), 1, 200, 50)) }));

// Reports WHICH integrations are configured; never returns secret values.
route('GET', '/api/settings/status', 'admin', (c) => {
  const e = c.env;
  return json({
    email: { provider: providerName(e), configured: !emailConfigError(e), error: emailConfigError(e), from: e.FROM_EMAIL || null },
    channels: channelStatus(e),
    ai: { configured: !!e.OPENAI_API_KEY, model: e.OPENAI_MODEL || 'gpt-4o-mini' },
    trends: { serpapi: !!e.SERPAPI_KEY, reddit: true },
    whatsapp: { configured: waMissing(e).length === 0, missing: waMissing(e) },
    allowed_origins: (e.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean),
    setup_token_still_set: !!e.SETUP_TOKEN,
  });
});

// ---------------------------------------------------------------- trends + AI
route('GET', '/api/trends/reddit', 'viewer', async (c) => json({ items: await reddit(c.env, c.url.searchParams.get('sub') || 'shutupandtakemymoney') }));
route('GET', '/api/trends/google', 'viewer', async (c) => json({ items: await googleTrending(c.env, c.url.searchParams.get('geo')) }));
route('GET', '/api/trends/interest', 'viewer', async (c) => json({ points: await googleInterest(c.env, c.url.searchParams.get('q'), c.url.searchParams.get('geo')) }));
route('POST', '/api/trends/save', 'manager', async (c) => {
  if (!Array.isArray(c.body.items)) throw new HttpError(400, 'items must be an array');
  const n = await saveTrends(c.env, str(c.body.source ?? '', 40, 'source'), c.body.items);
  return json({ saved: n }, 201);
});
route('GET', '/api/trends/history', 'viewer', async (c) => json({ items: await trendHistory(c.env, c.url.searchParams.get('source'), c.url.searchParams.get('limit')) }));
route('POST', '/api/ai/generate', 'manager', async (c) => {
  await rateLimit(c.env, `ai:${c.user.id}`, 20, 60);
  const text = await aiGenerate(c.env, c.body.task, c.body.input);
  return json({ text });
});

// ---------------------------------------------------------------- contacts
route('GET', '/api/contacts', 'viewer', async (c) => {
  const q = c.url.searchParams;
  const where = [], args = [];
  if (['subscribed', 'unsubscribed', 'bounced'].includes(q.get('status'))) { where.push('status=?'); args.push(q.get('status')); }
  if (q.get('tag')) { where.push("(',' || tags || ',') LIKE ?"); args.push(`%,${q.get('tag').toLowerCase().replace(/[%_\\]/g, '')},%`); }
  if (q.get('q')) { where.push('(email LIKE ? OR first_name LIKE ? OR last_name LIKE ?)'); const s = `%${q.get('q').replace(/[%_\\]/g, '')}%`; args.push(s, s, s); }
  const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const total = (await dbFirst(c.env, `SELECT COUNT(*) n FROM contacts ${w}`, ...args)).n;
  const rows = await dbAll(c.env, `SELECT id,email,first_name,last_name,tags,status,created_at FROM contacts ${w} ORDER BY id DESC LIMIT ? OFFSET ?`,
    ...args, clampInt(q.get('limit'), 1, 200, 50), clampInt(q.get('offset'), 0, 1e7, 0));
  return json({ total, contacts: rows });
});

route('POST', '/api/contacts/import', 'manager', async (c) => {
  const { contacts, consent_source } = c.body;
  if (!Array.isArray(contacts) || !contacts.length) throw new HttpError(400, 'contacts must be a non-empty array');
  if (contacts.length > 5000) throw new HttpError(400, 'Max 5000 contacts per import');
  const source = str(consent_source ?? '', 200, 'consent_source');
  if (c.body.consent_confirmed !== true || !source) {
    throw new HttpError(400, 'You must confirm these contacts opted in to marketing email and describe how (consent_source).');
  }
  const t = now();
  let invalid = 0;
  const stmts = [];
  const seen = new Set();
  for (const raw of contacts) {
    const email = String(raw.email || '').trim().toLowerCase();
    if (!isEmail(email) || seen.has(email)) { invalid++; continue; }
    seen.add(email);
    const tags = String(raw.tags || '').split(/[,;|]/).map((s) => s.trim().toLowerCase().replace(/[^a-z0-9 _-]/g, '')).filter(Boolean).join(',');
    // Never re-subscribe someone who previously unsubscribed: OR IGNORE keeps the existing row.
    stmts.push(c.env.DB.prepare('INSERT OR IGNORE INTO contacts (email,first_name,last_name,tags,consent_source,created_at) VALUES (?,?,?,?,?,?)')
      .bind(email, String(raw.first_name || '').trim().slice(0, 80), String(raw.last_name || '').trim().slice(0, 80), tags, source, t));
  }
  let added = 0;
  for (let i = 0; i < stmts.length; i += 100) {
    const res = await c.env.DB.batch(stmts.slice(i, i + 100));
    added += res.reduce((n, r) => n + (r.meta?.changes || 0), 0);
  }
  await logActivity(c.env, c.user.username, 'contacts.imported', `${added} added, ${contacts.length - added} skipped/duplicates`);
  return json({ added, skipped: contacts.length - added, invalid }, 201);
});

route('DELETE', '/api/contacts/:id', 'manager', async (c) => {
  await dbRun(c.env, 'DELETE FROM contacts WHERE id=?', parseInt(c.params.id, 10));
  await logActivity(c.env, c.user.username, 'contact.deleted', `#${c.params.id}`);
  return json({ ok: true });
});

// ---------------------------------------------------------------- email campaigns
route('GET', '/api/campaigns', 'viewer', async (c) =>
  json({ campaigns: await dbAll(c.env, 'SELECT id,name,subject,status,tag_filter,total,sent_count,failed_count,last_error,created_at FROM campaigns ORDER BY id DESC LIMIT 100') }));

route('GET', '/api/campaigns/preview-count', 'viewer', async (c) =>
  json({ recipients: await countRecipients(c.env, c.url.searchParams.get('tag') || ''), email_error: emailConfigError(c.env) }));

route('GET', '/api/campaigns/:id', 'viewer', async (c) => {
  const row = await dbFirst(c.env, 'SELECT * FROM campaigns WHERE id=?', parseInt(c.params.id, 10));
  if (!row) throw new HttpError(404, 'Campaign not found');
  return json({ campaign: row, stats: await campaignStats(c.env, row.id) });
});

route('POST', '/api/campaigns', 'manager', async (c) => {
  const b = c.body;
  const name = str(b.name ?? '', 120, 'name');
  const subject = str(b.subject ?? '', 200, 'subject').replace(/[\r\n]+/g, ' ');
  const html = sanitizeHtml(str(b.html ?? '', 300000, 'html'));
  if (!name || !subject || !html) throw new HttpError(400, 'name, subject and html are required');
  const tag = str(b.tag_filter ?? '', 40, 'tag_filter').toLowerCase();
  const t = now();
  const ins = await dbRun(c.env, `INSERT INTO campaigns (name,subject,html,text_body,tag_filter,status,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)`,
    name, subject, html, str(b.text ?? '', 100000, 'text'), tag, 'draft', c.user.username, t, t);
  const id = ins.meta.last_row_id;
  await logActivity(c.env, c.user.username, 'campaign.created', name);
  return json({ id, status: 'draft' }, 201);
});

// Queue a draft for sending now or later. Sending happens in the scheduler in small chunks.
route('POST', '/api/campaigns/:id/send', 'manager', async (c) => {
  const id = parseInt(c.params.id, 10);
  const camp = await dbFirst(c.env, 'SELECT * FROM campaigns WHERE id=?', id);
  if (!camp) throw new HttpError(404, 'Campaign not found');
  if (camp.status !== 'draft') throw new HttpError(409, `Campaign is already ${camp.status}`);
  const cfg = emailConfigError(c.env);
  if (cfg) throw new HttpError(400, cfg);
  const recipients = await countRecipients(c.env, camp.tag_filter);
  if (!recipients) throw new HttpError(400, 'No subscribed contacts match this campaign');
  if (c.body.confirm_recipients !== recipients) throw new HttpError(409, `Recipient count changed to ${recipients}. Review and confirm again.`);
  const runAt = c.body.run_at ? new Date(c.body.run_at) : new Date();
  if (isNaN(runAt)) throw new HttpError(400, 'run_at is not a valid date');
  await dbRun(c.env, "UPDATE campaigns SET status='scheduled', total=?, updated_at=? WHERE id=?", recipients, now(), id);
  const itemId = await createItem(c.env, { kind: 'email_campaign', title: `Email: ${camp.name}`, payload: { campaign_id: id }, run_at: runAt.toISOString(), created_by: c.user.username });
  await logActivity(c.env, c.user.username, 'campaign.queued', `${camp.name} -> ${recipients} recipients`);
  if (runAt.getTime() <= Date.now() + 1000) c.ctx.waitUntil(runItem(c.env, itemId).catch(() => {}));
  return json({ queued: true, recipients, item_id: itemId });
});

route('POST', '/api/campaigns/:id/test', 'manager', async (c) => {
  await rateLimit(c.env, `emailtest:${c.user.id}`, 10, 3600);
  const to = String(c.body.to || '').trim();
  if (!isEmail(to)) throw new HttpError(400, 'Enter a valid email address');
  const camp = await dbFirst(c.env, 'SELECT * FROM campaigns WHERE id=?', parseInt(c.params.id, 10));
  if (!camp) throw new HttpError(404, 'Campaign not found');
  await sendTest(c.env, camp, to);
  return json({ sent: true });
});

route('DELETE', '/api/campaigns/:id', 'manager', async (c) => {
  const id = parseInt(c.params.id, 10);
  const camp = await dbFirst(c.env, 'SELECT status,name FROM campaigns WHERE id=?', id);
  if (!camp) throw new HttpError(404, 'Campaign not found');
  if (['scheduled', 'sending'].includes(camp.status)) throw new HttpError(409, 'Cancel the scheduled send first');
  await dbRun(c.env, 'DELETE FROM campaigns WHERE id=?', id);
  await dbRun(c.env, 'DELETE FROM email_events WHERE campaign_id=?', id);
  await logActivity(c.env, c.user.username, 'campaign.deleted', camp.name);
  return json({ ok: true });
});

route('GET', '/api/analytics/email', 'viewer', async (c) => json(await emailSummary(c.env, c.url.searchParams.get('days'))));

// ---------------------------------------------------------------- social + scheduler
route('GET', '/api/social/channels', 'viewer', (c) => json({ channels: channelStatus(c.env) }));

route('POST', '/api/social/post', 'manager', async (c) => {
  const b = c.body;
  const channels = [...new Set(Array.isArray(b.channels) ? b.channels : [])];
  if (!channels.length) throw new HttpError(400, 'Choose at least one channel');
  const text = str(b.text ?? '', 5000, 'text');
  const image_url = str(b.image_url ?? '', 2000, 'image_url');
  const link = str(b.link ?? '', 2000, 'link');
  for (const u of [image_url, link]) if (u && !/^https:\/\/[^\s]+$/i.test(u)) throw new HttpError(400, 'Links and image URLs must be https URLs');
  const problems = [];
  const status = channelStatus(c.env);
  for (const ch of channels) {
    if (!CHANNELS[ch]) { problems.push(`Unknown channel "${ch}"`); continue; }
    if (!status[ch].configured) problems.push(`${CHANNELS[ch].label} is not configured`);
    const v = validateContent(ch, { text, imageUrl: image_url, link });
    if (v) problems.push(v);
  }
  if (problems.length) throw new HttpError(400, problems.join('. '));

  const runAt = b.run_at ? new Date(b.run_at) : new Date();
  if (isNaN(runAt)) throw new HttpError(400, 'run_at is not a valid date');
  if (b.recurrence && !['daily', 'weekly', 'monthly'].includes(b.recurrence)) throw new HttpError(400, 'recurrence must be daily, weekly or monthly');
  const immediate = runAt.getTime() <= Date.now() + 1000;
  const itemId = await createItem(c.env, {
    kind: 'social', title: (text || link).slice(0, 80),
    payload: { channels, text, image_url, link, recurrence: b.recurrence || null },
    run_at: runAt.toISOString(), priority: clampInt(b.priority, 0, 10, 0), created_by: c.user.username,
  });
  await logActivity(c.env, c.user.username, immediate ? 'social.post' : 'social.scheduled', `${channels.join(',')}: ${text.slice(0, 60)}`);
  if (immediate) {
    const r = await runItem(c.env, itemId);
    const item = await dbFirst(c.env, 'SELECT status,result,last_error FROM scheduled_items WHERE id=?', itemId);
    return json({ item_id: itemId, status: item.status, result: item.result ? JSON.parse(item.result) : null, error: item.last_error, immediate: !!r }, 201);
  }
  return json({ item_id: itemId, status: 'pending', run_at: runAt.toISOString() }, 201);
});

route('GET', '/api/schedule', 'viewer', async (c) => {
  const q = c.url.searchParams;
  const where = [], args = [];
  if (['pending', 'running', 'done', 'failed', 'paused'].includes(q.get('status'))) { where.push('status=?'); args.push(q.get('status')); }
  if (['social', 'email_campaign', 'wa_campaign'].includes(q.get('kind'))) { where.push('kind=?'); args.push(q.get('kind')); }
  if (q.get('from')) { where.push('run_at >= ?'); args.push(q.get('from')); }
  if (q.get('to')) { where.push('run_at < ?'); args.push(q.get('to')); }
  const rows = await dbAll(c.env, `SELECT id,kind,title,payload,run_at,status,priority,attempts,last_error,result,created_by FROM scheduled_items
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY run_at DESC LIMIT ?`, ...args, clampInt(q.get('limit'), 1, 500, 200));
  return json({ items: rows.map((r) => ({ ...r, payload: JSON.parse(r.payload), result: r.result ? JSON.parse(r.result) : null })) });
});

route('PATCH', '/api/schedule/:id', 'manager', async (c) => {
  const id = parseInt(c.params.id, 10);
  const item = await dbFirst(c.env, 'SELECT * FROM scheduled_items WHERE id=?', id);
  if (!item) throw new HttpError(404, 'Item not found');
  const t = now();
  switch (c.body.action) {
    case 'pause':
      if (item.status !== 'pending') throw new HttpError(409, 'Only pending items can be paused');
      await dbRun(c.env, "UPDATE scheduled_items SET status='paused', updated_at=? WHERE id=?", t, id); break;
    case 'resume':
      if (item.status !== 'paused') throw new HttpError(409, 'Only paused items can be resumed');
      await dbRun(c.env, "UPDATE scheduled_items SET status='pending', updated_at=? WHERE id=?", t, id); break;
    case 'retry':
      if (item.status !== 'failed') throw new HttpError(409, 'Only failed items can be retried');
      await dbRun(c.env, "UPDATE scheduled_items SET status='pending', attempts=0, last_error=NULL, run_at=?, updated_at=? WHERE id=?", t, t, id);
      if (CAMPAIGN_TABLE[item.kind]) await dbRun(c.env, `UPDATE ${CAMPAIGN_TABLE[item.kind]} SET status='sending', updated_at=? WHERE id=? AND status='failed'`, t, JSON.parse(item.payload).campaign_id);
      break;
    case 'reschedule': {
      const d = new Date(c.body.run_at);
      if (isNaN(d)) throw new HttpError(400, 'run_at is not a valid date');
      if (!['pending', 'paused'].includes(item.status)) throw new HttpError(409, 'Only pending or paused items can be rescheduled');
      await dbRun(c.env, 'UPDATE scheduled_items SET run_at=?, updated_at=? WHERE id=?', d.toISOString(), t, id); break;
    }
    default: throw new HttpError(400, 'action must be pause, resume, retry or reschedule');
  }
  await logActivity(c.env, c.user.username, `schedule.${c.body.action}`, `#${id} ${item.title}`);
  return json({ ok: true });
});

route('DELETE', '/api/schedule/:id', 'manager', async (c) => {
  const id = parseInt(c.params.id, 10);
  const item = await dbFirst(c.env, 'SELECT * FROM scheduled_items WHERE id=?', id);
  if (!item) throw new HttpError(404, 'Item not found');
  if (item.status === 'running') throw new HttpError(409, 'Item is running right now');
  await dbRun(c.env, 'DELETE FROM scheduled_items WHERE id=?', id);
  if (CAMPAIGN_TABLE[item.kind] && ['pending', 'paused'].includes(item.status)) {
    await dbRun(c.env, `UPDATE ${CAMPAIGN_TABLE[item.kind]} SET status='draft', updated_at=? WHERE id=? AND status IN ('scheduled','sending')`, now(), JSON.parse(item.payload).campaign_id);
  }
  await logActivity(c.env, c.user.username, 'schedule.deleted', `#${id} ${item.title}`);
  return json({ ok: true });
});

// Manual "run the scheduler now" (useful in local dev where cron doesn't fire).
route('POST', '/api/schedule/run-due', 'admin', async (c) => json({ ran: await runDue(c.env, 10) }));

// ---------------------------------------------------------------- WhatsApp
const waPage = (status, text) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' } });

// Meta calls this once when you register the webhook
route('GET', '/webhook/whatsapp', null, (c) => {
  const q = c.url.searchParams, challenge = q.get('hub.challenge') || '';
  const ok = c.env.WA_VERIFY_TOKEN && q.get('hub.mode') === 'subscribe' && /^[\w-]{1,100}$/.test(challenge) && timingEq(q.get('hub.verify_token') || '', c.env.WA_VERIFY_TOKEN);
  return waPage(ok ? 200 : 403, ok ? challenge : 'Forbidden');
}, { raw: true, noHeaders: true });

// Events. Always answer 200 once the signature is valid so Meta does not retry-storm; errors are logged.
route('POST', '/webhook/whatsapp', null, async (c) => {
  const raw = await c.request.text();
  if (raw.length > 1_000_000) return waPage(413, 'Too large');
  if (!(await verifySignature(c.env, raw, c.request.headers.get('X-Hub-Signature-256')))) return waPage(401, 'Bad signature');
  let payload; try { payload = JSON.parse(raw); } catch { return waPage(400, 'Bad JSON'); }
  c.ctx.waitUntil(handleWebhook(c.env, payload).catch((e) => console.error('WA webhook failed:', e.message)));
  return waPage(200, 'ok');
}, { raw: true, noHeaders: true });

route('GET', '/api/whatsapp/status', 'viewer', (c) => json({ configured: waMissing(c.env).length === 0, missing: waMissing(c.env), webhook_path: '/webhook/whatsapp' }));
route('GET', '/api/whatsapp/templates', 'viewer', async (c) => json({ templates: await listTemplates(c.env) }));

route('GET', '/api/whatsapp/contacts', 'viewer', async (c) => {
  const q = c.url.searchParams, where = [], args = [];
  if (['opted_in', 'opted_out', 'inbound_only'].includes(q.get('status'))) { where.push('status=?'); args.push(q.get('status')); }
  if (q.get('q')) { where.push('(phone LIKE ? OR name LIKE ?)'); const s = `%${q.get('q').replace(/[%_\\]/g, '')}%`; args.push(s, s); }
  const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const total = (await dbFirst(c.env, `SELECT COUNT(*) n FROM wa_contacts ${w}`, ...args)).n;
  const rows = await dbAll(c.env, `SELECT id,phone,name,tags,status,last_inbound_at,created_at FROM wa_contacts ${w} ORDER BY id DESC LIMIT ? OFFSET ?`, ...args, clampInt(q.get('limit'), 1, 200, 50), clampInt(q.get('offset'), 0, 1e7, 0));
  return json({ total, contacts: rows });
});

route('POST', '/api/whatsapp/contacts/import', 'manager', async (c) => {
  const { contacts } = c.body, source = str(c.body.consent_source ?? '', 200, 'consent_source');
  if (!Array.isArray(contacts) || !contacts.length) throw new HttpError(400, 'contacts must be a non-empty array');
  if (contacts.length > 5000) throw new HttpError(400, 'Max 5000 contacts per import');
  if (c.body.consent_confirmed !== true || !source) throw new HttpError(400, 'You must confirm these people opted in to WhatsApp marketing and describe how (consent_source).');
  const t = now(), seen = new Set(), stmts = []; let invalid = 0;
  for (const raw of contacts) {
    const phone = normalizePhone(raw.phone);
    if (!phone || seen.has(phone)) { invalid++; continue; }
    seen.add(phone);
    const tags = String(raw.tags || '').split(/[,;|]/).map((x) => x.trim().toLowerCase().replace(/[^a-z0-9 _-]/g, '')).filter(Boolean).join(',');
    // New numbers become opted_in. Numbers that only ever messaged us are upgraded. Opted-out numbers are NEVER re-subscribed by an import.
    stmts.push(c.env.DB.prepare(`INSERT INTO wa_contacts (phone,name,tags,status,consent_source,created_at) VALUES (?,?,?,'opted_in',?,?)
      ON CONFLICT(phone) DO UPDATE SET status='opted_in', consent_source=excluded.consent_source, tags=excluded.tags WHERE wa_contacts.status='inbound_only'`)
      .bind(phone, String(raw.name || '').trim().slice(0, 80), tags, source, t));
  }
  let added = 0;
  for (let i = 0; i < stmts.length; i += 100) added += (await c.env.DB.batch(stmts.slice(i, i + 100))).reduce((n, r) => n + (r.meta?.changes || 0), 0);
  await logActivity(c.env, c.user.username, 'whatsapp.contacts_imported', `${added} added/upgraded`);
  return json({ added, skipped: stmts.length - added, invalid }, 201);
});
route('DELETE', '/api/whatsapp/contacts/:id', 'manager', async (c) => {
  const id = parseInt(c.params.id, 10);
  await dbRun(c.env, 'DELETE FROM wa_messages WHERE contact_id=?', id);
  await dbRun(c.env, 'DELETE FROM wa_contacts WHERE id=?', id);
  await logActivity(c.env, c.user.username, 'whatsapp.contact_deleted', `#${id}`);
  return json({ ok: true });
});

// Inbox
route('GET', '/api/whatsapp/conversations', 'viewer', async (c) => {
  const rows = await dbAll(c.env, `SELECT c.id,c.phone,c.name,c.status,c.last_inbound_at,
      (SELECT body FROM wa_messages m WHERE m.contact_id=c.id ORDER BY m.id DESC LIMIT 1) last_body,
      (SELECT created_at FROM wa_messages m WHERE m.contact_id=c.id ORDER BY m.id DESC LIMIT 1) last_at
    FROM wa_contacts c WHERE EXISTS (SELECT 1 FROM wa_messages m WHERE m.contact_id=c.id AND m.direction='in') ORDER BY last_at DESC LIMIT 50`);
  return json({ conversations: rows.map((r) => ({ ...r, window_open: windowOpen(r.last_inbound_at) })) });
});
route('GET', '/api/whatsapp/messages', 'viewer', async (c) => {
  const id = parseInt(c.url.searchParams.get('contact'), 10);
  const contact = await dbFirst(c.env, 'SELECT id,phone,name,status,last_inbound_at FROM wa_contacts WHERE id=?', id);
  if (!contact) throw new HttpError(404, 'Contact not found');
  const messages = await dbAll(c.env, 'SELECT id,direction,type,body,status,error,created_at FROM wa_messages WHERE contact_id=? ORDER BY id DESC LIMIT 100', id);
  return json({ contact: { ...contact, window_open: windowOpen(contact.last_inbound_at) }, messages: messages.reverse() });
});
route('POST', '/api/whatsapp/reply', 'manager', async (c) => {
  const contact = await dbFirst(c.env, 'SELECT * FROM wa_contacts WHERE id=?', parseInt(c.body.contact_id, 10));
  if (!contact) throw new HttpError(404, 'Contact not found');
  const text = str(c.body.text ?? '', 4000, 'text');
  if (!text) throw new HttpError(400, 'Message is empty');
  if (contact.status === 'opted_out') throw new HttpError(409, 'This person opted out. Do not message them.');
  if (!windowOpen(contact.last_inbound_at)) throw new HttpError(409, 'The 24-hour reply window is closed. WhatsApp only allows an approved template now.');
  const id = await sendText(c.env, contact.phone, text);
  await recordMessage(c.env, { contact_id: contact.id, direction: 'out', body: text, wa_message_id: id });
  await logActivity(c.env, c.user.username, 'whatsapp.reply', `#${contact.id}`);
  return json({ sent: true });
});

// Campaigns (approved templates only)
route('GET', '/api/whatsapp/campaigns', 'viewer', async (c) => json({
  campaigns: await dbAll(c.env, 'SELECT id,name,template_name,language,tag_filter,status,total,sent_count,failed_count,last_error,created_at FROM wa_campaigns ORDER BY id DESC LIMIT 100'),
  recipients: await countWaRecipients(c.env, ''),
}));
route('GET', '/api/whatsapp/campaigns/preview-count', 'viewer', async (c) => json({ recipients: await countWaRecipients(c.env, c.url.searchParams.get('tag') || '') }));
route('POST', '/api/whatsapp/campaigns', 'manager', async (c) => {
  const b = c.body, name = str(b.name ?? '', 120, 'name');
  const template = str(b.template_name ?? '', 120, 'template_name'), language = str(b.language ?? '', 20, 'language');
  const params = Array.isArray(b.params) ? b.params.map((p) => str(String(p), 500, 'param')) : [];
  if (!name || !template || !language) throw new HttpError(400, 'name, template_name and language are required');
  await validateCampaignTemplate(c.env, template, language, params.length);
  const t = now();
  const r = await dbRun(c.env, 'INSERT INTO wa_campaigns (name,template_name,language,params,tag_filter,status,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)',
    name, template, language, JSON.stringify(params), str(b.tag_filter ?? '', 40, 'tag_filter').toLowerCase(), 'draft', c.user.username, t, t);
  await logActivity(c.env, c.user.username, 'whatsapp.campaign_created', name);
  return json({ id: r.meta.last_row_id }, 201);
});
route('POST', '/api/whatsapp/campaigns/:id/test', 'manager', async (c) => {
  await rateLimit(c.env, `watest:${c.user.id}`, 10, 3600);
  const camp = await dbFirst(c.env, 'SELECT * FROM wa_campaigns WHERE id=?', parseInt(c.params.id, 10));
  const contact = await dbFirst(c.env, "SELECT * FROM wa_contacts WHERE id=? AND status='opted_in'", parseInt(c.body.contact_id, 10));
  if (!camp) throw new HttpError(404, 'Campaign not found');
  if (!contact) throw new HttpError(400, 'Test sends go only to an opted-in contact (add your own number first)');
  const id = await sendTemplate(c.env, contact.phone, camp.template_name, camp.language, fillParams(JSON.parse(camp.params), contact));
  await recordMessage(c.env, { contact_id: contact.id, direction: 'out', type: 'template', body: `[TEST ${camp.template_name}]`, wa_message_id: id });
  return json({ sent: true });
});
route('POST', '/api/whatsapp/campaigns/:id/send', 'manager', async (c) => {
  const id = parseInt(c.params.id, 10), camp = await dbFirst(c.env, 'SELECT * FROM wa_campaigns WHERE id=?', id);
  if (!camp) throw new HttpError(404, 'Campaign not found');
  if (camp.status !== 'draft') throw new HttpError(409, `Campaign is already ${camp.status}`);
  const missing = waMissing(c.env).filter((k) => ['WA_TOKEN', 'WA_PHONE_NUMBER_ID', 'WA_BUSINESS_ACCOUNT_ID'].includes(k));
  if (missing.length) throw new HttpError(400, `WhatsApp is not configured (missing ${missing.join(', ')})`);
  const recipients = await countWaRecipients(c.env, camp.tag_filter);
  if (!recipients) throw new HttpError(400, 'No opted-in contacts match this campaign');
  if (c.body.confirm_recipients !== recipients) throw new HttpError(409, `Recipient count changed to ${recipients}. Review and confirm again.`);
  const runAt = c.body.run_at ? new Date(c.body.run_at) : new Date();
  if (isNaN(runAt)) throw new HttpError(400, 'run_at is not a valid date');
  await dbRun(c.env, "UPDATE wa_campaigns SET status='scheduled', total=?, updated_at=? WHERE id=?", recipients, now(), id);
  const itemId = await createItem(c.env, { kind: 'wa_campaign', title: `WhatsApp: ${camp.name}`, payload: { campaign_id: id }, run_at: runAt.toISOString(), created_by: c.user.username });
  await logActivity(c.env, c.user.username, 'whatsapp.campaign_queued', `${camp.name} -> ${recipients}`);
  if (runAt.getTime() <= Date.now() + 1000) c.ctx.waitUntil(runItem(c.env, itemId).catch(() => {}));
  return json({ queued: true, recipients, item_id: itemId });
});
route('DELETE', '/api/whatsapp/campaigns/:id', 'manager', async (c) => {
  const id = parseInt(c.params.id, 10), camp = await dbFirst(c.env, 'SELECT status,name FROM wa_campaigns WHERE id=?', id);
  if (!camp) throw new HttpError(404, 'Campaign not found');
  if (['scheduled', 'sending'].includes(camp.status)) throw new HttpError(409, 'Cancel the scheduled send first');
  await dbRun(c.env, 'DELETE FROM wa_campaigns WHERE id=?', id);
  await logActivity(c.env, c.user.username, 'whatsapp.campaign_deleted', camp.name);
  return json({ ok: true });
});
