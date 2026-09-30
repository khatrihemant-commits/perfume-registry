// Shared helpers for all Worker modules: responses, crypto, validation, DB shortcuts.

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
};

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...headers },
  });

export const now = () => new Date().toISOString();

// ---------- encoding ----------
const te = new TextEncoder();
export const b64url = (buf) => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export const b64urlToBytes = (str) => {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

export function timingSafeEqual(a, b) {
  a = String(a); b = String(b);
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

// ---------- HMAC (used for JWT, unsubscribe + tracking tokens, OAuth1 signing) ----------
export async function hmac(secret, data, hash = 'SHA-256') {
  const key = await crypto.subtle.importKey('raw', te.encode(secret), { name: 'HMAC', hash }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, te.encode(data)));
}
export const hmacB64 = async (secret, data) => b64url(await hmac(secret, data));

// ---------- password hashing (PBKDF2; Workers caps iterations at 100k) ----------
const PBKDF2_ITER = 100000;
async function pbkdf2(password, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', te.encode(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256));
}
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, PBKDF2_ITER);
  return `pbkdf2$${PBKDF2_ITER}$${b64url(salt)}$${b64url(hash)}`;
}
export async function verifyPassword(password, stored) {
  const [scheme, iter, salt, hash] = String(stored).split('$');
  if (scheme !== 'pbkdf2') return false;
  const calc = await pbkdf2(password, b64urlToBytes(salt), parseInt(iter, 10));
  return timingSafeEqual(b64url(calc), hash);
}
// Burns the same CPU as a real check so unknown usernames aren't distinguishable by timing.
export async function fakeVerify(password) {
  await pbkdf2(password, new Uint8Array(16), PBKDF2_ITER);
}

// ---------- JWT (HS256) ----------
export async function signJwt(payload, secret, ttlSeconds) {
  const iat = Math.floor(Date.now() / 1000);
  const body = { ...payload, iat, exp: iat + ttlSeconds };
  const head = b64url(te.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const data = `${head}.${b64url(te.encode(JSON.stringify(body)))}`;
  return `${data}.${await hmacB64(secret, data)}`;
}
export async function verifyJwt(token, secret) {
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  const expected = await hmacB64(secret, `${parts[0]}.${parts[1]}`);
  if (!timingSafeEqual(expected, parts[2])) return null;
  try {
    const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
    if (header.alg !== 'HS256') return null;
    const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch { return null; }
}

// ---------- validation ----------
export const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;
export const isEmail = (s) => typeof s === 'string' && s.length <= 254 && EMAIL_RE.test(s);
export const str = (v, max, name = 'field') => {
  if (typeof v !== 'string') throw new HttpError(400, `${name} must be a string`);
  const t = v.trim();
  if (t.length > max) throw new HttpError(400, `${name} is too long (max ${max})`);
  return t;
};
export const oneLine = (v) => String(v || '').replace(/[\r\n]+/g, ' ').trim();
export const clampInt = (v, min, max, dflt) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
};
export const escapeHtml = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Defense-in-depth for staff-authored email HTML (email clients strip scripts anyway).
export function sanitizeHtml(html) {
  return String(html)
    .replace(/<\s*(script|iframe|object|embed|form)\b[\s\S]*?<\/\s*\1\s*>/gi, '') // paired blocks incl. their content
    .replace(/<\s*\/?\s*(script|iframe|object|embed|form|link|meta|base)\b[^>]*>/gi, '') // any leftover/unpaired tags
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(javascript|data|vbscript):[^"']*\2/gi, '$1=$2#$2')
    .replace(/(href|src)\s*=\s*(javascript|data|vbscript):[^\s>]*/gi, '$1="#"');
}
export const htmlToText = (html) =>
  String(html).replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<br\s*\/?>|<\/p>|<\/div>|<\/h\d>|<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n').trim();

// ---------- DB shortcuts ----------
export const dbAll = async (env, sql, ...args) => (await env.DB.prepare(sql).bind(...args).all()).results || [];
export const dbFirst = (env, sql, ...args) => env.DB.prepare(sql).bind(...args).first();
export const dbRun = (env, sql, ...args) => env.DB.prepare(sql).bind(...args).run();
export const logActivity = (env, username, action, detail = '') =>
  dbRun(env, 'INSERT INTO activity_log (username, action, detail, created_at) VALUES (?,?,?,?)',
    username, action, String(detail).slice(0, 500), now()).catch(() => {});

// fetch with timeout + uniform error text. Error messages never include request bodies or auth headers.
export async function fetchJson(url, opts = {}, label = 'request') {
  const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(opts.timeout || 15000) });
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = { raw: text.slice(0, 300) }; }
  if (!res.ok) {
    const detail = data?.error?.message || data?.error_description || data?.detail || data?.message ||
      data?.errors?.[0]?.message || (typeof data?.error === 'string' ? data.error : '') || data?.raw || '';
    throw new Error(`${label} failed (${res.status})${detail ? ': ' + String(detail).slice(0, 200) : ''}`);
  }
  return data;
}
