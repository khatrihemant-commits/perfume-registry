import { mountShell, guard } from './app.js';
import { get, post } from './api.js';
import { Auth } from './auth.js';
import { $, esc, fmtDateTime, isoToLocalInput, localToISO, setBusy, toast, empty, skeleton, statusBadge, confirmDialog } from './utils.js';

await mountShell({ active: 'social', title: 'Social Media' });
const canWrite = Auth.can('manager');
let channels = {}; const selected = new Set();
const httpsOnly = (v) => !v || /^https:\/\/\S+$/i.test(v);
// X counts every URL as 23 chars; mirrors the server rule so the counter matches validation.
const compose = (ch, text, link) => { const t = text.trim(); return link && ch !== 'facebook' && ch !== 'linkedin' ? (t ? `${t}\n${link}` : link) : t; };
const len = (ch, s) => (ch === 'x' ? s.replace(/https?:\/\/\S+/g, 'x'.repeat(23)).length : [...s].length);

async function loadChannels() {
  await guard($('#channels'), async () => {
    channels = (await get('/api/social/channels')).channels;
    $('#channels').innerHTML = Object.entries(channels).map(([id, c]) =>
      `<button type="button" class="chip ${c.configured ? '' : 'disabled'}" data-ch="${esc(id)}" ${c.configured ? '' : 'disabled'} title="${c.configured ? '' : 'Missing: ' + esc(c.missing.join(', '))}">${esc(c.label)}</button>`).join('');
    const none = !Object.values(channels).some((c) => c.configured);
    $('#chHint').textContent = none ? 'No channels are set up yet. Add their secrets to the Worker (see Settings).' : 'Greyed-out channels need credentials on the Worker.';
  });
}
$('#channels').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ch]'); if (!b || b.disabled) return;
  const id = b.dataset.ch; selected.has(id) ? selected.delete(id) : selected.add(id);
  b.classList.toggle('on', selected.has(id)); counters();
});

function counters() {
  const text = $('#text').value, link = $('#link').value.trim();
  $('#counters').innerHTML = [...selected].map((ch) => {
    const l = len(ch, compose(ch, text, link)), max = channels[ch].limit;
    return `<span class="counter ${l > max ? 'over' : ''}">${esc(channels[ch].label)} ${l}/${max}</span>`;
  }).join('') || '<span class="counter">Select a channel to see character limits</span>';
}
['text', 'link'].forEach((id) => $('#' + id).addEventListener('input', counters));
$('#when').onchange = () => { const later = $('#when').value === 'later'; $('#laterBox').classList.toggle('hidden', !later); $('#recurBox').classList.toggle('hidden', !later); if (later && !$('#runAt').value) $('#runAt').value = isoToLocalInput(new Date(Date.now() + 3600e3)); };

$('#aiDraft').onclick = async (e) => {
  const seed = $('#text').value.trim(); if (!seed) return toast('Type a topic or rough idea first', 'error');
  setBusy(e.target, true, 'Drafting…');
  try { $('#text').value = (await post('/api/ai/generate', { task: 'social_post', input: seed })).text; counters(); }
  catch (err) { toast(err.message, 'error'); } finally { setBusy(e.target, false); }
};

$('#publish').onclick = async (e) => {
  const text = $('#text').value.trim(), link = $('#link').value.trim(), img = $('#img').value.trim();
  if (!selected.size) return toast('Choose at least one channel', 'error');
  if (!text && !link) return toast('Write something first', 'error');
  if (!httpsOnly(link) || !httpsOnly(img)) return toast('Links and image URLs must start with https://', 'error');
  const later = $('#when').value === 'later';
  const runAt = later ? localToISO($('#runAt').value) : null;
  if (later && !runAt) return toast('Pick a date and time', 'error');
  if (!later && !(await confirmDialog({ title: 'Publish now?', message: `This will post publicly to: ${[...selected].map((c) => channels[c].label).join(', ')}.`, confirmText: 'Publish' }))) return;
  setBusy(e.target, true, later ? 'Scheduling…' : 'Publishing…');
  try {
    const r = await post('/api/social/post', { channels: [...selected], text, link, image_url: img, run_at: runAt, recurrence: later ? $('#recur').value || null : null });
    if (later) toast('Scheduled', 'success');
    else if (r.status === 'done') {
      const bad = (r.result?.results || []).filter((x) => !x.ok);
      bad.length ? toast(`Posted, but failed on: ${bad.map((b) => `${channels[b.channel].label} (${b.error})`).join('; ')}`, 'error', 9000) : toast('Published to all channels', 'success');
    } else toast(`Not published yet: ${r.error || r.status}. It will retry automatically.`, 'error', 9000);
    if (r.status !== 'pending' || later) { $('#text').value = ''; counters(); }
    loadRecent();
  } catch (err) { toast(err.message, 'error', 8000); } finally { setBusy(e.target, false); }
};
if (!canWrite) { $('#publish').disabled = true; $('#aiDraft').disabled = true; $('#pubMsg').textContent = 'Viewers cannot publish.'; }

async function loadRecent() {
  $('#recent').innerHTML = skeleton(4);
  await guard($('#recent'), async () => {
    const { items } = await get('/api/schedule?kind=social&limit=15');
    $('#recent').innerHTML = items.length ? items.map((i) => {
      const res = i.result?.results || [];
      return `<div style="padding:10px 0;border-bottom:1px solid var(--border)"><div>${esc(i.title)}</div>
        <div class="small muted">${statusBadge(i.status)} ${esc(fmtDateTime(i.run_at))} · ${i.payload.channels.map(esc).join(', ')}${res.some((r) => !r.ok) ? ' · <span style="color:var(--error)">' + res.filter((r) => !r.ok).map((r) => esc(r.channel)).join(', ') + ' failed</span>' : ''}</div>
        ${i.last_error ? `<div class="small" style="color:var(--error)">${esc(i.last_error)}</div>` : ''}</div>`;
    }).join('') : empty('📣', 'No posts yet', 'Published and scheduled posts show up here.');
  });
}

// Prefill from Trend Research "Create post"
try {
  const seed = JSON.parse(sessionStorage.getItem('mp_compose_seed') || 'null');
  if (seed?.topic) { $('#text').value = seed.topic; sessionStorage.removeItem('mp_compose_seed'); toast('Topic added. Use "AI draft" to turn it into a post.', 'info'); }
} catch { /* ignore */ }
await loadChannels(); counters(); loadRecent();
