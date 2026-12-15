// Product-only lean configuration has guide/brand identities, not their page bodies or brand FAQs.
// Always open the complete, translated server-rendered guide or brand page on navigation.
(function () {
 'use strict';
 function guide(path){return typeof path==='string'&&/^\/(?:guides|brand|es\/(?:guias|brand|marca))(?:\/|$|[?#])/.test(path);}
 document.addEventListener('click',function(event){
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  var a=event.target.closest&&event.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download'))return;
  var url=new URL(a.href,location.href);if(url.origin!==location.origin||!guide(url.pathname))return;
  event.preventDefault();event.stopImmediatePropagation();location.assign(url.href);
 },true);
 document.addEventListener('DOMContentLoaded',function(){var original=window.go;if(typeof original!=='function')return;window.go=function(path){if(guide(path)){location.assign(path);return;}return original.apply(this,arguments);};},{once:true});
})();
