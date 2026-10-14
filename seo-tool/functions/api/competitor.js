// Cloudflare Pages Function: /api/competitor?domain1=a.com&domain2=b.com
export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const domain1 = url.searchParams.get('domain1');
  const domain2 = url.searchParams.get('domain2');

  if (!domain1 || !domain2) {
    return Response.json({ error: 'domain1 and domain2 required' }, { status: 400 });
  }

  async function getDomainData(domain) {
    const data = { domain, backlinkCount: 0, indexedPages: 0, subdomainCount: 0, ip: null, backlinks: [] };

    try {
      // DNS
      const dnsRes = await fetch(`https://dns.google/resolve?name=${domain}&type=A`);
      const dnsData = await dnsRes.json();
      if (dnsData.Answer) data.ip = dnsData.Answer[0].data;

      // Backlinks from Common Crawl
      const cdxRes = await fetch(
        `https://index.commoncrawl.org/CC-MAIN-2024-51-index?url=*${domain}*&output=json&fl=url&limit=100`,
        { headers: { 'User-Agent': 'SEOTool/1.0' } }
      );
      if (cdxRes.ok) {
        const text = await cdxRes.text();
        const lines = text.trim().split('\n').filter(Boolean);
        const backlinkSet = new Set();
        let indexedCount = 0;
        lines.forEach(line => {
          try {
            const obj = JSON.parse(line);
            if (obj.url) {
              if (obj.url.includes(domain)) indexedCount++;
              else backlinkSet.add(obj.url);
            }
          } catch {}
        });
        data.indexedPages = indexedCount;
        data.backlinks = [...backlinkSet].map(u => ({ sourceUrl: u }));
        data.backlinkCount = data.backlinks.length;
      }

      // Subdomains
      try {
        const crtRes = await fetch(`https://crt.sh/?q=%25.${domain}&output=json`);
        const crtData = await crtRes.json();
        const subs = new Set();
        crtData.forEach(c => {
          (c.name_value || '').split('\n').forEach(n => {
            n = n.trim().toLowerCase();
            if (n.endsWith(domain) && n !== domain) subs.add(n);
          });
        });
        data.subdomainCount = subs.size;
      } catch {}

    } catch (e) {
      data.error = e.message;
    }
    return data;
  }

  const [d1Data, d2Data] = await Promise.all([
    getDomainData(domain1),
    getDomainData(domain2)
  ]);

  return Response.json({ domain1: d1Data, domain2: d2Data }, {
    headers: { 'Access-Control-Allow-Origin': '*' }
  });
}