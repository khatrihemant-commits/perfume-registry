/* Analytics-only adapter. Never submits, confirms, retrieves or changes a payment.
 * No PII until explicit ad_user_data + ad_storage consent. Raw input only; Google
 * performs normalization/hashing. No customer data persisted or sent to GA4 here.
 */
(function(w){
 'use strict';
 if(w.GoogleAdsPurchase)return;
 let consent=false,customer=null,ready=null;const seen=new Set();
 const text=v=>typeof v==='string'?v.trim():'';
 function normalize(input){const result={},email=text(input?.email).toLowerCase();if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))result.email=email;
  const address={};for(const key of ['first_name','last_name','street','city','region','postal_code','country']){const value=text(input?.address?.[key]);if(value)address[key]=key==='country'?value.toUpperCase():value;}
  if(Object.keys(address).length)result.address=address;return Object.keys(result).length?result:null;
 }
 const api={setConsent(value){consent=value?.ad_user_data==='granted'&&value?.ad_storage==='granted';if(!consent){customer=null;ready=null;if(typeof w.gtag==='function')w.gtag('set','user_data',null);}},setCustomer(value){customer=consent?normalize(value):null;},clear(){customer=null;ready=null;if(typeof w.gtag==='function')w.gtag('set','user_data',null);}};
 w.GoogleAdsPurchase=api;
 const original=w.gtag;if(typeof original!=='function')return;
 w.gtag=function(){const args=arguments;
  try{
   if(args[0]==='event'&&args[1]==='conversion'&&args[2]?.transaction_id){
    // Email is read transiently from existing input only after explicit consent.
    const data=consent?(customer||normalize({email:w.document.getElementById('stripe-customer-email')?.value})):null;
    ready=data?String(args[2].transaction_id):null;
    const params=Object.assign({},args[2]);if(data)params.user_data=data;
    return original.call(this,args[0],args[1],params);
   }
   if(args[0]==='event'&&args[1]==='purchase'){
    const p=args[2]||{},id=text(String(p.transaction_id||'')),value=Number(p.value);
    if(id&&Number.isFinite(value)&&value>=0&&p.currency==='USD'&&Array.isArray(p.items)&&p.items.length&&p.items.every(i=>i&&text(String(i.item_id||''))&&Number.isFinite(Number(i.price))&&Number(i.price)>=0&&Number.isFinite(Number(i.quantity))&&Number(i.quantity)>0)&&!seen.has(id)){
     seen.add(id);w.dataLayer=w.dataLayer||[];
     // A readiness event, NOT a second GA4 purchase or Ads conversion trigger.
     w.dataLayer.push({event:'pr_purchase_ready',ecommerce:{transaction_id:id,value,currency:'USD',items:p.items.map(i=>({item_id:String(i.item_id||''),item_name:text(i.item_name),price:Number(i.price),quantity:Number(i.quantity),...(i.item_brand?{item_brand:text(i.item_brand)}:{})}))},enhanced_conversion_ready:consent&&(ready===id||!!customer)});
    }
   }
  }catch(_){/* Tracking failure must never interfere with checkout. */}
  return original.apply(this,args);
 };
})(window);
