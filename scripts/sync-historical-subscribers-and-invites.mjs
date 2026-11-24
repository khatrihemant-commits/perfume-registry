#!/usr/bin/env node
// Local trusted normalized export only; no payment API, provider or browser checkout calls.
import fs from 'node:fs';
import crypto from 'node:crypto';
const args=process.argv.slice(2),get=k=>args[args.indexOf(k)+1],apply=args.includes('--apply');
if(args.includes('--dry-run')&&(apply||args.includes('--send-invites')))throw Error('--dry-run cannot be combined with --apply or --send-invites');
if(!args.includes('--file'))throw Error('Usage: --file trusted-orders.json [--checkpoint path] [--apply] [--send-invites]. Default is dry-run.');
const file=get('--file'),checkpoint=args.includes('--checkpoint')?get('--checkpoint'):file+'.review-sync-checkpoint.json';
const bytes=fs.readFileSync(file),fingerprint=crypto.createHash('sha256').update(bytes).digest('hex');
const input=JSON.parse(bytes);if(!Array.isArray(input)&&!Array.isArray(input.orders))throw Error('Expected normalized orders array');const orders=(Array.isArray(input)?input:input.orders).slice().sort((a,b)=>String(a.completed_at).localeCompare(String(b.completed_at))||String(a.order_id).localeCompare(String(b.order_id)));
if(!Array.isArray(orders))throw Error('Expected normalized orders array');
const seen=new Set();for(const o of orders){if(!o.order_id||seen.has(o.order_id)||o.verified!==true||o.status!=='completed'||!Array.isArray(o.product_slugs)||!Number.isFinite(Date.parse(o.completed_at)))throw Error('Duplicate ID or invalid/unverified completed order');seen.add(o.order_id);}
if(!apply){console.log(JSON.stringify({dry_run:true,orders:orders.length,batches:Math.ceil(orders.length/50),fingerprint,emailsSent:0}));process.exit(0);}
const target=process.env.REVIEW_SYNC_ORIGIN,secret=process.env.REVIEW_BRIDGE_SECRET;if(!target||!secret)throw Error('REVIEW_SYNC_ORIGIN and REVIEW_BRIDGE_SECRET environment variables required; never put secrets in arguments');
const base=new URL(target);if(base.protocol!=='https:'||base.username||base.password)throw Error('HTTPS origin required');
let state=fs.existsSync(checkpoint)?JSON.parse(fs.readFileSync(checkpoint,'utf8')):{fingerprint,index:0};if(!Number.isInteger(state.index)||state.index<0||state.index>orders.length)throw Error('Invalid checkpoint index');if(state.fingerprint!==fingerprint)throw Error('Checkpoint belongs to a different export');
for(let i=state.index;i<orders.length;i++){
 const path='/api/internal/order-completed',body=JSON.stringify(orders[i]),ts=String(Date.now()),signature=crypto.createHmac('sha256',secret).update(ts+'\n'+path+'\n'+body).digest('hex');
 const r=await fetch(new URL(path,base),{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','X-Review-Bridge-Secret':secret,'X-Bridge-Timestamp':ts,'X-Bridge-Signature':signature},body});if(!r.ok)throw Error(`Import failed at offset ${i}, HTTP ${r.status}; no checkpoint advanced`);
 state={fingerprint,index:i+1};fs.writeFileSync(checkpoint+'.tmp',JSON.stringify(state)+'\n',{mode:0o600});fs.renameSync(checkpoint+'.tmp',checkpoint);
}
console.log(JSON.stringify({ok:true,importedThrough:state.index,fingerprint,emailsSent:0}));
if(args.includes('--send-invites')){
 const password=process.env.REVIEW_ADMIN_PASSWORD;if(!password)throw Error('REVIEW_ADMIN_PASSWORD environment variable required to dispatch; no automatic emails from import');
 const r=await fetch(new URL('/api/admin/review-invites/send',base),{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','X-Admin-Password':password},body:JSON.stringify({limit:50,dry_run:false})});if(!r.ok)throw Error(`Dispatch failed HTTP ${r.status}`);console.log(await r.text());
}
