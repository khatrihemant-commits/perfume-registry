/* Integration building block, not a standalone route. Caller must authenticate
 * Stripe webhook signatures, provide a trusted catalog/promo resolver, and keep
 * the private createIntent function server-side. Never pass client totals/prices
 * or a browser-provided discount as the trusted discount.
 */
import {calculateOrderLines} from './orders-cart-validation.mjs';
import {createPending,confirmPaid} from './orders-atomic-store.mjs';
function verifyDisplayedTotal(body,cart){
 if(body.total===undefined||body.total===null)throw Error('Checkout total required');
 const amount=Number(body.total);if(!Number.isFinite(amount)||Math.abs(amount*100-Math.round(amount*100))>1e-7||Math.round(amount*100)!==cart.totalCents)throw Error('Cart changed; refresh checkout');
}
export async function prepareStripeOrder({db,body,catalog,resolveDiscount,createIntent}){
 if(!body||typeof body!=='object'||!/^PR-[a-zA-Z0-9-]{1,100}$/.test(String(body.orderId||''))||typeof createIntent!=='function')throw Error('Invalid checkout');
 // First calculate without promotion, so the trusted resolver sees real amounts.
 const base=calculateOrderLines(body.items,catalog);
 let discountCents=0;
 if(body.promo){const code=typeof body.promo==='string'?body.promo:body.promo?.code;if(typeof code!=='string'||typeof resolveDiscount!=='function')throw Error('Promo service unavailable');discountCents=await resolveDiscount(code,base);}
 const cart=calculateOrderLines(body.items,catalog,{validatedDiscountCents:discountCents});
 verifyDisplayedTotal(body,cart);
 const intent=await createIntent({orderId:body.orderId,amountCents:cart.totalCents,currency:'usd'});
 if(!intent||!/^pi_[A-Za-z0-9]+$/.test(intent.id||'')||typeof intent.client_secret!=='string'||!intent.client_secret.startsWith(intent.id+'_secret_'))throw Error('Payment intent unavailable');
 // No secret returned until the complete item snapshot has been durably saved.
 await createPending(db,{orderId:body.orderId,intentId:intent.id,amountCents:cart.totalCents,items:cart.items,shipping:cart.shippingCents/100,discount:cart.discountCents/100});
 return {clientSecret:intent.client_secret,orderId:body.orderId,totalCents:cart.totalCents};
}
export async function applyVerifiedStripeEvent({db,event}){
 // Signature verification MUST occur before this function is called.
 const intent=event?.data?.object;
 if(event?.type!=='payment_intent.succeeded'||!intent||intent.amount_received!==intent.amount||intent.status!=='succeeded'||intent.currency!=='usd')throw Error('Invalid payment event');
 const clean=(value,max)=>typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,max):'';
 const name=clean(intent.shipping?.name,200),email=clean(intent.receipt_email,254),address=intent.shipping?.address;
 const customer=(name||email)?{name,email}:null;
 const shippingAddress=address&&typeof address==='object'?{name,line1:clean(address.line1,200),line2:clean(address.line2,200),city:clean(address.city,100),state:clean(address.state,100),postal_code:clean(address.postal_code,30),country:clean(address.country,2)}:null;
 return confirmPaid(db,{orderId:intent.metadata?.orderId,intentId:intent.id,amountCents:intent.amount_received,currency:intent.currency,status:intent.status,customer,shippingAddress});
}

/** PayPal order creation must be performed server-side by an idempotent provider
 * client. Browser approval/capture is not evidence; read back from PayPal. */
export async function preparePayPalOrder({db,body,catalog,resolveDiscount,createOrder}){
 if(!body||!/^PR-[a-zA-Z0-9-]{1,100}$/.test(String(body.orderId||''))||typeof createOrder!=='function')throw Error('Invalid checkout');
 const base=calculateOrderLines(body.items,catalog);
 let discountCents=0;if(body.promo){const code=typeof body.promo==='string'?body.promo:body.promo?.code;if(typeof code!=='string'||typeof resolveDiscount!=='function')throw Error('Promo service unavailable');discountCents=await resolveDiscount(code,base);}
 const cart=calculateOrderLines(body.items,catalog,{validatedDiscountCents:discountCents});
 verifyDisplayedTotal(body,cart);
 const order=await createOrder({orderId:body.orderId,...cart});
 if(!/^[A-Z0-9]{8,40}$/.test(order?.id||''))throw Error('PayPal order unavailable');
 await createPending(db,{orderId:body.orderId,intentId:order.id,amountCents:cart.totalCents,items:cart.items,shipping:cart.shippingCents/100,discount:cart.discountCents/100,provider:'paypal'});
 return {orderId:body.orderId,paypalOrderId:order.id,totalCents:cart.totalCents};
}
/** The caller MUST obtain providerOrder directly over authenticated server-to-server
 * PayPal API, never from the browser. One completed capture only; no recapture. */
export async function applyVerifiedPayPalOrder({db,providerOrder}){
 const units=providerOrder?.purchase_units;
 if(providerOrder?.status!=='COMPLETED'||!Array.isArray(units)||units.length!==1)throw Error('PayPal capture not verified');
 const unit=units[0],captures=unit?.payments?.captures;
 if(!Array.isArray(captures)||captures.length!==1)throw Error('PayPal capture not verified');
 const capture=captures[0],amount=capture?.amount;
 if(capture.status!=='COMPLETED'||!capture.id||amount?.currency_code!=='USD'||!/^\d{1,7}\.\d{2}$/.test(String(amount.value||'')))throw Error('PayPal capture not verified');
 const cents=Math.round(Number(amount.value)*100),orderId=unit.invoice_id;
 const clean=(value,max)=>typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,max):'';
 const ship=unit.shipping||{},addr=ship.address||{},payer=providerOrder.payer||{},name=clean(ship.name?.full_name,200),email=clean(payer.email_address,254);
 return confirmPaid(db,{orderId,intentId:providerOrder.id,amountCents:cents,currency:'usd',status:'succeeded',provider:'paypal',customer:(name||email)?{name,email}:null,shippingAddress:{name,line1:clean(addr.address_line_1,200),line2:clean(addr.address_line_2,200),city:clean(addr.admin_area_2,100),state:clean(addr.admin_area_1,100),postal_code:clean(addr.postal_code,30),country:clean(addr.country_code,2)}});
}
