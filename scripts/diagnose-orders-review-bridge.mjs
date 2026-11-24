#!/usr/bin/env node
// Signed no-send operational probe; never dispatch, drain, import, or reset receipts.
import {signedRequest} from '../workers/orders-api-review-bridge.mjs';
const origin=new URL(process.env.REVIEW_ORDERS_API_ORIGIN||'https://orders-api.khatrihemant.workers.dev');
if(origin.protocol!=='https:'||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)throw Error('HTTPS origin required');
if(!process.env.REVIEW_BRIDGE_SECRET)throw Error('REVIEW_BRIDGE_SECRET required securely in environment');
const request=await signedRequest(origin.origin+'/api/internal/review-bridge-diagnostics',process.env.REVIEW_BRIDGE_SECRET,{});
const response=await fetch(new Request(request,{signal:AbortSignal.timeout(15000)}));
console.log('HTTP',response.status);
// Do not echo arbitrary upstream HTML/error bodies or customer data.
if(!response.ok){console.log('Diagnostic endpoint unavailable or authentication rejected');process.exitCode=1;}
else{const data=await response.json();if(data.no_send!==true||typeof data.checks!=='object')throw Error('Unexpected diagnostic response');console.log(JSON.stringify(data,null,2));}
