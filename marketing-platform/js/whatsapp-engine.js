import { mountShell, guard } from './app.js';
import { get, post, del } from './api.js';
import { Auth } from './auth.js';
import { CONFIG } from './config.js';
import { $, $$, esc, fmtDateTime, fmtNum, localToISO, isoToLocalInput, parseCSV, setBusy, toast, empty, skeleton, statusBadge, confirmDialog, debounce, timeAgo } from './utils.js';

await mountShell({ active: 'whatsapp', title: 'WhatsApp' });
const canWrite = Auth.can('manager');
let templates = [], draftId = null, activeContact = null;

$$('.tab').forEach((t) => t.addEventListener('click', () => {
  $$('.tab').forEach((x) => x.classList.toggle('active', x === t));
  ['campaigns', 'inbox', 'contacts', 'setup'].forEach((n) => $('#t-' + n).classList.toggle('hidden', n !== t.dataset.tab));
  ({ campaigns: loadCampaigns, inbox: loadConvs, contacts: loadContacts, setup: loadSetup })[t.dataset.tab]();
}));
const tabTo = (n) => $(`.tab[data-tab="${n}"]`).click();
const waBadge = (s) => `<span class="badge ${{ opted_in: 'ok', opted_out: 'err', inbound_only: '' }[s] || ''}">${esc(s.replace('_', ' '))}</span>`;

