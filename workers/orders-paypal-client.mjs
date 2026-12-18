/* Server-only PayPal client. The caller chooses explicit sandbox or live mode.
 * Credentials must come from Worker secrets; never pass them to the browser. */
export function createPayPalClient({clientId,clientSecret,mode,fetcher=fetch}){
 if(!clientId||!clientSecret||!['sandbox','live'].includes(mode)||typeof fetcher!=='function')throw Error('PayPal configuration unavailable');
 const origin=mode==='live'?'https://api-m.paypal.com':'https://api-m.sandbox.paypal.com';
 async function token(){
  const r=await fetcher(origin+'/v1/oauth2/token',{method:'POST',redirect:'error',headers:{Authorization:'Basic '+btoa(clientId+':'+clientSecret),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'});
  if(!r.ok)throw Error('PayPal authentication unavailable');let data;try{data=await r.json();}catch(_){throw Error('PayPal authentication unavailable');}
  if(typeof data.access_token!=='string'||!data.access_token)throw Error('PayPal authentication unavailable');return data.access_token;
 }
 async function request(path,{method='GET',body,orderId}={}){
  const access=await token(),r=await fetcher(origin+path,{method,redirect:'error',headers:{Authorization:'Bearer '+access,...(body?{'Content-Type':'application/json'}:{}),...(orderId?{'PayPal-Request-Id':'pr-order-'+orderId}:{})},...(body?{body:JSON.stringify(body)}:{})});
  if(!r.ok)throw Error('PayPal request unavailable');try{return await r.json();}catch(_){throw Error('PayPal request unavailable');}
 }
 return {
  async createOrder({orderId,totalCents}){
   if(!/^PR-[a-zA-Z0-9-]{1,100}$/.test(String(orderId||''))||!Number.isSafeInteger(totalCents)||totalCents<50||totalCents>100000000)throw Error('Invalid PayPal order');
   const data=await request('/v2/checkout/orders',{method:'POST',orderId,body:{intent:'CAPTURE',purchase_units:[{invoice_id:orderId,custom_id:orderId,amount:{currency_code:'USD',value:(totalCents/100).toFixed(2)}}]}});
   if(!/^[A-Z0-9]{8,40}$/.test(data?.id||''))throw Error('PayPal order unavailable');return {id:data.id};
  },
  async getOrder(id){if(!/^[A-Z0-9]{8,40}$/.test(String(id||'')))throw Error('Invalid PayPal order');return request('/v2/checkout/orders/'+id);}
 };
}
