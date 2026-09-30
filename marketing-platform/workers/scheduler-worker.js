// Cron-driven executor. Runs every minute (see wrangler.toml) and can also be triggered inline
// for "send now". Items are claimed atomically so overlapping invocations never double-send.
import { dbAll, dbFirst, dbRun, now, logActivity } from './lib.js';
import { publishMany } from './social-worker.js';
import { sendCampaignChunk } from './email-worker.js';
import { sendWaChunk } from './whatsapp-worker.js';

export const CAMPAIGN_TABLE = { email_campaign: 'campaigns', wa_campaign: 'wa_campaigns' }; // kinds that send in chunks
const MAX_ATTEMPTS = 3;
const STALE_RUNNING_MS = 10 * 60 * 1000;

export async function createItem(env, { kind, title, payload, run_at, priority = 0, created_by }) {
  const t = now();
  const r = await dbRun(env,
    'INSERT INTO scheduled_items (kind,title,payload,run_at,status,priority,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)',
    kind, title, JSON.stringify(payload), run_at, 'pending', priority, created_by, t, t);
  return r.meta?.last_row_id;
}

// Atomically flips pending -> running. Returns true only for the one caller that wins.
async function claim(env, id) {
  const r = await dbRun(env, "UPDATE scheduled_items SET status='running', updated_at=? WHERE id=? AND status='pending'", now(), id);
  return (r.meta?.changes || 0) === 1;
}

const nextRun = (iso, every) => {
  const d = new Date(iso);
  if (every === 'daily') d.setUTCDate(d.getUTCDate() + 1);
  else if (every === 'weekly') d.setUTCDate(d.getUTCDate() + 7);
  else if (every === 'monthly') d.setUTCMonth(d.getUTCMonth() + 1);
  else return null;
  return d.toISOString();
};

// Executes one already-claimed item.
async function execute(env, item) {
  const payload = JSON.parse(item.payload);
  if (item.kind === 'social') {
    const results = await publishMany(env, payload.channels, { text: payload.text, imageUrl: payload.image_url, link: payload.link });
    if (results.every((r) => !r.ok)) throw new Error(results.map((r) => `${r.channel}: ${r.error}`).join('; '));
    return { results, partial: results.some((r) => !r.ok) };
  }
  if (item.kind === 'email_campaign') return sendCampaignChunk(env, payload.campaign_id);
  if (item.kind === 'wa_campaign') return sendWaChunk(env, payload.campaign_id);
  throw new Error(`Unknown kind ${item.kind}`);
}

export async function runItem(env, id) {
  if (!(await claim(env, id))) return null;
  const item = await dbFirst(env, 'SELECT * FROM scheduled_items WHERE id=?', id);
  const t = now();
  try {
    const result = await execute(env, item);
    if (CAMPAIGN_TABLE[item.kind] && result.done === false) {
      // More recipients remain: requeue in 60s without counting it as a retry.
      await dbRun(env, "UPDATE scheduled_items SET status='pending', run_at=?, result=?, last_error=NULL, updated_at=? WHERE id=?",
        new Date(Date.now() + 60000).toISOString(), JSON.stringify(result), t, id);
      return { id, status: 'pending', result };
    }
    const partial = result?.partial ? ' (partial)' : '';
    await dbRun(env, "UPDATE scheduled_items SET status='done', result=?, last_error=?, updated_at=? WHERE id=?",
      JSON.stringify(result), result?.partial ? 'Some channels failed - see result' : null, t, id);
    const every = JSON.parse(item.payload).recurrence;
    if (every && nextRun(item.run_at, every)) {
      await createItem(env, { kind: item.kind, title: item.title, payload: JSON.parse(item.payload), run_at: nextRun(item.run_at, every), priority: item.priority, created_by: item.created_by });
    }
    await logActivity(env, item.created_by, `${item.kind}.done`, `${item.title || '#' + id}${partial}`);
    return { id, status: 'done', result };
  } catch (e) {
    const attempts = item.attempts + 1;
    const final = attempts >= MAX_ATTEMPTS;
    const backoffMin = 2 ** attempts; // 2, 4 minutes
    await dbRun(env, 'UPDATE scheduled_items SET status=?, attempts=?, last_error=?, run_at=?, updated_at=? WHERE id=?',
      final ? 'failed' : 'pending', attempts, String(e.message).slice(0, 500),
      final ? item.run_at : new Date(Date.now() + backoffMin * 60000).toISOString(), t, id);
    if (CAMPAIGN_TABLE[item.kind] && final) {
      const p = JSON.parse(item.payload);
      await dbRun(env, `UPDATE ${CAMPAIGN_TABLE[item.kind]} SET status='failed', last_error=?, updated_at=? WHERE id=?`, String(e.message).slice(0, 500), t, p.campaign_id);
    }
    await logActivity(env, item.created_by, `${item.kind}.${final ? 'failed' : 'retry'}`, `${item.title || '#' + id}: ${e.message}`);
    return { id, status: final ? 'failed' : 'pending', error: e.message };
  }
}

export async function runDue(env, limit = 10) {
  // Recover items stuck in "running" (Worker crashed / timed out mid-run)
  await dbRun(env, "UPDATE scheduled_items SET status='pending', updated_at=? WHERE status='running' AND updated_at < ?",
    now(), new Date(Date.now() - STALE_RUNNING_MS).toISOString());
  const due = await dbAll(env, "SELECT id FROM scheduled_items WHERE status='pending' AND run_at <= ? ORDER BY priority DESC, run_at ASC LIMIT ?", now(), limit);
  const out = [];
  for (const { id } of due) { const r = await runItem(env, id); if (r) out.push(r); }
  return out;
}
