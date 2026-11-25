/* Analytics-only adapter. No payment execution. Default-deny raw customer data;
 * Google handles hashing. Customer data is transient and conversion-scoped only.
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
 const original=w.gtag;
 // Delegate once even if the underlying analytics library throws; never retry a
 // possibly accepted purchase/conversion and never interfere with checkout.
 function send(context,args){try{return typeof original==='function'?original.apply(context,args):undefined;}catch(_){return undefined;}}
 function clear(){customer=null;ready=null;send(w,['set','user_data',null]);}
 const api={setConsent(value){consent=value?.ad_user_data==='granted'&&value?.ad_storage==='granted';if(!consent)clear();},setCustomer(value){customer=consent?normalize(value):null;},clear};
 w.GoogleAdsPurchase=api;if(typeof original!=='function')return;
 w.gtag=function(){let args=Array.from(arguments);
  try{
   // Google consent denial revokes immediately. A grant still requires the
   // explicit API: no inference of permission from checkout or customer input.
   if(args[0]==='consent'&&['update','default'].includes(args[1])&&(args[2]?.ad_user_data==='denied'||args[2]?.ad_storage==='denied')){consent=false;clear();}
   if(args[0]==='event'&&args[1]==='conversion'&&args[2]?.transaction_id){
    const params=Object.assign({},args[2]);delete params.user_data;args=[args[0],args[1],params];
    const data=consent?(customer||normalize({email:w.document?.getElementById('stripe-customer-email')?.value})):null;
    ready=data?String(params.transaction_id):null;customer=null;
    if(data)params.user_data=data;args=[args[0],args[1],params];
   }
   if(args[0]==='event'&&args[1]==='purchase'){
    const p=args[2]||{},id=text(String(p.transaction_id||'')),value=Number(p.value);
    if(id&&Number.isFinite(value)&&value>=0&&p.currency==='USD'&&Array.isArray(p.items)&&p.items.length&&p.items.every(i=>i&&text(String(i.item_id||''))&&Number.isFinite(Number(i.price))&&Number(i.price)>=0&&Number.isFinite(Number(i.quantity))&&Number(i.quantity)>0)&&!seen.has(id)){
     seen.add(id);w.dataLayer=w.dataLayer||[];
     // Diagnostic only: NOT a second GA4 purchase or Ads conversion trigger.
     w.dataLayer.push({event:'pr_purchase_ready',ecommerce:{transaction_id:id,value,currency:'USD',items:p.items.map(i=>({item_id:String(i.item_id||''),item_name:text(i.item_name),price:Number(i.price),quantity:Number(i.quantity),...(i.item_brand?{item_brand:text(i.item_brand)}:{})}))},enhanced_conversion_ready:consent&&ready===id});
     ready=null;
    }
   }
  }catch(_){/* Failure-isolated analytics. */}
  return send(this,args);
 };
})(window);
