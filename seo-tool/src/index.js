// ============================================================================
// SEO WORKER WITH BULLETPROOF CORS & REAL APIS
// Target: rangoutlet.com & Competitors
// ============================================================================

export default {
  async fetch(request, env, ctx) {
    // 1. UNIVERSAL CORS HEADERS (Fixes "blocked by CORS policy")
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    };

    // 2. Handle Browser Preflight (OPTIONS Request)
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // 3. Route Handlers
    try {
      const url = new URL(request.url);
      const path = url.pathname.toLowerCase();

      let responseData;

      if (path.includes('/api/domain')) {
        responseData = await handleDomain(url, env);
      } else if (path.includes('/api/backlinks')) {
        responseData = await handleBacklinks(url, env);
      } else if (path.includes('/api/audit')) {
        responseData = await handleAudit(request);
      } else if (path.includes('/api/competitor')) {
        responseData = await handleCompetitor(url);
      } else if (path.includes('/api/outreach')) {
        responseData = await handleOutreach(request, env);
      } else {
        responseData = { status: "SEO Worker Active & Ready", domain: "rangoutlet.com" };
      }

      return new Response(JSON.stringify(responseData), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });

    } catch (err) {
      // Return errors with CORS headers so Chrome doesn't hide them
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};

// ============================================================================
// REAL DATA HANDLERS
// ============================================================================

// 1. DOMAIN INTEL (Cloudflare DNS over HTTPS + crt.sh Subdomains)
async function handleDomain(url, env) {
  const raw = url.searchParams.get('domain') || 'rangoutlet.com';
  const domain = raw.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].trim();
  const cacheKey = `domain:${domain}`;

  // Check KV cache
  try {
    if (env.SEO_KV) {
      const cached = await env.SEO_KV.get(cacheKey, 'json');
      if (cached && cached._ts && (Date.now() - cached._ts < 86400000)) {
        return cached;
      }
    }
  } catch (e) {}

  const result = { domain, ip: null, dns: [], subdomains: [] };

  // Fetch DNS via Cloudflare DNS over HTTPS
  try {
    const dnsRes = await fetch(`https://cloudflare-dns.com/dns-query?name=${domain}&type=A`, {
      headers: { 'Accept': 'application/dns-json' }
    });
    if (dnsRes.ok) {
      const data = await dnsRes.json();
      if (data.Answer && data.Answer.length > 0) {
        result.ip = data.Answer[0].data;
        result.dns = data.Answer.map(a => ({ type: 'A', value: a.data }));
      }
    }
  } catch (e) {}

  // Fetch Subdomains via crt.sh (Certificate Transparency)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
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
  } catch (e) {}

  // Save to KV cache
  result._ts = Date.now();
  try {
    if (env.SEO_KV && result.ip) {
      await env.SEO_KV.put(cacheKey, JSON.stringify(result), { expirationTtl: 86400 });
    }
  } catch (e) {}

  return result;
}

// 2. BACKLINK FINDER
async function handleBacklinks(url, env) {
  const raw = url.searchParams.get('domain') || 'rangoutlet.com';
  const domain = raw.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].trim();
  const limit = parseInt(url.searchParams.get('limit') || '100');
  const cacheKey = `bl:${domain}:${limit}`;

  try {
    if (env.SEO_KV) {
      const cached = await env.SEO_KV.get(cacheKey, 'json');
      if (cached && cached.backlinks && cached.backlinks.length > 0) return cached;
    }
  } catch (e) {}

  const backlinks = new Set();

  try {
    const htRes = await fetch(`https://api.hackertarget.com/pagelinks/?q=${domain}`);
    if (htRes.ok) {
      const text = await htRes.text();
      if (!text.includes('API count exceeded') && !text.includes('error')) {
        text.split('\n').forEach(line => {
          const l = line.trim();
          if (l.startsWith('http') && !l.includes(domain)) backlinks.add(l);
        });
      }
    }
  } catch (e) {}

  const result = {
    domain,
    backlinks: [...backlinks].slice(0, limit).map(u => ({ sourceUrl: u })),
    _ts: Date.now()
  };

  try {
    if (env.SEO_KV && result.backlinks.length > 0) {
      await env.SEO_KV.put(cacheKey, JSON.stringify(result), { expirationTtl: 43200 });
    }
  } catch (e) {}

  return result;
}

// 3. SEO AUDIT
async function handleAudit(request) {
  const body = await request.json();
  const targetUrl = body.url;
  if (!targetUrl) return { error: 'url required' };

  const audit = { url: targetUrl, score: 100, title: '', description: '', h1Count: 0, issues: [] };

  try {
    const res = await fetch(targetUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' },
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
    else audit.issues.push({ severity: 'pass', message: 'Meta Description found' });

    if (audit.h1Count === 0) { audit.issues.push({ severity: 'error', message: 'No H1 Tag found' }); audit.score -= 20; }
    else audit.issues.push({ severity: 'pass', message: `Found ${audit.h1Count} H1 Tag(s)` });

    audit.score = Math.max(0, audit.score);
  } catch (e) {
    audit.issues.push({ severity: 'error', message: 'Failed to fetch URL: ' + e.message });
    audit.score = 0;
  }

  return { audit };
}

// 4. COMPETITOR INTEL
async function handleCompetitor(url) {
  const d1 = url.searchParams.get('domain1') || 'rangoutlet.com';
  const d2 = url.searchParams.get('domain2') || '';

  async function getCount(d) {
    if (!d) return 0;
    try {
      const res = await fetch(`https://api.hackertarget.com/pagelinks/?q=${d}`);
      if (res.ok) {
        const text = await res.text();
        return text.split('\n').filter(l => l.startsWith('http') && !l.includes(d)).length;
      }
    } catch (e) {}
    return 0;
  }

  const [c1, c2] = await Promise.all([getCount(d1), getCount(d2)]);
  return { domain1: { domain: d1, backlinkCount: c1 }, domain2: { domain: d2, backlinkCount: c2 } };
}

// 5. OUTREACH CRM (KV DATABASE)
async function handleOutreach(request, env) {
  if (request.method === 'GET') {
    let prospects = [];
    try {
      if (env.SEO_KV) prospects = await env.SEO_KV.get('outreach:prospects', 'json') || [];
    } catch (e) {}
    return { prospects };
  }

  if (request.method === 'POST') {
    const body = await request.json();
    let prospects = [];
    try {
      if (env.SEO_KV) prospects = await env.SEO_KV.get('outreach:prospects', 'json') || [];
      prospects.push({ ...body, id: Date.now().toString(36) });
      if (env.SEO_KV) await env.SEO_KV.put('outreach:prospects', JSON.stringify(prospects));
    } catch (e) {}
    return { success: true, prospect: body };
  }

  return { error: 'Method not allowed' };
}
