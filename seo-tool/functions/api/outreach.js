// Cloudflare Pages Function: /api/outreach (GET, POST, PUT, DELETE)
// Uses Cloudflare KV as free database

export async function onRequestGet(context) {
  const { env } = context;
  const data = await env.SEO_KV.get('outreach:prospects', 'json');
  return Response.json({ prospects: data || [] }, {
    headers: { 'Access-Control-Allow-Origin': '*' }
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const prospect = await request.json();

  if (!prospect.url) {
    return Response.json({ error: 'url required' }, { status: 400 });
  }

  const existing = await env.SEO_KV.get('outreach:prospects', 'json') || [];
  prospect.id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  prospect.addedAt = prospect.addedAt || new Date().toISOString();
  existing.push(prospect);

  await env.SEO_KV.put('outreach:prospects', JSON.stringify(existing));
  return Response.json({ success: true, prospect }, {
    headers: { 'Access-Control-Allow-Origin': '*' }
  });
}

export async function onRequestPut(context) {
  const { request, env } = context;
  const body = await request.json();

  if (body.prospects) {
    await env.SEO_KV.put('outreach:prospects', JSON.stringify(body.prospects));
    return Response.json({ success: true }, {
      headers: { 'Access-Control-Allow-Origin': '*' }
    });
  }

  return Response.json({ error: 'Invalid data' }, { status: 400 });
}

export async function onRequestDelete(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const id = url.searchParams.get('id');

  if (!id) return Response.json({ error: 'id required' }, { status: 400 });

  const existing = await env.SEO_KV.get('outreach:prospects', 'json') || [];
  const filtered = existing.filter(p => p.id !== id);
  await env.SEO_KV.put('outreach:prospects', JSON.stringify(filtered));

  return Response.json({ success: true }, {
    headers: { 'Access-Control-Allow-Origin': '*' }
  });
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}