// ---------- campaigns ----------
async function loadCampaigns() {
  $('#campList').innerHTML = skeleton(4);
  await guard($('#campList'), async () => {
    const [{ campaigns }, st] = await Promise.all([get('/api/whatsapp/campaigns'), get('/api/whatsapp/status')]);
    $('#cfg').classList.toggle('hidden', st.configured); $('#cfg').textContent = st.configured ? '' : `WhatsApp is not fully configured. Missing secrets: ${st.missing.join(', ')}. See the Setup tab.`;
    $('#campList').innerHTML = campaigns.length ? `<div class="table-wrap"><table><tbody>${campaigns.map((c) => `<tr><td><strong>${esc(c.name)}</strong><div class="small muted">${esc(c.template_name)} · ${esc(c.language)}${c.tag_filter ? ` · tag: ${esc(c.tag_filter)}` : ''}</div>${c.last_error ? `<div class="small" style="color:var(--error)">${esc(c.last_error)}</div>` : ''}</td>
      <td>${statusBadge(c.status)}<div class="small muted">${fmtNum(c.sent_count)}${c.total ? ` / ${fmtNum(c.total)}` : ''}${c.failed_count ? ` · ${c.failed_count} failed` : ''}</div></td>
      <td class="row">${c.status === 'draft' && canWrite ? `<button class="btn sm primary" data-send="${c.id}" data-tag="${esc(c.tag_filter)}" data-name="${esc(c.name)}">Send…</button>` : ''}${canWrite && !['scheduled', 'sending'].includes(c.status) ? `<button class="btn sm danger" data-del="${c.id}">Delete</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`
      : empty('💬', 'No campaigns yet', 'Create one on the right.');
  });
}
async function loadTemplates() {
  try {
    templates = (await get('/api/whatsapp/templates')).templates.filter((t) => t.status === 'APPROVED' && t.supported);
    $('#ctpl').innerHTML = '<option value="">Choose a template…</option>' + templates.map((t, i) => `<option value="${i}">${esc(t.name)} (${esc(t.language)}) · ${esc(t.category || '')}</option>`).join('');
    if (!templates.length) $('#tplBody').textContent = 'No approved, supported templates found on your account.';
  } catch (e) { $('#ctpl').innerHTML = '<option value="">Unavailable</option>'; $('#tplBody').textContent = e.message; }
  try {
    const { contacts } = await get('/api/whatsapp/contacts?status=opted_in&limit=200');
    $('#testContact').innerHTML = '<option value="">Test to…</option>' + contacts.map((c) => `<option value="${c.id}">${esc(c.name || c.phone)}</option>`).join('');
  } catch { /* viewer may lack data; ignore */ }
}
function renderParams() {
  const t = templates[+$('#ctpl').value]; draftId = null;
  if (!t) { $('#params').innerHTML = ''; $('#tplBody').textContent = ''; $('#wapreview').classList.add('hidden'); return; }
  $('#tplBody').textContent = t.body;
  $('#params').innerHTML = Array.from({ length: t.params }, (_, i) => `<div><label for="p${i}">Value for {{${i + 1}}}</label><input class="input param" id="p${i}" maxlength="500" value="${i === 0 ? '{{first_name}}' : ''}" placeholder="Text, or {{first_name}}"></div>`).join('');
  $$('.param').forEach((p) => p.addEventListener('input', () => { draftId = null; preview(t); })); preview(t);
}
function preview(t) {
  const vals = $$('.param').map((p) => p.value.replace(/\{\{\s*(first_name|name)\s*\}\}/g, 'Alex'));
  $('#wapreview').classList.remove('hidden'); $('#wapreview').textContent = 'Preview: ' + t.body.replace(/\{\{(\d+)\}\}/g, (_, n) => vals[n - 1] || `{{${n}}}`);
}
$('#ctpl').onchange = renderParams;
['cname', 'ctag'].forEach((id) => $('#' + id).addEventListener('input', () => (draftId = null)));
$('#cwhen').onchange = () => { const l = $('#cwhen').value === 'later'; $('#cat').classList.toggle('hidden', !l); if (l && !$('#cat').value) $('#cat').value = isoToLocalInput(new Date(Date.now() + 3600e3)); };

async function ensureDraft() {
  const t = templates[+$('#ctpl').value], name = $('#cname').value.trim();
  if (!t || !name) throw new Error('Name and template are required');
  const params = $$('.param').map((p) => p.value.trim());
  if (params.some((p) => !p)) throw new Error('Fill in every template value');
  if (!draftId) draftId = (await post('/api/whatsapp/campaigns', { name, template_name: t.name, language: t.language, params, tag_filter: $('#ctag').value.trim() })).id;
  return draftId;
}
$('#sendTest').onclick = async (e) => {
  if (!$('#testContact').value) return toast('Choose an opted-in contact to test on (add your own number first)', 'error');
  setBusy(e.target, true, 'Sending…');
  try { const id = await ensureDraft(); await post(`/api/whatsapp/campaigns/${id}/test`, { contact_id: +$('#testContact').value }); toast('Test sent', 'success'); }
  catch (err) { toast(err.message, 'error', 8000); } finally { setBusy(e.target, false); }
};
async function sendFlow(id, tag, name, whenISO) {
  const { recipients } = await get(`/api/whatsapp/campaigns/preview-count?tag=${encodeURIComponent(tag || '')}`);
  if (!recipients) return toast('No opted-in contacts match.', 'error');
  if (!(await confirmDialog({ title: 'Send WhatsApp campaign?', message: `"${name}" will be sent to ${fmtNum(recipients)} opted-in contact${recipients === 1 ? '' : 's'}${tag ? ` tagged "${tag}"` : ''}${whenISO ? ` at ${fmtDateTime(whenISO)}` : ' right now'}. Messages are billed per conversation by Meta. This cannot be undone.`, confirmText: `Send to ${fmtNum(recipients)}` }))) return;
  try { await post(`/api/whatsapp/campaigns/${id}/send`, { confirm_recipients: recipients, run_at: whenISO }); toast('Queued. Messages go out in batches every minute.', 'success'); draftId = null; loadCampaigns(); }
  catch (err) { toast(err.message, 'error', 9000); }
}
$('#create').onclick = async (e) => {
  setBusy(e.target, true);
  try { const later = $('#cwhen').value === 'later', when = later ? localToISO($('#cat').value) : null; if (later && !when) throw new Error('Pick a date and time'); const id = await ensureDraft(); await sendFlow(id, $('#ctag').value.trim().toLowerCase(), $('#cname').value.trim(), when); }
  catch (err) { toast(err.message, 'error', 8000); } finally { setBusy(e.target, false); }
};
$('#campList').addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  try {
    if (b.dataset.send) sendFlow(+b.dataset.send, b.dataset.tag, b.dataset.name, null);
    else if (b.dataset.del && (await confirmDialog({ title: 'Delete campaign', message: 'Delete this campaign?', confirmText: 'Delete', danger: true }))) { await del(`/api/whatsapp/campaigns/${b.dataset.del}`); loadCampaigns(); }
  } catch (err) { toast(err.message, 'error'); }
});
if (!canWrite) $$('#t-campaigns .card.stack button, #t-campaigns .card.stack input, #t-campaigns .card.stack select, #t-contacts #cimport').forEach((x) => (x.disabled = true));

