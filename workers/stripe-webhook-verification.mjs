/* Server-only Stripe webhook verification. No SDK, provider call or payment mutation. */
const stripeWebhookLimit = 1024 * 1024;
const stripeWebhookError = (error, status) => Response.json({error}, {status, headers:{'Cache-Control':'no-store'}});

export async function stripeWebhookGuard(request, env, now = Date.now()) {
  if (request.method !== 'POST') return stripeWebhookError('Method not allowed', 405);
  if (typeof env.STRIPE_WEBHOOK_SECRET !== 'string' || !env.STRIPE_WEBHOOK_SECRET) {
    return stripeWebhookError('Webhook verification unavailable', 503);
  }
  const header = request.headers.get('Stripe-Signature') || '';
  if (!header || header.length > 8192) return stripeWebhookError('Invalid webhook signature', 400);
  const timestamps = [], signatures = [];
  for (const part of header.split(',')) {
    const match = part.trim().match(/^([^=]+)=(.*)$/);
    if (!match) return stripeWebhookError('Invalid webhook signature', 400);
    if (match[1] === 't') timestamps.push(match[2]);
    if (match[1] === 'v1') signatures.push(match[2]);
  }
  if (timestamps.length !== 1 || !/^\d{1,12}$/.test(timestamps[0]) || !signatures.length || signatures.length > 16 ||
      signatures.some(s => !/^[a-fA-F0-9]{64}$/.test(s)) ||
      Math.abs(now / 1000 - Number(timestamps[0])) > 300) {
    return stripeWebhookError('Invalid webhook signature', 400);
  }
  let reader, timer;
  try {
    // Read a clone: the unchanged handler still receives the exact original request.
    const copy = request.clone();
    reader = copy.body?.getReader();
    const chunks = []; let size = 0;
    await Promise.race([(async () => {
      if (!reader) return;
      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > stripeWebhookLimit) throw Error('size');
        chunks.push(value);
      }
    })(), new Promise((_, reject) => { timer = setTimeout(() => reject(Error('deadline')), 5000); })]);
    const prefix = new TextEncoder().encode(timestamps[0] + '.');
    const signed = new Uint8Array(prefix.length + size);
    signed.set(prefix); let offset = prefix.length;
    for (const chunk of chunks) { signed.set(chunk, offset); offset += chunk.length; }
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.STRIPE_WEBHOOK_SECRET),
      {name:'HMAC', hash:'SHA-256'}, false, ['verify']);
    for (const signature of signatures) {
      const bytes = Uint8Array.from(signature.match(/../g), h => parseInt(h, 16));
      if (await crypto.subtle.verify('HMAC', key, bytes, signed)) return null;
    }
    return stripeWebhookError('Invalid webhook signature', 400);
  } catch (_) {
    return stripeWebhookError('Invalid or unreadable webhook request', 400);
  } finally {
    clearTimeout(timer);
    // Do not await tee cancellation: it can wait for the untouched original branch.
    if (reader) void reader.cancel().catch(() => {});
  }
}
