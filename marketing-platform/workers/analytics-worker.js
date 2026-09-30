// Aggregates for the dashboard + email analytics. Tracking events are written by the gateway.
import { dbAll, dbFirst, clampInt } from './lib.js';

export async function emailSummary(env, days) {
  days = clampInt(days, 1, 365, 30);
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const totals = await dbFirst(env, `SELECT
      COALESCE(SUM(sent_count),0) sent, COALESCE(SUM(failed_count),0) failed FROM campaigns WHERE created_at >= ?`, since);
  const ev = await dbAll(env, `SELECT type, COUNT(*) events, COUNT(DISTINCT campaign_id || '-' || contact_id) uniq
      FROM email_events WHERE created_at >= ? GROUP BY type`, since);
  const by = Object.fromEntries(ev.map((e) => [e.type, e]));
  const daily = await dbAll(env, `SELECT substr(created_at,1,10) day, type, COUNT(*) n FROM email_events
      WHERE created_at >= ? GROUP BY day, type ORDER BY day`, since);
  const unsubs = await dbFirst(env, "SELECT COUNT(*) n FROM contacts WHERE status='unsubscribed' AND unsubscribed_at >= ?", since);
  const sent = totals.sent || 0;
  const pct = (n) => (sent ? Math.round((n / sent) * 1000) / 10 : 0);
  return {
    days, sent, failed: totals.failed || 0,
    opens: by.open?.uniq || 0, clicks: by.click?.uniq || 0, unsubscribes: unsubs.n,
    open_rate: pct(by.open?.uniq || 0), click_rate: pct(by.click?.uniq || 0),
    note: 'Open counts are a lower/upper-bound estimate: image blocking hides opens and Apple Mail Privacy Protection inflates them.',
    daily,
  };
}

export async function campaignStats(env, id) {
  const c = await dbFirst(env, 'SELECT id,name,status,total,sent_count,failed_count,last_error FROM campaigns WHERE id=?', id);
  if (!c) return null;
  const ev = await dbAll(env, "SELECT type, COUNT(DISTINCT contact_id) uniq, COUNT(*) events FROM email_events WHERE campaign_id=? GROUP BY type", id);
  const links = await dbAll(env, "SELECT url, COUNT(*) clicks FROM email_events WHERE campaign_id=? AND type='click' GROUP BY url ORDER BY clicks DESC LIMIT 10", id);
  return { ...c, events: Object.fromEntries(ev.map((e) => [e.type, e])), top_links: links };
}

export async function dashboard(env) {
  const [contacts, campaigns, pending, doneToday, failed] = await Promise.all([
    dbFirst(env, "SELECT COUNT(*) n FROM contacts WHERE status='subscribed'"),
    dbFirst(env, 'SELECT COUNT(*) n FROM campaigns'),
    dbFirst(env, "SELECT COUNT(*) n FROM scheduled_items WHERE status='pending'"),
    dbFirst(env, "SELECT COUNT(*) n FROM scheduled_items WHERE status='done' AND updated_at >= ?", new Date(Date.now() - 86400000).toISOString()),
    dbFirst(env, "SELECT COUNT(*) n FROM scheduled_items WHERE status='failed'"),
  ]);
  const upcoming = await dbAll(env, "SELECT id,kind,title,run_at FROM scheduled_items WHERE status='pending' ORDER BY run_at LIMIT 6");
  const activity = await dbAll(env, 'SELECT username,action,detail,created_at FROM activity_log ORDER BY id DESC LIMIT 10');
  return {
    subscribers: contacts.n, campaigns: campaigns.n, scheduled_pending: pending.n, done_24h: doneToday.n, failed: failed.n,
    upcoming, activity, email: await emailSummary(env, 14),
  };
}
