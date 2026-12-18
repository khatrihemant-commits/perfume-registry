/* Isolated building block, NOT integrated with the existing orders Worker.
 * All admin operations require authenticated routing by the caller. Stripe events
 * must be signature-verified by the caller. Cart prices must be server-validated.
 */
const idPattern=/^PR-[a-zA-Z0-9-]{1,100}$/;
const providerIds={stripe:/^pi_[a-zA-Z0-9]+$/,paypal:/^[A-Z0-9]{8,40}$/};
function inputs(db,orderId,intentId,amount,provider='stripe'){
 if(!db||!idPattern.test(orderId)||!providerIds[provider]?.test(intentId)||!Number.isSafeInteger(amount)||amount<50||amount>100000000)throw Error('Invalid order');
}
function parse(row){if(!row)return null;return {order:JSON.parse(row.order_json),version:row.version};}
/** Insert once before a payment can be confirmed. Pricing/catalog validation is a required caller responsibility. */
export async function createPending(db,{orderId,intentId,amountCents,items,shipping=0,discount=0,provider='stripe'}){
 inputs(db,orderId,intentId,amountCents,provider);
 if(!Array.isArray(items)||!items.length||items.length>100||items.some(p=>!p||typeof p.id!=='string'||!p.id||!Number.isSafeInteger(p.quantity)||p.quantity<1))throw Error('Invalid order lines');
 const order={orderId,orderDate:new Date().toISOString(),...(provider==='stripe'?{stripePaymentIntentId:intentId}:{paypalOrderId:intentId}),status:'pending',currency:'USD',total:amountCents/100,items,shipping,discount};
 const result=await db.prepare('INSERT INTO atomic_payment_orders(order_id,provider,provider_order_id,amount_cents,currency,order_json) VALUES(?,?,?,?,?,?) ON CONFLICT DO NOTHING RETURNING order_json,version').bind(orderId,provider,intentId,amountCents,'usd',JSON.stringify(order)).first();
 if(result)return parse(result);
 const existing=await db.prepare('SELECT order_id,provider,provider_order_id,amount_cents,order_json,version FROM atomic_payment_orders WHERE order_id=?').bind(orderId).first();
 if(!existing||existing.provider!==provider||existing.provider_order_id!==intentId||existing.amount_cents!==amountCents)throw Error('Order identity conflict');
 const stored=JSON.parse(existing.order_json);
 if(JSON.stringify(stored.items)!==JSON.stringify(items)||stored.shipping!==shipping||stored.discount!==discount)throw Error('Order identity conflict');
 return parse(existing);
}
/** Only call after authenticating a Stripe payment_intent.succeeded event. */
export async function confirmPaid(db,{orderId,intentId,amountCents,currency,status,customer=null,shippingAddress=null,provider='stripe'}){
 inputs(db,orderId,intentId,amountCents,provider);
 if(currency!=='usd'||status!=='succeeded')throw Error('Unverified payment');
 // Atomic order transition + durable notification intent. No provider call here.
 const [transition]=await db.batch([
  db.prepare(`UPDATE atomic_payment_orders
 SET order_json=json_set(order_json,'$.status','paid','$.customer',json(?),'$.shippingAddress',json(?)),version=version+1
 WHERE order_id=? AND provider=? AND provider_order_id=? AND amount_cents=? AND currency='usd' AND json_extract(order_json,'$.status')='pending'
 RETURNING order_json,version`).bind(JSON.stringify(customer),JSON.stringify(shippingAddress),orderId,provider,intentId,amountCents),
  db.prepare(`INSERT OR IGNORE INTO atomic_order_notifications(order_id,kind)
 SELECT order_id,'confirmation' FROM atomic_payment_orders WHERE order_id=? AND provider=? AND provider_order_id=? AND amount_cents=? AND currency='usd' AND json_extract(order_json,'$.status') IN ('paid','shipped')`).bind(orderId,provider,intentId,amountCents)
 ]);
 const row=transition.results?.[0];if(row)return parse(row);
 const existing=await db.prepare("SELECT order_json,version FROM atomic_payment_orders WHERE order_id=? AND provider=? AND provider_order_id=? AND amount_cents=? AND currency='usd' AND json_extract(order_json,'$.status') IN ('paid','shipped')").bind(orderId,provider,intentId,amountCents).first();
 if(!existing)throw Error('Payment does not match pending order');return parse(existing);
}
/** Compare-and-swap prevents stale authenticated admin updates from silently overwriting data. */
export async function updateAdmin(db,orderId,expectedVersion,{status,trackingNumber,carrier}){
 if(!db||!idPattern.test(orderId)||!Number.isSafeInteger(expectedVersion)||expectedVersion<1||!['pending','paid','shipped'].includes(status)||typeof trackingNumber!=='string'||trackingNumber.length>200||typeof carrier!=='string'||carrier.length>100)throw Error('Invalid update');
 const row=await db.prepare(`UPDATE atomic_payment_orders SET order_json=json_set(order_json,'$.status',?,'$.trackingNumber',?,'$.carrier',?),version=version+1
 WHERE order_id=? AND version=? AND NOT ((json_extract(order_json,'$.status') IN ('paid','shipped') AND ?='pending') OR (json_extract(order_json,'$.status')='shipped' AND ?='paid') OR (json_extract(order_json,'$.status')='pending' AND ? IN ('paid','shipped'))) RETURNING order_json,version`).bind(status,trackingNumber,carrier,orderId,expectedVersion,status,status,status).first();
 if(!row)throw Error('Order changed or update not allowed');return parse(row);
}
export async function getOrder(db,orderId){if(!db||!idPattern.test(orderId))throw Error('Invalid order');return parse(await db.prepare('SELECT order_json,version FROM atomic_payment_orders WHERE order_id=?').bind(orderId).first());}

/** Authenticated caller only: bounded keyset pagination, no full-table KV index. */
export async function listOrders(db,{limit=50,before=''}={}){
 if(!db||!Number.isSafeInteger(limit)||limit<1||limit>100||(before&&!idPattern.test(before)))throw Error('Invalid order page');
 const rows=(await db.prepare("SELECT order_id,order_json,version FROM atomic_payment_orders WHERE (?='' OR order_id<?) ORDER BY order_id DESC LIMIT ?").bind(before,before,limit+1).all()).results||[];
 const page=rows.slice(0,limit);return {orders:page.map(parse),next:rows.length>limit?page.at(-1).order_id:null};
}
