/* Trusted server promotion logic. Other codes fail closed until an atomic voucher
 * store and safe reservation/release lifecycle are integrated. */
export async function resolvePromotion(code,cart){
 if(typeof code!=='string'||code.trim().toUpperCase()!=='WELCOME10')throw Error('Promo not available');
 if(!Number.isSafeInteger(cart?.subtotalCents)||cart.subtotalCents<=0)throw Error('Invalid subtotal');
 // Match the existing storefront percent calculation, including its rounding.
 return Math.round(Number(((cart.subtotalCents/100)*0.10).toFixed(2))*100);
}
