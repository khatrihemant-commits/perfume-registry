// Product Gallery — injects a "Watch Product Video" button on product pages
// Reads product id from #productVideoSlot data-product-id, fetches /api/video?id=<id>
(function () {
  var slot = document.getElementById('productVideoSlot');
  if (!slot) return;

  var productId = slot.getAttribute('data-product-id');
  if (!productId) return;

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'product-video-btn';
  btn.innerHTML = '\u25b6 Watch Product Video';
  btn.style.cssText = 'display:inline-flex;align-items:center;gap:8px;background:#1a1a1a;color:#fff;border:none;padding:10px 16px;border-radius:6px;font-size:14px;cursor:pointer;margin-top:12px;font-family:inherit;';
  btn.title = 'Watch product video';

  var playing = false;
  var videoEl = null;

  btn.addEventListener('click', function () {
    if (playing) return;
    playing = true;
    btn.textContent = 'Loading video...';
    btn.disabled = true;

    fetch('/api/video?id=' + encodeURIComponent(productId), {
      method: 'GET',
      credentials: 'same-origin'
    })
      .then(function (resp) {
        if (!resp.ok) throw new Error('Video not found');
        return resp.blob();
      })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        videoEl = document.createElement('video');
        videoEl.src = url;
        videoEl.controls = true;
        videoEl.style.cssText = 'width:100%;max-width:640px;margin-top:12px;border-radius:6px;background:#000;';
        videoEl.addEventListener('loadedmetadata', function () {
          btn.textContent = '\u25b6 Watch Product Video';
          btn.disabled = false;
          playing = false;
        });
        slot.parentNode.insertBefore(videoEl, slot.nextSibling);
      })
      .catch(function (err) {
        btn.textContent = 'Video unavailable';
        btn.disabled = true;
        setTimeout(function () { btn.textContent = '\u25b6 Watch Product Video'; btn.disabled = false; playing = false; }, 3000);
      });
  });

  slot.appendChild(btn);
})();
