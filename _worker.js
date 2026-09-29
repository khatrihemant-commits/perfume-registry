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
    if (new URL(request.url).pathname === '/.well-known/indexing-deployment.txt') {
      if (!['GET', 'HEAD'].includes(request.method)) {
        return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
      }
      if (!env.ASSETS || typeof env.ASSETS.fetch !== 'function') {
        return new Response('Service Unavailable', { status: 503 });
      }
      const asset = await env.ASSETS.fetch(request);
      if (!asset.ok) return asset;
      const headers = new Headers(asset.headers);
      headers.set('Cache-Control', 'no-store');
      headers.set('Content-Type', 'text/plain; charset=utf-8');
      headers.set('X-Content-Type-Options', 'nosniff');
      return new Response(request.method === 'HEAD' ? null : asset.body, {
        status: asset.status, headers
      });
    }
    if (!env.ASSETS || typeof env.ASSETS.fetch !== 'function') {
      console.error('Missing ASSETS binding');
      return new Response('Service Unavailable', { status: 503 });
    }
    return env.ASSETS.fetch(request);
  }
};
