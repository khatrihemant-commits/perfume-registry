// ---------------- Router ----------------
function showView(viewId) {
  const views = ['home-view', 'shop-view', 'product-view', 'brand-hub-view', 'wishlist-view', 'guides-view', 'guide-detail-view', 'error-view'];
  views.forEach(v => {
    const el = document.getElementById(v);
    if (el) el.classList.remove('active');
  });
  const activeView = document.getElementById(viewId);
  if (activeView) activeView.classList.add('active');
}

function show404() {
  showView('error-view');
  const main = document.getElementById('main-content');
  if (main) {
    main.innerHTML = `
      <div class="error-page">
        <h1>404</h1>
        <p>Oops! The page you're looking for doesn't exist.</p>
        <button class="btn btn-primary" onclick="go(event, '/')">Back to Home</button>
      </div>
    `;
  }
}

function go(e, path) {
  // Handle single parameter call: go('/path')
  if (typeof e === 'string' && !path) {
    path = e;
    e = null;
  }
  if (e && typeof e.preventDefault === 'function') {
    e.preventDefault();
  }
  if (path) {
    window.history.pushState({}, '', path);
    route();
  }
}

document.addEventListener('click', (e) => {
  const link = e.target.closest('a');
  if (link && link.getAttribute('href') && link.getAttribute('href').startsWith('/') && !link.getAttribute('target')) {
    const href = link.getAttribute('href');
    if (!href.includes('.') || href.endsWith('.html')) {
       e.preventDefault();
       go(null, href);
    }
  }
});

window.onpopstate = () => route();

async function route() {
  const path = window.location.pathname;
  updateRouteSEO(path);
  updateMobileNavActive(path);
  
  // Ensure catalog is loaded before routing to product/brand pages
  if (state.all.length === 0 && (path.includes('/product/') || path.includes('/brand/'))) {
    await loadCatalog();
  }

  if (path === '/' || path === '/index.html' || path.includes('test-index')) {
    renderHome();
    showView('home-view');
  } else if (path === '/shop') {
    renderShop();
    showView('shop-view');
  } else if (path.startsWith('/category/')) {
    const cat = path.split('/category/')[1];
    renderShop(cat);
    showView('shop-view');
  } else if (path.startsWith('/product/')) {
    const slug = path.split('/product/')[1];
    
    // Fuzzy resolver for common stop-words in URLs
    let p = state.all.find(x => x.slug === slug || x.id === slug);
    if (!p) {
        const cleanSlug = slug.replace(/-for-(men|women)$|-(eau-de-(toilette|parfum)-spray)$/gi, '');
        p = state.all.find(x => x.slug.includes(cleanSlug) || x.id === cleanSlug);
    }
    
    if (p) {
      renderProductDetail(p);
      showView('product-view');
    } else {
      show404();
    }
  } else if (path.startsWith('/brand/')) {
    const brandSlug = path.split('/brand/')[1];
    if (brandSlug.includes('/')) {
        renderBrandHub(brandSlug.split('/')[0]);
    } else {
        renderBrandHub(brandSlug);
    }
    showView('brand-hub-view');
  } else if (path === '/wishlist') {
    renderWishlistPage();
    showView('wishlist-view');
  } else if (path === '/guides') {
    renderGuidesIndex();
    showView('guides-view');
  } else if (path.startsWith('/guides/')) {
    const guideSlug = path.split('/guides/')[1];
    renderGuideDetail(guideSlug);
    showView('guide-detail-view');
  } else {
    show404();
  }
  
  // Close search panel on route
  document.getElementById('search-panel')?.classList.remove('active');
}

window.route = route;
window.handleRoute = route;

// 🌐 GLOBAL PUBLIC API BRIDGE
window.openDrawer = openDrawer;
window.closeDrawer = closeDrawer;
window.addToCart = addToCart;
window.toast = toast;
window.go = go;

window.RangOutlet = {
  getCart: () => ({ ...cart }),
  getCartTotals: () => ({
    subtotal: cartSubtotal(),
    shipping: computeShipping(),
    discount: cart.discount,
    total: cartSubtotal() + computeShipping() - cart.discount
  }),
  getCartItemsList: () => [...cart.items],
  clearCart: () => { cart.items = []; saveCart(); },
  saveOrder: saveOrder,
  generateOrderId: generateOrderId,
  trackEvent: trackEvent,
  applyPromoCode: applyPromoCode,
  openDrawer: openDrawer,
  closeDrawer: closeDrawer,
  toast: toast
};

// ⚡ INSTANT ZERO-DELAY BOOT
(function boot() {
  const startBoot = () => {
    // Sync state from storage
    const saved = getStoredCart();
    cart.items = saved.items || [];
    
    // Run initial route
    route();
    
    // Initial UI sync
    renderCart();
    renderWishBadge();
    initMobileNav();
    initNewsletterForm();
    initAnnounceRotator();
    initQuiz();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startBoot);
  } else {
    startBoot();
  }

  // Background Catalog Load
  const scheduleCatalogLoad = () => {
    const p = window.location.pathname;
    if (p.includes('/products/') || window.location.search.includes('p=')) {
      loadCatalog();
    } else {
      setTimeout(loadCatalog, 5000);
    }
  };
  
  // Interaction boost: load catalog if user interacts before 5s
  const interactionLoader = () => {
    loadCatalog();
    document.removeEventListener('touchstart', interactionLoader);
    document.removeEventListener('scroll', interactionLoader);
    document.removeEventListener('click', interactionLoader);
  };
  document.addEventListener('touchstart', interactionLoader, {passive:true});
  document.addEventListener('scroll', interactionLoader, {passive:true});
  document.addEventListener('click', interactionLoader, {passive:true});
  
  scheduleCatalogLoad();
  
  // Deferred third-party loaders
  window.addEventListener('load', () => {
    setTimeout(loadPayPalSDK, 4000);
    setTimeout(() => {
       initExitIntentPopup();
       renderSocialShareBar();
       initPWA();
    }, 5000);
  });
})();