// ---------- inbox ----------
async function loadConvs() {
  $('#convs').innerHTML = skeleton(4);
  await guard($('#convs'), async () => {
    const { conversations } = await get('/api/whatsapp/conversations');
    $('#convs').innerHTML = conversations.length ? conversations.map((c) => `<div class="day" style="display:block;width:100%;margin-bottom:6px;min-height:0" data-c="${c.id}" role="button" tabindex="0">
      <strong>${esc(c.name || '+' + c.phone)}</strong> ${c.window_open ? '<span class="badge ok">window open</span>' : ''} ${c.status === 'opted_out' ? '<span class="badge err">opted out</span>' : ''}
      <div class="small muted">${esc((c.last_body || '').slice(0, 70))}</div><div class="small muted">${esc(timeAgo(c.last_at))}</div></div>`).join('')
      : empty('💬', 'No conversations', 'Customer messages appear here once the webhook is connected.');
  });
}
async function openThread(id) {
  activeContact = id;
  await guard($('#thread'), async () => {
    const { contact, messages } = await get(`/api/whatsapp/messages?contact=${id}`);
    $('#thread').innerHTML = `<h3>${esc(contact.name || '+' + contact.phone)} ${waBadge(contact.status)}</h3><div style="max-height:380px;overflow:auto">${messages.map((m) =>
      `<div style="display:flex;justify-content:${m.direction === 'out' ? 'flex-end' : 'flex-start'};margin:6px 0"><div style="max-width:80%;padding:8px 12px;border-radius:12px;background:${m.direction === 'out' ? 'rgba(99,102,241,.18)' : 'var(--surface-solid)'};border:1px solid var(--border)">
      <div style="white-space:pre-wrap">${esc(m.body)}</div><div class="small muted">${esc(fmtDateTime(m.created_at))}${m.direction === 'out' ? ' · ' + esc(m.status) : ''}${m.error ? ` · <span style="color:var(--error)">${esc(m.error)}</span>` : ''}</div></div></div>`).join('')}</div>`;
    const can = canWrite && contact.window_open && contact.status !== 'opted_out';
    $('#replyBox').classList.remove('hidden'); $('#reply').disabled = !can; $('#replyText').disabled = !can;
    $('#winNote').textContent = contact.status === 'opted_out' ? 'This person opted out.' : contact.window_open ? 'Reply window open (24h from their last message).' : 'Window closed: WhatsApp only allows an approved template now.';
  });
}
$('#convs').addEventListener('click', (e) => { const c = e.target.closest('[data-c]'); if (c) openThread(+c.dataset.c); });
$('#convs').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.click(); });
$('#rl').onclick = loadConvs;
$('#reply').onclick = async (e) => {
  setBusy(e.target, true, 'Sending…');
  try { await post('/api/whatsapp/reply', { contact_id: activeContact, text: $('#replyText').value.trim() }); $('#replyText').value = ''; openThread(activeContact); }
  catch (err) { toast(err.message, 'error', 8000); } finally { setBusy(e.target, false); }
};

