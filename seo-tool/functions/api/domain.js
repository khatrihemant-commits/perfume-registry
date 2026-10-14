// Cloudflare Pages Function: /api/domain?domain=example.com
export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const domain = url.searchParams.get('domain');

  if (!domain) {
    return Response.json({ error: 'domain parameter required' }, { status: 400 });
  }

  const cacheKey = `domain:${domain}`;
  const cached = await env.SEO_KV.get(cacheKey, 'json');
  if (cached && cached._ts && Date.now() - cached._ts < 86400000) {
    return Response.json(cached);
  }

  const result = { domain, ip: null, server: null, dns: [], subdomains: [], certificates: [] };

  try {
    // 1. DNS Resolution via Google DNS (free, no key)
    const dnsTypes = ['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME'];
    for (const type of dnsTypes) {
      try {
        const dnsRes = await fetch(`https://dns.google/resolve?name=${domain}&type=${type}`);
        const dnsData = await dnsRes.json();
        if (dnsData.Answer) {
          dnsData.Answer.forEach(a => {
            result.dns.push({ type, value: a.data });
            if (type === 'A' && !result.ip) result.ip = a.data;
          });
        }
      } catch {}
    }

    // 2. HTTP Headers for server info
    try {
      const headRes = await fetch(`https://${domain}`, { method: 'HEAD', redirect: 'follow' });
      result.server = headRes.headers.get('server') || 'Unknown';
      result.ip = result.ip || headRes.headers.get('cf-connecting-ip');
    } catch {}

    // 3. Subdomains via crt.sh (Certificate Transparency, free)
    try {
      const crtRes = await fetch(`https://crt.sh/?q=%25.${domain}&output=json`);
      const crtData = await crtRes.json();
      const subSet = new Set();
      crtData.forEach(cert => {
        const names = (cert.name_value || '').split('\n');
        names.forEach(n => {
          n = n.trim().toLowerCase();
          if (n.endsWith(domain) && n !== domain) subSet.add(n);
        });
        result.certificates.push({
          issuer: cert.issuer_name,
          not_before: cert.not_before,
          not_after: cert.not_after
        });
      });
      result.subdomains = [...subSet].slice(0, 50);
      // Deduplicate certificates
      const seen = new Set();
      result.certificates = result.certificates.filter(c => {
        const key = c.issuer + c.not_before;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }).slice(0, 10);
    } catch {}

    result._ts = Date.now();
    await env.SEO_KV.put(cacheKey, JSON.stringify(result), { expirationTtl: 86400 });
  } catch (e) {
    result.error = e.message;
  }

  return Response.json(result, {
    headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=3600' }
  });
}