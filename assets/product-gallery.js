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
