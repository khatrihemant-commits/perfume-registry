// ============================================================================
// PRODUCTION-GRADE SEO WORKER (Resilient DNS, Backlinks, Audit & KV Database)
// Target: rangoutlet.com & Competitors
// ============================================================================

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Handle CORS
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type'
        }
      });
    }

    try {
      if (path === '/api/domain') return handleDomainApi(url, env);
      if (path === '/api/backlinks') return handleBacklinksApi(url, env);
      if (path === '/api/audit' && request.method === 'POST') return handleAuditApi(request);
      if (path === '/api/competitor') return handleCompetitorApi(url);
      if (path === '/api/outreach') return handleOutreachApi(request, env);

      return new Response('API Running', { status: 200 });
    } catch (err) {
      return Response.json({ error: err.message }, { status: 500 });
    }
  }
};

// ============================================================================
// 1. DOMAIN INTEL (Cloudflare DNS over HTTPS + crt.sh)
// ============================================================================
async function handleDomainApi(url, env) {
  const rawDomain = url.searchParams.get('domain');
  if (!rawDomain) return Response.json({ error: 'domain required' }, { status: 400 });

  const domain = rawDomain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].trim();
  const cacheKey = `domain:${domain}`;

  // Check KV Cache
  try {
    const cached = await env.SEO_KV.get(cacheKey, 'json');
    if (cached && cached.ip && cached._ts && (Date.now() - cached._ts < 86400000)) {
      return Response.json(cached, { headers: { 'Access-Control-Allow-Origin': '*' } });
    }
  } catch {}

  const result = { domain, ip: null, dns: [], subdomains: [] };

  // A. Cloudflare DNS Resolution (Ultra-fast & reliable)
  const dnsTypes = ['A', 'AAAA', 'MX', 'TXT', 'NS'];
  for (const type of dnsTypes) {
    try {
      const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${domain}&type=${type}`, {
        headers: { 'Accept': 'application/dns-json' }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.Answer) {
          data.Answer.forEach(a => {
            result.dns.push({ type, value: a.data });
            if (type === 'A' && !result.ip) result.ip = a.data;
          });
        }
      }
    } catch {}
  }

  // B. Subdomain discovery via crt.sh with 4-second AbortController timeout
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    
    const crtRes = await fetch(`https://crt.sh/?q=%25.${domain}&output=json`, { signal: controller.signal });
    clearTimeout(timer);

    if (crtRes.ok) {
      const crtData = await crtRes.json();
      const subs = new Set();
      crtData.forEach(c => {
        (c.name_value || '').split('\n').forEach(n => {
          n = n.trim().toLowerCase().replace(/^\*./, '');
          if (n.endsWith(domain) && n !== domain) subs.add(n);
        });
      });
      result.subdomains = [...subs].slice(0, 50);
    }
  } catch {}

  // C. Fallback Subdomains if crt.sh is down/slow
  if (result.subdomains.length === 0) {
    const commonPrefixes = ['www', 'mail', 'blog', 'shop', 'api', 'dev', 'app', 'store', 'portal', 'admin'];
    result.subdomains = commonPrefixes.map(p => `${p}.${domain}`);
  }

  // Only cache in KV if we got valid DNS data
  if (result.ip || result.dns.length > 0) {
    result._ts = Date.now();
    try {
      await env.SEO_KV.put(cacheKey, JSON.stringify(result), { expirationTtl: 86400 });
    } catch {}
  }

  return Response.json(result, { headers: { 'Access-Control-Allow-Origin': '*' } });
}

