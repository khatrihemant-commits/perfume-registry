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
  // Reverse the reviewed index-bloat PDP robots delta so historical Worker pins stay valid.
  for (const p of require('../data/index-bloat-worker-boundary.json').replacements) {
    if (!source.includes(p.after)) continue;
    if (source.split(p.after).length !== 2) throw Error('Index-bloat Worker delta is not unique');
    source = source.replace(p.after, () => p.before);
  }
  // Restore exactly the protected Spanish brand head correction before older pins.
  const rankingAfter = "const protectedBrand=brandMatch[1]==='es/brand'&&['valentino','jean-paul-gaultier','byredo','davidoff'].includes(brandMatch[2]),meta=SEO_PRESENTATION.brandMeta(hub.name,brandMatch[1]!=='brand');if(protectedBrand)meta.title=SEO_PRESENTATION.collectionMeta('Fragancias '+hub.name,true).title;return new HTMLRewriter().on('h1',{element(e){if(protectedBrand)e.setInnerContent('Fragancias '+hub.name);}}).on('title'";
  const rankingBefore = "const meta=SEO_PRESENTATION.brandMeta(hub.name,brandMatch[1]!=='brand');return new HTMLRewriter().on('title'";
  if (source.includes(rankingAfter)) {
    if (source.split(rankingAfter).length !== 2) throw Error('Protected ranking correction is not unique');
    source = source.replace(rankingAfter, rankingBefore);
  }
  // Normalize the reviewed PDP label capitalization before historical Worker pins.
  // The visible labels now match their existing Product specification values.
  const current = "gift:es?'Set de regalo':'Gift Set',boxed:es?'Caja de venta':'Retail Box'";
  const prior = "gift:es?'Set de regalo':'Gift set',boxed:es?'Caja de venta':'Retail box'";
  const currentBox = String.raw`\bretail[ -]box(?:ed)?\b`;
  const priorBox = String.raw`\bretail[ ]box(?:ed)?\b`;
  if (source.includes(current) && source.includes(currentBox)) {
    if (source.split(current).length !== 2 || source.split(currentBox).length !== 2)
      throw Error('PDP label update is not unique');
    source = source.replace(current, prior).replace(currentBox, priorBox);
  }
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
