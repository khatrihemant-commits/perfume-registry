// Cloudflare Pages Function: /api/backlinks?domain=example.com&limit=200
export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const domain = url.searchParams.get('domain');
  const limit = parseInt(url.searchParams.get('limit') || '100');

  if (!domain) {
    return Response.json({ error: 'domain parameter required' }, { status: 400 });
  }

  const cacheKey = `backlinks:${domain}:${limit}`;
  const cached = await env.SEO_KV.get(cacheKey, 'json');
  if (cached && cached._ts && Date.now() - cached._ts < 43200000) {
    return Response.json(cached);
  }

  const result = { domain, backlinks: [], indexedPages: 0 };

  try {
    // 1. Common Crawl CDX API — find all indexed pages for this domain
    // This tells us how many pages of the domain are in the web index
    const cdxUrl = `https://index.commoncrawl.org/CC-MAIN-2024-51-index?url=${domain}/*&output=json&fl=url&limit=${limit}`;
    try {
      const cdxRes = await fetch(cdxUrl, {
        headers: { 'User-Agent': 'SEOTool/1.0' }
      });
      if (cdxRes.ok) {
        const text = await cdxRes.text();
        const lines = text.trim().split('\n').filter(Boolean);
        const pages = lines.map(line => {
          try { return JSON.parse(line); } catch { return null; }
        }).filter(Boolean);
        result.indexedPages = pages.length;
      }
    } catch {}

    // 2. Common Crawl — search for pages that LINK TO this domain
    // We search for the domain as a URL pattern across the index
    const backlinkSearches = [
      `https://index.commoncrawl.org/CC-MAIN-2024-51-index?url=*${domain}*&output=json&fl=url&limit=${limit}`,
      `https://index.commoncrawl.org/CC-MAIN-2024-46-index?url=*${domain}*&output=json&fl=url&limit=${limit}`,
      `https://index.commoncrawl.org/CC-MAIN-2024-42-index?url=*${domain}*&output=json&fl=url&limit=${limit}`
    ];

    const backlinkSet = new Set();

    for (const searchUrl of backlinkSearches) {
      try {
        const res = await fetch(searchUrl, {
          headers: { 'User-Agent': 'SEOTool/1.0' }
        });
        if (res.ok) {
          const text = await res.text();
          const lines = text.trim().split('\n').filter(Boolean);
          lines.forEach(line => {
            try {
              const obj = JSON.parse(line);
              if (obj.url && !obj.url.includes(domain)) {
                backlinkSet.add(obj.url);
              }
            } catch {}
          });
        }
      } catch {}
    }

    // 3. HackerTarget PageLinks API (free, 100 req/day)
    try {
      const htRes = await fetch(`https://api.hackertarget.com/pagelinks/?q=${domain}`);
      const htText = await htRes.text();
      if (!htText.includes('error') && !htText.includes('API count exceeded')) {
        const links = htText.trim().split('\n').filter(l => l.startsWith('http'));
        links.forEach(l => backlinkSet.add(l));
      }
    } catch {}

    result.backlinks = [...backlinkSet].slice(0, limit).map(url => ({
      sourceUrl: url,
      discoveredAt: new Date().toISOString()
    }));

    result._ts = Date.now();
    await env.SEO_KV.put(cacheKey, JSON.stringify(result), { expirationTtl: 43200 });
  } catch (e) {
    result.error = e.message;
  }

  return Response.json(result, {
    headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=3600' }
  });
}