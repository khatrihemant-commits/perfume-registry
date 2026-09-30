// Social publishing. Credentials live ONLY in Worker secrets (see DEPLOYMENT.md).
// Channels supported here are the ones that work with a static token / webhook and need no
// interactive OAuth redirect: telegram, discord, mastodon, bluesky, facebook (Page), instagram
// (image posts), x, linkedin. TikTok, YouTube, Pinterest, Reddit, Snapchat etc. need per-user OAuth
// + platform app review and are intentionally not faked here.
import { fetchJson, hmac, b64url, oneLine } from './lib.js';

const te = new TextEncoder();
const GRAPH = 'https://graph.facebook.com/v21.0';

// limit = max text length; needs = env vars required; image = 'none'|'optional'|'required'
export const CHANNELS = {
  telegram:  { label: 'Telegram',  limit: 4096, image: 'optional', needs: ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'] },
  discord:   { label: 'Discord',   limit: 2000, image: 'optional', needs: ['DISCORD_WEBHOOK_URL'] },
  mastodon:  { label: 'Mastodon',  limit: 500,  image: 'none',     needs: ['MASTODON_INSTANCE', 'MASTODON_TOKEN'] },
  bluesky:   { label: 'Bluesky',   limit: 300,  image: 'none',     needs: ['BLUESKY_HANDLE', 'BLUESKY_APP_PASSWORD'] },
  facebook:  { label: 'Facebook Page', limit: 5000, image: 'optional', needs: ['FB_PAGE_ID', 'FB_PAGE_TOKEN'] },
  instagram: { label: 'Instagram', limit: 2200, image: 'required', needs: ['IG_USER_ID', 'FB_PAGE_TOKEN'] },
  x:         { label: 'X (Twitter)', limit: 280, image: 'none',   needs: ['X_API_KEY', 'X_API_SECRET', 'X_ACCESS_TOKEN', 'X_ACCESS_SECRET'] },
  linkedin:  { label: 'LinkedIn',  limit: 3000, image: 'none',     needs: ['LINKEDIN_TOKEN', 'LINKEDIN_AUTHOR_URN'] },
};

export function channelStatus(env) {
  const out = {};
  for (const [id, c] of Object.entries(CHANNELS)) {
    const missing = c.needs.filter((k) => !env[k]);
    out[id] = { label: c.label, limit: c.limit, image: c.image, configured: missing.length === 0, missing };
  }
  return out;
}

// X counts every URL as 23 chars regardless of length.
const xLength = (t) => t.replace(/https?:\/\/\S+/g, 'x'.repeat(23)).length;

export function validateContent(channel, { text, imageUrl, link }) {
  const c = CHANNELS[channel];
  if (!c) return `Unknown channel "${channel}"`;
  const full = composeText(channel, text, link);
  const len = channel === 'x' ? xLength(full) : [...full].length;
  if (!full) return `${c.label}: text is empty`;
  if (len > c.limit) return `${c.label}: ${len}/${c.limit} characters`;
  if (c.image === 'required' && !imageUrl) return `${c.label}: an image URL is required`;
  return null;
}

// Channels that render link previews natively get the link appended to the text.
function composeText(channel, text, link) {
  const t = (text || '').trim();
  if (!link) return t;
  if (channel === 'facebook' || channel === 'linkedin') return t; // link sent as a structured field
  return t ? `${t}\n${link}` : link;
}

export async function publish(env, channel, content) {
  const err = validateContent(channel, content);
  if (err) throw new Error(err);
  const missing = CHANNELS[channel].needs.filter((k) => !env[k]);
  if (missing.length) throw new Error(`${CHANNELS[channel].label} is not configured (missing ${missing.join(', ')})`);
  return PUBLISHERS[channel](env, content, composeText(channel, content.text, content.link));
}

// Publishes to many channels in parallel; one failing channel never blocks the others.
export async function publishMany(env, channels, content) {
  const results = await Promise.all(channels.map(async (ch) => {
    try { return { channel: ch, ok: true, ...(await publish(env, ch, content)) }; }
    catch (e) { return { channel: ch, ok: false, error: e.message }; }
  }));
  return results;
}

const PUBLISHERS = {
  async telegram(env, { imageUrl }, text) {
    const base = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;
    const hdr = { 'Content-Type': 'application/json' };
    const data = imageUrl
      ? await fetchJson(`${base}/sendPhoto`, { method: 'POST', headers: hdr, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, photo: imageUrl, caption: text.slice(0, 1024) }) }, 'Telegram')
      : await fetchJson(`${base}/sendMessage`, { method: 'POST', headers: hdr, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text }) }, 'Telegram');
    return { id: String(data.result?.message_id || '') };
  },

  async discord(env, { imageUrl }, text) {
    const u = new URL(env.DISCORD_WEBHOOK_URL);
    if (!/(^|\.)discord(app)?\.com$/.test(u.hostname)) throw new Error('DISCORD_WEBHOOK_URL must be a discord.com webhook');
    u.searchParams.set('wait', 'true');
    const body = { content: text, allowed_mentions: { parse: [] } }; // never ping @everyone from automation
    if (imageUrl) body.embeds = [{ image: { url: imageUrl } }];
    const data = await fetchJson(u.toString(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, 'Discord');
    return { id: String(data.id || '') };
  },

  async mastodon(env, _c, text) {
    const inst = new URL(env.MASTODON_INSTANCE);
    if (inst.protocol !== 'https:') throw new Error('MASTODON_INSTANCE must be https');
    const data = await fetchJson(`${inst.origin}/api/v1/statuses`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.MASTODON_TOKEN}`, 'Content-Type': 'application/json', 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify({ status: text, visibility: 'public' }),
    }, 'Mastodon');
    return { id: String(data.id || ''), url: data.url };
  },

  async bluesky(env, { link }, text) {
    const session = await fetchJson('https://bsky.social/xrpc/com.atproto.server.createSession', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: env.BLUESKY_HANDLE, password: env.BLUESKY_APP_PASSWORD }),
    }, 'Bluesky login');
    const record = { $type: 'app.bsky.feed.post', text, createdAt: new Date().toISOString(), langs: ['en'] };
    if (link && text.endsWith(link)) { // make the appended URL a clickable facet (byte offsets, not char offsets)
      const start = te.encode(text.slice(0, text.length - link.length)).length;
      record.facets = [{ index: { byteStart: start, byteEnd: start + te.encode(link).length }, features: [{ $type: 'app.bsky.richtext.facet#link', uri: link }] }];
    }
    const data = await fetchJson('https://bsky.social/xrpc/com.atproto.repo.createRecord', {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.accessJwt}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ repo: session.did, collection: 'app.bsky.feed.post', record }),
    }, 'Bluesky post');
    return { id: data.uri };
  },

  async facebook(env, { imageUrl, link }, text) {
    const p = new URLSearchParams({ access_token: env.FB_PAGE_TOKEN });
    let endpoint = 'feed';
    if (imageUrl) { endpoint = 'photos'; p.set('url', imageUrl); p.set('caption', link ? `${text}\n${link}` : text); }
    else { p.set('message', text); if (link) p.set('link', link); }
    const data = await fetchJson(`${GRAPH}/${encodeURIComponent(env.FB_PAGE_ID)}/${endpoint}`, { method: 'POST', body: p }, 'Facebook');
    return { id: String(data.post_id || data.id || '') };
  },

  async instagram(env, { imageUrl }, text) {
    const create = await fetchJson(`${GRAPH}/${encodeURIComponent(env.IG_USER_ID)}/media`, {
      method: 'POST', body: new URLSearchParams({ image_url: imageUrl, caption: text, access_token: env.FB_PAGE_TOKEN }),
    }, 'Instagram media');
    const pub = await fetchJson(`${GRAPH}/${encodeURIComponent(env.IG_USER_ID)}/media_publish`, {
      method: 'POST', body: new URLSearchParams({ creation_id: create.id, access_token: env.FB_PAGE_TOKEN }),
    }, 'Instagram publish');
    return { id: String(pub.id || '') };
  },

  // OAuth 1.0a (static keys) so no token refresh is needed. Check your X API access tier allows posting.
  async x(env, _c, text) {
    const url = 'https://api.twitter.com/2/tweets';
    const auth = await oauth1Header('POST', url, env);
    const data = await fetchJson(url, { method: 'POST', headers: { Authorization: auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) }, 'X');
    return { id: String(data.data?.id || '') };
  },

  async linkedin(env, { link }, text) {
    const share = { shareCommentary: { text }, shareMediaCategory: link ? 'ARTICLE' : 'NONE' };
    if (link) share.media = [{ status: 'READY', originalUrl: link }];
    const data = await fetchJson('https://api.linkedin.com/v2/ugcPosts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.LINKEDIN_TOKEN}`, 'Content-Type': 'application/json', 'X-Restli-Protocol-Version': '2.0.0' },
      body: JSON.stringify({
        author: env.LINKEDIN_AUTHOR_URN, lifecycleState: 'PUBLISHED',
        specificContent: { 'com.linkedin.ugc.ShareContent': share },
        visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
      }),
    }, 'LinkedIn');
    return { id: oneLine(data.id) };
  },
};

// ---- OAuth 1.0a HMAC-SHA1 signing (JSON body is not part of the signature base string) ----
const rfc3986 = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
export async function oauth1Header(method, url, env, fixed = {}) {
  const params = {
    oauth_consumer_key: env.X_API_KEY,
    oauth_nonce: b64url(crypto.getRandomValues(new Uint8Array(16))),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: String(Math.floor(Date.now() / 1000)),
    oauth_token: env.X_ACCESS_TOKEN,
    oauth_version: '1.0',
    ...fixed,
  };
  const paramStr = Object.keys(params).sort().map((k) => `${rfc3986(k)}=${rfc3986(params[k])}`).join('&');
  const base = [method.toUpperCase(), rfc3986(url), rfc3986(paramStr)].join('&');
  const signingKey = `${rfc3986(env.X_API_SECRET)}&${rfc3986(env.X_ACCESS_SECRET)}`;
  const sig = btoa(String.fromCharCode(...(await hmac(signingKey, base, 'SHA-1'))));
  params.oauth_signature = sig;
  return 'OAuth ' + Object.keys(params).sort().map((k) => `${rfc3986(k)}="${rfc3986(params[k])}"`).join(', ');
}
