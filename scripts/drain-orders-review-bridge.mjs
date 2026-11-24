#!/usr/bin/env node
/* Operator-only, contacts forwarding only. Dry-run default; no email dispatch. */
import {signedRequest} from '../workers/orders-api-review-bridge.mjs';
const args=process.argv.slice(2);
if(args.some(a=>!['--apply','--dry-run'].includes(a))||(args.includes('--apply')&&args.includes('--dry-run')))throw Error('Use --dry-run (default) OR --apply');
const origin=new URL(process.env.REVIEW_ORDERS_API_ORIGIN||'https://orders-api.khatrihemant.workers.dev');
if(origin.protocol!=='https:'||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)throw Error('HTTPS backend origin required');
const url=origin.origin+'/api/internal/review-bridge-drain';
if(!args.includes('--apply'))console.log(JSON.stringify({dry_run:true,url,emailsSent:0}));
else{
 const secret=process.env.REVIEW_BRIDGE_SECRET;if(!secret)throw Error('REVIEW_BRIDGE_SECRET required securely in environment');
 const req=await signedRequest(url,secret,{}),response=await fetch(new Request(req,{signal:AbortSignal.timeout(8000)}));
 if(response.status!==202)throw Error('Drain not accepted: HTTP '+response.status);
 console.log(JSON.stringify({accepted:true,completed:false,emailsSent:0}));
}
