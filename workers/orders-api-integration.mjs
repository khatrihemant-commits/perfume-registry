/* Private backend integration. Bundle with existing Worker; never a browser asset. */
import {signedRequest,withReviewBridge,durableDelivery,resendSender,authenticateBridgeRequest} from './orders-api-review-bridge.mjs';
const integrationPath=r=>new URL(r.url).pathname.replace(/\/+$/,'')||'/';
const integrationStore=env=>env.ORDERS_KV||env.PERFUME_REGISTRY_KV||env.KV;
const integrationEmail=s=>String(s||'').trim().toLowerCase();
const integrationValidEmail=s=>s.length<=254&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s);
const integrationEnabled=env=>env.REVIEW_BRIDGE_ENABLED==='true'&&!!env.REVIEW_BRIDGE_DB&&!!env.REVIEW_BRIDGE_SECRET;
const integrationStmt=(db,sql,...args)=>db.prepare(sql).bind(...args);
async function integrationDeadline(fn,ms=5000){let timer;const controller=new AbortController();try{return await Promise.race([fn(controller.signal),new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('deadline'));},ms);})]);}finally{clearTimeout(timer);}}
function integrationSchedule(ctx,fn){try{if(!ctx||typeof ctx.waitUntil!=='function')return false;ctx.waitUntil(Promise.resolve().then(fn).catch(()=>{}));return true;}catch(_){return false;}}
async function integrationHash(s){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('');}
async function integrationPersist(env,key,kind,payload){await integrationStmt(env.REVIEW_BRIDGE_DB,'INSERT OR IGNORE INTO review_bridge_events(event_key,kind,payload) VALUES(?,?,?)',key,kind,JSON.stringify(payload)).run();}
async function integrationCapture(env,key,kind,payload){
 const store=integrationStore(env),backup='review_bridge:ingress:'+key;let saved=false;
 // Per-event KV keys are a recovery journal, NOT an atomic mail/idempotency lock.
 if(store)try{await integrationDeadline(()=>store.put(backup,JSON.stringify({key,kind,payload})));saved=true;}catch(_){}
 try{await integrationDeadline(()=>integrationPersist(env,key,kind,payload));if(saved)await integrationDeadline(()=>store.delete(backup));}catch(_){}
 await drainReviewBridge(env);
}
export function scheduleVerifiedStripe(ctx,env,event){
 if(!integrationEnabled(env)||env.TEST_MODE==='true'||event?.livemode!==true||event.type!=='payment_intent.succeeded')return false;
 const intent=event.data?.object,e=integrationEmail(intent?.receipt_email||intent?.customer_details?.email);
 if(!intent||intent.status!=='succeeded'||intent.currency!=='usd'||!/^pi_[A-Za-z0-9]+$/.test(intent.id||'')||!/^evt_[A-Za-z0-9]+$/.test(event.id||'')||!Number.isInteger(event.created)||!Number.isSafeInteger(intent.amount_received)||intent.amount_received<0||intent.amount_received>100000000)return false;
 if(!Number.isFinite(new Date(event.created*1000).getTime()))return false;
 const id=String(intent.metadata?.orderId||'STR-'+intent.id);if(!/^[-\w]{1,120}$/.test(id))return false;
 // Only signed Stripe metadata can supply items. Browser/KV order lines are NOT proof.
 let slugs=[];try{const value=intent.metadata?.product_slugs;if(value)slugs=JSON.parse(value);}catch(_){return false;}
 if(!Array.isArray(slugs)||slugs.length>100||slugs.some(s=>typeof s!=='string'||s.length>240||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)))return false;
 const payload={order_id:id,customer_email:e,customer_name:String(intent.shipping?.name||intent.customer_details?.name||'').slice(0,100),locale:intent.metadata?.locale==='es'?'es':'en',status:'completed',verified:true,completed_at:new Date(event.created*1000).toISOString(),product_slugs:[...new Set(slugs)].sort(),total_paid_cents:intent.amount_received,currency:'USD'};
 const hasEmail=integrationValidEmail(e)&&e!=='support@perfumeregistry.com';if(!hasEmail){payload.customer_email='';payload.stripe_intent_id=intent.id;}
 return integrationSchedule(ctx,()=>integrationCapture(env,'stripe:'+event.id,hasEmail?'order':'stripe',payload));
}
export function scheduleNewsletter(ctx,env,body){
 if(!integrationEnabled(env)||env.TEST_MODE==='true'||body?.consent===false)return false;
 const e=integrationEmail(body?.email);if(!integrationValidEmail(e))return false;
 // This hook runs only after the explicit newsletter endpoint succeeds, including duplicates.
 const payload={email:e,consent:true,...(body.name?{name:String(body.name).slice(0,100)}:{}),...(['en','es'].includes(body.locale)?{locale:body.locale}:{})};
 return integrationSchedule(ctx,async()=>integrationCapture(env,'newsletter:'+await integrationHash(JSON.stringify(payload)),'newsletter',payload));
}
async function integrationHub(env,path,payload){
 const origin=new URL(env.REVIEW_HUB_ORIGIN||'https://www.perfumeregistry.com');if(origin.protocol!=='https:'||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)throw Error('Invalid hub origin');
 return integrationDeadline(async signal=>{const req=await signedRequest(origin.origin+path,env.REVIEW_BRIDGE_SECRET,payload),r=await (env.REVIEW_HUB?env.REVIEW_HUB.fetch(new Request(req,{signal})):fetch(new Request(req,{signal})));if(!r.ok){await r.body?.cancel();throw Error('Hub unavailable');}return r.json();});
}
async function integrationResolveStripe(env,payload){
 if(env.REVIEW_STRIPE_LOOKUP_ENABLED!=='true'||!env.STRIPE_SECRET_KEY)throw Error('Stripe lookup disabled');
 // Read-only provider lookup: never create/confirm/capture a payment or trust browser email.
 return integrationDeadline(async signal=>{const response=await fetch('https://api.stripe.com/v1/payment_intents/'+encodeURIComponent(payload.stripe_intent_id)+'?expand[]=latest_charge',{method:'GET',redirect:'manual',signal,headers:{Authorization:'Bearer '+env.STRIPE_SECRET_KEY}});if(!response.ok)throw Error('Stripe lookup unavailable');const intent=await response.json();
 const e=integrationEmail(intent.receipt_email||intent.latest_charge?.billing_details?.email);if(intent.id!==payload.stripe_intent_id||intent.status!=='succeeded'||intent.currency!=='usd'||intent.amount_received!==payload.total_paid_cents||intent.livemode!==true||!integrationValidEmail(e)||e==='support@perfumeregistry.com')throw Error('Stripe identity unavailable');
 const {stripe_intent_id,...order}=payload;return {...order,customer_email:e,customer_name:order.customer_name||String(intent.latest_charge?.billing_details?.name||'').slice(0,100)};});
}
export async function drainReviewBridge(env,limit=4){
 if(!integrationEnabled(env)||env.TEST_MODE==='true')return {disabled:true};
 const started=Date.now(),db=env.REVIEW_BRIDGE_DB,store=integrationStore(env),max=Math.max(1,Math.min(4,Math.floor(Number(limit)||4)));let sent=0,failed=0;
 // Recover acknowledged legacy requests whose background D1 write failed previously.
 if(store?.list)try{const page=await integrationDeadline(()=>store.list({prefix:'review_bridge:ingress:',limit:max}));for(const entry of page.keys){if(Date.now()-started>18000)break;try{const raw=await integrationDeadline(()=>store.get(entry.name));const p=JSON.parse(raw);if(!p||!['order','newsletter','stripe'].includes(p.kind)||typeof p.key!=='string'||!p.payload)continue;await integrationPersist(env,p.key,p.kind,p.payload);await store.delete(entry.name);}catch(_){}}}catch(_){}
 const now=Date.now(),rows=(await integrationStmt(db,"SELECT * FROM review_bridge_events WHERE (state='queued' AND next_at<=?) OR (state='processing' AND lease_until<=?) ORDER BY created_at,event_key LIMIT ?",now,now,max).all()).results||[];
 for(const row of rows){if(Date.now()-started>18000)break;const lease=crypto.randomUUID(),claim=await integrationStmt(db,"UPDATE review_bridge_events SET state='processing',lease=?,lease_until=?,attempts=attempts+1 WHERE event_key=? AND ((state='queued' AND next_at<=?) OR (state='processing' AND lease_until<=?)) RETURNING event_key",lease,Date.now()+30000,row.event_key,Date.now(),Date.now()).first();if(!claim)continue;
  try{const payload=row.kind==='stripe'?await integrationResolveStripe(env,JSON.parse(row.payload)):JSON.parse(row.payload);await integrationHub(env,row.kind==='newsletter'?'/api/internal/newsletter-subscribe':'/api/internal/order-completed',payload);await integrationStmt(db,"UPDATE review_bridge_events SET state='sent',payload='{}',lease=NULL,lease_until=0 WHERE event_key=? AND lease=?",row.event_key,lease).run();sent++;}
  catch(_){await integrationStmt(db,"UPDATE review_bridge_events SET state='queued',next_at=?,lease=NULL,lease_until=0 WHERE event_key=? AND lease=?",Date.now()+Math.min(3600000,1000*2**Math.min(12,row.attempts)),row.event_key,lease).run();failed++;}
 }return {sent,failed};
}
export async function authorizeReviewDelivery(payload,env,{signal}){
 if(signal.aborted)throw Error('aborted');if(env.REVIEW_ACCOUNT_FREE_QUOTA_CONFIRMED!=='true')return {deferred:true};
 // Fresh authoritative check at send time, not a copied subscriber cache.
 const eligibility=await integrationHub(env,'/api/internal/review-delivery-authorize',{order_id:payload.order_id,kind:payload.kind,email:payload.to,lease:payload.lease});if(eligibility.allowed!==true||signal.aborted)return false;
 const day=Number(env.REVIEW_DAILY_SEND_LIMIT||0),month=Number(env.REVIEW_MONTHLY_SEND_LIMIT||0);
 if(!Number.isInteger(day)||day<1||day>50||!Number.isInteger(month)||month<1||month>1000)return {deferred:true};
 const db=env.REVIEW_BRIDGE_DB,now=new Date().toISOString(),daily=now.slice(0,10),monthly=now.slice(0,7);
 await integrationStmt(db,"INSERT OR IGNORE INTO review_bridge_quota(scope,day,month) VALUES('review-mail',?,?)",daily,monthly).run();
 // Both counters are reserved atomically in ONE row/statement, including rollover.
 const reserved=await integrationStmt(db,`UPDATE review_bridge_quota SET day=?,month=?,day_attempts=CASE WHEN day=? THEN day_attempts+1 ELSE 1 END,month_attempts=CASE WHEN month=? THEN month_attempts+1 ELSE 1 END WHERE scope='review-mail' AND (day<>? OR day_attempts<?) AND (month<>? OR month_attempts<?) RETURNING scope`,daily,monthly,daily,monthly,daily,day,monthly,month).first();
 if(signal.aborted)throw Error('aborted');return reserved?true:{deferred:true};
}
// Signed operational probe: fixed invalid identity/lease, read-only SQL, no provider path.
export async function diagnoseReviewBridge(env){
 const result={ok:false,no_send:true,transport:env.REVIEW_HUB?'service':'https',checks:{}};
 result.checks.configuration={bridge_enabled:env.REVIEW_BRIDGE_ENABLED==='true',secret_present:!!env.REVIEW_BRIDGE_SECRET,database_present:!!env.REVIEW_BRIDGE_DB,quota_confirmed:env.REVIEW_ACCOUNT_FREE_QUOTA_CONFIRMED==='true',sender_present:!!env.REVIEW_FROM_EMAIL,production:env.ENVIRONMENT==='production',test_mode:env.TEST_MODE==='true'};
 try{const origin=new URL(env.REVIEW_HUB_ORIGIN||'https://www.perfumeregistry.com');if(origin.protocol!=='https:'||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)throw Error();result.checks.origin='ok';}catch(_){result.checks.origin='invalid';return result;}
 for(const [name,sql] of [['receipts','SELECT idempotency_key FROM review_bridge_receipts LIMIT 0'],['quota','SELECT scope,day,month,day_attempts,month_attempts FROM review_bridge_quota LIMIT 0']]){
  try{await integrationDeadline(()=>env.REVIEW_BRIDGE_DB.prepare(sql).all());result.checks[name]='read_ok';}catch(_){result.checks[name]='read_failed';}
 }
 if(!env.REVIEW_BRIDGE_SECRET){result.checks.authorization={stage:'secret_missing'};return result;}
 try{result.checks.authorization=await integrationDeadline(async signal=>{
  const origin=new URL(env.REVIEW_HUB_ORIGIN||'https://www.perfumeregistry.com');
  const request=await signedRequest(origin.origin+'/api/internal/review-delivery-authorize',env.REVIEW_BRIDGE_SECRET,{order_id:'diagnostic-no-order',kind:'local',email:'diagnostic@example.invalid',lease:'diagnostic-invalid-lease'});
  let response;try{response=await (env.REVIEW_HUB?env.REVIEW_HUB.fetch(new Request(request,{signal})):fetch(new Request(request,{signal})));}catch(_){return {stage:'transport_failed'};}
  const status=response.status;if(!response.ok){await response.body?.cancel();return {stage:'http_rejected',status};}
  try{const data=await response.json();return {stage:data.allowed===false?'expected_denial':'unexpected_response',status};}catch(_){return {stage:'invalid_json',status};}
 });}catch(_){result.checks.authorization={stage:'deadline_or_signing_failed'};}
 result.ok=result.checks.receipts==='read_ok'&&result.checks.quota==='read_ok'&&result.checks.authorization.stage==='expected_denial';return result;
}
export async function integrationRoute(request,env,ctx){
 const path=integrationPath(request);
 if(path==='/api/internal/review-bridge-diagnostics'){
  const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
  if(request.method!=='POST')return reply({error:'Method not allowed'},405);
  try{const raw=await integrationDeadline(async()=>{const reader=request.body?.getReader();if(!reader)return '';let size=0,text='';const decoder=new TextDecoder();try{while(true){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>4096)throw Error('size');text+=decoder.decode(part.value,{stream:true});}return text+decoder.decode();}finally{void reader.cancel().catch(()=>{});}});if(!await authenticateBridgeRequest(request,env,raw))return reply({error:'Unauthorized'},401);return reply(await diagnoseReviewBridge(env));}catch(_){return reply({error:'Diagnostic request failed'},400);}
 }
 if(path==='/api/review-invites')return withReviewBridge({fetch:()=>null},{deliverOnce:durableDelivery({authorizeAndReserve:authorizeReviewDelivery,send:resendSender()})}).fetch(request,env,ctx);
 if(path!=='/api/internal/review-bridge-drain')return null;
 if(request.method!=='POST')return Response.json({error:'Method not allowed'},{status:405});
 if(!integrationEnabled(env))return Response.json({error:'Bridge disabled'},{status:503});
 try{const raw=await integrationDeadline(async()=>{const r=request.clone().body?.getReader();let size=0,result='';const decoder=new TextDecoder();if(!r)return '';try{while(true){const c=await r.read();if(c.done)break;size+=c.value.length;if(size>4096)throw Error('size');result+=decoder.decode(c.value,{stream:true});}return result+decoder.decode();}finally{void r.cancel().catch(()=>{});}});if(!await authenticateBridgeRequest(request,env,raw))return Response.json({error:'Unauthorized'},{status:401});
 if(!integrationSchedule(ctx,()=>drainReviewBridge(env)))return Response.json({error:'Background context unavailable'},{status:503});return Response.json({accepted:true},{status:202});}catch(_){return Response.json({error:'Invalid request'},{status:400});}
}
export function scheduleDrain(ctx,env){if(!integrationEnabled(env)||env.TEST_MODE==='true')return false;return integrationSchedule(ctx,()=>drainReviewBridge(env));}
