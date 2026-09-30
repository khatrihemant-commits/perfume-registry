// App shell: auth gate, sidebar, top bar, theme, keyboard shortcuts. Each page calls mountShell().
import { Auth } from './auth.js';
import { get } from './api.js';
import { $, $$, el, esc, modal, toast } from './utils.js';
import { isConfigured } from './config.js';

const NAV = [
  { id: 'dashboard', href: 'dashboard.html', icon: '📊', label: 'Dashboard', key: 'd' },
  { id: 'trends', href: 'trend-research.html', icon: '🔥', label: 'Trend Research', key: 't' },
  { id: 'video', href: 'video-creator.html', icon: '🎬', label: 'Video Creator', key: 'v' },
  { id: 'social', href: 'social-media.html', icon: '📣', label: 'Social Media', key: 's' },
  { id: 'whatsapp', href: 'whatsapp-marketing.html', icon: '💬', label: 'WhatsApp', key: 'w' },
  { id: 'email', href: 'email-marketing.html', icon: '✉️', label: 'Email Marketing', key: 'e' },
  { id: 'scheduler', href: 'scheduler.html', icon: '🗓️', label: 'Scheduler', key: 'c' },
  { id: 'settings', href: 'settings.html', icon: '⚙️', label: 'Settings', key: 'x', role: 'admin' },
];

export function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('mp_theme', t); } catch { /* private mode */ }
}
export function initTheme() {
  let t = null; try { t = localStorage.getItem('mp_theme'); } catch { /* ignore */ }
  applyTheme(t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
}
initTheme();

export async function mountShell({ active, title, crumbs = [] }) {
  if (!isConfigured()) { document.body.innerHTML = '<div class="auth-wrap"><div class="card auth-card"><h2>API not configured</h2><p>Edit <code>js/config.js</code> and set <code>API_BASE</code> to your deployed Worker URL.</p></div></div>'; throw new Error('not configured'); }
  if (!Auth.token) { location.href = 'login.html'; throw new Error('no session'); }
  let me;
  try { me = (await get('/api/auth/me')).user; Auth.set(Auth.token, me); }
  catch (e) { if (e.status === 401) throw e; toast(e.message, 'error'); me = Auth.user || { username: '?', role: 'viewer' }; }
  document.title = `${title} · Rang Outlet Marketing`;

  const content = $('#content');
  const layout = el(`<div class="layout">
    <aside class="sidebar" id="sidebar"><div class="brand"><span class="logo">🚀</span>Marketing Hub</div>
      <nav class="nav" aria-label="Main">${NAV.filter((n) => !n.role || Auth.can(n.role)).map((n) =>
        `<a href="${n.href}" class="${n.id === active ? 'active' : ''}" ${n.id === active ? 'aria-current="page"' : ''}><span class="ico">${n.icon}</span>${esc(n.label)}</a>`).join('')}</nav>
      <div class="foot"><div>${esc(me.username)} · <span class="badge info">${esc(me.role)}</span></div><a href="#" id="logout" style="color:#94a3b8">Sign out</a></div>
    </aside>
    <div class="main"><header class="topbar">
      <button class="btn sm burger" id="burger" aria-label="Menu">☰</button>
      <div class="crumbs">${['Home', ...crumbs, title].map(esc).join(' › ')}</div>
      <button class="btn sm right" id="kbd" title="Keyboard shortcuts (?)">⌨️</button>
      <button class="btn sm" id="theme" aria-label="Toggle dark mode">🌓</button>
    </header></div></div>`);
  $('.main', layout).appendChild(content);
  document.body.prepend(layout);
  document.body.classList.add('ready');

  $('#theme').onclick = () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  $('#burger').onclick = () => $('#sidebar').classList.toggle('open');
  $('#logout').onclick = (e) => { e.preventDefault(); Auth.logout(); };
  $('#kbd').onclick = showShortcuts;

  // "g" then a letter jumps to a page; "?" shows help. Ignored while typing in fields.
  let gMode = false, gTimer;
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable) return;
    if (e.key === '?') { showShortcuts(); return; }
    if (gMode) { const n = NAV.find((x) => x.key === e.key && (!x.role || Auth.can(x.role))); gMode = false; if (n) location.href = n.href; return; }
    if (e.key === 'g') { gMode = true; clearTimeout(gTimer); gTimer = setTimeout(() => (gMode = false), 1200); }
  });
  return me;
}

function showShortcuts() {
  modal({
    title: 'Keyboard shortcuts',
    body: `<table>${NAV.filter((n) => !n.role || Auth.can(n.role)).map((n) => `<tr><td><kbd>g</kbd> <kbd>${n.key}</kbd></td><td>${esc(n.label)}</td></tr>`).join('')}<tr><td><kbd>?</kbd></td><td>This help</td></tr><tr><td><kbd>Esc</kbd></td><td>Close dialogs</td></tr></table>`,
    actions: [{ label: 'Close', value: true, cls: 'primary' }],
  });
}

// Helper for pages: run an async loader with a friendly error box
export async function guard(container, fn) {
  try { return await fn(); }
  catch (e) { if (e.status === 401) return; container.innerHTML = `<div class="alert err">${esc(e.message)}</div>`; }
}
export { $$ };
