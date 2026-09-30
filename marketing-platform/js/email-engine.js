import { mountShell, guard } from './app.js';
import { get, post, del } from './api.js';
import { Auth } from './auth.js';
import { $, $$, esc, fmtDateTime, fmtNum, localToISO, isoToLocalInput, parseCSV, setBusy, toast, empty, skeleton, statusBadge, confirmDialog, debounce } from './utils.js';

await mountShell({ active: 'email', title: 'Email Marketing' });
const canWrite = Auth.can('manager');
let tab = 'campaigns', draftId = null;

$$('.tab').forEach((t) => t.addEventListener('click', () => {
  tab = t.dataset.tab; $$('.tab').forEach((x) => x.classList.toggle('active', x === t));
  ['campaigns', 'compose', 'contacts'].forEach((n) => $('#t-' + n).classList.toggle('hidden', n !== tab));
  if (tab === 'campaigns') loadCampaigns(); if (tab === 'contacts') loadContacts();
}));

// ---------- campaigns ----------
async function loadCampaigns() {
  $('#campList').innerHTML = skeleton(4);
  await guard($('#campList'), async () => {
    const [{ campaigns }, an, chk] = await Promise.all([get('/api/campaigns'), get('/api/analytics/email?days=30'), get('/api/campaigns/preview-count')]);
    $('#sum').textContent = `30 days: ${fmtNum(an.sent)} sent · ${an.open_rate}% opens · ${an.click_rate}% clicks · ${fmtNum(an.unsubscribes)} unsubscribed`;
    const cfg = $('#cfg'); cfg.classList.toggle('hidden', !chk.email_error); cfg.textContent = chk.email_error || '';
    $('#campList').innerHTML = campaigns.length ? `<div class="table-wrap"><table><thead><tr><th>Name</th><th>Status</th><th>Sent</th><th>Created</th><th></th></tr></thead><tbody>${campaigns.map((c) =>
      `<tr><td><strong>${esc(c.name)}</strong><div class="small muted">${esc(c.subject)}${c.tag_filter ? ` · tag: ${esc(c.tag_filter)}` : ''}</div>${c.last_error ? `<div class="small" style="color:var(--error)">${esc(c.last_error)}</div>` : ''}</td>
       <td>${statusBadge(c.status)}</td><td>${fmtNum(c.sent_count)}${c.total ? ` / ${fmtNum(c.total)}` : ''}${c.failed_count ? ` <span class="badge err">${c.failed_count} failed</span>` : ''}</td>
       <td class="small muted">${esc(fmtDateTime(c.created_at))}</td>
       <td class="row">${c.status === 'draft' && canWrite ? `<button class="btn sm primary" data-send="${c.id}" data-tag="${esc(c.tag_filter)}" data-name="${esc(c.name)}">Send…</button>` : ''}<button class="btn sm" data-stats="${c.id}">Stats</button>
       ${canWrite && !['scheduled', 'sending'].includes(c.status) ? `<button class="btn sm danger" data-del="${c.id}">Delete</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`
      : empty('✉️', 'No campaigns yet', 'Use the Compose tab to write your first one.');
  });
}
$('#campList').addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  try {
    if (b.dataset.stats) {
      const { stats } = await get(`/api/campaigns/${b.dataset.stats}`); const ev = stats.events;
      const sent = stats.sent_count || 0, pct = (n) => (sent ? Math.round((n / sent) * 1000) / 10 : 0);
      toast(`${stats.name}: ${sent} sent · ${ev.open?.uniq || 0} opened (${pct(ev.open?.uniq || 0)}%) · ${ev.click?.uniq || 0} clicked (${pct(ev.click?.uniq || 0)}%)`, 'info', 9000);
    } else if (b.dataset.del) {
      if (await confirmDialog({ title: 'Delete campaign', message: 'Delete this campaign and its tracking data?', confirmText: 'Delete', danger: true })) { await del(`/api/campaigns/${b.dataset.del}`); loadCampaigns(); }
    } else if (b.dataset.send) sendFlow(+b.dataset.send, b.dataset.tag, b.dataset.name);
  } catch (err) { toast(err.message, 'error'); }
});

