/* Isolated integration candidate. NOT deployed or connected to storefront.
 * CATALOG_SERVICE must be a trusted service binding serving fresh /products.json.
 * Unknown promo codes fail closed; legacy order migration and email are separate.
 */
import {stripeWebhookGuard} from './stripe-webhook-verification.mjs';
import {authorizedOrdersAdmin} from './orders-admin-auth.mjs';
import {createStripeIntentClient} from './orders-stripe-client.mjs';
import {createPayPalClient} from './orders-paypal-client.mjs';
import {prepareStripeOrder,applyVerifiedStripeEvent,preparePayPalOrder,applyVerifiedPayPalOrder} from './orders-checkout-service.mjs';
import {getOrder,updateAdmin,listOrders} from './orders-atomic-store.mjs';
import {resolvePromotion} from './orders-promotions.mjs';
import {listLegacyOrders} from './orders-legacy-import.mjs';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
async function bodyJSON(request){
 const len=Number(request.headers.get('content-length')||0);if(len>65536)throw Error('Request too large');
 const reader=request.body?.getReader();if(!reader)throw Error('Body required');let parts=[],size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>65536)throw Error('Request too large');parts.push(value);}}finally{void reader.cancel().catch(()=>{});}
 const obj=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await new Blob(parts).arrayBuffer()));if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('Invalid body');return obj;
}
async function catalog(env){
 if(!env.CATALOG_SERVICE)throw Error('Catalog service unavailable');
 const response=await env.CATALOG_SERVICE.fetch(new Request('https://catalog.internal/products.json'));if(!response.ok)throw Error('Catalog unavailable');
 const result=await response.json();if(!Array.isArray(result))throw Error('Catalog unavailable');return result;
}
export function createOrdersSecureApi({providerFetch=fetch}={}){
 return {async fetch(request,env){
  const path=new URL(request.url).pathname,method=request.method;
  if(!env.ORDERS_DB)return reply({error:'Service unavailable'},503);
  try{
   if(path==='/stripe-webhook'&&method==='POST'){
    const failure=await stripeWebhookGuard(request,env);if(failure)return failure;
    try{const event=await bodyJSON(request);if(event.type!=='payment_intent.succeeded')return reply({received:true});await applyVerifiedStripeEvent({db:env.ORDERS_DB,event});return reply({received:true});}catch(_){return reply({error:'Order reconciliation pending'},503);}
   }
   if(path==='/checkout/stripe'&&method==='POST'){
    const body=await bodyJSON(request),products=await catalog(env),createIntent=createStripeIntentClient({secretKey:env.STRIPE_SECRET_KEY,fetcher:providerFetch});
    return reply(await prepareStripeOrder({db:env.ORDERS_DB,body,catalog:products,createIntent,resolveDiscount:resolvePromotion}));
   }
   if(path==='/checkout/paypal'&&method==='POST'){
    const body=await bodyJSON(request),products=await catalog(env),paypal=createPayPalClient({clientId:env.PAYPAL_CLIENT_ID,clientSecret:env.PAYPAL_CLIENT_SECRET,mode:env.PAYPAL_MODE,fetcher:providerFetch});
    return reply(await preparePayPalOrder({db:env.ORDERS_DB,body,catalog:products,createOrder:paypal.createOrder,resolveDiscount:resolvePromotion}));
   }
   if(path==='/checkout/paypal/verify'&&method==='POST'){
    const body=await bodyJSON(request),paypal=createPayPalClient({clientId:env.PAYPAL_CLIENT_ID,clientSecret:env.PAYPAL_CLIENT_SECRET,mode:env.PAYPAL_MODE,fetcher:providerFetch});
    await applyVerifiedPayPalOrder({db:env.ORDERS_DB,providerOrder:await paypal.getOrder(body.paypalOrderId)});return reply({verified:true});
   }
   if(path==='/admin/legacy-orders'){
    if(!await authorizedOrdersAdmin(request,env))return reply({error:'Unauthorized'},401);
    if(method!=='GET')return reply({error:'Method not allowed'},405);
    const url=new URL(request.url),limit=Number(url.searchParams.get('limit')||50),before=url.searchParams.get('before')||'';
    return reply(await listLegacyOrders(env.ORDERS_DB,{limit,before}));
   }
   if(path==='/admin/orders'){
    if(!await authorizedOrdersAdmin(request,env))return reply({error:'Unauthorized'},401);
    if(method!=='GET')return reply({error:'Method not allowed'},405);
    const url=new URL(request.url),limit=Number(url.searchParams.get('limit')||50),before=url.searchParams.get('before')||'';
    return reply(await listOrders(env.ORDERS_DB,{limit,before}));
   }
   if(path==='/admin/order'){
    if(!await authorizedOrdersAdmin(request,env))return reply({error:'Unauthorized'},401);
    if(method==='GET'){const id=new URL(request.url).searchParams.get('id'),order=await getOrder(env.ORDERS_DB,id);return order?reply(order):reply({error:'Not found'},404);}
    if(method==='PATCH'){const body=await bodyJSON(request);try{return reply(await updateAdmin(env.ORDERS_DB,body.orderId,body.version,body));}catch(_){return reply({error:'Order changed or invalid'},409);}}
    return reply({error:'Method not allowed'},405);
   }
   return reply({error:'Not found'},404);
  }catch(_){return reply({error:'Unable to process request'},400);}
 }};
}
