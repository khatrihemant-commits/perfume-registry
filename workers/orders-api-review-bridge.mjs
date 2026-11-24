/* Server-only opt-in adapter for the existing orders-api. No checkout/payment code. */
const paths={order:'/api/internal/order-completed',newsletter:'/api/internal/newsletter-subscribe',receipt:'/api/internal/review-invite-sent'};
export const pathname=request=>new URL(request.url).pathname.replace(/\/+$/,'')||'/';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
async function mac(secret,text){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('');}
async function bounded(task,ms=5000){const controller=new AbortController();let timer;try{return await Promise.race([task(controller.signal),new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('timeout'));},ms);})]);}finally{clearTimeout(timer);}}
export async function signedRequest(url,secret,payload){const body=JSON.stringify(payload),timestamp=String(Date.now()),path=new URL(url).pathname;return new Request(url,{method:'POST',redirect:'manual',headers:{'Content-Type':'application/json','X-Review-Bridge-Secret':secret,'X-Bridge-Timestamp':timestamp,'X-Bridge-Signature':await mac(secret,timestamp+'\n'+path+'\n'+body)},body});}
/** Call ONLY after authoritative order completion / validated newsletter consent.
 * persist/retry the event in the existing backend outbox until result.ok. waitUntil
 * isolates request latency; it is NOT durable storage. Never pass browser paid flags.
 */
export function enqueueBridge(ctx,env,kind,payload,{fetcher=fetch,onResult=()=>{}}={}){
 if(env.REVIEW_BRIDGE_ENABLED!=='true'||!env.REVIEW_BRIDGE_SECRET||!paths[kind])return false;
 const task=async()=>{let result={ok:false};try{
  if(kind==='order'&&(payload.verified!==true||payload.status!=='completed'))throw Error('unverified');
  if(kind==='newsletter'&&payload.consent!==true)throw Error('no consent');
  const origin=env.REVIEW_HUB_ORIGIN||'https://www.perfumeregistry.com',url=new URL(origin);
  if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('origin');
  const request=await signedRequest(url.origin+paths[kind],env.REVIEW_BRIDGE_SECRET,payload);
  result=await bounded(async signal=>{const response=await (env.REVIEW_HUB?env.REVIEW_HUB.fetch(new Request(request,{signal})):fetcher(new Request(request,{signal})));await response.body?.cancel();return {ok:response.ok,status:response.status};});
 }catch(_){/* No secrets, customer payloads or token URLs in logs. */}
 try{await onResult(result);}catch(_){}return result;};
 try{ctx.waitUntil(task().catch(()=>{}));return true;}catch(_){return false;}
}
async function rawBody(request){const reader=request.body?.getReader();if(!reader)return '';const chunks=[];let length=0;try{while(true){const {value,done}=await reader.read();if(done)break;length+=value.length;if(length>65536)throw Error('size');chunks.push(value);}const data=new Uint8Array(length);let offset=0;for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.length;}return new TextDecoder('utf-8',{fatal:true}).decode(data);}finally{await reader.cancel().catch(()=>{});}}
async function authentic(request,env,body){const ts=request.headers.get('X-Bridge-Timestamp')||'',sig=request.headers.get('X-Bridge-Signature')||'';if(!env.REVIEW_BRIDGE_SECRET||request.headers.get('X-Review-Bridge-Secret')!==env.REVIEW_BRIDGE_SECRET||!/^\d{13}$/.test(ts)||Math.abs(Date.now()-Number(ts))>300000||! /^[a-f0-9]{64}$/.test(sig))return false;
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(env.REVIEW_BRIDGE_SECRET),{name:'HMAC',hash:'SHA-256'},false,['verify']);return crypto.subtle.verify('HMAC',key,Uint8Array.from(sig.match(/../g),h=>parseInt(h,16)),new TextEncoder().encode(ts+'\n'+new URL(request.url).pathname+'\n'+body));}
/** Only the NEW exact route is handled. All existing routes go to original unchanged.
 * deliverOnce is REQUIRED: existing sender's durable atomic idempotency + quota +
 * opt-out checks, returning {provider_id} ONLY after confirmed provider acceptance.
 * Never substitute KV get/put (not atomic), or a fake/dry-run receipt.
 */