// ---------- contacts ----------
let off = 0;
async function loadContacts() {
  $('#contactList').innerHTML = skeleton(5);
  await guard($('#contactList'), async () => {
    const p = new URLSearchParams({ limit: '50', offset: String(off) }); if ($('#cq').value.trim()) p.set('q', $('#cq').value.trim()); if ($('#cstatus').value) p.set('status', $('#cstatus').value);
    const { total, contacts } = await get('/api/whatsapp/contacts?' + p);
    $('#ctotal').textContent = `${fmtNum(total)} contacts`;
    $('#contactList').innerHTML = contacts.length ? `<table><thead><tr><th>Number</th><th>Name</th><th>Tags</th><th>Status</th><th></th></tr></thead><tbody>${contacts.map((c) => `<tr><td>+${esc(c.phone)}</td><td>${esc(c.name)}</td><td class="small muted">${esc(c.tags)}</td><td>${waBadge(c.status)}</td><td>${canWrite ? `<button class="btn sm danger" data-cdel="${c.id}">Remove</button>` : ''}</td></tr>`).join('')}</tbody></table>
      <div class="row" style="margin-top:10px"><button class="btn sm" id="pp" ${off ? '' : 'disabled'}>← Prev</button><button class="btn sm" id="np" ${off + 50 < total ? '' : 'disabled'}>Next →</button></div>` : empty('👥', 'No contacts', 'Import opted-in numbers, or wait for customers to message you.');
    $('#pp')?.addEventListener('click', () => { off = Math.max(0, off - 50); loadContacts(); }); $('#np')?.addEventListener('click', () => { off += 50; loadContacts(); });
  });
}
$('#cq').addEventListener('input', debounce(() => { off = 0; loadContacts(); }, 350)); $('#cstatus').onchange = () => { off = 0; loadContacts(); };
$('#contactList').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-cdel]'); if (!b) return;
  if (await confirmDialog({ title: 'Remove contact', message: 'Permanently remove this contact and their message history?', confirmText: 'Remove', danger: true })) { try { await del(`/api/whatsapp/contacts/${b.dataset.cdel}`); loadContacts(); } catch (err) { toast(err.message, 'error'); } }
});
$('#cfile').addEventListener('change', async () => { const f = $('#cfile').files[0]; if (f) { if (f.size > 3e6) return toast('File too large (3 MB max)', 'error'); $('#cpaste').value = await f.text(); } });
$('#cimport').onclick = async (e) => {
  const raw = $('#cpaste').value.trim(); if (!raw) return toast('Choose a file or paste numbers', 'error');
  if (!$('#cconsent').checked) return toast('Please confirm the contacts opted in', 'error');
  const first = raw.split(/\r?\n/)[0];
  const contacts = /phone|number/i.test(first) && !/\d{7,}/.test(first) ? parseCSV(raw).map((r) => ({ phone: r.phone || r.number || r.mobile, name: r.name, tags: r.tags })) : raw.split(/[\s,;]+/).filter(Boolean).map((phone) => ({ phone }));
  setBusy(e.target, true, 'Importing…');
  try { const r = await post('/api/whatsapp/contacts/import', { contacts, consent_confirmed: true, consent_source: $('#csrc').value.trim() }); toast(`Added ${r.added}, skipped ${r.skipped}, invalid ${r.invalid} (numbers need a country code)`, 'success', 8000); $('#cpaste').value = ''; loadContacts(); }
  catch (err) { toast(err.message, 'error', 8000); } finally { setBusy(e.target, false); }
};

// ---------- setup ----------
async function loadSetup() {
  $('#hookUrl').textContent = `${CONFIG.API_BASE}/webhook/whatsapp`;
  await guard($('#setupStatus'), async () => {
    const s = await get('/api/whatsapp/status');
    $('#setupStatus').innerHTML = `<div class="row"><span class="badge ${s.configured ? 'ok' : 'warn'}">${s.configured ? 'all secrets set' : 'needs setup'}</span>${s.missing.length ? `<span class="small muted">Missing: ${s.missing.map(esc).join(', ')}</span>` : ''}</div>`;
  });
}
loadCampaigns(); loadTemplates();
