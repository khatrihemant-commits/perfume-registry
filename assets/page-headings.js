/* Presentation only: maintain one primary page title during SPA navigation. */
(()=>{'use strict';
 function retag(el,tag){if(el.tagName.toLowerCase()===tag)return el;const next=document.createElement(tag);for(const attr of el.attributes)next.setAttribute(attr.name,attr.value);while(el.firstChild)next.append(el.firstChild);el.replaceWith(next);return next;}
 function visible(el){for(let p=el;p;p=p.parentElement)if(p.hidden||p.inert||p.getAttribute('aria-hidden')==='true'||p.style.display==='none')return false;return true;}
 window.syncPageHeadings=function(){const main=document.querySelector('main');if(!main)return;
  const titles=[...main.querySelectorAll('h1,[data-page-title]')];let primary=titles.find(el=>visible(el));
  // Some client-only views start with an H2 rather than an authored title marker.
  if(!primary)primary=[...main.querySelectorAll('[data-view] h2')].find(el=>visible(el));
  if(!primary){const active=[...main.querySelectorAll('[data-view]')].find(el=>visible(el));if(active){const label=({'quiz':'Fragrance Quiz','creator':'Creator Program','guides':'Fragrance Buying Guides','wishlist':'Your Saved Wishlist','notfound':'Page Not Found'})[active.getAttribute('data-view')];if(label){primary=document.createElement('h1');primary.textContent=label;primary.className='page-label';active.prepend(primary);}}}
  if(primary&&!titles.includes(primary))titles.push(primary);
  for(const el of titles){el.setAttribute('data-page-title','');retag(el,el===primary?'h1':'h2');}
  for(const el of document.querySelectorAll('header h1'))retag(el,'span');
 };
 const main=document.querySelector('main');if(main){window.syncPageHeadings();new MutationObserver(window.syncPageHeadings).observe(main,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','aria-hidden']});}
})();
