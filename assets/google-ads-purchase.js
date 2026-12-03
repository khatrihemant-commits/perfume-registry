/* Analytics-only adapter. No payment execution. Default-deny raw customer data;
 * Google handles hashing. Customer data is transient and conversion-scoped only.
 */
(function(w){
 'use strict';
 if(w.GoogleAdsPurchase)return;
 let consent=false,customer=null,ready=null,deniedByCommand=false;const seen=new Set();
 const transactions=new Map(),dispatchPrefix='pr_google_dispatch_v1:',limit=50,maxAge=10*60*1000;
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
 function state(){try{return w.GoogleConsent?.snapshot()||{granted:false,ready:false};}catch(_){return {granted:false,ready:false};}}
 function release(id){try{w.Ecommerce?.release(id);}catch(_){}}
 function persisted(id,type){for(const storage of ['localStorage','sessionStorage']){try{if(w[storage].getItem('pr_purchase_v1:'+id)||w[storage].getItem(dispatchPrefix+id+':'+type))return true;}catch(_){}}return false;}
 function mark(id,type){for(const storage of ['localStorage','sessionStorage']){try{w[storage].setItem(dispatchPrefix+id+':'+type,'invoked');}catch(_){}}}
 function diagnostic(args){try{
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
  }catch(_){/* Diagnostic failure never breaks dispatch. */}return args;}
 function invoke(id,type,args){
  const row=transactions.get(id);if(!row||row.done.has(type)||persisted(id,type))return;
  // The loaded library may still be blocked at transport. Invocation is not receipt.
  row.done.add(type);row.pending.delete(type);args=diagnostic(args);
  try{original.apply(w,args);}catch(_){/* Ambiguous invocation: never blindly retry. */}
  mark(id,type);
  if(['purchase','conversion'].every(t=>row.done.has(t)||persisted(id,t))){try{w.Ecommerce?.dispatched(id);}catch(_){}}
 }
 function flush(){const current=state();if(!current.granted)return;for(const [id,row]of transactions){if(Date.now()-row.created>maxAge){row.pending.clear();release(id);continue;}if(current.ready)for(const [type,args]of [...row.pending])invoke(id,type,args);}}
 function update(current){deniedByCommand=!current.granted;api.setConsent(current.granted?{ad_storage:'granted',ad_user_data:'granted'}:{});if(!current.granted){for(const [id,row]of transactions){row.pending.clear();release(id);}clear();}else flush();}
 w.GoogleConsent?.subscribe(update);update(state());
 w.gtag=function(){let args=Array.from(arguments);
  if(args[0]==='consent'&&['update','default'].includes(args[1])&&(args[2]?.ad_user_data==='denied'||args[2]?.ad_storage==='denied')){deniedByCommand=true;consent=false;clear();for(const [id,row]of transactions){row.pending.clear();release(id);}}
  const type=args[1],p=args[2],id=text(String(p?.transaction_id||''));
  if(args[0]!=='event'||!['purchase','conversion'].includes(type)||!id)return send(this,args);
  const current=state();if(!current.granted||deniedByCommand){customer=null;release(id);return;}
  if(persisted(id,type))return;
  if(!transactions.has(id)){
   // Never evict a dispatched ID to permit a replay; fail closed at the cap.
   if(transactions.size>=limit){customer=null;release(id);return;}
   transactions.set(id,{created:Date.now(),done:new Set(),pending:new Map()});
  }
  const row=transactions.get(id);if(row.done.has(type)||row.pending.has(type))return;
  if(Date.now()-row.created>maxAge){release(id);return;}
  // Queue only normalized analytics fields, never raw user_data or callback closures.
  const params={transaction_id:id,value:Number(p.value),currency:p.currency};
  if(type==='conversion')params.send_to=p.send_to;
  if(type==='purchase')params.items=Array.isArray(p.items)?p.items.map(i=>({item_id:String(i.item_id||''),item_name:String(i.item_name||''),price:Number(i.price),quantity:Number(i.quantity),...(i.item_brand?{item_brand:String(i.item_brand)}:{})})):[];
  if(!Number.isFinite(params.value)||params.value<0||params.currency!=='USD'){customer=null;release(id);return;}
  args=[args[0],type,params];row.pending.set(type,args);
  if(!current.ready){customer=null;return;}
  invoke(id,type,args);
 };
})(window);
