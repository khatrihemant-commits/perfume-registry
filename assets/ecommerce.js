/* Analytics only: never authorizes, captures, fulfills, reprices or clears a cart. */
(function(w){
 'use strict';
 const memory=new Set(),prefix='pr_purchase_v1:',contextKey='pr_stripe_analytics_v1';
 let checkoutStarted=false;
 let lastView='',viewRoute=location.pathname+location.search,recovering=false;
 function items(input){return (Array.isArray(input)?input:[]).map(p=>({item_id:String(p.item_id??p.id??p.productId??''),item_name:String(p.item_name??p.name??p.title??'Fragrance'),price:Number(p.price??p.unitPrice??0),currency:'USD',quantity:Number(p.quantity??p.qty??1),...(p.item_brand||p.brand?{item_brand:String(p.item_brand||p.brand)}:{}),...(p.item_variant||p.variant?{item_variant:String(p.item_variant||p.variant)}:{})})).filter(p=>p.item_id&&Number.isFinite(p.price)&&p.price>=0&&Number.isFinite(p.quantity)&&p.quantity>0);}
 function cart(){try{return w.PerfumeRegistry?.getCartItemsList?.()||Object.keys(w.cart||{}).map(id=>({...w.state.byId[id],id,quantity:w.cart[id]}));}catch(_){return [];}}
 function payload(event,p){p={...p};p.currency='USD';p.items=items(Array.isArray(p.items)?p.items:p.item_id?[p]:cart());if(p.value==null)p.value=+p.items.reduce((s,i)=>s+i.price*i.quantity,0).toFixed(2);return p;}
 // Reservation is transient. Only the analytics adapter can record ready dispatch.
 const reservations=new Set();
 function legacy(id){for(const storage of ['localStorage','sessionStorage']){try{if(w[storage].getItem(prefix+id))return true;}catch(_){}}return false;}
 function claim(id){if(!id||typeof w.gtag!=='function'||reservations.has(id)||memory.has(id)||legacy(id))return false;reservations.add(id);return true;}
 function release(id){reservations.delete(String(id));}
 function dispatched(id){id=String(id);memory.add(id);reservations.delete(id);for(const storage of ['localStorage','sessionStorage']){try{w[storage].setItem(prefix+id,'dispatched');}catch(_){}}}

 const prior=w.trackEvent;
 w.trackEvent=function(event,data){
  if(!['view_item','add_to_cart','begin_checkout','purchase'].includes(event)){if(event==='page_view'&&viewRoute!==location.pathname+location.search){lastView='';viewRoute=location.pathname+location.search;}return prior?.apply(this,arguments);}
  const p=payload(event,data||{});if(!p.items.length)return;
  // Entry owns this funnel step on the standalone page; card/PayPal retries do not duplicate it.
  if(event==='begin_checkout'&&/^\/checkout\/?$/.test(location.pathname)){if(checkoutStarted)return;checkoutStarted=true;}
  if(event==='view_item'){const key=location.pathname+location.search+'|'+p.items.map(i=>i.item_id+':'+(i.item_variant||'')).join(',');if(lastView===key)return;lastView=key;}
  if(event==='purchase'&&!claim(String(p.transaction_id||'')))return;
  return prior?.call(this,event,p);
 };
 // A -> B -> A should count a new impression, but repeated renders of A should not.
 w.addEventListener('popstate',()=>{lastView='';});
 const push=history.pushState;history.pushState=function(){const before=location.pathname+location.search;const result=push.apply(this,arguments);if(before!==location.pathname+location.search)lastView='';return result;};
 function remember(orderId,secret,total,list){try{const intent=String(secret).split('_secret_')[0];if(!/^pi_/.test(intent))return;sessionStorage.setItem(contextKey,JSON.stringify({orderId:String(orderId),intent,total:Number(total),items:items(list),created:Date.now()}));}catch(_){} }
 async function recoverStripe(factory){
  if(recovering)return;const url=new URL(location.href),fragment=new URLSearchParams(url.hash.split('?')[1]||''),secret=url.searchParams.get('payment_intent_client_secret')||fragment.get('payment_intent_client_secret');
  if(!secret)return;let saved;try{saved=JSON.parse(sessionStorage.getItem(contextKey));}catch(_){return;}
  const order=fragment.get('id');if(!saved||order!==saved.orderId||secret.split('_secret_')[0]!==saved.intent||Date.now()-saved.created>86400000||!saved.items?.length)return;
  recovering=true;
  try{const stripe=await factory();const result=await stripe.retrievePaymentIntent(secret),pi=result.paymentIntent;
   if(result.error||pi?.status!=='succeeded'||pi.id!==saved.intent||pi.currency!=='usd'||pi.amount!==Math.round(saved.total*100))return;
   if(typeof w.fireMultiPixelPurchase==='function'&&typeof w.gtag==='function'){
    if(w.PaymentReliability){const snapshot=w.PaymentReliability.snapshot(saved.orderId);await w.PaymentReliability.completeStripe(snapshot,pi);}else w.fireMultiPixelPurchase(saved.orderId,pi.amount/100,saved.items);
    // No secret is retained in storage or the address bar after verified recovery.
    sessionStorage.removeItem(contextKey);url.searchParams.delete('payment_intent_client_secret');url.searchParams.delete('payment_intent');url.searchParams.delete('redirect_status');fragment.delete('payment_intent_client_secret');fragment.delete('payment_intent');fragment.delete('redirect_status');url.hash='#order-confirmed?id='+encodeURIComponent(saved.orderId);history.replaceState(history.state,'',url.pathname+url.search+url.hash);
   }
  }catch(_){/* Fail closed; reload can retry verification. */}finally{recovering=false;}
 }
 w.Ecommerce={items,payload,claim,remember,recoverStripe,release,dispatched};
})(window);
