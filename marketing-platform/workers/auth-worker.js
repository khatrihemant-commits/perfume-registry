// Authentication, role checks and rate limiting.
// Auth uses Bearer JWTs in the Authorization header (not cookies), so classic CSRF does not apply:
// a third-party page cannot make the browser attach the token.
import {
  HttpError, dbFirst, dbRun, fakeVerify, hashPassword, hmacB64, now, signJwt, str, timingSafeEqual, verifyJwt, verifyPassword,
} from './lib.js';

export const ROLE_RANK = { viewer: 1, manager: 2, admin: 3 };
const TOKEN_TTL = 8 * 3600;

// ---- rate limiting (KV, fixed window). KV is eventually consistent, so treat this as a
// brake against brute force/abuse, not an exact quota. Add a Cloudflare WAF rate-limit rule for hard limits.
export async function rateLimit(env, bucket, limit, windowSec) {
  const slot = Math.floor(Date.now() / 1000 / windowSec);
  const key = `rl:${bucket}:${slot}`;
  const cur = parseInt((await env.KV.get(key)) || '0', 10);
  if (cur >= limit) throw new HttpError(429, 'Too many requests. Please slow down and try again shortly.');
  await env.KV.put(key, String(cur + 1), { expirationTtl: Math.max(60, windowSec * 2) });
}

const pv = (env, user) => hmacB64(env.JWT_SECRET, `pv|${user.pass_hash}`).then((s) => s.slice(0, 16));

export async function authenticate(request, env) {
  const h = request.headers.get('Authorization') || '';
  const m = h.match(/^Bearer\s+(.+)$/i);
  if (!m) throw new HttpError(401, 'Authentication required');
  const payload = await verifyJwt(m[1], env.JWT_SECRET);
  if (!payload) throw new HttpError(401, 'Session expired. Please sign in again.');
  // Re-read the user each request so deleted users / role changes / password changes take effect immediately.
  const user = await dbFirst(env, 'SELECT id,username,role,pass_hash FROM users WHERE id=?', payload.sub);
  if (!user || !timingSafeEqual(await pv(env, user), payload.pv || '')) throw new HttpError(401, 'Session expired. Please sign in again.');
  return { id: user.id, username: user.username, role: user.role };
}

export function requireRole(user, min) {
  if (ROLE_RANK[user.role] < ROLE_RANK[min]) throw new HttpError(403, `This action requires the ${min} role`);
}

export function validatePassword(pw) {
  if (typeof pw !== 'string' || pw.length < 12) throw new HttpError(400, 'Password must be at least 12 characters');
  if (pw.length > 200) throw new HttpError(400, 'Password is too long');
  return pw;
}
export function validateUsername(u) {
  const name = str(u, 40, 'username');
  if (!/^[A-Za-z0-9._@-]{3,40}$/.test(name)) throw new HttpError(400, 'Username: 3-40 chars, letters, numbers and . _ @ - only');
  return name;
}

async function issueToken(env, user) {
  return signJwt({ sub: user.id, usr: user.username, pv: await pv(env, user) }, env.JWT_SECRET, TOKEN_TTL);
}

export async function login(env, ip, body) {
  await rateLimit(env, `login:ip:${ip}`, 10, 900);
  const username = str(body.username ?? '', 40, 'username');
  const password = str(body.password ?? '', 200, 'password');
  await rateLimit(env, `login:user:${username.toLowerCase()}`, 30, 900);
  const user = await dbFirst(env, 'SELECT * FROM users WHERE username=?', username);
  const ok = user ? await verifyPassword(password, user.pass_hash) : (await fakeVerify(password), false);
  if (!ok) throw new HttpError(401, 'Invalid username or password');
  return { token: await issueToken(env, user), expires_in: TOKEN_TTL, user: { id: user.id, username: user.username, role: user.role } };
}

// First-run bootstrap: only works while the users table is empty AND the caller knows SETUP_TOKEN.
export async function setup(env, ip, body) {
  await rateLimit(env, `setup:${ip}`, 5, 3600);
  if (!env.SETUP_TOKEN || env.SETUP_TOKEN.length < 16) throw new HttpError(503, 'Set a SETUP_TOKEN secret (16+ chars) to enable first-run setup');
  const existing = await dbFirst(env, 'SELECT COUNT(*) n FROM users');
  if (existing.n > 0) throw new HttpError(409, 'Setup already completed');
  if (!timingSafeEqual(String(body.setup_token || ''), env.SETUP_TOKEN)) throw new HttpError(403, 'Invalid setup token');
  const username = validateUsername(body.username);
  const hash = await hashPassword(validatePassword(body.password));
  const r = await dbRun(env, "INSERT INTO users (username,pass_hash,role,created_at) SELECT ?,?,'admin',? WHERE NOT EXISTS (SELECT 1 FROM users)", username, hash, now());
  if ((r.meta?.changes || 0) !== 1) throw new HttpError(409, 'Setup already completed');
  return { ok: true, message: 'Admin created. You can now sign in. Remove the SETUP_TOKEN secret.' };
}

export async function changeOwnPassword(env, user, body) {
  const row = await dbFirst(env, 'SELECT pass_hash FROM users WHERE id=?', user.id);
  if (!(await verifyPassword(String(body.current || ''), row.pass_hash))) throw new HttpError(403, 'Current password is incorrect');
  const hash = await hashPassword(validatePassword(body.next));
  await dbRun(env, 'UPDATE users SET pass_hash=? WHERE id=?', hash, user.id);
  const updated = { id: user.id, username: user.username, pass_hash: hash };
  return { token: await issueToken(env, updated) }; // all older sessions are now invalid
}

export async function createUser(env, body) {
  const username = validateUsername(body.username);
  const role = ['admin', 'manager', 'viewer'].includes(body.role) ? body.role : 'viewer';
  const hash = await hashPassword(validatePassword(body.password));
  try {
    await dbRun(env, 'INSERT INTO users (username,pass_hash,role,created_at) VALUES (?,?,?,?)', username, hash, role, now());
  } catch { throw new HttpError(409, 'That username already exists'); }
  return { username, role };
}

