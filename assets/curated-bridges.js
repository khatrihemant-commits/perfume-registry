/* Lazy, bounded presentation links. Never changes quiz answers, coupons or cart. */
(function(w){'use strict';if(w.__curatedBridges)return;w.__curatedBridges=true;const d=w.document;let promise;
function load(){return promise||(promise=w.fetch('/assets/curated-bridge.json').then(async r=>{if(!r.ok)throw Error('bridge unavailable');const text=await r.text();if(text.length>64000)throw Error('bridge cap');const data=JSON.parse(text);if(typeof data.en!=='string'||typeof data.es!=='string')throw Error('bridge shape');return data;}).catch(()=>null));}
function add(target){if(!target||target.querySelector('[data-curated-bridge]'))return;load().then(data=>{if(data&&target.isConnected&&!target.querySelector('[data-curated-bridge]'))target.insertAdjacentHTML('beforeend',data[d.documentElement.lang==='es'||/^\/es(?:\/|$)/.test(w.location.pathname)?'es':'en']);});}
for(const [name,id]of [['renderGuidesIndex','view-guides'],['renderGuideDetail','view-guide-detail']]){const prior=w[name];if(typeof prior==='function')w[name]=function(){const result=prior.apply(this,arguments);add(d.getElementById(id));return result;};}
const quiz=d.getElementById('quizOverlay');if(quiz){const observer=new w.MutationObserver(()=>{if(quiz.querySelector('#qzMatches'))add(quiz.querySelector('#qzMatches').parentElement);});observer.observe(quiz,{childList:true,subtree:true});}
})(window);
