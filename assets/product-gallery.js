(function() {
  'use strict';

  const slot = document.getElementById('productVideoSlot');
  if (!slot || slot.dataset.videoInitialized) return;
  slot.dataset.videoInitialized = 'true';
  slot.hidden = true;
  const productId = slot.getAttribute('data-product-id');
  if (!productId) { slot.remove(); return; }
  const videoApi = '/api/video?id=' + encodeURIComponent(productId);

  // No placeholder or play button for missing media. HEAD avoids downloading
  // the clip just to find out whether a video exists. Keep the working VIDEOS API.
  async function init() {
    try {
      const response = await fetch(videoApi, { method: 'HEAD' });
      if (!response.ok || !/^video\//i.test(response.headers.get('content-type') || '')) {
        slot.remove();
        return;
      }
      if (!slot.isConnected) return;
      const btn = document.createElement('button');
      btn.id = 'productVideoPlay';
      btn.type = 'button';
      btn.textContent = 'Watch Product Video';
      btn.setAttribute('aria-expanded', 'false');
      btn.style.cssText = 'background:#1d1d1f;color:#fff;border:none;padding:12px 24px;border-radius:6px;font-size:14px;font-weight:600;cursor:pointer;margin-top:16px;';
      let videoEl;
      btn.addEventListener('click', () => {
        if (!videoEl) {
          videoEl = document.createElement('video');
          videoEl.controls = true;
          videoEl.playsInline = true;
          videoEl.preload = 'none';
          videoEl.style.cssText = 'width:100%;max-width:640px;margin-top:12px;border-radius:6px;background:#000;';
          // Let the media element stream the video, rather than downloading an
          // entire Blob and leaking its object URL. Fail quietly if media disappears.
          videoEl.addEventListener('error', () => slot.remove(), { once: true });
          videoEl.src = videoApi;
          slot.appendChild(videoEl);
        } else {
          videoEl.hidden = !videoEl.hidden;
          if (videoEl.hidden) videoEl.pause();
        }
        btn.textContent = videoEl.hidden ? 'Watch Product Video' : 'Hide Video';
        btn.setAttribute('aria-expanded', String(!videoEl.hidden));
      });
      slot.appendChild(btn);
      slot.hidden = false;
    } catch (_) {
      slot.remove();
    }
  }
  init();
})();
