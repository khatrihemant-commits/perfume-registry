import { mountShell, guard } from './app.js';
import { get, patch, del } from './api.js';
import { Auth } from './auth.js';
import { $, esc, fmtDateTime, isoToLocalInput, localToISO, modal, toast, empty, skeleton, statusBadge, confirmDialog } from './utils.js';

await mountShell({ active: 'scheduler', title: 'Scheduler' });
const canWrite = Auth.can('manager');
let view = new Date(); view.setDate(1); view.setHours(0, 0, 0, 0);
let items = [], selDay = null;
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

async function load() {
  $('#list').innerHTML = skeleton(5);
  await guard($('#list'), async () => {
    const from = new Date(view.getFullYear(), view.getMonth(), 1), to = new Date(view.getFullYear(), view.getMonth() + 1, 1);
    items = (await get(`/api/schedule?from=${encodeURIComponent(from.toISOString())}&to=${encodeURIComponent(to.toISOString())}&limit=500`)).items;
    drawCal(); drawList();
  });
}
function drawCal() {
  $('#month').textContent = view.toLocaleString([], { month: 'long', year: 'numeric' });
  const counts = {}; items.forEach((i) => { const k = dayKey(new Date(i.run_at)); counts[k] = (counts[k] || 0) + 1; });
  const first = new Date(view), start = new Date(first); start.setDate(1 - first.getDay());
  let html = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<div class="dow">${d}</div>`).join('');
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const k = dayKey(d);
    html += `<button class="day ${d.getMonth() !== view.getMonth() ? 'other' : ''} ${k === selDay ? 'sel' : ''} ${k === dayKey(new Date()) ? 'today' : ''}" data-day="${k}">${d.getDate()}${counts[k] ? `<br><span class="dot">${counts[k]}</span>` : ''}</button>`;
  }
  $('#cal').innerHTML = html;
}
function drawList() {
  const st = $('#fs').value;
  const rows = items.filter((i) => (!st || i.status === st) && (!selDay || dayKey(new Date(i.run_at)) === selDay)).sort((a, b) => new Date(a.run_at) - new Date(b.run_at));
  $('#dayLabel').textContent = selDay ? `Showing ${selDay}` : 'Showing whole month';
  $('#list').innerHTML = rows.length ? rows.map((i) => `<div style="padding:12px 0;border-bottom:1px solid var(--border)">
      <div class="row"><strong>${{ social: '📣', email_campaign: '✉️', wa_campaign: '💬' }[i.kind] || '•'} ${esc(i.title || i.kind)}</strong><span class="right">${statusBadge(i.status)}</span></div>
      <div class="small muted">${esc(fmtDateTime(i.run_at))}${i.payload.recurrence ? ` · repeats ${esc(i.payload.recurrence)}` : ''}${i.attempts ? ` · attempt ${i.attempts}` : ''}${i.kind === 'social' ? ' · ' + i.payload.channels.map(esc).join(', ') : ''}</div>
      ${i.last_error ? `<div class="small" style="color:var(--error)">${esc(i.last_error)}</div>` : ''}
      ${canWrite ? `<div class="row" style="margin-top:6px">${i.status === 'pending' ? `<button class="btn sm" data-a="pause" data-id="${i.id}">Pause</button>` : ''}${i.status === 'paused' ? `<button class="btn sm" data-a="resume" data-id="${i.id}">Resume</button>` : ''}
        ${['pending', 'paused'].includes(i.status) ? `<button class="btn sm" data-a="reschedule" data-id="${i.id}" data-at="${esc(i.run_at)}">Reschedule</button>` : ''}${i.status === 'failed' ? `<button class="btn sm primary" data-a="retry" data-id="${i.id}">Retry</button>` : ''}
        ${i.status !== 'running' ? `<button class="btn sm danger" data-a="delete" data-id="${i.id}">Delete</button>` : ''}</div>` : ''}</div>`).join('')
    : empty('🗓️', 'Nothing here', 'Schedule posts from Social Media or campaigns from Email Marketing.');
}
$('#cal').addEventListener('click', (e) => { const b = e.target.closest('[data-day]'); if (!b) return; selDay = selDay === b.dataset.day ? null : b.dataset.day; drawCal(); drawList(); });
$('#clearDay').onclick = () => { selDay = null; drawCal(); drawList(); };
$('#fs').onchange = drawList; $('#reload').onclick = load;
$('#pm').onclick = () => { view.setMonth(view.getMonth() - 1); selDay = null; load(); };
$('#nm').onclick = () => { view.setMonth(view.getMonth() + 1); selDay = null; load(); };

$('#list').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const id = b.dataset.id, a = b.dataset.a;
  try {
    if (a === 'delete') { if (!(await confirmDialog({ title: 'Delete item', message: 'Remove this from the schedule? A queued email campaign returns to draft.', confirmText: 'Delete', danger: true }))) return; await del(`/api/schedule/${id}`); }
    else if (a === 'reschedule') {
      const r = await modal({ title: 'Reschedule', collect: (ov) => ov.querySelector('#ns').value,
        body: `<label for="ns">New date &amp; time</label><input class="input" id="ns" type="datetime-local" value="${esc(isoToLocalInput(new Date(b.dataset.at)))}">`,
        actions: [{ label: 'Cancel', value: null }, { label: 'Save', value: 'save', cls: 'primary' }] });
      if (!r) return;
      const when = localToISO(r.extra); if (!when) return toast('Pick a date and time', 'error');
      await patch(`/api/schedule/${id}`, { action: 'reschedule', run_at: when }); toast('Rescheduled', 'success');
    } else await patch(`/api/schedule/${id}`, { action: a });
    if (a !== 'reschedule') toast('Updated', 'success');
    load();
  } catch (err) { toast(err.message, 'error'); }
});
load();