// Two-step send: fetch the live recipient count, make the human confirm THAT number, server re-checks it.
async function sendFlow(id, tag, name, whenISO = null) {
  const { recipients, email_error } = await get(`/api/campaigns/preview-count?tag=${encodeURIComponent(tag || '')}`);
  if (email_error) return toast(email_error, 'error', 9000);
  if (!recipients) return toast('No subscribed contacts match this audience.', 'error');
  const ok = await confirmDialog({ title: 'Send campaign?', message: `"${name}" will be emailed to ${fmtNum(recipients)} subscribed contact${recipients === 1 ? '' : 's'}${tag ? ` tagged "${tag}"` : ''}${whenISO ? ` at ${fmtDateTime(whenISO)}` : ' right now'}. This cannot be undone.`, confirmText: `Send to ${fmtNum(recipients)}` });
  if (!ok) return;
  try { await post(`/api/campaigns/${id}/send`, { confirm_recipients: recipients, run_at: whenISO }); toast('Queued. Emails go out in batches every minute.', 'success'); draftId = null; tabTo('campaigns'); }
  catch (err) { toast(err.message, 'error', 9000); }
}
const tabTo = (t) => $(`.tab[data-tab="${t}"]`).click();

// ---------- compose ----------
const preview = debounce(() => { $('#prev').srcdoc = $('#chtml').value.replace(/\{\{\s*first_name\s*\}\}/g, 'Alex').replace(/\{\{\s*last_name\s*\}\}/g, 'Smith').replace(/\{\{\s*email\s*\}\}/g, 'alex@example.com').replace(/\{\{\s*unsubscribe_url\s*\}\}/g, '#'); }, 250);
$('#chtml').addEventListener('input', () => { draftId = null; preview(); });
['cname', 'csub', 'ctag'].forEach((id) => $('#' + id).addEventListener('input', () => (draftId = null)));
$('#cwhen').onchange = () => { const l = $('#cwhen').value === 'later'; $('#cat').classList.toggle('hidden', !l); if (l && !$('#cat').value) $('#cat').value = isoToLocalInput(new Date(Date.now() + 3600e3)); };
$('#tpl').onchange = async () => {
  const n = $('#tpl').value; if (!n) return;
  try { const r = await fetch(`../templates/email-templates/${n}.html`); if (!r.ok) throw new Error('Template not found'); $('#chtml').value = await r.text(); draftId = null; preview(); } catch (e) { toast(e.message, 'error'); }
  $('#tpl').value = '';
};
$('#aiEmail').onclick = async (e) => {
  const idea = prompt('What is this email about? (offer, product, audience)'); if (!idea) return;
  setBusy(e.target, true, 'Drafting…');
  try { $('#chtml').value = (await post('/api/ai/generate', { task: 'email', input: idea })).text; preview(); } catch (err) { toast(err.message, 'error'); } finally { setBusy(e.target, false); }
};

// Saves the draft once and reuses it until the content changes (avoids duplicate drafts on repeated clicks)
async function ensureDraft() {
  const name = $('#cname').value.trim(), subject = $('#csub').value.trim(), html = $('#chtml').value.trim();
  if (!name || !subject || !html) throw new Error('Name, subject and body are all required');
  if (!draftId) draftId = (await post('/api/campaigns', { name, subject, html, tag_filter: $('#ctag').value.trim() })).id;
  return draftId;
}
$('#sendTest').onclick = async (e) => {
  setBusy(e.target, true, 'Sending…');
  try { const id = await ensureDraft(); await post(`/api/campaigns/${id}/test`, { to: $('#testTo').value.trim() }); toast('Test email sent', 'success'); }
  catch (err) { toast(err.message, 'error', 8000); } finally { setBusy(e.target, false); }
};
$('#sendCamp').onclick = async (e) => {
  setBusy(e.target, true);
  try {
    const later = $('#cwhen').value === 'later', when = later ? localToISO($('#cat').value) : null;
    if (later && !when) throw new Error('Pick a date and time');
    const id = await ensureDraft();
    await sendFlow(id, $('#ctag').value.trim().toLowerCase(), $('#cname').value.trim(), when);
  } catch (err) { toast(err.message, 'error', 8000); } finally { setBusy(e.target, false); }
};
if (!canWrite) $$('#t-compose button, #t-compose input, #t-compose textarea, #t-contacts #cimport').forEach((x) => (x.disabled = true));

