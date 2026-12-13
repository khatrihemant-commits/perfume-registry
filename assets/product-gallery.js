/* Photo state is separate from video fetching and never requests the catalog. */
(function(){
  'use strict';
  const bound=new WeakSet();
  window.bindProductPhoto=function(){
    const box=document.getElementById('pdImageWrap'),image=document.getElementById('pdImage');
    if(!box||!image||image.tagName!=='IMG'||!box.contains(image))return;
    const current=()=>document.getElementById('pdImage')===image&&box.contains(image);
    const loaded=()=>{if(!current())return;image.hidden=false;image.style.display='block';box.querySelectorAll('[data-photo-fallback]').forEach(node=>node.remove());};
    const failed=()=>{if(!current())return;const message=document.createElement('p');message.id='pdImage';message.setAttribute('data-photo-fallback','');message.textContent=/^\/es(?:\/|$)/.test(location.pathname)?'Foto del producto no disponible':'Product photo unavailable';image.replaceWith(message);};
    image.setAttribute('width','500');image.setAttribute('height','500');image.setAttribute('loading','eager');image.setAttribute('fetchpriority','high');image.setAttribute('decoding','async');
    if(!bound.has(image)){bound.add(image);image.addEventListener('load',loaded);image.addEventListener('error',failed);}
    // An in-flight image is not a failure. Handle an already decoded cache hit.
    if(image.complete&&image.naturalWidth>0)loaded();
  };
  window.bindProductPhoto();
})();
(function() {
  'use strict';
  // One controller for static entry points and SPA navigation. Never replace the
  // packshot: product videos live below it and load only after a deliberate click.
  if (window.initProductVideo) return;
  let currentId = null;
  let controller = null;
  let slot = null;
  function clear() {
    if (controller) controller.abort();
    if (slot) {
      const video = slot.querySelector('video');
      if (video) video.pause();
      slot.remove();
    }
    document.querySelectorAll('#productVideoSlot, #pdVideo').forEach(node => node.remove());
    currentId = null;
    slot = null;
  }
  window.clearProductVideo = clear;
  window.initProductVideo = async function(product) {
    window.bindProductPhoto();
    const id = String(product && product.id || '');
    const image = document.getElementById('pdImage');
    const wrap = document.getElementById('pdImageWrap');
    if (!id || !image || !wrap) { clear(); return; }
    if (currentId === id) return;
    clear();
    currentId = id;
    controller = new AbortController();
    const signal = controller.signal;
    let media = wrap.parentElement;
    // Also tolerate an older cached template without the new media-column wrapper.
    if (!media.classList.contains('pd-media')) {
      media = document.createElement('div');
      media.className = 'pd-media';
      wrap.parentElement.insertBefore(media, wrap);
      media.appendChild(wrap);
    }
    const target = document.createElement('div');
    target.id = 'productVideoSlot';
    target.dataset.productId = id;
    target.hidden = true;
    media.appendChild(target);
    slot = target;
    // New policy URL avoids previously cached price-bearing media responses.
    const api = '/api/video?id=' + encodeURIComponent(id) + '&policy=price-free-v1';
    try {
      const tile = document.createElement('button');
      tile.id = 'productVideoPlay';
      tile.type = 'button';
      tile.className = 'product-video-tile';
      tile.setAttribute('aria-label', 'Play product video');
      tile.setAttribute('aria-expanded', 'false');
      tile.setAttribute('aria-controls', 'productVideoPlayer');
      const preview = document.createElement('span');
      preview.className = 'product-video-preview';
      if (image.getAttribute('src')) {
        const thumbnail = document.createElement('img');
        thumbnail.src = image.src;
        thumbnail.alt = '';
        thumbnail.width = thumbnail.height = 64;
        preview.appendChild(thumbnail);
      }
      const play = document.createElement('span');
      play.className = 'product-video-play-icon';
      play.textContent = '▶';
      play.setAttribute('aria-hidden', 'true');
      preview.appendChild(play);
      const label = document.createElement('span');
      label.textContent = 'Product video';
      tile.append(preview, label);
      let video, checking = false;
      tile.addEventListener('click', async () => {
        if (checking) return;
        if (!video) {
          checking = true;
          let response;
          try { response=await fetch(api,{method:'HEAD',signal}); } catch (_) { target.remove(); return; }
          checking = false;
          if(signal.aborted||currentId!==id||!target.isConnected)return;
          if(!response.ok||!/^video\//i.test(response.headers.get('content-type')||'')){target.remove();return;}
        }
        if (!video) {
          video = document.createElement('video');
          video.id = 'productVideoPlayer';
          video.className = 'product-video-player';
          video.controls = true;
          video.playsInline = true;
          video.preload = 'none';
          video.setAttribute('aria-label', 'Product video');
          video.src = api;
          video.addEventListener('error', () => target.remove(), {once:true});
          target.appendChild(video);
        } else if (!video.hidden) {
          video.pause();
          video.hidden = true;
          tile.setAttribute('aria-expanded', 'false');
          tile.setAttribute('aria-label', 'Play product video');
          return;
        }
        video.hidden = false;
        tile.setAttribute('aria-expanded', 'true');
        tile.setAttribute('aria-label', 'Hide product video');
        // This call is inside the user's click, never on page load/canplay.
        const playing = video.play();
        if (playing && playing.catch) playing.catch(() => {});
      });
      target.appendChild(tile);
      target.hidden = false;
    } catch (_) {
      target.remove();
    }
  };
  const initial = document.getElementById('productVideoSlot');
  if (initial) window.initProductVideo({id:initial.dataset.productId});
})();
