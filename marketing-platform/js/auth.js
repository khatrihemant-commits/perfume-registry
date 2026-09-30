// Session handling. The JWT lives in sessionStorage (cleared when the tab closes) and is sent as a
// Bearer header; it is never put in a cookie or URL.
import { CONFIG } from './config.js';

const K = 'mp_token', U = 'mp_user';
export const Auth = {
  get token() { return sessionStorage.getItem(K); },
  get user() { try { return JSON.parse(sessionStorage.getItem(U)); } catch { return null; } },
  set(token, user) { sessionStorage.setItem(K, token); if (user) sessionStorage.setItem(U, JSON.stringify(user)); },
  clear() { sessionStorage.removeItem(K); sessionStorage.removeItem(U); },
  can(min) { const r = { viewer: 1, manager: 2, admin: 3 }; return (r[this.user?.role] || 0) >= r[min]; },
  logout() { this.clear(); location.href = 'login.html'; },
};

async function post(path, body) {
  const res = await fetch(CONFIG.API_BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
export async function login(username, password) {
  const d = await post('/api/auth/login', { username, password });
  Auth.set(d.token, d.user);
  return d.user;
}
export const firstRunSetup = (setup_token, username, password) => post('/api/setup', { setup_token, username, password });
