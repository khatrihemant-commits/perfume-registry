/* Isolated server-only Stripe client. Never embed secrets in source or logs. */
export function createStripeIntentClient({secretKey,fetcher=fetch}){
 if(typeof secretKey!=='string'||!secretKey||typeof fetcher!=='function')throw Error('Stripe configuration unavailable');
 return async function createIntent({orderId,amountCents,currency}){
  if(!/^PR-[a-zA-Z0-9-]{1,100}$/.test(String(orderId||''))||!Number.isSafeInteger(amountCents)||amountCents<50||amountCents>100000000||currency!=='usd')throw Error('Invalid payment request');
  // An order ID is reserved once for an immutable cart; a changed cart must use
  // a new ID. Stripe enforces identical parameters for retries with this key.
  const response=await fetcher('https://api.stripe.com/v1/payment_intents',{
   method:'POST',redirect:'error',headers:{Authorization:'Bearer '+secretKey,'Content-Type':'application/x-www-form-urlencoded','Idempotency-Key':'perfume-registry-order:'+orderId},
   body:new URLSearchParams({amount:String(amountCents),currency,'automatic_payment_methods[enabled]':'true','metadata[orderId]':orderId})
  });
  if(!response.ok)throw Error('Payment intent unavailable');
  let intent;try{intent=await response.json();}catch(_){throw Error('Payment intent unavailable');}
  if(!/^pi_[A-Za-z0-9]+$/.test(intent?.id||'')||typeof intent.client_secret!=='string'||!intent.client_secret.startsWith(intent.id+'_secret_')||intent.amount!==amountCents||intent.currency!==currency||intent.metadata?.orderId!==orderId)throw Error('Payment intent mismatch');
  return intent;
 };
}
