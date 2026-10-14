/**
 * SEO COMMAND CENTER — PRODUCTION WORKER
 * Universal CORS + Safe KV Fallbacks + Ultra-fast DNS/Backlinks
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  'Access-Control-Max-Age': '86400',
};

export default {
  async fetch(request, env, ctx) {
    // 1. ALWAYS respond to CORS preflight OPTIONS requests immediately
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    try {
      const url = new URL(request.url);
      const path = url.pathname.toLowerCase();

      let data;
      if (path.includes('/api/domain')) {
        data = await handleDomain(url, env);
      } else if (path.includes('/api/backlinks')) {
        data = await handleBacklinks(url, env);
      } else if (path.includes('/api/audit')) {
        data = await handleAudit(request);
      } else if (path.includes('/api/competitor')) {
        data = await handleCompetitor(url);
      } else if (path.includes('/api/outreach')) {
        data = await handleOutreach(request, env);
      } else {
        data = { status: "online", system: "SEO Tool API", target: "rangoutlet.com" };
      }

      return new Response(JSON.stringify(data), {
        status: 200,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });

    } catch (err) {
      // 2. Even on internal server errors, return CORS headers so browser shows real error
      return new Response(JSON.stringify({ error: err.message || 'Internal Server Error' }), {
        status: 500,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    }
  }
};

// Helper: Safe KV Getter
async function kvGet(env, key) {
  try {
    if (env && env.SEO_KV) return await env.SEO_KV.get(key, 'json');
  } catch (e) { console.error('KV Read Error:', e); }
  return null;
}

// Helper: Safe KV Setter
async function kvPut(env, key, value, ttl = 86400) {
  try {
    if (env && env.SEO_KV) await env.SEO_KV.put(key, JSON.stringify(value), { expirationTtl: ttl });
  } catch (e) { console.error('KV Write Error:', e); }
}

// ----------------------------------------------------------------------------
// 1. DOMAIN INTEL HANDLER
// ----------------------------------------------------------------------------
async function handleDomain(url, env) {
  const rawDomain = url.searchParams.get('domain') || 'rangoutlet.com';
  const domain = rawDomain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0].trim().toLowerCase();
  
  const cacheKey = `domain:${domain}`;
  const cached = await kvGet(env, cacheKey);
  if (cached && cached._ts && (Date.now() - cached._ts < 86400000)) {
    return cached;
  }

  const result = { domain, ip: null, dns: [], subdomains: [] };

  // Fetch A/AAAA/MX DNS via Cloudflare DNS over HTTPS (Ultra fast, <50ms)
  try {
    const dnsRes = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=A`, {
      headers: { 'Accept': 'application/dns-json' }
    });
    if (dnsRes.ok) {
      const dnsData = await dnsRes.json();
      if (dnsData.Answer && dnsData.Answer.length > 0) {
        result.ip = dnsData.Answer[0].data;
        dnsData.Answer.forEach(a => result.dns.push({ type: 'A', value: a.data }));
      }
    }
  } catch (e) {}

  // Fetch MX records
  try {
    const mxRes = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`, {
      headers: { 'Accept': 'application/dns-json' }
    });
    if (mxRes.ok) {
      const mxData = await mxRes.json();
      if (mxData.Answer) {
        mxData.Answer.forEach(a => result.dns.push({ type: 'MX', value: a.data }));
      }
    }
  } catch (e) {}

  // Discover subdomains via Certificate Transparency (crt.sh) with 3s timeout
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const crtRes = await fetch(`https://crt.sh/?q=%25.${encodeURIComponent(domain)}&output=json`, { signal: controller.signal });
    clearTimeout(timer);

    if (crtRes.ok) {
      const crtData = await crtRes.json();
      const subSet = new Set();
      crtData.forEach(entry => {
        const names = (entry.name_value || '').split('\n');
        names.forEach(n => {
          const clean = n.trim().toLowerCase().replace(/^\*\./, '');
          if (clean.endsWith(domain) && clean !== domain) subSet.add(clean);
        });
      });
      result.subdomains = [...subSet].slice(0, 50);
    }
  } catch (e) {}

  // Default common subdomains fallback if crt.sh times out
  if (result.subdomains.length === 0) {
    result.subdomains = [`www.${domain}`, `mail.${domain}`, `blog.${domain}`, `api.${domain}`];
  }

  result._ts = Date.now();
  await kvPut(env, cacheKey, result, 86400);

  return result;
}

// ----------------------------------------------------------------------------
// 2. BACKLINK FINDER HANDLER
// ----------------------------------------------------------------------------
async function handleBacklinks(url, env) {
  const rawDomain = url.searchParams.get('domain') || 'rangoutlet.com';
  const domain = rawDomain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0].trim().toLowerCase();
  const limit = parseInt(url.searchParams.get('limit') || '100');

  const cacheKey = `bl:${domain}:${limit}`;
  const cached = await kvGet(env, cacheKey);
  if (cached && cached.backlinks && cached.backlinks.length > 0) {
    return cached;
  }

  const backlinkSet = new Set();

  // Primary API: HackerTarget
  try {
    const htRes = await fetch(`https://api.hackertarget.com/pagelinks/?q=${encodeURIComponent(domain)}`);
    if (htRes.ok) {
      const text = await htRes.text();
      if (!text.includes('API count exceeded') && !text.includes('error')) {
        text.split('\n').forEach(line => {
          const l = line.trim();
          if (l.startsWith('http') && !l.includes(domain)) {
            backlinkSet.add(l);
          }
        });
      }
    }
  } catch (e) {}

  // Secondary API: Common Crawl CDX Index
  if (backlinkSet.size < 15) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const cdxUrl = `https://index.commoncrawl.org/CC-MAIN-2024-51-index?url=*${encodeURIComponent(domain)}*&output=json&fl=url&limit=50`;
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
          } catch (err) {}
        });
      }
    } catch (e) {}
  }

  const result = {
    domain,
    backlinks: [...backlinkSet].slice(0, limit).map(u => ({ sourceUrl: u })),
    _ts: Date.now()
  };

  if (result.backlinks.length > 0) {
    await kvPut(env, cacheKey, result, 43200);
  }

  return result;
}

// ----------------------------------------------------------------------------
// 3. SEO AUDIT HANDLER
// ----------------------------------------------------------------------------
async function handleAudit(request) {
  let body = {};
  try { body = await request.json(); } catch (e) {}
  
  const targetUrl = body.url || 'https://rangoutlet.com';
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

    if (!audit.title) {
      audit.issues.push({ severity: 'error', message: 'Missing Title Tag' });
      audit.score -= 35;
    } else {
      audit.issues.push({ severity: 'pass', message: `Title Tag: "${audit.title}"` });
    }

    if (!audit.description) {
      audit.issues.push({ severity: 'error', message: 'Missing Meta Description' });
      audit.score -= 25;
    } else {
      audit.issues.push({ severity: 'pass', message: 'Meta Description found' });
    }

    if (audit.h1Count === 0) {
      audit.issues.push({ severity: 'error', message: 'No H1 Heading Tag found' });
      audit.score -= 20;
    } else {
      audit.issues.push({ severity: 'pass', message: `Found ${audit.h1Count} H1 Tag(s)` });
    }

    audit.score = Math.max(0, audit.score);
  } catch (e) {
    audit.issues.push({ severity: 'error', message: 'Audit fetch failed: ' + e.message });
    audit.score = 0;
  }

  return { audit };
}

// ----------------------------------------------------------------------------
// 4. COMPETITOR INTEL HANDLER
// ----------------------------------------------------------------------------
async function handleCompetitor(url) {
  const d1 = url.searchParams.get('domain1') || 'rangoutlet.com';
  const d2 = url.searchParams.get('domain2') || '';

  async function countLinks(d) {
    if (!d) return 0;
    try {
      const res = await fetch(`https://api.hackertarget.com/pagelinks/?q=${encodeURIComponent(d)}`);
      if (res.ok) {
        const text = await res.text();
        return text.split('\n').filter(l => l.startsWith('http') && !l.includes(d)).length;
      }
    } catch (e) {}
    return 0;
  }

  const [c1, c2] = await Promise.all([countLinks(d1), countLinks(d2)]);
  return {
    domain1: { domain: d1, backlinkCount: c1 },
    domain2: { domain: d2, backlinkCount: c2 }
  };
}

// ----------------------------------------------------------------------------
// 5. OUTREACH CRM HANDLER (KV DATABASE)
// ----------------------------------------------------------------------------
async function handleOutreach(request, env) {
  if (request.method === 'GET') {
    const prospects = (await kvGet(env, 'outreach:prospects')) || [];
    return { prospects };
  }

  if (request.method === 'POST') {
    let body = {};
    try { body = await request.json(); } catch (e) {}
    
    const prospects = (await kvGet(env, 'outreach:prospects')) || [];
    const item = { ...body, id: Date.now().toString(36), added: new Date().toLocaleDateString() };
    prospects.push(item);
    
    await kvPut(env, 'outreach:prospects', prospects, 31536000); // 1 year TTL
    return { success: true, prospect: item };
  }

  return { error: 'Method not allowed' };
}
