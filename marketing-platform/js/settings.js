import { mountShell, guard } from './app.js';
import { get, post, del } from './api.js';
import { Auth } from './auth.js';
import { $, esc, fmtDate, toast, confirmDialog, setBusy, skeleton } from './utils.js';

const me = await mountShell({ active: 'settings', title: 'Settings' });
if (!Auth.can('admin')) { $('#content').innerHTML = '<div class="alert err">Admins only.</div>'; }
else {
  const row = (label, ok, extra = '') => `<div class="row" style="justify-content:space-between;padding:6px 0"><span>${esc(label)}${extra ? `<div class="small muted">${esc(extra)}</div>` : ''}</div><span class="badge ${ok ? 'ok' : 'warn'}">${ok ? 'ready' : 'needs setup'}</span></div>`;

  async function loadStatus() {
    $('#emailStatus').innerHTML = skeleton(3);
    await guard($('#emailStatus'), async () => {
      const s = await get('/api/settings/status');
      $('#emailStatus').innerHTML = row(`Sending via ${s.email.provider || 'no provider'}`, s.email.configured, s.email.error || `From ${s.email.from}`);
      $('#otherStatus').innerHTML = row(`OpenAI (${s.ai.model})`, s.ai.configured) + row('SerpAPI (Google Trends)', s.trends.serpapi) + row('Reddit (no key needed)', true) + row('WhatsApp Cloud API', s.whatsapp.configured, s.whatsapp.missing.join(', ')) +
        `<div class="small muted" style="margin-top:8px">Allowed origins: ${s.allowed_origins.map(esc).join(', ') || 'none — set ALLOWED_ORIGINS'}</div>`;
      $('#chStatus').innerHTML = `<table><thead><tr><th>Channel</th><th>Status</th><th>Missing secrets</th></tr></thead><tbody>${Object.values(s.channels).map((c) =>
        `<tr><td>${esc(c.label)}</td><td><span class="badge ${c.configured ? 'ok' : ''}">${c.configured ? 'connected' : 'not set up'}</span></td><td class="small muted">${c.missing.map(esc).join(', ')}</td></tr>`).join('')}</tbody></table>`;
      $('#setupWarn').classList.toggle('hidden', !s.setup_token_still_set);
    });
  }
  async function loadUsers() {
    await guard($('#users'), async () => {
      const { users } = await get('/api/users');
      $('#users').innerHTML = `<table><tbody>${users.map((u) => `<tr><td>${esc(u.username)}</td><td><span class="badge info">${esc(u.role)}</span></td><td class="muted small">${esc(fmtDate(u.created_at))}</td>
        <td>${u.id === me.id ? '' : `<button class="btn sm danger" data-del="${u.id}" data-name="${esc(u.username)}">Remove</button>`}</td></tr>`).join('')}</tbody></table>`;
    });
  }
  $('#users').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-del]'); if (!b) return;
    if (!(await confirmDialog({ title: 'Remove user', message: `Remove ${b.dataset.name}? Their session ends immediately.`, confirmText: 'Remove', danger: true }))) return;
    try { await del(`/api/users/${b.dataset.del}`); toast('User removed', 'success'); loadUsers(); } catch (err) { toast(err.message, 'error'); }
  });
  $('#addUser').onclick = async (e) => {
    setBusy(e.target, true);
    try { await post('/api/users', { username: $('#nu').value.trim(), password: $('#np').value, role: $('#nr').value }); $('#nu').value = $('#np').value = ''; toast('User added', 'success'); loadUsers(); }
    catch (err) { toast(err.message, 'error'); } finally { setBusy(e.target, false); }
  };
  $('#chg').onclick = async (e) => {
    setBusy(e.target, true);
    try { const r = await post('/api/auth/password', { current: $('#cp').value, next: $('#cn').value }); Auth.set(r.token, Auth.user); $('#cp').value = $('#cn').value = ''; toast('Password changed', 'success'); }
    catch (err) { toast(err.message, 'error'); } finally { setBusy(e.target, false); }
  };
  loadStatus(); loadUsers();
}
