import { mountShell, guard } from './app.js';
import { get } from './api.js';
import { $, esc, fmtDateTime, fmtNum, timeAgo, empty, skeleton } from './utils.js';
import { barChart } from './charts.js';

await mountShell({ active: 'dashboard', title: 'Dashboard' });

async function load() {
  $('#kpis').innerHTML = skeleton(2);
  await guard($('#kpis'), async () => {
    const d = await get('/api/dashboard');
    const k = [['Subscribers', d.subscribers], ['Email campaigns', d.campaigns], ['Scheduled', d.scheduled_pending], ['Completed (24h)', d.done_24h], ['Failed', d.failed]];
    $('#kpis').innerHTML = k.map(([l, v]) => `<div class="card kpi"><div class="label">${esc(l)}</div><div class="value">${fmtNum(v)}</div></div>`).join('');

    // 14-day series, filling in days with no events
    const days = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10));
    const pick = (t) => days.map((day) => d.email.daily.find((r) => r.day === day && r.type === t)?.n || 0);
    barChart($('#emailChart'), days, [{ values: pick('open'), color: '#6366F1' }, { values: pick('click'), color: '#EC4899' }]);
    $('#emailNote').textContent = `Sent: ${fmtNum(d.email.sent)} · Open rate ${d.email.open_rate}% · Click rate ${d.email.click_rate}%`;

    $('#channels').innerHTML = Object.values(d.channels).map((c) =>
      `<div class="row" style="justify-content:space-between;padding:6px 0"><span>${esc(c.label)}</span><span class="badge ${c.configured ? 'ok' : ''}">${c.configured ? 'connected' : 'not set up'}</span></div>`).join('');

    $('#upcoming').innerHTML = d.upcoming.length
      ? `<table><tbody>${d.upcoming.map((u) => `<tr><td>${esc(u.title || u.kind)}</td><td class="muted small">${esc(fmtDateTime(u.run_at))}</td></tr>`).join('')}</tbody></table>`
      : empty('🗓️', 'Nothing scheduled', 'Schedule a post or campaign to see it here.');
    $('#activity').innerHTML = d.activity.length
      ? `<table><tbody>${d.activity.map((a) => `<tr><td><strong>${esc(a.username)}</strong> <span class="muted">${esc(a.action)}</span><div class="small muted">${esc(a.detail)}</div></td><td class="muted small">${esc(timeAgo(a.created_at))}</td></tr>`).join('')}</tbody></table>`
      : empty('📝', 'No activity yet');
  });
}
$('#refresh').onclick = load;
load();
