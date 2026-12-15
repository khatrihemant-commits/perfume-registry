'use strict';
// Read-only local SDK mocks: JSDOM does not load resources; fetch always rejects.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]),{JSDOM}=require(path.join(root,'scripts/node_modules/jsdom'));
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
function boot(){const dom=new JSDOM(read('index.html'),{url:'https://www.perfumeregistry.com/checkout',runScripts:'outside-only'}),w=dom.window,events=[],orders=[],toasts=[],attempts=[];let options,closed=0,network=0;
 w.console={log(){},warn(){},error(){}};w.fetch=async()=>{network++;throw Error('Network forbidden in payment probe');};w.setInterval=()=>0;
 for(const f of ['config','catalog-policy','core'])w.eval(read('assets/'+f+'.js'));
 w.catalogLoaded=true;w.state.byId={fixture:{id:'fixture',slug:'fixture-fragrance',name:'Fixture fragrance',brand:'Fixture',size:'1 oz',type:'Eau de Parfum Spray',price:'20.00'}};w.state.all=Object.values(w.state.byId);w.cart={fixture:2};w.saveCart();w.loadPayPalSDK=()=>{};w.gtag=(...args)=>events.push(args);w.GoogleConsent={snapshot:()=>({granted:true,ready:true}),subscribe:()=>{}};
 for(const f of ['ecommerce','google-ads-purchase'])w.eval(read('assets/'+f+'.js'));
 w.saveOrder=o=>{orders.push(JSON.parse(JSON.stringify(o)));const prior=JSON.parse(w.localStorage.getItem('perfumeregistry_orders')||'[]');prior.unshift(o);w.localStorage.setItem('perfumeregistry_orders',JSON.stringify(prior));};w.toast=s=>toasts.push(s);w.closeDrawer=()=>closed++;
 w.paypal={Buttons:o=>{options=o;return {render:()=>{}};}};w.renderPayPalButtons();
 return {dom,w,events,orders,toasts,attempts,get options(){return options;},get closed(){return closed;},get network(){return network;}};
}
const capture=(status='COMPLETED',amount='47.95')=>({id:'mock_paypal_order',purchase_units:[{payments:{captures:[{id:'mock_capture',status,amount:{value:amount,currency_code:'USD'}}]}}]});
async function scenario(name,{status='COMPLETED',rejectCapture=false,mutate=false,parallel=false,rejectCreate=false,amount='47.95'}={}){
 const x=boot();let captures=0,error=null,created;
 try{try{await x.options.createOrder({}, {order:{create:async p=>{created=JSON.parse(JSON.stringify(p));if(rejectCreate)throw Error('mock create rejected');return 'mock_paypal_order';}}});
 if(mutate)x.w.cart.fixture=3;
 const actions={order:{capture:async()=>{captures++;if(rejectCapture)throw Error('mock capture rejected');return capture(status,amount);}}};
 if(parallel)await Promise.all([x.options.onApprove({},actions),x.options.onApprove({},actions)]);else await x.options.onApprove({},actions);
 }catch(e){error=e.message;}
 const purchase=x.events.filter(e=>e[0]==='event'&&e[1]==='purchase').map(e=>JSON.parse(JSON.stringify(e[2]))),ads=x.events.filter(e=>e[0]==='event'&&e[1]==='conversion').map(e=>JSON.parse(JSON.stringify(e[2])));
 let sequentialReplayError=null;if(['COMPLETED','PENDING','DENIED'].includes(status)&&!rejectCapture&&!rejectCreate&&!mutate&&!parallel){try{await x.options.onApprove({}, {order:{capture:async()=>{captures++;return capture(status,amount);}}});}catch(e){sequentialReplayError=e.message;}}
 const result={scenario:name,mockCaptureStatus:status,mockCaptureAmount:amount,sequentialReplayError,captureCalls:captures,error,createdAmount:created?.purchase_units[0].amount.value,cart:JSON.parse(JSON.stringify(x.w.cart)),pendingOrderId:x.w.sessionStorage.getItem('pending_order_id'),closed:x.closed,toasts:x.toasts,orders:x.orders,purchase,ads,unexpectedNetworkAttempts:x.network};
 assert.equal(x.network,0);return result;
 }finally{x.dom.window.close();}
}
(async()=>{const results=[];for(const [name,opts]of [['completed',{}],['completed-second-isolated-session',{}],['pending',{status:'PENDING'}],['denied',{status:'DENIED'}],['capture-rejected',{rejectCapture:true}],['create-rejected',{rejectCreate:true}],['duplicate-concurrent-approval',{parallel:true}],['cart-changed-after-create',{mutate:true}],['completed-amount-mismatch',{amount:'1.00'}]])results.push(await scenario(name,opts));console.log(JSON.stringify({scope:'Provider-free SDK contract probes; no order or charge. Observations, not acceptance assertions that unsafe legacy behavior is correct.',root,results},null,2));})().catch(e=>{console.error(e);process.exitCode=1;});
