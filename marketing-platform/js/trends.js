import { mountShell, guard } from './app.js';
import { get, post } from './api.js';
import { Auth } from './auth.js';
import { $, $$, esc, fmtNum, fmtDateTime, toast, setBusy, empty, skeleton, downloadText, csvCell } from './utils.js';
import { lineChart } from './charts.js';

await mountShell({ active: 'trends', title: 'Trend Research' });

const SUBS = ['shutupandtakemymoney', 'gadgets', 'BuyItForLife', 'INEEEEDIT', 'DidntKnowIWantedThat', 'homeimprovement'];
const GEOS = ['US', 'GB', 'CA', 'AU', 'IN', 'DE'];
let tab = 'reddit', current = [];   // current: normalised items { keyword, score, url?, meta }

$$('.tab').forEach((t) => t.addEventListener('click', () => { $$('.tab').forEach((x) => x.classList.remove('active')); t.classList.add('active'); tab = t.dataset.tab; render(); }));

const opts = (arr) => arr.map((v) => `<option>${esc(v)}</option>`).join('');
function controls() {
  const c = $('#controls');
  if (tab === 'reddit') c.innerHTML = `<select id="sub" style="width:auto">${opts(SUBS)}</select><button class="btn primary" id="go">Fetch</button>`;
  else if (tab === 'google') c.innerHTML = `<select id="geo" style="width:auto">${opts(GEOS)}</select><button class="btn primary" id="go">Fetch trending searches</button>`;
  else if (tab === 'interest') c.innerHTML = `<input class="input" id="kw" placeholder="Keyword, e.g. air fryer" style="max-width:280px" maxlength="100"><select id="geo" style="width:auto">${opts(GEOS)}</select><button class="btn primary" id="go">Chart</button>`;
  else c.innerHTML = `<select id="src" style="width:auto"><option value="">All sources</option><option>reddit</option><option>google</option></select><button class="btn primary" id="go">Load</button>`;
  $('#go').onclick = run;
}
function render() { controls(); $('#results').innerHTML = empty('🔎', 'Choose a source and fetch', ''); $('#aiCard').classList.add('hidden'); current = []; }

async function run(e) {
  const btn = e.target; setBusy(btn, true, 'Loading…'); $('#results').innerHTML = skeleton(6); $('#aiCard').classList.add('hidden');
  await guard($('#results'), async () => {
    try {
      if (tab === 'reddit') {
        const { items } = await get(`/api/trends/reddit?sub=${encodeURIComponent($('#sub').value)}`);
        current = items.map((i) => ({ keyword: i.title, score: i.score, url: i.url, meta: { comments: i.comments }, source: 'reddit' }));
      } else if (tab === 'google') {
        const { items } = await get(`/api/trends/google?geo=${$('#geo').value}`);
        current = items.map((i) => ({ keyword: i.query, score: i.search_volume || 0, meta: { increase: i.increase, categories: i.categories }, source: 'google' }));
      } else if (tab === 'interest') {
        const kw = $('#kw').value.trim(); if (!kw) throw new Error('Enter a keyword');
        const { points } = await get(`/api/trends/interest?q=${encodeURIComponent(kw)}&geo=${$('#geo').value}`);
        $('#results').innerHTML = points.length ? '<canvas id="ch" class="chart"></canvas><p class="small muted">Relative interest (0–100) over the past 12 months.</p>' : empty('📉', 'No data for that keyword');
        if (points.length) lineChart($('#ch'), points.map((p) => p.date), points.map((p) => p.value));
        return;
      } else {
        const src = $('#src').value;
        const { items } = await get(`/api/trends/history?limit=200${src ? `&source=${src}` : ''}`);
        current = items.map((i) => ({ keyword: i.keyword, score: i.score, meta: { saved: i.fetched_at }, source: i.source }));
      }
      renderList();
    } finally { setBusy(btn, false); }
  });
}

function renderList() {
  if (!current.length) { $('#results').innerHTML = empty('🤷', 'Nothing returned'); return; }
  const canWrite = Auth.can('manager');
  $('#results').innerHTML = `<div class="row" style="margin-bottom:10px">
      ${tab !== 'history' && canWrite ? '<button class="btn sm" id="save">💾 Save snapshot</button>' : ''}<button class="btn sm" id="csv">⬇ CSV</button>
      ${canWrite ? '<button class="btn sm" id="ai">✨ AI: pick best products</button>' : ''}</div>
    <div class="table-wrap"><table><thead><tr><th>#</th><th>Topic</th><th>${tab === 'reddit' ? 'Upvotes' : tab === 'google' ? 'Search volume' : 'Score'}</th><th>Details</th><th></th></tr></thead><tbody>
    ${current.map((i, n) => `<tr><td>${n + 1}</td><td>${i.url ? `<a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(i.keyword)}</a>` : esc(i.keyword)}</td><td>${fmtNum(i.score)}</td>
      <td class="small muted">${i.meta.comments != null ? fmtNum(i.meta.comments) + ' comments' : ''}${i.meta.increase ? `+${esc(i.meta.increase)}%` : ''}${i.meta.saved ? esc(fmtDateTime(i.meta.saved)) : ''}</td>
      <td>${canWrite ? `<button class="btn sm" data-post="${n}">Create post →</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
  $('#save')?.addEventListener('click', async (e) => {
    setBusy(e.target, true);
    try { const r = await post('/api/trends/save', { source: tab, items: current.map((i) => ({ keyword: i.keyword, score: i.score, meta: i.meta })) }); toast(`Saved ${r.saved} items`, 'success'); }
    catch (err) { toast(err.message, 'error'); } finally { setBusy(e.target, false); }
  });
  $('#csv').onclick = () => downloadText(`trends-${tab}-${new Date().toISOString().slice(0, 10)}.csv`,
    'rank,topic,score\n' + current.map((i, n) => [n + 1, csvCell(i.keyword), i.score].join(',')).join('\n'), 'text/csv');
  $('#ai')?.addEventListener('click', aiPick);
}

// One-click hand-off to the composer: the topic is passed via sessionStorage (same tab only), not the URL.
$('#results').addEventListener('click', (e) => {
  const b = e.target.closest('[data-post]'); if (!b) return;
  sessionStorage.setItem('mp_compose_seed', JSON.stringify({ topic: current[+b.dataset.post].keyword }));
  location.href = 'social-media.html';
});

async function aiPick(e) {
  setBusy(e.target, true, 'Thinking…');
  try {
    const input = current.slice(0, 20).map((i, n) => `${n + 1}. ${i.keyword} (score ${i.score})`).join('\n');
    const { text } = await post('/api/ai/generate', { task: 'product_pick', input });
    $('#aiCard').classList.remove('hidden');
    $('#aiOut').innerHTML = `<div style="white-space:pre-wrap">${esc(text)}</div><p class="small muted">AI suggestions are a starting point. Verify demand, margin and supplier before stocking.</p>`;
  } catch (err) { toast(err.message, 'error'); } finally { setBusy(e.target, false); }
}
render();
