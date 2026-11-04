// Website-only review preview. This is NOT the production website or SEO Worker.
// Run on every request so static assets cannot bypass the preview safeguards.
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; connect-src 'self'; img-src 'self' https: data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; frame-src 'none'; object-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'self'";

function secure(response) {
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  headers.set('Cache-Control', 'no-store');
  headers.set('Content-Security-Policy', CSP);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.delete('Set-Cookie');
  return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!['GET', 'HEAD'].includes(request.method)) return secure(new Response('Preview: submissions are disabled', {status: 403}));
    if (url.pathname === '/robots.txt') return secure(new Response(request.method === 'HEAD' ? null : 'User-agent: *\nDisallow: /\n', {headers:{'Content-Type':'text/plain; charset=utf-8'}}));
    if (/^\/(?:api|checkout|orders?)(?:\/|$)/i.test(url.pathname)) return secure(new Response('Preview: orders are disabled', {status: 403}));
    if (url.pathname === '/assets/checkout-gateways.js') return secure(new Response(request.method === 'HEAD' ? null : '/* Checkout disabled in review preview. */', {headers:{'Content-Type':'application/javascript; charset=utf-8'}}));
    if (!env.ASSETS || typeof env.ASSETS.fetch !== 'function') return secure(new Response('Preview assets unavailable', {status: 503}));
    let response = await env.ASSETS.fetch(request);
    if (request.method === 'GET' && (response.headers.get('Content-Type') || '').toLowerCase().includes('text/html')) {
      response = new HTMLRewriter().on('body', {element(element) {element.prepend('<div role="status" style="position:sticky;top:0;z-index:2147483647;background:#7a1b1b;color:white;text-align:center;padding:10px;font: bold 14px sans-serif">TEST PREVIEW — checkout and submissions disabled. Do not enter real customer or payment information.</div>', {html:true});}}).transform(response);
    }
    return secure(response);
  }
};