// ---------- contacts ----------
let cOffset = 0;
async function loadContacts() {
  $('#contactList').innerHTML = skeleton(5);
  await guard($('#contactList'), async () => {
    const p = new URLSearchParams({ limit: '50', offset: String(cOffset) });
    if ($('#cq').value.trim()) p.set('q', $('#cq').value.trim()); if ($('#cstatus').value) p.set('status', $('#cstatus').value);
    const { total, contacts } = await get('/api/contacts?' + p);
    $('#ctotal').textContent = `${fmtNum(total)} contacts`;
    $('#contactList').innerHTML = contacts.length ? `<table><thead><tr><th>Email</th><th>Name</th><th>Tags</th><th>Status</th><th></th></tr></thead><tbody>${contacts.map((c) =>
      `<tr><td>${esc(c.email)}</td><td>${esc((c.first_name + ' ' + c.last_name).trim())}</td><td class="small muted">${esc(c.tags)}</td><td>${statusBadge(c.status)}</td>
       <td>${canWrite ? `<button class="btn sm danger" data-cdel="${c.id}">Remove</button>` : ''}</td></tr>`).join('')}</tbody></table>
       <div class="row" style="margin-top:10px"><button class="btn sm" id="prevPg" ${cOffset ? '' : 'disabled'}>← Prev</button><button class="btn sm" id="nextPg" ${cOffset + 50 < total ? '' : 'disabled'}>Next →</button></div>`
      : empty('👥', 'No contacts', 'Import a CSV to get started.');
    $('#prevPg')?.addEventListener('click', () => { cOffset = Math.max(0, cOffset - 50); loadContacts(); });
    $('#nextPg')?.addEventListener('click', () => { cOffset += 50; loadContacts(); });
  });
}
$('#cq').addEventListener('input', debounce(() => { cOffset = 0; loadContacts(); }, 350));
$('#cstatus').onchange = () => { cOffset = 0; loadContacts(); };
$('#contactList').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-cdel]'); if (!b) return;
  if (await confirmDialog({ title: 'Remove contact', message: 'Permanently remove this contact?', confirmText: 'Remove', danger: true })) { try { await del(`/api/contacts/${b.dataset.cdel}`); loadContacts(); } catch (err) { toast(err.message, 'error'); } }
});
$('#cfile').addEventListener('change', async () => { const f = $('#cfile').files[0]; if (f) { if (f.size > 3e6) return toast('File too large (3 MB max)', 'error'); $('#cpaste').value = await f.text(); } });
$('#cimport').onclick = async (e) => {
  let raw = $('#cpaste').value.trim(); if (!raw) return toast('Choose a file or paste contacts', 'error');
  if (!$('#cconsent').checked) return toast('Please confirm the contacts opted in', 'error');
  // A first line mentioning "email" without an "@" is a CSV header; otherwise treat input as a plain address list
  const first = raw.split(/\r?\n/)[0];
  const contacts = /email/i.test(first) && !first.includes('@') ? parseCSV(raw) : raw.split(/[\s,;]+/).filter(Boolean).map((email) => ({ email }));
  setBusy(e.target, true, 'Importing…');
  try {
    const r = await post('/api/contacts/import', { contacts, consent_confirmed: true, consent_source: $('#csrc').value.trim() });
    toast(`Added ${r.added}, skipped ${r.skipped} (duplicates, unsubscribed or invalid)`, 'success', 7000);
    $('#cpaste').value = ''; $('#cfile').value = ''; loadContacts();
  } catch (err) { toast(err.message, 'error', 8000); } finally { setBusy(e.target, false); }
};
loadCampaigns();
