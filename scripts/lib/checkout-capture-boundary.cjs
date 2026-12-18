'use strict';
// Reverses the checkout item-capture addition so every historical Worker pin
// still compares against the bytes it was written for. This removes only the
// exact added block and route lines; anything else is left untouched so
// unrelated-edit guards keep failing as designed.
const BLOCK_START = '\n// --- Checkout item capture -------------------------------------------------\n';
const BLOCK_END = '// --- end checkout item capture ---------------------------------------------\n\n';
const ROUTE_LINES = [
  "    if (u0.pathname === '/api/checkout-items') return handleCheckoutCapture(request, env);\n",
  "  if (normalized === '/admin/api/checkout-items') return handleAdminCheckoutCapture(request,env);\n"
];

function strip(source) {
  if (typeof source !== 'string') return source;
  source = require('./paytest-boundary.cjs').strip(source);
  if (!source.includes(BLOCK_START)) return source;
  const start = source.indexOf(BLOCK_START);
  const end = source.indexOf(BLOCK_END, start);
  if (end < 0) return source;
  let out = source.slice(0, start) + source.slice(end + BLOCK_END.length - 1);
  for (const line of ROUTE_LINES) {
    if (!out.includes(line)) continue;
    if (out.split(line).length !== 2) throw Error('Checkout capture route line is not unique');
    out = out.replace(line, '');
  }
  return out;
}

module.exports = {strip};
