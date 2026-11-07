(function() {
  'use strict';

  const slot = document.getElementById('productVideoSlot');
  if (!slot) return;

  const productId = slot.getAttribute('data-product-id');
  if (!productId) return;

  const videoApi = '/api/video?id=' + encodeURIComponent(productId);

  // Create play button
  const btn = document.createElement('button');
  btn.id = 'productVideoPlay';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Watch product video');
  btn.style.cssText =
    'background:#1d1d1f;color:#fff;border:none;padding:12px 24px;border-radius:6px;' +
    'font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:8px;' +
    'margin-top:16px;';

  const icon = document.createElement('span');
  icon.textContent = '▶';
  icon.style.fontSize = '16px';
  const label = document.createElement('span');
  label.textContent = 'Watch Product Video';
  btn.appendChild(icon);
  btn.appendChild(label);
  slot.appendChild(btn);

  let videoEl = null;

  btn.addEventListener('click', async () => {
    if (videoEl) {
      const hidden = videoEl.style.display === 'none';
      videoEl.style.display = hidden ? 'block' : 'none';
      btn.querySelector('span:last-child').textContent = hidden ? 'Hide Video' : 'Watch Product Video';
      return;
    }

    btn.disabled = true;
    const last = btn.querySelector('span:last-child');
    last.textContent = 'Loading…';

    try {
      const res = await fetch(videoApi);
      if (!res.ok) {
        last.textContent = 'Video not available';
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      videoEl = document.createElement('video');
      videoEl.src = url;
      videoEl.controls = true;
      videoEl.playsInline = true;
      videoEl.style.cssText =
        'width:100%;max-width:640px;margin-top:12px;border-radius:6px;display:block;background:#000;';
      slot.appendChild(videoEl);
      last.textContent = 'Hide Video';
    } catch (e) {
      last.textContent = 'Video not available';
    } finally {
      btn.disabled = false;
    }
  });
})();
