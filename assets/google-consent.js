/* Google-only consent and tag readiness. No payment execution or customer storage. */
(function(w,d){
 'use strict';
 if(w.GoogleConsent)return;
 const key='pr_google_consent_v1',listeners=new Set();
 let choice=null,ready=false,loading=false,error=false;
 const fields=value=>({analytics_storage:value,ad_storage:value,ad_user_data:value,ad_personalization:value});
 const snapshot=()=>({choice,granted:choice==='granted',ready,loading,error});
 function notify(){for(const fn of listeners){try{fn(snapshot());}catch(_){}}}
 function tagScript(node){try{const u=new URL(node?.src||'',w.location.href);return node?.tagName==='SCRIPT'&&u.origin==='https://www.googletagmanager.com'&&u.pathname==='/gtag/js';}catch(_){return false;}}
 // Capture the eager shop loader too. A queue stub is deliberately not readiness.
 d.addEventListener('load',event=>{if(tagScript(event.target)){ready=true;loading=false;error=false;notify();}},true);
 d.addEventListener('error',event=>{if(tagScript(event.target)){ready=false;loading=false;error=true;notify();}},true);
 function ensureGoogle(){
  if(choice!=='granted'||ready||loading)return;
  const existing=[...d.querySelectorAll('script[src]')].find(tagScript);
  if(existing&&!error){loading=true;return;}
  // Only retry before tag readiness, following another explicit Accept. No timer loop.
  if(existing&&error)existing.remove();
  loading=true;error=false;
  const script=d.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id=G-JDKC89837Y';d.head.appendChild(script);
 }
 function apply(value,persist){
  choice=value;
  try{w.gtag('consent','update',fields(value));}catch(_){}
  try{w.GoogleAdsPurchase?.setConsent(fields(value));}catch(_){}
  if(persist)try{w.localStorage.setItem(key,JSON.stringify({v:1,choice:value}));}catch(_){}
  notify();if(choice==='granted')ensureGoogle();
 }
 w.GoogleConsent={snapshot,ensureGoogle,subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}};
 d.addEventListener('click',event=>{const button=event.target?.closest?.('#cookieAccept,#cookieDecline');if(button)apply(button.id==='cookieAccept'?'granted':'denied',true);},true);
 // Defer restoration to DOM-ready so deferred PDP adapters/pixel listener exist;
 // default denial has already executed inline before config on every tagged shell.
 function restore(){let saved;try{saved=JSON.parse(w.localStorage.getItem(key));}catch(_){}if(saved?.v===1&&['granted','denied'].includes(saved.choice))apply(saved.choice,false);}
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',restore,{once:true});else restore();
})(window,document);
