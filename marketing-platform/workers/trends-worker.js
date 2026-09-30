// Trend research sources + AI helper. Only sources with a legitimate API/JSON feed are implemented:
//  - Reddit public JSON listings (may be blocked from some Cloudflare IPs; error is surfaced)
//  - Google Trends via SerpAPI (needs SERPAPI_KEY)
// Amazon/AliExpress/TikTok/Pinterest scraping is deliberately excluded: it breaks ToS and constantly.
import { HttpError, fetchJson, now, dbAll, dbRun, clampInt } from './lib.js';

const SUBS = /^[A-Za-z0-9_]{2,21}$/;
const UA = 'rangoutlet-marketing-platform/1.0 (trend research)';

export async function reddit(env, sub) {
  if (!SUBS.test(sub || '')) throw new HttpError(400, 'Invalid subreddit name');
  const data = await fetchJson(`https://www.reddit.com/r/${sub}/hot.json?limit=25&raw_json=1`, { headers: { 'User-Agent': UA, Accept: 'application/json' } }, 'Reddit');
  return (data.data?.children || []).filter((c) => !c.data.stickied).map((c) => ({
    title: c.data.title, score: c.data.score, comments: c.data.num_comments,
    url: `https://www.reddit.com${c.data.permalink}`, thumbnail: /^https:/.test(c.data.thumbnail || '') ? c.data.thumbnail : null,
  }));
}

function needSerp(env) { if (!env.SERPAPI_KEY) throw new HttpError(503, 'SERPAPI_KEY is not configured'); }
const geoOk = (g) => /^[A-Z]{2}$/.test(g || '') ? g : 'US';

export async function googleTrending(env, geo) {
  needSerp(env);
  const u = new URL('https://serpapi.com/search.json');
  u.search = new URLSearchParams({ engine: 'google_trends_trending_now', geo: geoOk(geo), api_key: env.SERPAPI_KEY }).toString();
  const data = await fetchJson(u.toString(), {}, 'SerpAPI');
  return (data.trending_searches || []).slice(0, 25).map((t) => ({
    query: t.query, search_volume: t.search_volume ?? null, increase: t.increase_percentage ?? null, categories: (t.categories || []).map((c) => c.name || c),
  }));
}

export async function googleInterest(env, q, geo) {
  needSerp(env);
  if (!q || q.length > 100) throw new HttpError(400, 'Provide a keyword (max 100 chars)');
  const u = new URL('https://serpapi.com/search.json');
  u.search = new URLSearchParams({ engine: 'google_trends', q, data_type: 'TIMESERIES', geo: geoOk(geo), api_key: env.SERPAPI_KEY }).toString();
  const data = await fetchJson(u.toString(), {}, 'SerpAPI');
  return (data.interest_over_time?.timeline_data || []).map((p) => ({ date: p.date, value: p.values?.[0]?.extracted_value ?? 0 }));
}

export async function saveTrends(env, source, items) {
  const t = now();
  const rows = items.slice(0, 50).map((i) => env.DB.prepare('INSERT INTO trends (source,keyword,score,meta,fetched_at) VALUES (?,?,?,?,?)')
    .bind(String(source).slice(0, 40), String(i.keyword).slice(0, 200), Number(i.score) || 0, JSON.stringify(i.meta || {}).slice(0, 1000), t));
  if (rows.length) await env.DB.batch(rows);
  return rows.length;
}
export const trendHistory = (env, source, limit) =>
  dbAll(env, `SELECT source,keyword,score,fetched_at FROM trends ${source ? 'WHERE source=?' : ''} ORDER BY id DESC LIMIT ?`, ...(source ? [source] : []), clampInt(limit, 1, 500, 100));

// ---------- AI (OpenAI chat completions) ----------
const TASKS = {
  social_post: 'You write concise, engaging social media posts for a small online store. Return only the post text, no quotes. Include 1-3 relevant hashtags. Do not invent prices, discounts or claims not in the input.',
  email: 'You write marketing emails as simple inline-styled HTML (no scripts, no external CSS). Use {{first_name}} for personalisation. Return only the HTML body. Do not invent prices, discounts or claims not in the input.',
  video_script: 'You write short-form product video scripts. Return exactly one short caption per line (max 8 words each), 4-8 lines, no numbering, no extra text.',
  product_pick: 'You are an e-commerce merchandiser. Given trending items, pick the 3 with the best product potential for an online outlet store. For each: name, why it fits, and one risk. Be concise and say when the data is too thin to tell.',
  seo_meta: 'Write an SEO title (max 60 chars) and meta description (max 155 chars) for the given product or page. Format: "Title: ...\nDescription: ..."',
};
export async function aiGenerate(env, task, input) {
  if (!env.OPENAI_API_KEY) throw new HttpError(503, 'OPENAI_API_KEY is not configured');
  if (!TASKS[task]) throw new HttpError(400, `Unknown task. Use one of: ${Object.keys(TASKS).join(', ')}`);
  if (typeof input !== 'string' || !input.trim() || input.length > 4000) throw new HttpError(400, 'input must be 1-4000 characters');
  const data = await fetchJson('https://api.openai.com/v1/chat/completions', {
    method: 'POST', timeout: 30000,
    headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: env.OPENAI_MODEL || 'gpt-4o-mini', temperature: 0.7, max_tokens: 700,
      messages: [{ role: 'system', content: TASKS[task] }, { role: 'user', content: input }] }),
  }, 'OpenAI');
  return (data.choices?.[0]?.message?.content || '').trim();
}
