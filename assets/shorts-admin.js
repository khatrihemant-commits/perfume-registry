/* Authenticated-admin Shorts diagnostics only. No credentials or order/commerce access. */
(function(w){
 'use strict';
 if(!w.__MEDIA_ADMIN_SESSION)return;
 const status=message=>{const el=w.document.getElementById('batchStatus');if(el){el.setAttribute('role','status');el.setAttribute('aria-live','polite');el.textContent=message;}};
 const headers=()=>typeof w.authHeaders==='function'?w.authHeaders():{};
 async function request(path,method='GET'){
  const r=await w.fetch(path,{method,credentials:'same-origin',headers:headers(),cache:'no-store'});
  let data;try{data=await r.json();}catch(_){throw Error(`HTTP ${r.status}: Invalid queue API response. Reload the same-origin admin page and check the Worker route/session.`);}
  if(!r.ok||data.ok===false||data.success===false)throw Error(`HTTP ${r.status}: ${typeof data.error==='string'?data.error:'Queue operation failed. Check Worker diagnostics.'}`);
  return {data,http:r.status};
 }
 w.checkQueueStatus=async function(){
  const badge=w.document.getElementById('queueBadge');
  try{const {data}=await request('/api/shorts-queue');const count=data.queueCount??data.count??data.queue?.length;if(!Number.isSafeInteger(count)||count<0)throw Error('Queue API returned an invalid count.');if(badge)badge.textContent=`Queue: ${count} clips queued (eligibility checked at upload)`;return count;}
  catch(e){if(badge)badge.textContent='Queue: unavailable';status(e.message);return null;}
 };
 w.testPublishOneShort=async function(btn){
  if(!w.confirm('Upload 1 queued Short to YouTube now? Visibility is controlled by the server YouTube setting.'))return;
  btn=btn||w.document.querySelector('[onclick="testPublishOneShort(this)"]');if(btn){btn.disabled=true;btn.textContent='Publishing…';}status('Refreshing YouTube authorization and publishing one eligible clip…');
  let message;try{const {data,http}=await request('/api/publish-next-short','POST');message=`HTTP ${http}: Uploaded ${data.youtubeVideoId} (${data.privacyStatus}). ${data.youtubeUrl}${Number.isSafeInteger(data.queueCount)?' Queue remaining: '+data.queueCount+'.':''}`;}
  catch(e){message=e.message;}
  finally{if(btn){btn.disabled=false;btn.textContent='🚀 Upload Next Short to YouTube';}await w.checkQueueStatus();status(message);}
 };
 w.clearShortsQueue=async function(){
  if(!w.confirm('Delete ALL queued Shorts? Review uncertain uploads on YouTube first. This cannot be undone.'))return;
  let message;try{const {data,http}=await request('/api/shorts-queue','DELETE');message=`HTTP ${http}: Queue cleared (${data.deletedCount??0} entries).`;}
  catch(e){message=e.message;}await w.checkQueueStatus();status(message);
 };
 w.checkQueueStatus();
})(window);
