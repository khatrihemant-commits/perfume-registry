// Canvas slideshow renderer. drawFrame(t) is a pure function of time, so preview and recording share it.
import { mountShell } from './app.js';
import { post } from './api.js';
import { Auth } from './auth.js';
import { $, toast, setBusy } from './utils.js';

await mountShell({ active: 'video', title: 'Video Creator' });
const cv = $('#stage'), ctx = cv.getContext('2d');
let imgs = [], raf = 0, recording = false, audioEl = null, audioUrl = null;
const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const opt = () => ({ dur: Math.min(8, Math.max(2, +$('#dur').value || 3)), trans: $('#trans').value, anim: $('#anim').value, kb: $('#kb').checked,
  caps: $('#caps').value.split('\n').map((s) => s.trim()), cta: $('#cta').value.trim(), wm: $('#wm').value.trim() });
const total = () => imgs.length * opt().dur;

function cover(img, scale, dx, dy) {           // draw image covering the canvas, with zoom + pan offset
  const W = cv.width, H = cv.height, r = Math.max(W / img.width, H / img.height) * scale;
  const w = img.width * r, h = img.height * r;
  ctx.drawImage(img, (W - w) / 2 + dx * (w - W) / 2, (H - h) / 2 + dy * (h - H) / 2, w, h);
}
function slide(i, u, o, alpha = 1, offX = 0, extraScale = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(offX, 0);
  const s = (o.kb ? 1 + 0.12 * u : 1.02) * extraScale, dir = i % 2 ? -1 : 1;
  cover(imgs[i], s, o.kb ? dir * (u - 0.5) * 0.8 : 0, 0); ctx.restore();
}
function text(str, y, size, t0, o, weight = '700') {  // animated text block at local time t0 (seconds since slide start)
  if (!str) return;
  const W = cv.width, a = Math.min(1, Math.max(0, t0 / 0.5));
  ctx.save(); ctx.font = `${weight} ${size}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let shown = str, yy = y;
  if (o.anim === 'type') shown = str.slice(0, Math.floor(Math.min(1, t0 / 1.2) * str.length)); else if (o.anim === 'slide') yy = y + (1 - ease(a)) * 40;
  ctx.globalAlpha = o.anim === 'type' ? 1 : ease(a);
  const words = shown.split(' '), lines = []; let line = '';
  for (const w of words) { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > W * 0.84 && line) { lines.push(line); line = w; } else line = test; }
  lines.push(line);
  lines.forEach((l, k) => { const ly = yy + (k - (lines.length - 1) / 2) * size * 1.25; ctx.lineWidth = size / 6; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(l, W / 2, ly); ctx.fillStyle = '#fff'; ctx.fillText(l, W / 2, ly); });
  ctx.restore();
}
function drawFrame(t) {
  const W = cv.width, H = cv.height, o = opt();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (!imgs.length) { ctx.fillStyle = '#94a3b8'; ctx.font = '24px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Add product images to begin', W / 2, H / 2); return; }
  const n = imgs.length, i = Math.min(n - 1, Math.floor(t / o.dur)), local = t - i * o.dur, u = local / o.dur, tr = Math.min(0.8, o.dur / 3);
  const into = local - (o.dur - tr);                          // >0 while transitioning to the next slide
  if (into > 0 && i < n - 1) {
    const p = ease(into / tr);
    if (o.trans === 'slide') { slide(i, u, o, 1, -p * W); slide(i + 1, 0, o, 1, (1 - p) * W); }
    else if (o.trans === 'zoom') { slide(i, u, o, 1 - p, 0, 1 + p * 0.3); slide(i + 1, 0, o, p, 0, 1.3 - p * 0.3); }
    else { slide(i, u, o); slide(i + 1, 0, o, p); }
  } else slide(i, u, o);
  const g = ctx.createLinearGradient(0, H * 0.55, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.65)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.55, W, H * 0.45);
  const fs = Math.round(W * 0.07);
  text(o.caps[i], H * 0.78, fs, local, o);
  if (i === n - 1 && o.cta) { // CTA pill on last slide
    const a = Math.min(1, Math.max(0, (local - 0.6) / 0.5)); ctx.save(); ctx.globalAlpha = ease(a);
    ctx.font = `700 ${Math.round(W * 0.05)}px system-ui`; const tw = ctx.measureText(o.cta).width + 56, th = W * 0.11, x = (W - tw) / 2, y = H * 0.88 - th / 2;
    ctx.fillStyle = '#EC4899'; ctx.beginPath(); ctx.roundRect(x, y, tw, th, th / 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.cta, W / 2, y + th / 2 + 2); ctx.restore();
  }
  if (o.wm) { ctx.save(); ctx.globalAlpha = 0.85; ctx.font = `600 ${Math.round(W * 0.032)}px system-ui`; ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6; ctx.fillText(o.wm, W - 18, 34); ctx.restore(); }
}

function setSize() { const [w, h] = $('#fmt').value.split('x').map(Number); cv.width = w; cv.height = h; drawFrame(0); }
$('#fmt').onchange = setSize;
['dur', 'trans', 'anim', 'kb', 'caps', 'cta', 'wm'].forEach((id) => $('#' + id).addEventListener('input', () => { if (!raf && !recording) drawFrame(0); }));

$('#files').addEventListener('change', async () => {
  const files = [...$('#files').files].filter((f) => f.type.startsWith('image/')).slice(0, 12);
  imgs = (await Promise.all(files.map((f) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = URL.createObjectURL(f); })))).filter(Boolean);
  $('#thumbs').textContent = `${imgs.length} image${imgs.length === 1 ? '' : 's'} loaded (max 12)`; drawFrame(0);
});
$('#audio').addEventListener('change', () => {
  if (audioUrl) URL.revokeObjectURL(audioUrl);
  const f = $('#audio').files[0]; audioEl = null; if (!f) return;
  audioUrl = URL.createObjectURL(f); audioEl = new Audio(audioUrl); audioEl.loop = true;
});

function play(onDone, withAudio = false) {
  cancelAnimationFrame(raf); const T = total(), t0 = performance.now();
  if (withAudio && audioEl) { audioEl.currentTime = 0; audioEl.play().catch(() => {}); }
  const tick = (now) => {
    const t = (now - t0) / 1000;
    if (t >= T) { drawFrame(T - 0.001); raf = 0; audioEl?.pause(); onDone?.(); return; }
    drawFrame(t); $('#prog').textContent = `${t.toFixed(1)}s / ${T}s`; raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
$('#play').onclick = () => { if (!imgs.length) return toast('Add images first', 'error'); play(() => ($('#prog').textContent = ''), false); };

$('#rec').onclick = async (e) => {
  if (!imgs.length) return toast('Add images first', 'error');
  if (!window.MediaRecorder) return toast('This browser cannot record video. Try Chrome, Edge or Firefox.', 'error');
  const types = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  const mime = types.find((t) => MediaRecorder.isTypeSupported(t)) || '';
  const stream = cv.captureStream(30); let actx = null;
  if (audioEl) { try { actx = new AudioContext(); const dest = actx.createMediaStreamDestination(); actx.createMediaElementSource(audioEl).connect(dest); dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr)); } catch { toast('Music could not be added; rendering without it', 'error'); } }
  const chunks = []; const mr = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 5_000_000 });
  mr.ondataavailable = (ev) => ev.data.size && chunks.push(ev.data);
  mr.onstop = () => {
    recording = false; setBusy(e.target, false); actx?.close();
    const ext = (mr.mimeType || mime).includes('mp4') ? 'mp4' : 'webm';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || mime })); a.download = `promo-${Date.now()}.${ext}`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000); $('#prog').textContent = 'Done. Video downloaded.';
  };
  recording = true; setBusy(e.target, true, 'Rendering in real time…'); mr.start(250);
  play(() => setTimeout(() => mr.stop(), 300), true);
};
$('#thumb').onclick = () => {
  if (!imgs.length) return toast('Add images first', 'error'); drawFrame(0.8);
  cv.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'thumbnail.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); drawFrame(0); });
};
$('#aiScript').onclick = async (e) => {
  if (!Auth.can('manager')) return toast('Managers and admins only', 'error');
  const idea = prompt('Describe the product and angle'); if (!idea) return;
  setBusy(e.target, true, 'Writing…');
  try { $('#caps').value = (await post('/api/ai/generate', { task: 'video_script', input: idea })).text; drawFrame(0); }
  catch (err) { toast(err.message, 'error'); } finally { setBusy(e.target, false); }
};
setSize();
