#!/usr/bin/env node
// EXPERIMENTAL ONLY: not production-ready; see docs/orders-item-recovery-draft.md.
// Offline, fail-closed patcher for the owner's current single-file orders Worker.
// Does not deploy or copy the supplied source into the repository.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import os from 'node:os';

const helper = `
// Pending Stripe line-item snapshot. This preserves checkout input; it does NOT
// authenticate the cart or replace server-side catalog/price verification.
async function savePendingStripeItems(store,intent,orderId,body,totalCents) {
  if (!store || !intent?.id || !intent.client_secret || !Array.isArray(body.items) || !body.items.length || body.items.length > 100) throw Error('Order item storage unavailable');
  if(!Number.isSafeInteger(totalCents)||totalCents<50||!/^PR-[a-zA-Z0-9-]{1,100}$/.test(String(orderId))) throw Error('Invalid order');
  const items=body.items.map(item=>{
    const id=String(item.id||''); const quantity=Number(item.quantity); const price=Number(item.price);
    if(!/^[a-zA-Z0-9_-]{1,100}$/.test(id)||!Number.isSafeInteger(quantity)||quantity<1||quantity>100||!Number.isFinite(price)||price<=0||price>100000||Math.abs(price*100-Math.round(price*100))>1e-7) throw Error('Invalid order item');
    return {id,name:String(item.name||'Fragrance').slice(0,200),brand:String(item.brand||'').slice(0,100),quantity,price};
  });
  const toCents=value=>{const n=Number(value);if(!Number.isFinite(n)||n<0||Math.abs(n*100-Math.round(n*100))>1e-7) throw Error('Invalid order amount');return Math.round(n*100);};
  const subtotal=items.reduce((sum,item)=>sum+Math.round(item.price*100)*item.quantity,0);
  if(toCents(body.subtotal)!==subtotal||subtotal+toCents(body.shipping)-toCents(body.discount)!==totalCents) throw Error('Order totals do not reconcile');
  await store.put('pending_payment:'+intent.id,JSON.stringify({orderId:String(orderId),totalCents,items,subtotal:body.subtotal,shipping:body.shipping,discount:body.discount,promo:body.promo}),{expirationTtl:2592000});
}
async function loadPendingStripeItems(store,intent,orderId) {
  if (!store) throw Error('Order item storage unavailable');
  const pending=safeParseJSON(await store.get('pending_payment:'+intent.id),null);
  if (!pending || pending.orderId!==String(orderId) || pending.totalCents!==intent.amount || !Array.isArray(pending.items) || !pending.items.length) throw Error('Order items not available for reconciliation');
  return pending;
}
`;
function once(source, oldText, newText) {
 if(source.split(oldText).length!==2) throw Error('Unexpected Worker structure; no output written.');
 return source.replace(oldText,()=>newText);
}
export function patch(source) {
 // Cloudflare dashboard exports may use Windows line endings.
 source=source.replace(/\r\n/g,'\n');
 if(source.includes('async function savePendingStripeItems(')) throw Error('Already patched; no output written.');
 // A missing configured secret must never fall back to a literal credential.
 const stripeKey=/const stripeSecretKey = env\.STRIPE_SECRET_KEY \|\| '[^']*';/g;
 if([...source.matchAll(stripeKey)].length!==1) throw Error('Unexpected Stripe secret configuration; no output written.');
 source=source.replace(stripeKey, "const stripeSecretKey = env.STRIPE_SECRET_KEY;\n  if (!stripeSecretKey) return json({ error: 'Payment configuration unavailable' }, 503);");
 source=once(source,'async function handleStripeWebhook(request, env, store, ctx) {',helper+'\nasync function handleStripeWebhook(request, env, store, ctx) {');
 source=once(source,"      const amountTotal = (intent.amount / 100);", "      const amountTotal = (intent.amount / 100);\n      const pending = await loadPendingStripeItems(store, intent, orderId);");
 source=once(source,`        itemsTotal: amountTotal,
        shipping: 0,
        discount: 0`, `        items: pending.items,
        itemsTotal: pending.subtotal,
        shipping: pending.shipping,
        discount: pending.discount,
        promo: pending.promo`);
 // Retain already-fulfilled fields on a replay when the existing KV snapshot is visible.
 source=once(source,`      const orderData = normalizeOrder({`, `      const existingOrder = (await fetchAllOrders(store)).find(o => o.orderId === orderId);
      const orderData = normalizeOrder({
        ...existingOrder,`);
 source=once(source,`        status: 'paid',
        paymentGateway: 'stripe',`, `        status: existingOrder?.status === 'shipped' ? 'shipped' : 'paid',
        paymentGateway: 'stripe',`);
 source=once(source,`        shippingAddress: intent.shipping?.address || {},`, `        shippingAddress: existingOrder?.shippingAddress?.line1 ? existingOrder.shippingAddress : (intent.shipping?.address || {}),`);
 // Keep the recovery snapshot for Stripe retries and investigations; no delete.
 source=once(source,`          store.put('index:orders', JSON.stringify(updated)),
          store.delete(\`pending_payment:\${intent.id}\`).catch(() => null)`, `          store.put('index:orders', JSON.stringify(updated))`);
 // Stripe must retry temporary KV misses/write failures rather than acknowledging loss.
 source=once(source,`    return json({ received: true, notice: err.message }, 200);`, `    return json({ error: 'Order reconciliation pending' }, 503);`);
 source=once(source,`  if (intent.error) return json({ error: intent.error.message }, 400);
  return json({ success: true, clientSecret: intent.client_secret, orderId });`, `  if (intent.error) return json({ error: intent.error.message }, 400);
  try { await savePendingStripeItems(store,intent,orderId,body,totalCents); }
  catch (_) { return json({ error: 'Order items could not be saved. Please retry checkout.' }, 503); }
  return json({ success: true, clientSecret: intent.client_secret, orderId });`);
 return source;
}
export function prepare(input,output){
 if(!input||!output||path.resolve(input)===path.resolve(output)||fs.existsSync(output))throw Error('Use a private input and a new distinct output path.');
 const source=fs.readFileSync(input,'utf8'),result=patch(source),dir=fs.mkdtempSync(path.join(os.tmpdir(),'order-check-'));
 try{const temp=path.join(dir,'worker.mjs');fs.writeFileSync(temp,result,{mode:0o600});if(spawnSync(process.execPath,['--check',temp],{stdio:'ignore'}).status)throw Error('Output syntax invalid; no output written.');fs.writeFileSync(output,result,{mode:0o600,flag:'wx'});return {ok:true,deployed:false};}finally{fs.rmSync(dir,{recursive:true,force:true});}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.length!==5||process.argv[2]!=='--isolated-test-only'){console.error('Experimental prototype only. Usage: node scripts/prepare-orders-item-recovery.mjs --isolated-test-only PRIVATE_INPUT PRIVATE_NEW_OUTPUT. Not approved for production.');process.exitCode=1;}
 else try{console.log(JSON.stringify({...prepare(process.argv[3],process.argv[4]),productionReady:false}));}catch(e){console.error(e.message);process.exitCode=1;}
}
