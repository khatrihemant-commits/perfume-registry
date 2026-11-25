/* PDP optional analytics: never start third-party tags on load, scroll or timeout.
 * Commerce scripts and conversion adapter remain unchanged and in document order.
 */
(function(){
 'use strict';
 const placeholder=document.querySelector('[data-pdp-consent-pixels]');if(!placeholder)return;
 let started=false;
 function start(){
  if(started)return;started=true;
  const google=document.createElement('script');google.async=true;google.src='https://www.googletagmanager.com/gtag/js?id=G-JDKC89837Y';document.head.appendChild(google);
  // Preserve the existing tag setup, but remove its automatic startup triggers.
  // This code executes only following explicit Accept; Decline makes no requests.
  const source=placeholder.textContent;
  const boundary=source.indexOf("  window.addEventListener('load', function()");
  if(boundary<0)return;
  const script=document.createElement('script');
  script.textContent=source.slice(0,boundary)+'\nloadAllPixels();';document.head.appendChild(script);
 }
 document.getElementById('cookieAccept')?.addEventListener('click',start,{once:true});
})();