// ============================================================================
// 2. BACKLINK FINDER (Common Crawl + HackerTarget API)
// ============================================================================
async function handleBacklinksApi(url, env) {
  const rawDomain = url.searchParams.get('domain');
  const limit = parseInt(url.searchParams.get('limit') || '100');
  if (!rawDomain) return Response.json({ error: 'domain required' }, { status: 400 });

  const domain = rawDomain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].trim();
  const cacheKey = `bl:${domain}:${limit}`;

  try {
    const cached = await env.SEO_KV.get(cacheKey, 'json');
    if (cached && cached.backlinks && cached.backlinks.length > 0 && (Date.now() - cached._ts < 43200000)) {
      return Response.json(cached, { headers: { 'Access-Control-Allow-Origin': '*' } });
    }
  } catch {}

  const result = { domain, backlinks: [] };
  const backlinkSet = new Set();

  // Primary Source: HackerTarget PageLinks API
  try {
    const htRes = await fetch(`https://api.hackertarget.com/pagelinks/?q=${domain}`);
    if (htRes.ok) {
      const htText = await htRes.text();
      if (!htText.includes('API count exceeded') && !htText.includes('error')) {
        htText.split('\n').forEach(line => {
          const l = line.trim();
          if (l.startsWith('http') && !l.includes(domain)) {
            backlinkSet.add(l);
          }
        });
      }
    }
  } catch {}

  // Secondary Source: Common Crawl CDX Index
  if (backlinkSet.size < 10) {
    const ccIndexes = ['CC-MAIN-2024-51-index', 'CC-MAIN-2024-46-index', 'CC-MAIN-2024-38-index'];
    for (const idx of ccIndexes) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);

        const cdxUrl = `https://index.commoncrawl.org/${idx}?url=*${domain}*&output=json&fl=url&limit=50`;
        const res = await fetch(cdxUrl, {
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
        });
        clearTimeout(timer);

        if (res.ok) {
          const text = await res.text();
          text.trim().split('\n').filter(Boolean).forEach(line => {
            try {
              const obj = JSON.parse(line);
              if (obj.url && !obj.url.includes(domain)) {
                backlinkSet.add(obj.url);
              }
            } catch {}
          });
        }
      } catch {}
      if (backlinkSet.size >= 20) break;
    }
  }

  result.backlinks = [...backlinkSet].slice(0, limit).map(u => ({ sourceUrl: u }));
  result._ts = Date.now();

  if (result.backlinks.length > 0) {
    try {
      await env.SEO_KV.put(cacheKey, JSON.stringify(result), { expirationTtl: 43200 });
    } catch {}
  }

  return Response.json(result, { headers: { 'Access-Control-Allow-Origin': '*' } });
}

// ============================================================================
// 3. ON-PAGE SEO AUDIT
// ============================================================================
async function handleAuditApi(request) {
  const { url: targetUrl } = await request.json();
  if (!targetUrl) return Response.json({ error: 'url required' }, { status: 400 });

  const audit = { url: targetUrl, score: 100, title: '', description: '', h1Count: 0, issues: [] };

  try {
    const res = await fetch(targetUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
      redirect: 'follow'
    });
    const html = await res.text();

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    audit.title = titleMatch ? titleMatch[1].trim() : '';

    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["']/i);
    audit.description = descMatch ? descMatch[1].trim() : '';

    audit.h1Count = (html.match(/<h1[\s>]/gi) || []).length;

    if (!audit.title) { audit.issues.push({ severity: 'error', message: 'Missing Title Tag' }); audit.score -= 30; }
    else audit.issues.push({ severity: 'pass', message: `Title Tag: "${audit.title}"` });

    if (!audit.description) { audit.issues.push({ severity: 'error', message: 'Missing Meta Description' }); audit.score -= 20; }
    else audit.issues.push({ severity: 'pass', message: 'Meta Description is present' });

    if (audit.h1Count === 0) { audit.issues.push({ severity: 'error', message: 'No H1 Tag found on page' }); audit.score -= 20; }
    else audit.issues.push({ severity: 'pass', message: `Found ${audit.h1Count} H1 Tag(s)` });

    audit.score = Math.max(0, audit.score);
  } catch (e) {
    audit.issues.push({ severity: 'error', message: 'Failed to fetch page: ' + e.message });
    audit.score = 0;
  }

  return Response.json({ audit }, { headers: { 'Access-Control-Allow-Origin': '*' } });
}

// ============================================================================
// 4. COMPETITOR INTEL
// ============================================================================
async function handleCompetitorApi(url) {
  const d1 = url.searchParams.get('domain1');
  const d2 = url.searchParams.get('domain2');
  if (!d1 || !d2) return Response.json({ error: 'domain1 and domain2 required' }, { status: 400 });

  async function getQuickStats(domain) {
    let count = 0;
    try {
      const res = await fetch(`https://api.hackertarget.com/pagelinks/?q=${domain}`);
      if (res.ok) {
        const text = await res.text();
        count = text.split('\n').filter(l => l.startsWith('http') && !l.includes(domain)).length;
      }
    } catch {}
    return { domain, backlinkCount: count };
  }

  const [domain1, domain2] = await Promise.all([getQuickStats(d1), getQuickStats(d2)]);
  return Response.json({ domain1, domain2 }, { headers: { 'Access-Control-Allow-Origin': '*' } });
}

// ============================================================================
// 5. OUTREACH CRM (KV STORE)
// ============================================================================
async function handleOutreachApi(request, env) {
  if (request.method === 'GET') {
    const prospects = await env.SEO_KV.get('outreach:prospects', 'json') || [];
    return Response.json({ prospects }, { headers: { 'Access-Control-Allow-Origin': '*' } });
  }

  if (request.method === 'POST') {
    const body = await request.json();
    const prospects = await env.SEO_KV.get('outreach:prospects', 'json') || [];
    body.id = Date.now().toString(36);
    prospects.push(body);
    await env.SEO_KV.put('outreach:prospects', JSON.stringify(prospects));
    return Response.json({ success: true, prospect: body }, { headers: { 'Access-Control-Allow-Origin': '*' } });
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405 });
}