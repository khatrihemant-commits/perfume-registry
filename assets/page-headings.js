/* Presentation only: maintain one primary page title during SPA navigation. */
(()=>{'use strict';
 function retag(el,tag){if(el.tagName.toLowerCase()===tag)return el;const next=document.createElement(tag);for(const attr of el.attributes)next.setAttribute(attr.name,attr.value);while(el.firstChild)next.append(el.firstChild);el.replaceWith(next);return next;}
 function visible(el){for(let p=el;p;p=p.parentElement)if(p.hidden||p.inert||p.getAttribute('aria-hidden')==='true'||p.style.display==='none'||getComputedStyle(p).display==='none'||getComputedStyle(p).visibility==='hidden')return false;return true;}
 window.syncPageHeadings=function(){const main=document.querySelector('main');if(!main)return;
  // Different catalog SKUs can legitimately have identical supplied names.
  // Reuse the exact index; never guess a missing concentration or packaging.
  const path=location.pathname,match=path.match(/^\/(?:products|es\/productos)\/([a-z0-9-]+)$/),heading=document.getElementById('pdName'),product=match&&window.state?.bySlug?.[match[1]];
  if(heading&&heading.getAttribute('data-rich-slug')===match?.[1]&&heading.getAttribute('data-rich-title'))document.title=heading.getAttribute('data-rich-title');
  if(heading?.hasAttribute('data-rich-slug')&&heading.getAttribute('data-rich-slug')!==match?.[1])for(const attr of ['data-rich-identity','data-rich-title','data-rich-slug'])heading.removeAttribute(attr);
  if(product?.id&&heading&&visible(heading)&&!heading.querySelector('[data-listing-identity]')){const rich=heading.getAttribute('data-rich-identity');if(rich)heading.textContent=rich;const identity=document.createElement('small');identity.setAttribute('data-listing-identity','');identity.textContent=' · '+(path.startsWith('/es/')?'Referencia SKU ':'SKU ')+String(product.id);heading.append(identity);}
  if(product&&window.PdpDepth){const size=document.getElementById('pdSize');if(size){const next=window.PdpDepth.variant(product);if(size.textContent!==next)size.textContent=next;}const crumb=document.getElementById('pdBreadcrumb');if(crumb)for(const node of crumb.childNodes)if(node.nodeType===3){const next=window.PdpDepth.displayText(node.textContent);if(node.textContent!==next)node.textContent=next;}}
  const titles=[...main.querySelectorAll('h1,[data-page-title]')];let primary=titles.find(el=>visible(el));
  // Some client-only views start with an H2 rather than an authored title marker.
  if(!primary)primary=[...main.querySelectorAll('[data-view] h2')].find(el=>visible(el));
  if(!primary){const active=[...main.querySelectorAll('[data-view]')].find(el=>visible(el));if(active){const label=({'quiz':'Fragrance Quiz','creator':'Creator Program','guides':'Fragrance Buying Guides','wishlist':'Your Saved Wishlist','notfound':'Page Not Found'})[active.getAttribute('data-view')];if(label){primary=document.createElement('h1');primary.textContent=label;primary.className='page-label';active.prepend(primary);}}}
  if(primary&&!titles.includes(primary))titles.push(primary);
  for(const el of titles){el.setAttribute('data-page-title','');retag(el,el===primary?'h1':'h2');}
  for(const el of document.querySelectorAll('header h1'))retag(el,'span');
 };
 const main=document.querySelector('main');if(main){window.syncPageHeadings();new MutationObserver(window.syncPageHeadings).observe(main,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','aria-hidden','inert','class','style']});}
})();
