// Cloudflare Pages Function: POST /api/audit { url: "https://..." }
export async function onRequestPost(context) {
  const { request } = context;

  let body;
  try { body = await request.json(); } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const targetUrl = body.url;
  if (!targetUrl) {
    return Response.json({ error: 'url required' }, { status: 400 });
  }

  const audit = {
    url: targetUrl,
    score: 0,
    title: '', description: '', canonical: '', language: '',
    viewport: false, charset: '', https: targetUrl.startsWith('https'),
    h1Count: 0, h2Count: 0, h3Count: 0,
    imageCount: 0, imagesWithoutAlt: 0,
    internalLinks: 0, externalLinks: 0,
    wordCount: 0, robotsMeta: '', ogTitle: '', twitterCard: '',
    favicon: false, pageSize: 0,
    issues: []
  };

  let score = 100;

  try {
    const res = await fetch(targetUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SEOTool/1.0)' },
      redirect: 'follow'
    });

    const html = await res.text();
    audit.pageSize = new Blob([html]).size;

    // Parse meta tags
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    audit.title = titleMatch ? titleMatch[1].trim() : '';

    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["']/i);
    audit.description = descMatch ? descMatch[1].trim() : '';

    const canonMatch = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([\s\S]*?)["']/i);
    audit.canonical = canonMatch ? canonMatch[1] : '';

    const langMatch = html.match(/<html[^>]*lang=["']([\s\S]*?)["']/i);
    audit.language = langMatch ? langMatch[1] : '';

    audit.viewport = /<meta[^>]*name=["']viewport["']/i.test(html);
    const charsetMatch = html.match(/charset=["']?([\w-]+)/i);
    audit.charset = charsetMatch ? charsetMatch[1] : '';

    // Headings
    audit.h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    audit.h2Count = (html.match(/<h2[\s>]/gi) || []).length;
    audit.h3Count = (html.match(/<h3[\s>]/gi) || []).length;

    // Images
    const imgTags = html.match(/<img[^>]*>/gi) || [];
    audit.imageCount = imgTags.length;
    audit.imagesWithoutAlt = imgTags.filter(img => !/alt=["'][^"']+["']/i.test(img)).length;

    // Links
    const linkTags = html.match(/<a[^>]*href=["']([^"']+)["']/gi) || [];
    const targetDomain = new URL(targetUrl).hostname;
    linkTags.forEach(link => {
      const hrefMatch = link.match(/href=["']([^"']+)["']/i);
      if (hrefMatch) {
        try {
          const linkUrl = new URL(hrefMatch[1], targetUrl);
          if (linkUrl.hostname === targetDomain) audit.internalLinks++;
          else audit.externalLinks++;
        } catch { audit.internalLinks++; }
      }
    });

    // Word count
    const textContent = html.replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ');
    audit.wordCount = textContent.split(/\s+/).filter(Boolean).length;

    // Social tags
    const ogMatch = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([\s\S]*?)["']/i);
    audit.ogTitle = ogMatch ? ogMatch[1] : '';

    const twMatch = html.match(/<meta[^>]*name=["']twitter:card["'][^>]*content=["']([\s\S]*?)["']/i);
    audit.twitterCard = twMatch ? twMatch[1] : '';

    const robotsMatch = html.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([\s\S]*?)["']/i);
    audit.robotsMeta = robotsMatch ? robotsMatch[1] : '';

    audit.favicon = /<link[^>]*rel=["'](?:shortcut )?icon["']/i.test(html);

    // --- SCORING ---
    if (!audit.title) { audit.issues.push({ severity: 'error', message: 'Missing <title> tag' }); score -= 15; }
    else if (audit.title.length < 10) { audit.issues.push({ severity: 'warn', message: `Title too short (${audit.title.length} chars). Aim for 30-60.` }); score -= 5; }
    else if (audit.title.length > 70) { audit.issues.push({ severity: 'warn', message: `Title too long (${audit.title.length} chars). Keep under 60.` }); score -= 3; }
    else { audit.issues.push({ severity: 'pass', message: `Title is good (${audit.title.length} chars)` }); }

    if (!audit.description) { audit.issues.push({ severity: 'error', message: 'Missing meta description' }); score -= 10; }
    else if (audit.description.length < 50) { audit.issues.push({ severity: 'warn', message: 'Meta description too short' }); score -= 3; }
    else { audit.issues.push({ severity: 'pass', message: `Meta description OK (${audit.description.length} chars)` }); }

    if (audit.h1Count === 0) { audit.issues.push({ severity: 'error', message: 'No H1 tag found' }); score -= 10; }
    else if (audit.h1Count > 1) { audit.issues.push({ severity: 'warn', message: `Multiple H1 tags (${audit.h1Count}). Use only one.` }); score -= 5; }
    else { audit.issues.push({ severity: 'pass', message: 'Single H1 tag found' }); }

    if (audit.h2Count === 0) { audit.issues.push({ severity: 'warn', message: 'No H2 tags. Use subheadings for structure.' }); score -= 3; }
    else { audit.issues.push({ severity: 'pass', message: `${audit.h2Count} H2 tags found` }); }

    if (audit.imagesWithoutAlt > 0) { audit.issues.push({ severity: 'warn', message: `${audit.imagesWithoutAlt} images missing alt text` }); score -= 5; }
    else if (audit.imageCount > 0) { audit.issues.push({ severity: 'pass', message: 'All images have alt text' }); }

    if (!audit.https) { audit.issues.push({ severity: 'error', message: 'Not using HTTPS' }); score -= 10; }
    else { audit.issues.push({ severity: 'pass', message: 'HTTPS enabled' }); }

    if (!audit.viewport) { audit.issues.push({ severity: 'error', message: 'Missing viewport meta tag (not mobile-friendly)' }); score -= 10; }
    else { audit.issues.push({ severity: 'pass', message: 'Viewport meta tag set' }); }

    if (!audit.canonical) { audit.issues.push({ severity: 'warn', message: 'No canonical URL set' }); score -= 3; }
    else { audit.issues.push({ severity: 'pass', message: 'Canonical URL set' }); }

    if (!audit.ogTitle) { audit.issues.push({ severity: 'warn', message: 'Missing Open Graph tags (social sharing)' }); score -= 3; }
    else { audit.issues.push({ severity: 'pass', message: 'Open Graph tags present' }); }

    if (!audit.twitterCard) { audit.issues.push({ severity: 'warn', message: 'Missing Twitter Card meta' }); score -= 2; }

    if (!audit.favicon) { audit.issues.push({ severity: 'warn', message: 'No favicon found' }); score -= 2; }

    if (audit.wordCount < 300) { audit.issues.push({ severity: 'warn', message: `Low word count (${audit.wordCount}). Aim for 300+` }); score -= 5; }
    else { audit.issues.push({ severity: 'pass', message: `Good content length (${audit.wordCount} words)` }); }

    if (audit.internalLinks < 3) { audit.issues.push({ severity: 'warn', message: `Few internal links (${audit.internalLinks}). Add more.` }); score -= 3; }

    if (audit.pageSize > 500000) { audit.issues.push({ severity: 'warn', message: `Large page size (${(audit.pageSize / 1024).toFixed(0)}KB). Optimize.` }); score -= 3; }

    audit.score = Math.max(0, Math.min(100, score));

  } catch (e) {
    audit.issues.push({ severity: 'error', message: `Failed to fetch page: ${e.message}` });
    audit.score = 0;
  }

  return Response.json({ audit }, {
    headers: { 'Access-Control-Allow-Origin': '*' }
  });
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }
  });
}