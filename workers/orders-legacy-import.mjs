/* Explicit, operator-driven import of an already-reviewed legacy export.
 * Legacy statuses are historical claims, not provider-verified payment evidence.
 * Never invoke from a public route. No raw records are logged. */
const validId=/^PR-[a-zA-Z0-9-]{1,100}$/;
export async function importLegacyOrders(db,orders,{dryRun=true}={}){
 if(!db||!Array.isArray(orders)||orders.length>1000)throw Error('Invalid legacy batch');
 const seen=new Set(),rows=[];
 for(const order of orders){
  const id=String(order?.orderId||'');if(!validId.test(id)||seen.has(id))throw Error('Invalid or duplicate legacy order');seen.add(id);
  const text=JSON.stringify(order);if(text.length>100000)throw Error('Legacy order too large');
  const existing=await db.prepare('SELECT order_json FROM legacy_order_archive WHERE order_id=?').bind(id).first();
  if(existing&&existing.order_json!==text)throw Error('Legacy order conflicts with archive');
  if(!existing)rows.push({id,text});
 }
 if(!dryRun&&rows.length){
  // The single batch is atomic on D1. Never replace existing archival records.
  await db.batch(rows.map(row=>db.prepare('INSERT INTO legacy_order_archive(order_id,order_json) VALUES(?,?)').bind(row.id,row.text)));
 }
 return {dryRun,reviewed:orders.length,newRecords:rows.length};
}
export async function listLegacyOrders(db,{limit=50,before=''}={}){
 if(!db||!Number.isSafeInteger(limit)||limit<1||limit>100||(before&&!validId.test(before)))throw Error('Invalid legacy page');
 const rows=(await db.prepare("SELECT order_id,order_json FROM legacy_order_archive WHERE (?='' OR order_id<?) ORDER BY order_id DESC LIMIT ?").bind(before,before,limit+1).all()).results||[];
 const page=rows.slice(0,limit);return {orders:page.map(row=>({order:JSON.parse(row.order_json),paymentVerification:'not-verified'})),next:rows.length>limit?page.at(-1).order_id:null};
}
