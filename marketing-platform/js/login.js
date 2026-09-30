import { login, firstRunSetup, Auth } from './auth.js';
import { isConfigured } from './config.js';
import { $, setBusy } from './utils.js';
import { initTheme } from './app.js';

initTheme();
if (!isConfigured()) $('#cfgwarn').classList.remove('hidden');
if (Auth.token) location.replace('dashboard.html');

const show = (which) => { $('#loginForm').classList.toggle('hidden', which !== 'login'); $('#setupForm').classList.toggle('hidden', which !== 'setup'); };
$('#showSetup').onclick = (e) => { e.preventDefault(); show('setup'); };
$('#showLogin').onclick = (e) => { e.preventDefault(); show('login'); };

function fail(id, msg) { const b = $(id); b.textContent = msg; b.classList.remove('hidden'); }

$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault(); $('#err').classList.add('hidden');
  setBusy($('#go'), true, 'Signing in…');
  try {
    await login($('#u').value.trim(), $('#p').value);
    const next = new URLSearchParams(location.search).get('next');
    location.href = /^[a-z-]+\.html$/.test(next || '') ? next : 'dashboard.html'; // same-folder pages only (no open redirect)
  } catch (err) { fail('#err', err.message); setBusy($('#go'), false); }
});

$('#setupForm').addEventListener('submit', async (e) => {
  e.preventDefault(); $('#serr').classList.add('hidden');
  setBusy($('#sgo'), true, 'Creating…');
  try {
    await firstRunSetup($('#st').value, $('#su').value.trim(), $('#sp').value);
    await login($('#su').value.trim(), $('#sp').value);
    location.href = 'dashboard.html';
  } catch (err) { fail('#serr', err.message); setBusy($('#sgo'), false); }
});