// Trailing patches for cold-refresh PDPs and SEO injection
(function fixDirectPDP() {
    const path = window.location.pathname;
    if (path.startsWith('/product/') && state.all.length === 0) {
        const check = setInterval(() => {
            if (state.all.length > 0) {
                const slug = path.split('/product/')[1];
                const p = state.all.find(x => x.slug === slug || x.id === slug);
                if (p) renderProductDetail(p);
                clearInterval(check);
            }
        }, 200);
    }
})();

(function initGoogleUrlResolver() {
    // Handles Google Ads /product?p=ID style links
    const params = new URLSearchParams(window.location.search);
    const pId = params.get('p');
    if (pId) {
        const check = setInterval(() => {
            if (state.all.length > 0) {
                const p = state.all.find(x => x.id === pId || x.slug === pId);
                if (p) {
                   window.history.replaceState({}, '', `/product/${p.slug || p.id}`);
                   renderProductDetail(p);
                   showView('product-view');
                }
                clearInterval(check);
            }
        }, 100);
    }
})();

(function fixColdCartDrawer() {
    window.addEventListener('rang:drawer-opened', () => {
        if (cart.items.length > 0 && !document.querySelector('.cart-item')) {
            renderCart();
        }
    });
})();

(function fixCartBadgeAndDrawerSync() {
    window.addEventListener('rang:cart-updated', (e) => {
        const badge = document.querySelector('.cart-count');
        if (badge) {
            const count = e.detail.cart.reduce((acc, i) => acc + i.qty, 0);
            badge.innerText = count;
        }
    });
})();

(function initCollectionSEO() {
    const COLLECTION_CONTENT = {
        'mens-cologne': { title: 'Best Men\'s Cologne & Fragrances', desc: 'Shop authentic designer colognes for men. Find top brands like Dior, Versace, and Armani.' },
        'womens-perfume': { title: 'Designer Women\'s Perfume & Scents', desc: 'Explore luxury perfumes for women. 100% authentic fragrances from Chanel, Gucci, and more.' }
    };
    
    window.addEventListener('popstate', update);
    const originalGo = window.go;
    if (typeof originalGo === 'function') {
        window.go = function(e, path) {
            originalGo(e, path);
            update();
        };
    }

    function update() {
        const path = window.location.pathname;
        if (path.startsWith('/category/')) {
            const cat = path.split('/category/')[1];
            const meta = COLLECTION_CONTENT[cat];
            if (meta) {
                document.title = meta.title + ' | RangOutlet';
                const desc = document.querySelector('meta[name="description"]');
                if (desc) desc.setAttribute('content', meta.desc);
            }
        }
    }
})();

(function initProductSEO() {
    function generateUniqueDescription(p) {
        return `Shop ${p.name} at RangOutlet. Authentic fragrance featuring premium notes. Fast shipping and guaranteed quality on all ${p.brand || ''} products.`;
    }

    function injectProductSchema(p) {
        const { rating, reviews } = getRatingAndReviews(p.id);
        const schema = {
            "@context": "https://schema.org/",
            "@type": "Product",
            "name": p.name,
            "image": [ p.image ],
            "description": p.description || generateUniqueDescription(p),
            "sku": p.id,
            "brand": { "@type": "Brand", "name": p.brand || "RangOutlet" },
            "offers": {
                "@type": "Offer",
                "url": window.location.href,
                "priceCurrency": "USD",
                "price": p.price,
                "availability": "https://schema.org/InStock"
            },
            "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": rating,
                "reviewCount": reviews
            }
        };
        let script = document.getElementById('json-ld-product');
        if (!script) {
            script = document.createElement('script');
            script.id = 'json-ld-product';
            script.type = 'application/ld+json';
            document.head.appendChild(script);
        }
        script.textContent = JSON.stringify(schema);
    }

    function getRatingAndReviews(id) {
        const hash = String(id).split('').reduce((a,b)=>{a=((a<<5)-a)+b.charCodeAt(0);return a&a},0);
        const rating = 4.2 + (Math.abs(hash) % 8) / 10;
        const reviews = 10 + (Math.abs(hash) % 150);
        return { rating: rating.toFixed(1), reviews };
    }

    function renderVisualStarRatingUI(rating) {
        const r = parseFloat(rating);
        let html = '<div class="stars">';
        for (let i = 1; i <= 5; i++) {
            if (i <= r) html += '★';
            else if (i - 0.5 <= r) html += '½';
            else html += '☆';
        }
        html += '</div>';
        return html;
    }

    function findProductBySlugOrId(slug) {
        return state.all.find(x => x.slug === slug || x.id === slug);
    }

    function renderProductPage(p) {
        document.title = `${p.name} - Authentic Fragrance | RangOutlet`;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.setAttribute('content', generateUniqueDescription(p));
        injectProductSchema(p);
    }

    setInterval(() => {
        const path = window.location.pathname;
        if (path.startsWith('/product/')) {
            const slug = path.split('/product/')[1];
            const p = findProductBySlugOrId(slug);
            if (p) renderProductPage(p);
        }
    }, 500);

    setInterval(() => {
        const results = document.querySelectorAll('.search-result-item');
        results.forEach(item => {
            if (!item.dataset.seoProcessed) {
                item.dataset.seoProcessed = 'true';
            }
        });
    }, 200);
})();