export function withReviewBridge(original,{deliverOnce}={}){return { ...original,async fetch(request,env,ctx){
 if(pathname(request)!=='/api/review-invites')return original.fetch(request,env,ctx);
 if(request.method!=='POST')return json({error:'Method not allowed'},405);
 if(env.REVIEW_BRIDGE_ENABLED!=='true'||env.REVIEW_EMAIL_ENABLED!=='true'||env.ENVIRONMENT!=='production'||env.TEST_MODE==='true'||!deliverOnce)return json({error:'Delivery disabled'},503);
 try{const body=await bounded(()=>rawBody(request));if(!await authentic(request,env,body))return json({error:'Unauthorized'},401);
 const p=JSON.parse(body),key='review-v1:'+p.kind+':'+p.order_id;
 if(!['local','trustpilot'].includes(p.kind)||typeof p.order_id!=='string'||!p.order_id||p.order_id.length>200||p.idempotency_key!==key||request.headers.get('Idempotency-Key')!==key||typeof p.lease!=='string'||!p.lease||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.to||'')||typeof p.html!=='string'||typeof p.subject!=='string'||/[\r\n]/.test(p.subject))return json({error:'Invalid invitation'},400);
 if(p.kind==='trustpilot'){
  if(env.TRUSTPILOT_AFS_ENABLED!=='true')return json({error:'AFS disabled'},503);
  const bcc=env.TRUSTPILOT_AFS_BCC_EMAIL||'perfumeregistry.com+b575745ed8@invite.trustpilot.com';
  if(!/^[^\s@]+@invite\.trustpilot\.com$/.test(bcc)||p.bcc!==bcc||p.trustpilot?.recipientEmail!==p.to||p.trustpilot?.referenceId!==p.order_id)return json({error:'Invalid AFS payload'},400);
  const script=p.html.match(/<script type="application\/json\+trustpilot">([^<]*)<\/script>/);if(!script||JSON.stringify(JSON.parse(script[1]))!==JSON.stringify(p.trustpilot))return json({error:'Invalid AFS script'},400);
 }else if(p.bcc||p.trustpilot)return json({error:'Invalid local payload'},400);
 const receipt=await bounded(signal=>deliverOnce({...p},env,{signal,idempotencyKey:key}));
 if(typeof receipt?.provider_id!=='string'||!receipt.provider_id)return json({error:'Delivery uncertain'},502);
 return json({provider_id:receipt.provider_id});
 }catch(error){if(error?.code==='REVIEW_DEFERRED')return json({deferred:true},429);return json({error:'Delivery uncertain'},502);}
 }};}
/** Adapter for an existing Resend sender. No new provider/dependency.
 * authorizeAndReserve MUST atomically enforce account-wide free quota and current
 * unsubscribe choices; fail closed if unavailable. send MUST set real BCC and
 * forward the stable provider idempotency header. Do not retry ambiguous sends.
 */
export function durableDelivery({authorizeAndReserve,send}){return async function(payload,env,{signal,idempotencyKey}){
 const db=env.REVIEW_BRIDGE_DB;if(!db||!authorizeAndReserve||!send)throw Error('not configured');
 // Lease is per dispatch, not message identity; do not include it in the fingerprint.
 // Signed URLs may be refreshed after reconciliation: retain original message identity.
 const identity=JSON.stringify([payload.order_id,payload.kind,payload.to,payload.bcc||'']);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(identity))),n=>n.toString(16).padStart(2,'0')).join('');
 const claimed=await db.prepare("INSERT OR IGNORE INTO review_bridge_receipts(idempotency_key,payload_hash,state) VALUES(?,?,'sending') RETURNING idempotency_key").bind(idempotencyKey,hash).first();
 if(!claimed){const row=await db.prepare('SELECT * FROM review_bridge_receipts WHERE idempotency_key=?').bind(idempotencyKey).first();if(row?.payload_hash===hash&&row.state==='sent'&&row.provider_id)return {provider_id:row.provider_id};throw Error('reconcile original attempt');}
 try{
  const authorization=await authorizeAndReserve(payload,env,{signal,idempotencyKey});if(authorization?.deferred===true){await db.prepare("DELETE FROM review_bridge_receipts WHERE idempotency_key=? AND state='sending'").bind(idempotencyKey).run();throw Object.assign(Error('Quota deferred before provider call'),{code:'REVIEW_DEFERRED'});}
  if(!authorization){await db.prepare("UPDATE review_bridge_receipts SET state='suppressed' WHERE idempotency_key=?").bind(idempotencyKey).run();throw Error('suppressed');}
  if(signal.aborted)throw Error('aborted');
  const receipt=await send({to:payload.to,subject:payload.subject,html:payload.html,...(payload.kind==='trustpilot'?{bcc:payload.bcc}:{})},env,{signal,idempotencyKey});
  if(typeof receipt?.provider_id!=='string'||!receipt.provider_id)throw Error('missing receipt');
  await db.prepare("UPDATE review_bridge_receipts SET state='sent',provider_id=? WHERE idempotency_key=? AND state='sending'").bind(receipt.provider_id,idempotencyKey).run();return {provider_id:receipt.provider_id};
 }catch(error){await db.prepare("UPDATE review_bridge_receipts SET state='uncertain' WHERE idempotency_key=? AND state='sending'").bind(idempotencyKey).run();throw error;}
 };}

/** Production sender for durableDelivery({authorizeAndReserve, send:resendSender()}).
 * The REQUIRED quota/suppression callback runs before this; never use standalone
 * on checkout, webhook or browser input. Existing transactional sender untouched.
 */
export function resendSender({fetcher=fetch}={}){return async (message,env,{signal,idempotencyKey})=>{
 if(env.ENVIRONMENT!=='production'||env.TEST_MODE==='true'||env.REVIEW_EMAIL_ENABLED!=='true'||!env.RESEND_API_KEY||!env.REVIEW_FROM_EMAIL)throw Error('Resend disabled');
 if(/[\r\n]/.test(env.REVIEW_FROM_EMAIL)||!idempotencyKey)throw Error('Invalid sender');
 const response=await fetcher('https://api.resend.com/emails',{method:'POST',redirect:'manual',signal,headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':idempotencyKey},body:JSON.stringify({from:env.REVIEW_FROM_EMAIL,to:[message.to],subject:message.subject,html:message.html,...(message.bcc?{bcc:[message.bcc]}:{})})});
 if(!response.ok)throw Error('Resend acceptance uncertain');const data=await response.json();if(typeof data.id!=='string'||!data.id)throw Error('Missing Resend receipt');return {provider_id:data.id};
};}

export async function authenticateBridgeRequest(request,env,raw){return authentic(request,env,raw);}
