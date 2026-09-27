// IndexNow verification; all other requests retain the existing ASSETS routing.
export function indexNowResponse(request, env) {
  const key = env.INDEXNOW_KEY;
  const url = new URL(request.url);
  if (!key || !/^[a-zA-Z0-9-]{8,128}$/.test(key) ||
      !['rangoutlet.com', 'www.rangoutlet.com'].includes(url.hostname) ||
      url.pathname !== `/${key}.txt`) return null;
  const headers = { 'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response('Method Not Allowed', { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
  }
  return new Response(request.method === 'HEAD' ? null : key, { status: 200, headers });
}
export default {
  async fetch(request, env, ctx) {
    const verification = indexNowResponse(request, env);
    if (verification) return verification;
    if (!env.ASSETS || typeof env.ASSETS.fetch !== 'function') {
      console.error('Missing ASSETS binding');
      return new Response('Service Unavailable', { status: 503 });
    }
    return env.ASSETS.fetch(request);
  }
};
