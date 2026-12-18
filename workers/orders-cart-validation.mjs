/* Isolated server-side cart calculation. Caller MUST supply an authentic, fresh
 * catalog and a discount already validated by trusted server logic. No network,
 * promo lookup, provider calls, or production routing are implemented here.
 */
export function calculateOrderLines(lines,catalog,{validatedDiscountCents=0}={}){
 if(!Array.isArray(lines)||!lines.length||lines.length>100||!Array.isArray(catalog))throw Error('Invalid cart or catalog');
 if(!Number.isSafeInteger(validatedDiscountCents)||validatedDiscountCents<0)throw Error('Invalid discount');
 const index=new Map();for(const p of catalog){const id=String(p?.id??'');if(!id)continue;if(index.has(id))throw Error('Duplicate catalog ID');index.set(id,p);}
 const seen=new Set();let subtotalCents=0;
 const items=lines.map(line=>{
  const id=String(line?.id??''),quantity=Number(line?.quantity??line?.qty);
  if(!/^[A-Za-z0-9_-]{1,100}$/.test(id)||seen.has(id)||!Number.isSafeInteger(quantity)||quantity<1||quantity>100)throw Error('Invalid order line');seen.add(id);
  const p=index.get(id),price=Number(p?.price);
  if(!p||p.catalog_status==='missing_from_supplier'||p.orderable===false||p.in_stock===false||p.availability==='out_of_stock'||p.active===false||p.status==='archived'||!p.slug||!Number.isFinite(price)||price<=0)throw Error('Product unavailable');
  // Mirrors the storefront CatalogPolicy.retailPrice, including its rounding.
  const unitPrice=Number((price*(price<30?1.5:1.35)).toFixed(2)),unitCents=Math.round(unitPrice*100);
  if(!Number.isSafeInteger(unitCents)||unitCents<=0)throw Error('Invalid catalog price');subtotalCents+=unitCents*quantity;
  if(!Number.isSafeInteger(subtotalCents)||subtotalCents>100000000)throw Error('Cart total exceeds limit');
  return {id,name:String(p.name||'Fragrance').slice(0,200),brand:String(p.brand||'').slice(0,100),size:String(p.size||'').slice(0,100),quantity,price:unitPrice,unitPrice,lineTotal:unitCents*quantity/100};
 });
 if(validatedDiscountCents>subtotalCents)throw Error('Discount exceeds subtotal');
 const shippingCents=subtotalCents>=5000?0:795,totalCents=subtotalCents+shippingCents-validatedDiscountCents;
 if(totalCents<50||totalCents>100000000)throw Error('Invalid total');
 return {items,subtotalCents,shippingCents,discountCents:validatedDiscountCents,totalCents,currency:'usd'};
}
