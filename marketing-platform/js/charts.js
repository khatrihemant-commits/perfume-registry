// Tiny dependency-free canvas charts (theme-aware, HiDPI-aware).
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

function prep(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 600, h = canvas.clientHeight || 200;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  return { ctx, w, h };
}
function axes(ctx, w, h, max, pad) {
  ctx.strokeStyle = css('--border'); ctx.fillStyle = css('--muted'); ctx.font = '11px system-ui'; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + ((h - pad.t - pad.b) * i) / 4;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
    ctx.textAlign = 'right'; ctx.fillText(String(Math.round(max * (1 - i / 4))), pad.l - 6, y + 4);
  }
}
export function lineChart(canvas, labels, values, color = '#6366F1') {
  const { ctx, w, h } = prep(canvas); ctx.clearRect(0, 0, w, h);
  if (!values.length) { ctx.fillStyle = css('--muted'); ctx.textAlign = 'center'; ctx.fillText('No data', w / 2, h / 2); return; }
  const pad = { l: 36, r: 10, t: 10, b: 24 }, max = Math.max(1, ...values);
  axes(ctx, w, h, max, pad);
  const x = (i) => pad.l + ((w - pad.l - pad.r) * i) / Math.max(1, values.length - 1);
  const y = (v) => pad.t + (h - pad.t - pad.b) * (1 - v / max);
  ctx.beginPath(); values.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
  ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.lineTo(x(values.length - 1), h - pad.b); ctx.lineTo(x(0), h - pad.b); ctx.closePath();
  ctx.fillStyle = color + '22'; ctx.fill();
  ctx.fillStyle = css('--muted'); ctx.textAlign = 'center';
  const step = Math.ceil(labels.length / 6);
  labels.forEach((l, i) => { if (i % step === 0) ctx.fillText(String(l).slice(0, 10), x(i), h - 6); });
}
export function barChart(canvas, labels, series) {
  const { ctx, w, h } = prep(canvas); ctx.clearRect(0, 0, w, h);
  const all = series.flatMap((s) => s.values);
  if (!all.length || !all.some((v) => v > 0)) { ctx.fillStyle = css('--muted'); ctx.textAlign = 'center'; ctx.fillText('No data yet', w / 2, h / 2); return; }
  const pad = { l: 36, r: 10, t: 10, b: 24 }, max = Math.max(1, ...all);
  axes(ctx, w, h, max, pad);
  const group = (w - pad.l - pad.r) / labels.length, bw = Math.max(3, (group * 0.7) / series.length);
  series.forEach((s, si) => {
    ctx.fillStyle = s.color;
    s.values.forEach((v, i) => {
      const bh = (h - pad.t - pad.b) * (v / max);
      ctx.fillRect(pad.l + group * i + group * 0.15 + si * bw, h - pad.b - bh, bw - 1, bh);
    });
  });
  ctx.fillStyle = css('--muted'); ctx.textAlign = 'center';
  const step = Math.ceil(labels.length / 7);
  labels.forEach((l, i) => { if (i % step === 0) ctx.fillText(String(l).slice(5, 10), pad.l + group * i + group / 2, h - 6); });
}
