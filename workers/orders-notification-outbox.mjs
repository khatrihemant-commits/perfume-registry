/* Isolated notification dispatcher. Inject an idempotent provider sender.
 * An ambiguous send is marked uncertain and never retried automatically.
 * This module is not scheduled or connected to a provider in production.
 */
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function dispatchConfirmation(db,orderId,{send,leaseId=()=>crypto.randomUUID()}={}){
 if(!db||typeof send!=='function'||!/^PR-[a-zA-Z0-9-]{1,100}$/.test(String(orderId||'')))throw Error('Invalid notification');
 const orderRow=await db.prepare('SELECT order_json FROM atomic_payment_orders WHERE order_id=?').bind(orderId).first();
 if(!orderRow)return {state:'missing'};const order=JSON.parse(orderRow.order_json),email=order.customer?.email;
 if(typeof email!=='string'||email.length>254||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email))return {state:'awaiting-email'};
 const lease=leaseId(),claimed=await db.prepare("UPDATE atomic_order_notifications SET state='sending',lease=? WHERE order_id=? AND kind='confirmation' AND state='queued' RETURNING order_id").bind(lease,orderId).first();
 if(!claimed)return {state:'not-queued'};
 const items=(order.items||[]).map(item=>'<li>'+escapeHtml(item.name)+' — SKU '+escapeHtml(item.id)+' × '+escapeHtml(item.quantity)+'</li>').join('');
 const message={to:email,subject:'Order confirmation '+orderId,html:'<p>Thank you for your order.</p><p>Order '+escapeHtml(orderId)+'</p><ul>'+items+'</ul>'};
 try{
  const receipt=await send(message,{idempotencyKey:'order-confirmation:'+orderId});
  if(typeof receipt?.provider_id!=='string'||!receipt.provider_id)throw Error('Uncertain provider result');
  const saved=await db.prepare("UPDATE atomic_order_notifications SET state='sent',provider_id=?,lease=NULL WHERE order_id=? AND kind='confirmation' AND state='sending' AND lease=? RETURNING order_id").bind(receipt.provider_id,orderId,lease).first();
  if(!saved)throw Error('Notification state uncertain');return {state:'sent'};
 }catch(_){await db.prepare("UPDATE atomic_order_notifications SET state='uncertain' WHERE order_id=? AND kind='confirmation' AND state='sending' AND lease=?").bind(orderId,lease).run();return {state:'uncertain'};}
}
