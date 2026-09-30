// Small DOM + formatting helpers shared by every page. Anything user- or server-supplied that is put
// into innerHTML MUST go through esc().
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function el(markup) {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild;
}

export const fmtDateTime = (iso) => iso ? new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '';
export const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString([], { dateStyle: 'medium' }) : '';
export const fmtNum = (n) => Number(n || 0).toLocaleString();
export function timeAgo(iso) {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso)) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

// <input type="datetime-local"> <-> ISO (the browser's local zone is used; the server stores UTC)
export const localToISO = (v) => (v ? new Date(v).toISOString() : null);
export function isoToLocalInput(d = new Date()) {
  const x = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return x.toISOString().slice(0, 16);
}

export const debounce = (fn, ms = 300) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

export function toast(message, type = 'info', ms = 4500) {
  let box = $('.toasts');
  if (!box) { box = el('<div class="toasts" role="status" aria-live="polite"></div>'); document.body.appendChild(box); }
  const t = el(`<div class="toast ${esc(type)}"></div>`);
  t.textContent = message;
  box.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

export function setBusy(btn, busy, label) {
  if (!btn) return;
  if (busy) { btn.dataset.label = btn.textContent; btn.disabled = true; btn.textContent = label || 'Working…'; }
  else { btn.disabled = false; btn.textContent = btn.dataset.label || btn.textContent; }
}

export function modal({ title, body, actions, collect }) {
  return new Promise((resolve) => {
    const ov = el(`<div class="overlay" role="dialog" aria-modal="true"><div class="modal"><h2></h2><div class="mbody"></div><div class="row"></div></div></div>`);
    $('h2', ov).textContent = title;
    $('.mbody', ov).innerHTML = body; // callers pass pre-escaped HTML
    const prev = document.activeElement;
    const close = (v) => { const extra = collect && v ? collect(ov) : undefined; ov.remove(); document.removeEventListener('keydown', onKey); prev?.focus?.(); resolve(collect && v ? { v, extra } : v); };
    const onKey = (e) => { if (e.key === 'Escape') close(null); };
    for (const a of actions) {
      const b = el(`<button class="btn ${a.cls || ''}"></button>`);
      b.textContent = a.label;
      b.addEventListener('click', () => close(a.value));
      $('.row', ov).appendChild(b);
    }
    ov.addEventListener('click', (e) => { if (e.target === ov) close(null); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(ov);
    ($('.btn.primary, .btn.danger', ov) || $('.btn', ov))?.focus();
  });
}
export const confirmDialog = ({ title, message, confirmText = 'Confirm', danger = false }) =>
  modal({ title, body: `<p>${esc(message)}</p>`, actions: [{ label: 'Cancel', value: false }, { label: confirmText, value: true, cls: danger ? 'danger' : 'primary' }] }).then((v) => v === true);

// RFC-4180-ish CSV parser (quotes, escaped quotes, CRLF, BOM). Returns array of objects keyed by lower-cased header.
export function parseCSV(text) {
  text = text.replace(/^\uFEFF/, '');
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',' || ch === ';' || ch === '\t') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const clean = rows.filter((r) => r.some((c) => c.trim()));
  if (!clean.length) return [];
  const head = clean[0].map((h) => h.trim().toLowerCase().replace(/[\s-]+/g, '_'));
  return clean.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
}

// CSV cell that is safe to open in Excel (neutralises formula injection)
export const csvCell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
export function downloadText(name, text, mime = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: mime }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export const statusBadge = (s) => {
  const map = { done: 'ok', sent: 'ok', subscribed: 'ok', pending: 'info', scheduled: 'info', sending: 'info', running: 'info', paused: 'warn', draft: 'warn', failed: 'err', unsubscribed: 'err', bounced: 'err' };
  return `<span class="badge ${map[s] || ''}">${esc(s)}</span>`;
};
export const empty = (icon, title, hint = '') => `<div class="empty"><div class="big">${icon}</div><strong>${esc(title)}</strong><div class="small">${esc(hint)}</div></div>`;
export const skeleton = (n = 4) => Array.from({ length: n }, () => '<div class="skeleton"></div>').join('');
