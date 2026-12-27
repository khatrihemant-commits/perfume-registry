'use strict';
// Reverse only the checkout telemetry/recovery changes merged after Cycle77.
// Both full-file hashes and each individual replacement are pinned, so an
// unrelated payment or analytics change cannot pass this historical boundary.
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const before='ecd9d50d939aca3b8a6aa81a11031f3bfacacd4197b5b13c1b39c8b4b3b8a886';
const after='dabe06d64f7ea6961f660ccfe003a50ba961c4ec270750609a1eab607e001769';
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const edits=[
 [" const memory=new Set(),prefix='pr_purchase_v1:',contextKey='pr_stripe_analytics_v1';\n", " const memory=new Set(),prefix='pr_purchase_v1:',contextKey='pr_stripe_analytics_v1';\n let checkoutStarted=false;\n"],
 ["  if(event==='view_item'){", "  // Entry owns this funnel step on the standalone page; card/PayPal retries do not duplicate it.\n  if(event==='begin_checkout'&&/^\\/checkout\\/?$/.test(location.pathname)){if(checkoutStarted)return;checkoutStarted=true;}\n  if(event==='view_item'){"],
 ["    w.fireMultiPixelPurchase(saved.orderId,pi.amount/100,saved.items);", "    if(w.PaymentReliability){const snapshot=w.PaymentReliability.snapshot(saved.orderId);await w.PaymentReliability.completeStripe(snapshot,pi);}else w.fireMultiPixelPurchase(saved.orderId,pi.amount/100,saved.items);"]
];
function restore(source){source=source.toString();if(sha(source)===before)return source;assert.equal(sha(source),after,'Unreviewed ecommerce source change');for(const [old,current] of edits){assert.equal(source.split(current).length,2,'Ambiguous ecommerce change');source=source.replace(current,()=>old);}assert.equal(sha(source),before,'Ecommerce historical source mismatch');return source;}
module.exports={restore};
